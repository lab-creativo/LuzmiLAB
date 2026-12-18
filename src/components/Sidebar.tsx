import {
  CalendarDays,
  Store,
  BriefcaseMedical,
  ShoppingBag,
  ChartNoAxesCombined,
  Settings,
  LogOut,
} from "lucide-react";
import { Brand, initials } from "./ui";
import type { Data } from "../types";
export const titles = [
  "Agenda del día",
  "Farmacias y boticas",
  "Vademécum y muestras",
  "Pedidos",
  "Reportes",
  "Administración",
];
export function Sidebar({
  d,
  page,
  go,
  logout,
}: {
  d: Data;
  page: number;
  go: (i: number) => void;
  logout: () => void;
}) {
  const name = d.u[d.me].n;
  return (
    <aside className="fixed z-20 inset-x-0 bottom-0 flex items-center bg-white border-t border-slate-200 pb-[env(safe-area-inset-bottom)] lg:inset-y-0 lg:right-auto lg:w-64 lg:flex-col lg:border-t-0 lg:border-r lg:px-4 lg:py-7">
      <div className="hidden lg:block self-start px-3 mb-12">
        <Brand />
      </div>
      <nav className="flex w-full lg:flex-col lg:gap-1.5">
        {[
          CalendarDays,
          Store,
          BriefcaseMedical,
          ShoppingBag,
          ChartNoAxesCombined,
          Settings,
        ].map((Icon, i) =>
          i === 5 && d.me !== "0" ? null : (
            <button
              key={i}
              aria-current={page === i ? "page" : undefined}
              onClick={() => go(i)}
              className={`flex flex-1 items-center flex-col gap-1 lg:flex-row lg:gap-3 lg:px-3 min-h-[60px] lg:min-h-12 justify-center lg:justify-start font-medium lg:rounded-lg ${page === i ? "bg-teal-50 text-teal-700 font-semibold" : "text-slate-600 hover:bg-slate-50"}`}
            >
              <Icon size={19} />
              <span className="hidden lg:block text-[13px]">{titles[i]}</span>
              <span className="lg:hidden text-[10px]">
                {
                  [
                    "Agenda",
                    "Locales",
                    "Muestras",
                    "Pedidos",
                    "Reportes",
                    "Admin",
                  ][i]
                }
              </span>
            </button>
          ),
        )}
      </nav>
      <div className="hidden lg:flex items-center gap-2.5 w-full border-t pt-6 px-1 mt-auto">
        <span className="rounded-full bg-slate-100 font-semibold p-2.5">
          {initials(name)}
        </span>
        <div className="flex-1 min-w-0">
          <h3 className="truncate">{name}</h3>
          <small>{d.me === "0" ? "Administrador" : "Representante"}</small>
        </div>
        <button
          aria-label="Cerrar sesión"
          onClick={logout}
          className="p-2 text-slate-500"
        >
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
}
