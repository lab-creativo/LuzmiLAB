import { useState } from "react";
import { Form, Field, Modal, type Close } from "./ui";
import { format, today, type Data, type Save, type Visit } from "../types";
export function SampleModal({
  d,
  v,
  sample,
  save,
  close,
}: {
  d: Data;
  v: Visit;
  sample: boolean;
  save: Save;
  close: Close;
}) {
  const available = d.lots
    .filter((i) => i.owner === d.me && i.qty && i.expiry >= today())
    .sort((a, b) => a.expiry.localeCompare(b.expiry));
  const [lot, set] = useState(sample ? String(available[0]?.id || "") : "");
  const current = available.find((i) => String(i.id) === lot);
  return (
    <Modal
      title={sample ? "Entregar muestra" : "Registrar visita"}
      close={close}
    >
      {sample && !available.length ? (
        <p>
          No hay lotes vigentes con stock en tu maletín. Solicita una reposición
          al administrador.
        </p>
      ) : (
        <Form
          onSave={(a) => save("finish", { ...a, id: v.id })}
          submit={lot ? "Confirmar entrega y visita" : "Completar visita"}
        >
          <Field
            label="Persona que atendió"
            name="person"
            defaultValue={v.person || d.c.find((x) => x.id === v.cid)?.h}
          />
          <label>
            Producto y lote
            <select
              name="lot"
              value={lot}
              onChange={(e) => set(e.target.value)}
            >
              {!sample && <option value="">Sin entrega de muestra</option>}
              {available.map((l) => (
                <option value={l.id} key={l.id}>
                  {d.p[l.pid].n} · {l.code} · {l.qty} uds.
                </option>
              ))}
            </select>
          </label>
          {current && (
            <>
              <small>
                Vence el {format(current.expiry)} · Disponible {current.qty}
              </small>
              <Field
                label="Cantidad"
                key={lot}
                name="qty"
                type="number"
                defaultValue={1}
                required
                min={1}
                max={current.qty}
              />
            </>
          )}
          <label>
            Opinión y observaciones
            <textarea name="note" defaultValue={v.note} />
          </label>
          <Field
            label="Próximo seguimiento"
            name="next"
            type="date"
            min={today()}
          />
        </Form>
      )}
    </Modal>
  );
}
