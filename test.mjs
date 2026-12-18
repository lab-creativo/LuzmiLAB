import test from "node:test";
import assert from "node:assert/strict";
import { change, visible } from "./lib/state.js";
import { workbook } from "./lib/excel.js";
import { unzipSync } from "fflate";
import { onRequest } from "./functions/api/[op].js";
test("Usuarios, asignaciones, stock, pedido y Excel", () => {
  const d = {
    c: [],
    zones: {},
    v: [],
    u: { 0: { n: "Admin" } },
    lots: [],
    p: { 3: { price: "", n: "Producto" } },
  };
  const admin = (op, a) => change(d, "0", op, a);
  const rep = (op, a) => change(d, "1", op, a);
  admin("user", {
    id: "1",
    n: "Representante",
    login: "test",
    active: "Sí",
    pw: "ejemplo-123",
  });
  admin("assign", { z: "Zona A", owner: "1" });
  admin("client", { z: "Zona A", a: "Calle", n: "Local" });
  assert.throws(() => rep("price", { id: "3", price: "30" }));
  admin("lot", {
    pid: "3",
    owner: "1",
    expiry: "2099-01-01",
    code: "A1",
    qty: 8,
  });
  rep("schedule", { cid: 1, date: "2025-01-01", time: "10:00" });
  assert.throws(() => rep("finish", { id: 1, lot: "1", qty: 9 }));
  rep("finish", { id: 1, lot: "1", qty: 5 });
  assert.throws(() => rep("finish", { id: 1, lot: "1", qty: 1 }));
  assert.equal(d.lots[0].qty, 3);
  rep("visit", { link: 1, cid: 1, items: [{ pid: "3", qty: 2 }] });
  const book = unzipSync(workbook(visible(d, "1"), new URLSearchParams()));
  assert.ok(book["xl/worksheets/sheet4.xml"]);
  admin("assign", { z: "Zona A", owner: "" });
  assert.equal(visible(d, "1").v.length, 0);
  assert.throws(() => rep("order", { id: 1, pay: "Pagado" }));
});
test("API rechaza peticiones sin sesión y de otro origen", async () => {
  const env = {
    SUPABASE_SECRET_KEY: "example",
    SUPABASE_URL: "https://example.supabase.co",
  };
  assert.equal(
    (
      await onRequest({
        request: new Request("https://example.org/api/data"),
        env,
        params: { op: "data" },
      })
    ).status,
    401,
  );
  assert.equal(
    (
      await onRequest({
        request: new Request("https://example.org/api/user", {
          method: "POST",
          headers: { Origin: "https://otro.test" },
        }),
        env,
        params: { op: "user" },
      })
    ).status,
    403,
  );
});
test("Sesión protegida, respuestas privadas y sin redirección de secretos", async () => {
  const env = {
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_SECRET_KEY: "test-only",
  };
  const orig = global.fetch;
  try {
    global.fetch = async (url, opts) => {
      assert.equal(opts.redirect, "error");
      return Response.json({ ok: true });
    };
    const login = () =>
      onRequest({
        request: new Request("https://example.org/api/login", {
          method: "POST",
          headers: {
            Origin: "https://example.org",
            "Content-Type": "application/json",
          },
          body: "{}",
        }),
        env,
        params: { op: "login" },
      });
    const res = await login();
    assert.equal(res.status, 200);
    assert.match(
      res.headers.get("Set-Cookie"),
      /__Host-luz=.*Secure; HttpOnly; SameSite=Strict/,
    );
    assert.match(res.headers.get("Cache-Control"), /no-store/);
    env.SUPABASE_URL = "http://example.supabase.co";
    assert.equal((await login()).status, 503);
  } finally {
    global.fetch = orig;
  }
});
