import { useState } from "react";
import { type Data, type Save, today, format } from "../types";
import { Button, Field, Form, Modal } from "./ui";
export function Administration({ d, save }: { d: Data; save: Save }) {
  const [mode, set] = useState(""),
    [id, select] = useState("");
  function open(m: string, i = "") {
    set(m);
    select(i);
  }
  const user = d.u[id];
  return (
    <section className="stack">
      <div className="card p-5">
        <h2>Usuarios</h2>
        {["0", "1", "2", "3"].map((k) => (
          <div className="row py-3 border-b last:border-0" key={k}>
            <div>
              <h3>{d.u[k]?.n || "Representante " + k}</h3>
              <small>
                {k === "0" ? "Administrador" : "Representante"} ·{" "}
                {d.u[k]
                  ? d.u[k].active
                    ? d.u[k].login
                    : "Inactivo"
                  : "Disponible"}
              </small>
            </div>
            <Button onClick={() => open("Usuario", k)}>
              {d.u[k] ? "Editar" : "Crear usuario"}
            </Button>
          </div>
        ))}
      </div>
      <div className="card p-5">
        <div className="row mb-4">
          <h2>Inventario de muestras</h2>
          <Button primary onClick={() => open("Ingresar lote")}>
            Ingresar lote
          </Button>
        </div>
        {d.lots.map((l) => (
          <div className="row border-t py-3" key={l.id}>
            <div>
              <b>
                {d.p[l.pid].n} · {l.code}
              </b>
              <p>
                <small>
                  {d.u[l.owner].n} · {l.expiry < today() ? "Vencido" : "Vence"}{" "}
                  {format(l.expiry)}
                </small>
              </p>
            </div>
            {l.qty} uds.
          </div>
        ))}
      </div>
      <div className="card p-5">
        <div className="row mb-4">
          <h2>Zonas</h2>
          <Button primary onClick={() => open("Zona")}>
            Nueva zona
          </Button>
        </div>
        {Object.entries(d.zones).map(([z, k]) => (
          <div className="row py-3 border-t" key={z}>
            <div>
              <h3>{z}</h3>
              <small>
                {d.u[k]?.n || "Sin asignar"} ·{" "}
                {d.c.filter((x) => x.z === z).length} locales
              </small>
            </div>
            <Button onClick={() => open("Zona", z)}>Asignar</Button>
          </div>
        ))}
      </div>
      {mode && (
        <Modal title={mode} close={() => set("")}>
          <Form
            onSave={async (a) => {
              await save(
                mode === "Usuario"
                  ? "user"
                  : mode === "Zona"
                    ? "assign"
                    : "lot",
                { id, ...a },
              );
              set("");
            }}
          >
            {mode === "Usuario" ? (
              <>
                <Field
                  label="Nombre"
                  name="n"
                  required
                  defaultValue={user?.n}
                />
                <Field
                  name="login"
                  label="Usuario"
                  required
                  defaultValue={user?.login}
                  autoComplete="off"
                />
                <Field
                  type="password"
                  autoComplete="new-password"
                  label={
                    user
                      ? "Nueva contraseña opcional"
                      : "Contraseña (mínimo 10 caracteres)"
                  }
                  required={!user}
                  minLength={10}
                  name="pw"
                />
                {id !== "0" && (
                  <label>
                    Activo
                    <select
                      name="active"
                      defaultValue={user?.active === false ? "No" : "Sí"}
                    >
                      <option>Sí</option>
                      <option>No</option>
                    </select>
                  </label>
                )}
              </>
            ) : (
              <>
                {mode === "Zona" ? (
                  <>
                    <Field
                      label="Zona"
                      name="z"
                      defaultValue={id}
                      readOnly={!!id}
                      required
                    />
                    <small>
                      La asignación incluye todo el historial y los locales de
                      la zona.
                    </small>
                  </>
                ) : (
                  <>
                    <label>
                      Producto
                      <select name="pid">
                        {Object.entries(d.p).map(([k, p]) => (
                          <option key={k} value={k}>
                            {p.n}
                          </option>
                        ))}
                      </select>
                    </label>
                    <Field label="Código de lote" name="code" required />
                    <Field
                      name="expiry"
                      type="date"
                      min={today()}
                      label="Vencimiento"
                      required
                    />
                    <Field
                      label="Unidades a añadir"
                      name="qty"
                      type="number"
                      min={1}
                      max={99999}
                      required
                    />
                  </>
                )}
                <label>
                  Responsable
                  <select name="owner" defaultValue={d.zones[id]}>
                    {mode === "Zona" && <option value="">Sin asignar</option>}
                    {Object.entries(d.u)
                      .filter(
                        ([k, u]) => u.active && (mode !== "Zona" || k !== "0"),
                      )
                      .map(([k, u]) => (
                        <option key={k} value={k}>
                          {u.n}
                        </option>
                      ))}
                  </select>
                </label>
              </>
            )}
          </Form>
        </Modal>
      )}
    </section>
  );
}
