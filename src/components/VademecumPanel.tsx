import { useState } from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import { Finder, Button } from "./ui";
import { type Data, normalize, photo, today, format } from "../types";
import { description, units } from "../products";
import { demo } from "../api";
export function VademecumPanel({
  d,
  full = false,
  more,
  edit,
}: {
  d: Data;
  full?: boolean;
  more: () => void;
  edit: (id: string) => void;
}) {
  const [q, set] = useState(""),
    [stockOnly, stock] = useState(false);
  const lots = d.lots.filter((i) => i.owner === d.me);
  const items = Object.entries(d.p)
    .map(([id, p]) => {
      const batches = lots.filter((i) => i.pid === id),
        qty = batches
          .filter((i) => i.expiry >= today())
          .reduce((a, b) => a + b.qty, 0);
      return { id, p, batches, qty };
    })
    .filter(
      ({ id, p, batches, qty }) =>
        (!stockOnly || qty) &&
        normalize(
          [p.n, p.cat, description[id], ...batches.map((b) => b.code)].join(
            " ",
          ),
        ).includes(normalize(q)),
    )
    .sort((a, b) => Number(!!b.qty) - Number(!!a.qty));
  return (
    <section className="card p-5 lg:max-xl:p-3 lg:sticky lg:top-5">
      <div className="row mb-4">
        <h2>{full ? "Vademécum y muestras" : "Vademécum"}</h2>
        <BookOpen size={20} className="text-slate-400" />
      </div>
      <Finder q={q} set={set} hint="Buscar producto, ingrediente o lote" />
      <div className="row mt-4">
        <small>{items.length} productos</small>
        <label className="flex items-center text-xs text-slate-600">
          <input
            type="checkbox"
            className="w-4 min-h-4 accent-slate-700"
            checked={stockOnly}
            onChange={(e) => stock(e.target.checked)}
          />
          Con stock
        </label>
      </div>
      <div className={full ? "grid md:grid-cols-2 xl:grid-cols-3 gap-x-6" : ""}>
        {items.slice(0, full ? undefined : 5).map(({ id, p, batches, qty }) => (
          <div
            key={id}
            className="flex gap-3 border-b border-slate-100 py-4 items-start"
          >
            <img
              className="w-11 h-[68px] object-contain mt-1"
              src={photo(id)}
              alt={p.n}
            />
            <div className="flex-1 min-w-0">
              <div className="row items-start flex-wrap">
                <h3>{p.n}</h3>
                <span
                  className={
                    "shrink-0 text-[11px] font-semibold px-2 py-1 rounded-full " +
                    (qty
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-500")
                  }
                >
                  {qty} uds.
                </span>
              </div>
              <small className="block mt-1">
                {p.cat}
                {units[id] ? " · " + units[id] + " por envase" : ""}
                {p.price ? " · S/ " + p.price : ""}
              </small>
              <p className="text-xs leading-5 text-slate-500 my-1">
                {description[id]}
              </p>
              {batches.map((l) => (
                <div key={l.id} className="text-xs text-slate-600 font-medium">
                  Lote {l.code}
                  {full && " · " + l.qty + " uds. · " + format(l.expiry)}
                  {l.expiry < today() ? " · Vencido" : ""}
                </div>
              ))}
              {full && (
                <div className="flex gap-4 mt-3">
                  {!demo && import.meta.env.HAS_PDF && (
                    <a
                      className="underline"
                      href={"/api/pdf#page=" + id}
                      target="_blank"
                    >
                      Ficha PDF
                    </a>
                  )}
                  {d.me === "0" && (
                    <button className="underline" onClick={() => edit(id)}>
                      Precio
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      {!items.length && <p className="py-5">Sin coincidencias</p>}
      {!full && (
        <Button className="w-full mt-4" onClick={more}>
          Ver catálogo completo <ArrowRight size={16} />
        </Button>
      )}
    </section>
  );
}
