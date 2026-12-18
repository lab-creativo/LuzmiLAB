import { visible, change } from "../../lib/state.js";
import { workbook } from "../../lib/excel.js";

export async function onRequest({ request, env, params }) {
  const { op } = params,
    url = new URL(request.url);

  const res = (body, status = 200, headers = {}) =>
    new Response(body, {
      status,
      headers: {
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        ...headers,
      },
    });

  const isRead = ["data", "excel", "pdf"].includes(op);

  if (request.method !== (isRead ? "GET" : "POST"))
    return res("", 405);

  if (
    !isRead &&
    (request.headers.get("Origin") !== url.origin ||
      !request.headers.get("Content-Type")?.startsWith("application/json"))
  )
    return res("", 403);

  if (!env.SUPABASE_URL || !env.SUPABASE_SECRET_KEY)
    return res("Configuración pendiente", 503);

  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(env.SUPABASE_URL))
    return res("Verifica la URL de Supabase", 503);

  const token =
    op === "login"
      ? crypto.randomUUID() + crypto.randomUUID()
      : (request.headers.get("Cookie") || "").match(
          /(?:^|;\s*)__Host-luz=([a-f0-9-]{72})(?:;|$)/,
        )?.[1];

  if (!token)
    return res("LZ-03 · Sesión requerida", 401);

  async function rpc(action, payload = {}) {
    const key = env.SUPABASE_SECRET_KEY.trim();

    const r = await fetch(
      new URL("/rest/v1/rpc/luzmi_api", env.SUPABASE_URL),
      {
        method: "POST",
        redirect: "manual",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "LuzmiLAB-Server/1.0",
          apikey: key,
          ...(key.startsWith("ey")
            ? { Authorization: "Bearer " + key }
            : {}),
        },
        body: JSON.stringify({ action, payload, token }),
      }
    ).catch(() => {
      throw res("Error de conexión con Supabase (LZ-02)", 400);
    });

    if (!r.ok) {
      const code = (await r.json().catch(() => null))?.code;

      const tag = /^(PGRST[0-9]{3}|[0-9A-Z]{5})$/.test(String(code))
        ? "-" + code
        : "";

      throw res(
        "Servicio de datos: HTTP " + r.status + tag,
        400
      );
    }

    const out = await r.json().catch(() => null);

    if (!out || typeof out !== "object")
      throw res("LZ-04 · Respuesta inesperada", 400);

    if (out.error === 503)
      throw res(
        "LZ-05 · Base sin inicializar en el proyecto conectado",
        400
      );

    if (out.error)
      throw res(
        {
          400: "Usuario o contraseña incorrectos",
          409: "Otro usuario actualizó los datos. Recarga y vuelve a intentar.",
          422: "La contraseña requiere 10 caracteres y un máximo de 72 bytes.",
        }[out.error] || "",
        [409, 422].includes(out.error) ? 400 : out.error,
      );

    return out;
  }

  try {
    if (Number(request.headers.get("Content-Length")) > 100000)
      return res("", 413);

    const a = isRead ? {} : await request.json();

    if (!a || Array.isArray(a) || typeof a !== "object")
      return res("", 400);

    if (JSON.stringify(a).length > 50000)
      return res("", 413);

    if (op === "login" || op === "logout") {
      await rpc(op, a);

      return res("OK", 200, {
        "Set-Cookie":
          "__Host-luz=" +
          token +
          "; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=" +
          (op === "login" ? 43200 : 0),
      });
    }

    const { me, rev, data } = await rpc("read");

    if (op === "pdf")
      return Response.redirect(
        url.origin + "/catalogo.pdf",
        302
      );

    if (op === "data")
      return res(
        JSON.stringify(visible(data, me)),
        200,
        {
          "Content-Type": "application/json",
        }
      );

    if (op === "excel")
      return res(
        workbook(visible(data, me), url.searchParams),
        200,
        {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition":
            "attachment; filename=LuzmiLAB.xlsx",
        }
      );

    let extra;

    try {
      extra = change(data, me, op, a);
    } catch {
      return res(
        "Revisa los datos, la cartera asignada y las existencias.",
        400
      );
    }

    await rpc("commit", {
      me,
      rev,
      data,
      ...extra
    });

    return res("OK");

  } catch (e) {
    if (e instanceof Response) return e;

    return res(
      "No se pudo procesar la respuesta del servidor (LZ-01)",
      400
    );
  }
}
