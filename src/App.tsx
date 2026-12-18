import { useState, useEffect } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  LogOut,
  Plus,
  RefreshCw,
} from "lucide-react";
import { type Data, type Save, type Visit, today, done, format } from "./types";
import { demo, request } from "./api";
import { Sidebar, titles } from "./components/Sidebar";
import { Button, Brand, Modal, Form, Field } from "./components/ui";
import { ThemeSwitch } from "./components/ThemeSwitch";
import { Login } from "./components/Login";
import { VisitCard } from "./components/VisitCard";
import { KpiCards } from "./components/KpiCards";
import { VademecumPanel } from "./components/VademecumPanel";
import { SampleModal } from "./components/SampleModal";
import { Administration } from "./components/Administration";
import { Directory, Schedule } from "./components/Directory";
import { Orders, Purchase } from "./components/Orders";
export default function App() {
  const [d, set] = useState<Data | null>(),
    [page, nav] = useState(0),
    [day, date] = useState(today()),
    [mode, modal] = useState(""),
    [id, select] = useState(0),
    [err, error] = useState(""),
    [online, net] = useState(navigator.onLine),
    [filter, show] = useState("Todas");
  function close() {
    modal("");
  }
  function open(m: string, i = 0) {
    select(i);
    modal(m);
  }
  function go(i: number) {
    nav(i);
    close();
    scrollTo(0, 0);
  }
  const save: Save = async (op, a) => {
    const data = await request(op, a);
    set(data);
    error("");
    close();
    if (op === "logout" || op === "login") {
      date(today());
      go(0);
      show("Todas");
    }
    if (op === "schedule") {
      date(String(a.date));
      show("Todas");
      go(0);
    }
    if (op === "finish") {
      show("Todas");
    }
  };
  function refresh() {
    request("data")
      .then((x) => {
        set(x);
        error("");
      })
      .catch(() => error("Sin conexión al servidor. Pulsa para reintentar."));
  }
  useEffect(() => {
    const end = () => {
      set(null);
      close();
      nav(0);
    };
    const validate = () => {
      if (document.visibilityState === "visible") refresh();
    };
    window.addEventListener("session-ended", end);
    document.addEventListener("visibilitychange", validate);
    refresh();
    const sync = () => net(navigator.onLine);
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("session-ended", end);
      document.removeEventListener("visibilitychange", validate);
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);
  if (d === undefined)
    return (
      <button className="p-8" onClick={refresh}>
        {err || "Cargando agenda…"}
      </button>
    );
  if (!d) return <Login save={save} />;
  const hour = Number(
    new Intl.DateTimeFormat("es-PE", {
      hour: "2-digit",
      hourCycle: "h23",
      timeZone: "America/Lima",
    }).format(new Date()),
  );
  const greeting =
    hour < 12 ? "Buenos días" : hour < 19 ? "Buenas tardes" : "Buenas noches";
  const v = d.v.find((x) => x.id === id),
    visits = d.v
      .filter(
        (x) =>
          x.date === day &&
          (filter === "Todas" || (x.state || "Completada") === filter),
      )
      .sort(
        (a, b) =>
          Number(done(a)) - Number(done(b)) ||
          (a.time || "").localeCompare(b.time || ""),
      );
  const shift = (i: number) => {
    const t = new Date(day + "T12:00Z");
    t.setUTCDate(t.getUTCDate() + i);
    date(t.toISOString().slice(0, 10));
  };
  const run = (op: string, a = {}) =>
    save(op, a).catch((e) => error(e.message));
  const logout = () => run("logout");
  return (
    <>
      <Sidebar d={d} page={page} go={go} logout={logout} />
      <main className="lg:ml-64">
        <div className="mx-auto max-w-[1550px] px-4 sm:px-6 xl:px-9 pt-3 lg:pt-8 pb-28 lg:pb-12 grid gap-4 md:gap-6">
          <div className="row lg:hidden">
            <Brand />
            <div className="ml-auto">
              <ThemeSwitch />
            </div>
            <button className="p-3" aria-label="Cerrar sesión" onClick={logout}>
              <LogOut size={18} />
            </button>
          </div>
          <header className="row flex-wrap gap-2 md:gap-4">
            <div>
              <h1 className="text-[24px] sm:text-[28px]">
                {page
                  ? titles[page]
                  : greeting + ", " + d.u[d.me].n.split(" ")[0]}
              </h1>
              <p className="mt-1 text-slate-500 first-letter:uppercase">
                {new Date().toLocaleDateString("es-PE", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  timeZone: "America/Lima",
                })}
              </p>
            </div>
            <div className="row gap-3 w-full sm:w-auto">
              <div className="hidden lg:block">
                <ThemeSwitch />
              </div>
              <button
                className="flex items-center gap-2 text-slate-500 text-xs min-h-11"
                onClick={refresh}
                title="Actualizar datos"
              >
                {online ? (
                  <CheckCircle2 className="text-emerald-600" size={18} />
                ) : (
                  <RefreshCw size={16} />
                )}
                {demo
                  ? "Agenda simulada"
                  : !online || err
                    ? "Reconectar"
                    : "Sincronizado"}
              </button>
              <Button primary onClick={() => open("schedule")}>
                <Plus size={17} />
                Nueva visita
              </Button>
            </div>
          </header>
          {err && (
            <button onClick={refresh} className="text-red-700">
              {err}
            </button>
          )}
          {!page && (
            <>
              <KpiCards d={d} />
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <section className="lg:col-span-8 grid gap-4 min-w-0">
                  <div className="row flex-wrap">
                    <h2 className="text-xl">
                      {day === today() ? "Visitas de hoy" : "Agenda de visitas"}
                    </h2>
                    <div className="flex items-center border rounded-lg bg-white shadow-sm">
                      <button
                        aria-label="Día anterior"
                        onClick={() => shift(-1)}
                        className="p-3"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        className="flex gap-2 items-center text-[13px] font-medium"
                        onClick={() => date(today())}
                      >
                        <CalendarDays size={16} />
                        {day === today() ? "Hoy" : format(day)}
                      </button>
                      <button
                        aria-label="Día siguiente"
                        onClick={() => shift(1)}
                        className="p-3"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-1 sm:gap-2 flex-wrap">
                    {["Todas", "Pendiente", "En ruta", "Completada"].map(
                      (s) => (
                        <button
                          key={s}
                          onClick={() => show(s)}
                          className={
                            "px-2.5 sm:px-3 py-2 rounded-lg font-medium text-xs " +
                            (filter === s
                              ? "bg-teal-700 text-white"
                              : "bg-white border text-slate-600")
                          }
                        >
                          {s}
                        </button>
                      ),
                    )}
                  </div>
                  {visits.map((x) => (
                    <VisitCard
                      key={x.id}
                      v={x}
                      x={d.c.find((i) => i.id === x.cid)!}
                      route={() => run("route", { id: x.id })}
                      open={(m) => open(m, x.id)}
                    />
                  ))}
                  {!visits.length && (
                    <div className="card p-6">
                      Sin visitas para esta selección.
                    </div>
                  )}
                  {d.v
                    .filter((x) => x.next === day)
                    .map((x) => (
                      <div className="card p-4 row" key={x.id}>
                        Seguimiento · {d.c.find((c) => c.id === x.cid)?.n}
                        <Button onClick={() => open("schedule", x.cid)}>
                          Programar
                        </Button>
                      </div>
                    ))}
                </section>
                <div className="lg:col-span-4 min-w-0">
                  <VademecumPanel d={d} more={() => go(2)} edit={() => {}} />
                </div>
              </div>
            </>
          )}
          {page === 1 && (
            <Directory
              d={d}
              save={save}
              schedule={(i) => open("schedule", i)}
            />
          )}
          {page === 2 && (
            <VademecumPanel
              full
              d={d}
              more={() => go(2)}
              edit={(k) => open("price", +k)}
            />
          )}
          {(page === 3 || page === 4) && (
            <Orders
              key={page}
              d={d}
              report={page === 4}
              open={(x) => open("order", x?.id)}
            />
          )}
          {page === 5 && d.me === "0" && <Administration d={d} save={save} />}
        </div>
      </main>
      {mode === "schedule" && (
        <Schedule d={d} day={day} id={id} save={save} close={close} />
      )}
      {v && ["sample", "finish"].includes(mode) && (
        <SampleModal
          d={d}
          v={v}
          sample={mode === "sample"}
          save={save}
          close={close}
        />
      )}
      {["purchase", "order"].includes(mode) && (
        <Purchase d={d} v={v} save={save} close={close} />
      )}
      {mode === "price" && (
        <Modal close={close} title={d.p[id].n}>
          <Form onSave={(a) => save("price", { id: String(id), ...a })}>
            <Field
              label="Precio unitario en soles"
              type="number"
              name="price"
              min="0.01"
              step="0.01"
              defaultValue={d.p[id].price}
            />
            <small>
              Déjalo vacío para retirar el precio. Solo afecta pedidos nuevos.
            </small>
          </Form>
        </Modal>
      )}
    </>
  );
}
