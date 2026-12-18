import {
  MapPin,
  PackageOpen,
  ClipboardCheck,
  UserRound,
  Navigation,
} from "lucide-react";
import { Badge, Button, initials } from "./ui";
import { done, today, type Visit, type Client } from "../types";
export const maps = (x: Client) =>
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(x.gps || x.a + ", " + x.z + ", La Libertad, Perú");
export function VisitCard({
  v,
  x,
  open,
  route,
}: {
  v: Visit;
  x: Client;
  open: (mode: string) => void;
  route: () => void;
}) {
  const h = Number(v.time?.slice(0, 2)),
    name = x.n;
  return (
    <article className="card p-4 md:p-5">
      <div className="row mb-2 sm:mb-4">
        <div className="flex items-center gap-2 text-[15px] font-semibold">
          {v.time
            ? String(h % 12 || 12).padStart(2, "0") +
              v.time.slice(2) +
              (h >= 12 ? " PM" : " AM")
            : "Sin hora"}
        </div>
        <div className="flex gap-2 items-center">
          {v.state === "Pendiente" && (
            <button
              className="text-slate-500 hover:bg-slate-100 p-2 rounded-lg"
              title="Marcar en ruta"
              aria-label="Marcar en ruta"
              onClick={route}
            >
              <Navigation size={16} />
            </button>
          )}
          <Badge text={v.state || "Completada"} />
        </div>
      </div>
      <div className="flex gap-3 items-start">
        <span
          className={
            "grid place-items-center shrink-0 size-11 rounded-full font-semibold " +
            [
              "bg-indigo-50 text-indigo-700",
              "bg-sky-50 text-sky-700",
              "bg-orange-50 text-orange-700",
            ][(x.id - 1) % 3]
          }
        >
          {initials(name)}
        </span>
        <div className="min-w-0">
          <h3 className="text-base">{name}</h3>
          <p className="text-slate-500 text-[13px]">{x.status}</p>
          <div className="flex gap-2 items-center text-[13px] mt-3 text-slate-700">
            <UserRound size={15} className="shrink-0 text-slate-400" />
            {v.person || x.h || "Encargado por confirmar"}
          </div>
          <a
            className="flex gap-2 items-center text-[13px] text-slate-500 mt-1.5 hover:underline"
            href={maps(x)}
            target="_blank"
            rel="noreferrer"
          >
            <MapPin size={15} className="shrink-0" />
            {x.a}, {x.z}
          </a>
          {v.note && <p className="mt-2 break-words">{v.note}</p>}
          {v.sample && (
            <small>
              Muestra · {v.sample.code} × {v.sample.qty}
            </small>
          )}
        </div>
      </div>
      <div className="flex flex-wrap mt-3 pt-3 sm:mt-5 sm:pt-4 gap-2.5 border-t border-slate-100">
        {done(v) ? (
          <Button onClick={() => open(v.items.length ? "order" : "purchase")}>
            {v.items.length ? "Ver pedido" : "Añadir pedido"}
          </Button>
        ) : v.date > today() ? (
          <small>Programada para una fecha futura</small>
        ) : (
          <>
            <Button
              className="flex-1 !px-2 !text-xs sm:!text-[13px]"
              onClick={() => open("sample")}
            >
              <PackageOpen size={16} />
              Entregar muestra
            </Button>
            <Button
              primary
              className="flex-1 !px-2 !text-xs sm:!text-[13px]"
              onClick={() => open("finish")}
            >
              <ClipboardCheck size={16} />
              Registrar visita
            </Button>
          </>
        )}
      </div>
    </article>
  );
}
