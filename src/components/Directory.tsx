import { businessTypes, businessType, byPriority } from "../types";
import { demo } from "../api";
import { useState } from "react";
import { Button, Field, Finder, Modal, Form, type Close } from "./ui";
import {
  type Client,
  type Data,
  type Save,
  normalize,
  format,
  done,
  today,
} from "../types";
import { maps } from "./VisitCard";
export function Directory({
  d,
  save,
  schedule,
}: {
  d: Data;
  save: Save;
  schedule: (id: number) => void;
}) {
  const [q, query] = useState(""),
    [z, zone] = useState(""),
    [n, count] = useState(""),
    [x, set] = useState<Partial<Client> | null>(null);
  const zones = Object.keys(d.zones);
  const [type, setType] = useState("");
  const rows = byPriority(d.c).filter(
    (c) =>
      (!type || businessType(c) === type) &&
      (!z || c.z === z) &&
      (!n || d.v.filter((v) => v.cid === c.id && done(v)).length === +n) &&
      normalize(Object.values(c).join(" ")).includes(normalize(q)),
  );
  return (
    <section className="stack">
      <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-3">
        <select
          aria-label="Tipo de local"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="">Todos los tipos</option>
          {businessTypes.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <Finder hint="Nombre, titular, teléfono…" q={q} set={query} />
        <select aria-label="Zona" onChange={(e) => zone(e.target.value)}>
          <option value="">Todas las zonas</option>
          {zones.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <input
          aria-label="Número de visitas"
          placeholder="N.º de visitas"
          type="number"
          min={0}
          onChange={(e) => count(e.target.value)}
        />
        <Button primary disabled={!zones.length} onClick={() => set({})}>
          Nuevo local
        </Button>
      </div>
      <small>
        {rows.length} locales{" "}
        {demo && "· Lista de las fotos. Visitas y pedidos simulados."}
        {!zones.length && "· Solicita una zona al administrador"}
      </small>
      {rows.map((c) => {
        const history = d.v.filter((v) => v.cid === c.id && done(v)).reverse();
        return (
          <article className="card p-5 stack" key={c.id}>
            <div>
              <h2>{c.n}</h2>
              <p>
                {[businessType(c), c.h, c.status].filter(Boolean).join(" · ")}
              </p>
              <a
                className="text-slate-600 underline"
                href={maps(c)}
                target="_blank"
                rel="noreferrer"
              >
                {c.a}, {c.z}
              </a>
            </div>
            <div className="flex gap-3 flex-wrap items-center">
              <Button onClick={() => set(c)}>Editar</Button>
              <Button primary onClick={() => schedule(c.id)}>
                Nueva visita
              </Button>
              {c.t && (
                <>
                  <a href={"tel:" + c.t}>{c.t}</a>
                  <a
                    className="underline"
                    target="_blank"
                    href={
                      "https://wa.me/" +
                      c.t.replace(/\D/g, "").replace(/^(\d{9})$/, "51$1")
                    }
                  >
                    WhatsApp
                  </a>
                </>
              )}
            </div>
            <details>
              <summary className="cursor-pointer">
                {history.length} visitas
              </summary>
              {history.map((v) => (
                <div key={v.id} className="py-3 border-t mt-2">
                  <b>
                    {format(v.date)} · {v.by} ·{" "}
                    {v.items.length ? "Con compra" : "Sin compra"}
                  </b>
                  <p>
                    {v.person} · {v.note}
                  </p>
                  {v.sample && (
                    <p>
                      {d.p[v.sample.pid].n} · {v.sample.code} × {v.sample.qty}
                    </p>
                  )}
                  {v.items.map((i, j) => (
                    <p key={j}>
                      {d.p[i.pid].n} × {i.qty}
                    </p>
                  ))}
                  {v.next && <small>Seguimiento {format(v.next)}</small>}
                </div>
              ))}
            </details>
          </article>
        );
      })}
      {x && (
        <Modal title="Ficha del establecimiento" close={() => set(null)}>
          <Form
            onSave={async (a) => {
              await save("client", { id: x.id || "", ...a });
              set(null);
            }}
          >
            <Field
              label="Nombre del establecimiento"
              name="n"
              defaultValue={x.n}
              required
            />
            <Field label="Titular o encargado" name="h" defaultValue={x.h} />
            <label>
              Tipo de local
              <select
                name="specialty"
                defaultValue={
                  x.specialty || (x.id ? businessType(x) : "Farmacia")
                }
              >
                {[
                  ...new Set([
                    ...businessTypes,
                    ...(x.specialty ? [x.specialty] : []),
                  ]),
                ].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <Field label="RUC o DNI" name="r" defaultValue={x.r} />
            <Field label="Teléfono" type="tel" name="t" defaultValue={x.t} />
            <label>
              Zona
              <select name="z" defaultValue={x.z}>
                {zones.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <Field label="Dirección" name="a" required defaultValue={x.a} />
            <Field label="Coordenadas GPS" name="gps" defaultValue={x.gps} />
            <Button
              onClick={(e) => {
                const input = e.currentTarget.form!.elements.namedItem(
                  "gps",
                ) as HTMLInputElement;
                navigator.geolocation.getCurrentPosition(
                  (p) =>
                    (input.value =
                      p.coords.latitude + "," + p.coords.longitude),
                  () =>
                    alert("Activa el GPS y permite el acceso a la ubicación."),
                );
              }}
            >
              Capturar ubicación
            </Button>
            <label>
              Relación
              <select name="status" defaultValue={x.status}>
                <option>Prospecto</option>
                <option>Cliente</option>
              </select>
            </label>
          </Form>
        </Modal>
      )}
    </section>
  );
}
export function Schedule({
  d,
  id,
  day,
  close,
  save,
}: {
  d: Data;
  id: number;
  day: string;
  close: Close;
  save: Save;
}) {
  const [cid, set] = useState(id || byPriority(d.c)[0]?.id);
  return (
    <Modal title="Nueva visita" close={close}>
      {!cid ? (
        <p>
          Primero registra un local en Farmacias y boticas o pide al
          administrador que te asigne una zona.
        </p>
      ) : (
        <Form submit="Programar visita" onSave={(a) => save("schedule", a)}>
          <label>
            Establecimiento
            <select
              name="cid"
              value={cid}
              onChange={(e) => set(+e.target.value)}
            >
              {byPriority(d.c).map((x) => (
                <option key={x.id} value={x.id}>
                  {x.n} · {x.a}
                </option>
              ))}
            </select>
          </label>
          <Field
            label="Encargado o persona a visitar"
            name="person"
            key={cid}
            defaultValue={d.c.find((x) => x.id === cid)?.h}
          />
          <div className="grid grid-cols-2 gap-3">
            <Field
              name="date"
              label="Fecha"
              type="date"
              required
              defaultValue={day || today()}
            />
            <Field name="time" label="Hora" type="time" required />
          </div>
          <label>
            Objetivo
            <textarea name="note" />
          </label>
        </Form>
      )}
    </Modal>
  );
}
