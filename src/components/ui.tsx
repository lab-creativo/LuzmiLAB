import {
  useState,
  useEffect,
  useRef,
  type ReactNode,
  type ComponentProps,
} from "react";
import { X, Search, Plus } from "lucide-react";
export function Brand() {
  return (
    <div className="flex items-center gap-2.5 text-[22px] font-bold tracking-tight">
      <span className="grid h-9 w-9 place-items-center rounded-[11px] bg-teal-700 text-white">
        <Plus size={28} strokeWidth={5} />
      </span>
      LuzmiLAB
    </div>
  );
}
export function Button({
  primary,
  className = "",
  ...p
}: ComponentProps<"button"> & { primary?: boolean }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-lg min-h-11 lg:min-h-10 px-3.5 text-[13px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed shadow-sm ${primary ? "text-white bg-teal-700 hover:bg-teal-800" : "bg-white border border-slate-200 hover:bg-slate-50 text-slate-700"} ${className}`}
      {...p}
    />
  );
}
export function Badge({ text }: { text: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium border rounded-full px-2.5 py-1 whitespace-nowrap ${["Completada", "Entregada", "Entregado", "Pagado"].includes(text) ? "bg-emerald-50 text-emerald-700 border-emerald-200" : text === "En ruta" ? "bg-sky-50 text-sky-700 border-sky-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {text}
    </span>
  );
}
export function Finder({
  q,
  set,
  hint,
}: {
  q: string;
  set: (s: string) => void;
  hint: string;
}) {
  return (
    <div className="relative">
      <Search size={17} className="absolute left-3.5 top-3.5 text-slate-400" />
      <input
        type="search"
        aria-label={hint}
        className="pl-10"
        value={q}
        placeholder={hint}
        onChange={(e) => set(e.target.value)}
      />
    </div>
  );
}
export function Form({
  children,
  onSave,
  submit = "Guardar",
}: {
  children: ReactNode;
  onSave: (a: Record<string, string>) => Promise<void>;
  submit?: string;
}) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <form
      className="stack"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        try {
          await onSave(
            Object.fromEntries(new FormData(e.currentTarget)) as Record<
              string,
              string
            >,
          );
        } catch (e) {
          setError((e as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      {children}
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      <Button primary disabled={busy} type="submit">
        {busy ? "Guardando…" : submit}
      </Button>
    </form>
  );
}
export type Close = () => void;
export function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: Close;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      className="rounded-2xl w-[min(95vw,500px)] max-h-[92dvh] p-5 md:p-6 text-slate-900 shadow-xl"
    >
      <div className="row mb-5">
        <h2>{title}</h2>
        <button className="p-2" aria-label="Cerrar" onClick={close}>
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Field({
  label,
  ...p
}: ComponentProps<"input"> & { label: string }) {
  return (
    <label>
      {label}
      <input {...p} />
    </label>
  );
}
export const initials = (s: string) =>
  s
    .replace(/^Dra?\. /, "")
    .split(" ")
    .slice(0, 2)
    .map((x) => x[0])
    .join("")
    .toUpperCase();
