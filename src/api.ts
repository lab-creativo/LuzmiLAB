import type { Data } from "./types";
export const demo = false;
export async function request(
  op: string,
  params?: Record<string, unknown>,
): Promise<Data | null> {
  const r = await fetch(
    "/api/" + op,
    params
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(params),
        }
      : {},
  );
  if (r.status === 401) {
    window.dispatchEvent(new Event("session-ended"));
    if (op === "data" || op === "logout") return null;
    throw Error("Sesión vencida. Vuelve a entrar.");
  }
  if (r.status === 503)
    throw Error(
      "Servicio no disponible. Comprueba la configuración de Supabase.",
    );
  if (!r.ok)
    throw Error(
      r.status === 400 || r.status === 429
        ? await r.text()
        : "No se pudo guardar. Verifica el acceso.",
    );
  if (op === "logout") return null;
  if (op === "data") return r.json();
  return request("data");
}
