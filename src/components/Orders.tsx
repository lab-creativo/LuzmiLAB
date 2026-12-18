import { byPriority } from "../types";
import { useState } from "react";
import {
  type Data,
  type Save,
  type Visit,
  done,
  format,
  total,
  money,
  today,
} from "../types";
import { Badge, Button, Form, Field, Modal, type Close } from "./ui";
import { demo } from "../api";
export function Purchase({
  d,
  v,
  save,
  close,
}: {
  d: Data;
  v?: Visit;
  save: Save;
  close: Close;
}) {
  const [items, set] = useState([{ pid: "3", qty: 1 }]),
    edit = !!v?.items.length;
  return (
    <Modal title={edit ? "Actualizar pedido" : "Nuevo pedido"} close={close}>
      <Form
        onSave={(a) =>
          save(edit ? "order" : "visit", {
            ...a,
            items,
            ...(v ? { id: v.id, link: v.id, cid: v.cid, date: v.date } : {}),
          })
        }
      >
        {v ? (
          <h3>{d.c.find((x) => x.id === v.cid)?.n}</h3>
        ) : (
          <>
            <label>
              Local
              <select required name="cid">
                {byPriority(d.c).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.n} · {c.a}
                  </option>
                ))}
              </select>
            </label>
            <Field
              label="Fecha de la visita"
              name="date"
              type="date"
              required
              defaultValue={today()}
              max={today()}
            />
            <small>
              Este pedido también registra una visita. Si ya la completaste,
              añade el pedido desde la agenda.
            </small>
          </>
        )}
        {!edit && (
          <>
            {items.map((item, i) => (
              <div className="grid gap-2 grid-cols-[1fr_80px]" key={i}>
                <label>
                  Producto
                  <select
                    value={item.pid}
                    onChange={(e) =>
                      set(
                        items.map((t, j) =>
                          i === j ? { ...t, pid: e.target.value } : t,
                        ),
                      )
                    }
                  >
                    {Object.entries(d.p).map(([id, p]) => (
                      <option key={id} value={id}>
                        {p.n} · {p.price ? money(p.price) : "Sin precio"}
                      </option>
                    ))}
                  </select>
                </label>
                <Field
                  label="Unidades"
                  type="number"
                  required
                  value={item.qty || ""}
                  min={1}
                  max={99999}
                  onChange={(e) =>
                    set(
                      items.map((t, j) =>
                        i === j ? { ...t, qty: +e.target.value } : t,
                      ),
                    )
                  }
                />
              </div>
            ))}
            <div className="row">
              <Button onClick={() => set([...items, { pid: "3", qty: 1 }])}>
                Otro producto
              </Button>
              {items.length > 1 && (
                <Button onClick={() => set(items.slice(0, -1))}>
                  Quitar último
                </Button>
              )}
            </div>
          </>
        )}
        <label>
          Pago
          <select name="pay" defaultValue={v?.pay || "Pendiente"}>
            <option>Pendiente</option>
            <option>Crédito</option>
            <option>Parcial</option>
            <option>Pagado</option>
          </select>
        </label>
        <label>
          Entrega
          <select name="delivery" defaultValue={v?.delivery || "Pendiente"}>
            <option>Pendiente</option>
            <option>En ruta</option>
            <option>Entregada</option>
            <option>Entregado</option>
            <option>En camino</option>
          </select>
        </label>
        <Field
          label="Fecha de entrega"
          type="date"
          name="due"
          defaultValue={v?.due}
        />
      </Form>
    </Modal>
  );
}
function Share({ text }: { text: string }) {
  return (
    <div className="flex gap-4 text-sm font-medium underline">
      <a href={"mailto:?subject=LuzmiLAB&body=" + encodeURIComponent(text)}>
        Correo
      </a>
      <a
        target="_blank"
        rel="noreferrer"
        href={"https://wa.me/?text=" + encodeURIComponent(text)}
      >
        WhatsApp
      </a>
    </div>
  );
}
export function Orders({
  d,
  open,
  report,
}: {
  d: Data;
  open: (v?: Visit) => void;
  report: boolean;
}) {
  const [from, start] = useState(""),
    [to, end] = useState(""),
    [who, user] = useState("");
  const visits = d.v
      .filter(
        (v) =>
          done(v) &&
          (!from || v.date >= from) &&
          (!to || v.date <= to) &&
          (!who || v.uid === who),
      )
      .reverse(),
    orders = visits.filter((v) => v.items.length);
  const msg = `${visits.length} visitas · ${orders.length} pedidos · ${money(orders.reduce((a, v) => a + (total(v) ?? 0), 0))} en pedidos con precio completo · ${orders.filter((v) => total(v) === null).length} sin precio completo · ${visits.reduce((a, v) => a + (v.sample?.qty || 0), 0)} muestras entregadas`;
  return (
    <section className="stack">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field
          type="date"
          label="Desde"
          onChange={(e) => start(e.target.value)}
        />
        <Field
          type="date"
          label="Hasta"
          onChange={(e) => end(e.target.value)}
        />
        {d.me === "0" && (
          <label>
            Responsable
            <select onChange={(e) => user(e.target.value)}>
              <option value="">Todos</option>
              {Object.entries(d.u).map(([k, x]) => (
                <option value={k} key={k}>
                  {x.n}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {report ? (
        <>
          <div className="card p-5 stack">
            <h2>Rendimiento</h2>
            <p>{msg}</p>
            <Share text={msg} />
            {demo ? (
              <small>Excel disponible en la versión con servidor.</small>
            ) : (
              <a
                href={"/api/excel?" + new URLSearchParams({ from, to, who })}
                className="underline"
              >
                Descargar Excel
              </a>
            )}
          </div>
          {visits.map((v) => (
            <div className="card p-5" key={v.id}>
              <h3>
                {format(v.date)} · {d.c.find((x) => x.id === v.cid)?.n}
              </h3>
              {v.by} · {v.items.length ? "Con pedido" : "Sin pedido"}
              <p>{v.note}</p>
              {v.sample && (
                <p>
                  {d.p[v.sample.pid].n} · {v.sample.code} × {v.sample.qty}
                </p>
              )}
            </div>
          ))}
        </>
      ) : (
        <>
          <div className="row">
            <b>{orders.length} pedidos</b>
            <Button primary disabled={!d.c.length} onClick={() => open()}>
              Nuevo pedido
            </Button>
          </div>
          {orders.map((v) => {
            const text =
              d.c.find((x) => x.id === v.cid)?.n +
              " · " +
              v.items.map((i) => d.p[i.pid].n + " × " + i.qty).join(", ") +
              " · " +
              (total(v) === null ? "Sin precio completo" : money(total(v)!));
            return (
              <div key={v.id} className="card p-5 stack">
                <div className="row">
                  <b>
                    Pedido #{v.id} · {format(v.date)}
                  </b>
                  <Badge text={v.delivery} />
                </div>
                <p>{text}</p>
                <small>
                  Pago {v.pay} · Entrega {v.due ? format(v.due) : "sin fecha"}
                </small>
                <div className="row flex-wrap">
                  <Share text={text + " · " + v.pay + " · " + v.delivery} />
                  <Button onClick={() => open(v)}>Pago y entrega</Button>
                </div>
              </div>
            );
          })}
        </>
      )}
    </section>
  );
}
