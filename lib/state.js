function check(condition) {
  if (!condition) throw new Error("invalid");
}
const today = () => new Date(Date.now() - 18000000).toISOString().slice(0, 10);
const validDate = (s) =>
  /^\d{4}-\d\d-\d\d$/.test(s) &&
  !isNaN(Date.parse(s)) &&
  new Date(s).toISOString().startsWith(s);
const str = (s) => (typeof s === "string" ? s.trim().slice(0, 2000) : "");
const qty = (x) => {
  const n = Number(x);
  check(Number.isInteger(n) && n > 0 && n <= 99999);
  return n;
};
export function visible(d, me) {
  const admin = me === "0",
    owned = (x) => admin || x.owner === me,
    c = d.c.filter(owned),
    ids = new Set(c.map((x) => x.id));
  const v = d.v.filter((x) => ids.has(x.cid));
  return {
    me,
    c,
    v,
    p: d.p,
    lots: d.lots.filter(owned),
    u: admin ? d.u : { [me]: d.u[me] },
    zones: Object.fromEntries(
      Object.entries(d.zones).filter(([, k]) => admin || k === me),
    ),
  };
}
export function change(d, me, op, a) {
  const { c, v } = visible(d, me),
    admin = me === "0",
    u = d.u,
    p = d.p,
    id = Number(a.id),
    x = v.find((i) => i.id === id),
    pid = str(a.pid),
    owner = str(a.owner),
    z = str(a.z),
    n = str(a.n);
  const fields = (keys) =>
    Object.fromEntries(keys.split(" ").map((k) => [k, str(a[k])]));
  const order = () => fields("pay delivery due");
  const day = str(a.date);
  const base = () => ({
    id: d.v.length + 1,
    cid: Number(a.cid),
    date: day,
    uid: me,
    by: u[me].n,
    items: [],
    ...fields("person note next pay delivery due"),
  });
  if (["assign", "lot", "user", "price"].includes(op)) check(admin);
  switch (op) {
    case "user": {
      const k = String(a.id),
        login = str(a.login),
        pw = a.pw;
      check(
        /^[0123]$/.test(k) &&
          n &&
          login &&
          typeof pw === "string" &&
          (u[k] || pw) &&
          !Object.entries(u).some(([i, r]) => i !== k && r.login === login),
      );
      u[k] = { login, n, active: k === "0" || a.active === "Sí" };
      return { user: k, pw };
    }
    case "assign":
      check(
        z &&
          !Object.hasOwn(Object.prototype, z) &&
          (!owner || (/^[123]$/.test(owner) && u[owner]?.active)),
      );
      d.zones[z] = owner;
      for (const row of c) if (row.z === z) row.owner = owner;
      break;
    case "client": {
      check(
        n &&
          z &&
          str(a.a) &&
          Object.hasOwn(d.zones, z) &&
          (admin || d.zones[z] === me),
      );
      const row = id ? c.find((i) => i.id === id) : { id: d.c.length + 1 };
      check(row);
      Object.assign(row, fields("n h r a z gps t status specialty"), {
        owner: d.zones[z],
      });
      if (!id) d.c.push(row);
      break;
    }
    case "lot": {
      const code = str(a.code).toUpperCase(),
        expiry = str(a.expiry);
      check(
        Object.hasOwn(p, pid) &&
          Object.hasOwn(u, owner) &&
          code &&
          validDate(expiry) &&
          expiry >= today(),
      );
      const group = d.lots.filter((i) => i.pid === pid && i.code === code);
      check(group.every((i) => i.expiry === expiry));
      const lot = group.find((i) => i.owner === owner);
      if (lot) lot.qty += qty(a.qty);
      else
        d.lots.push({
          id: d.lots.length + 1,
          pid,
          owner,
          code,
          expiry,
          qty: qty(a.qty),
        });
      break;
    }
    case "price": {
      const price =
        a.price === "" ? "" : Math.round(Number(a.price) * 100) / 100;
      check(
        Object.hasOwn(p, String(a.id)) &&
          (price === "" || (price > 0 && price < 1000000)),
      );
      p[a.id].price = price;
      break;
    }
    case "schedule": {
      const time = str(a.time),
        row = base();
      check(
        c.some((i) => i.id === row.cid) &&
          validDate(day) &&
          /^([01]\d|2[0-3]):[0-5]\d$/.test(time) &&
          !v.some(
            (i) => i.cid === row.cid && i.date === day && i.time === time,
          ),
      );
      d.v.push({ ...row, time, state: "Pendiente" });
      break;
    }
    case "route":
      check(x?.state === "Pendiente");
      x.state = "En ruta";
      break;
    case "finish":
      check(
        x && ["Pendiente", "En ruta"].includes(x.state) && x.date <= today(),
      );
      if (a.lot) {
        const l = d.lots.find((i) => i.id === Number(a.lot) && i.owner === me),
          q = qty(a.qty);
        check(l && l.expiry >= today() && l.qty >= q);
        l.qty -= q;
        x.sample = { ...l, qty: q };
      }
      Object.assign(x, fields("person note next"), {
        state: "Completada",
        uid: me,
        by: u[me].n,
      });
      break;
    case "visit": {
      const client = c.find((i) => i.id === Number(a.cid));
      const target = a.link ? v.find((i) => i.id === Number(a.link)) : base();
      check(
        client &&
          target &&
          target.cid === client.id &&
          !target.items.length &&
          (!target.state || target.state === "Completada") &&
          validDate(target.date) &&
          target.date <= today() &&
          Array.isArray(a.items) &&
          a.items.length,
      );
      target.items = a.items.map((i) => {
        check(Object.hasOwn(p, i.pid));
        return { pid: String(i.pid), qty: qty(i.qty), price: p[i.pid].price };
      });
      Object.assign(target, order());
      client.status = "Cliente";
      if (!a.link) d.v.push(target);
      break;
    }
    case "order":
      check(x?.items.length);
      Object.assign(x, order());
      break;
    default:
      check(false);
  }
  return {};
}
