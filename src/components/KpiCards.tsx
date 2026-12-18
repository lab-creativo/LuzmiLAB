import {
  CalendarCheck2,
  BriefcaseMedical,
  ShoppingBag,
  Users,
} from "lucide-react";
import { done, total, today, money, type Data } from "../types";
export function KpiCards({ d }: { d: Data }) {
  const now = today(),
    day = d.v.filter((v) => v.date === now),
    completed = day.filter(done).length,
    month = d.v.filter((v) => v.date.startsWith(now.slice(0, 7)) && done(v)),
    orders = month.filter((v) => v.items.length),
    count = new Set(month.map((v) => v.cid)).size,
    stock = d.lots
      .filter((l) => l.owner === d.me && l.expiry >= now)
      .reduce((s, l) => s + l.qty, 0);
  const covered = d.c.length ? Math.round((count / d.c.length) * 100) : 0;
  return (
    <section className="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-5">
      {[
        {
          name: "Visitas hoy",
          icon: CalendarCheck2,
          value: completed,
          unit: "/ " + day.length,
          color: "text-blue-600 bg-blue-50",
          percent: day.length ? (completed / day.length) * 100 : 0,
          sub: "completadas",
        },
        {
          name: "Muestras disponibles",
          icon: BriefcaseMedical,
          value: stock,
          unit: "uds.",
          color: "text-violet-600 bg-violet-50",
          sub: "En mi maletín",
        },
        {
          name: "Pedidos del mes",
          icon: ShoppingBag,
          value:
            orders.length && orders.every((o) => total(o) !== null)
              ? money(orders.reduce((s, v) => s + total(v)!, 0))
              : orders.length,
          color: "text-orange-600 bg-orange-50",
          sub: orders.some((o) => total(o) === null)
            ? "Incluye pedidos sin precio"
            : orders.length + " pedidos registrados",
        },
        {
          name: "Cobertura mensual",
          icon: Users,
          value: covered + "%",
          unit: "",
          color: "text-emerald-600 bg-emerald-50",
          sub: count + " de " + d.c.length + " locales",
        },
      ].map(({ name, icon: Icon, value, unit, color, percent, sub }) => (
        <div className="card p-3 md:p-5 flex flex-col" key={name}>
          <div className="row text-slate-600 text-xs md:text-[13px] font-medium">
            <span>{name}</span>
            <span className={"p-2 rounded-lg " + color}>
              <Icon size={18} />
            </span>
          </div>
          <h2 className="mt-1 md:mt-2 mb-1 text-2xl md:text-[28px] leading-7 sm:leading-9">
            {value}{" "}
            <span className="text-base text-slate-500 font-medium">{unit}</span>
          </h2>
          {percent !== undefined ? (
            <div className="flex gap-2 items-center mt-auto">
              <div className="bg-slate-100 h-1.5 flex-1 rounded-full">
                <div
                  className="bg-blue-500 rounded-full h-full"
                  style={{ width: percent + "%" }}
                />
              </div>
              <small className="hidden sm:block">{sub}</small>
            </div>
          ) : (
            <small className="mt-auto">{sub}</small>
          )}
        </div>
      ))}
    </section>
  );
}
