import { Moon, Sun } from "lucide-react";
import { useState } from "react";
const key = "luzmilab-theme";
function apply(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", dark ? "#0b1322" : "#0F766E");
}
let current = matchMedia("(prefers-color-scheme: dark)").matches;
try {
  const value = localStorage.getItem(key);
  if (value) current = value === "dark";
} catch {}
apply(current);
export function ThemeSwitch() {
  const [dark, setDark] = useState(current);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Modo oscuro"
      title={dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      className="inline-flex items-center min-h-11 shrink-0"
      onClick={() => {
        current = !dark;
        apply(current);
        setDark(current);
        try {
          localStorage.setItem(key, current ? "dark" : "light");
        } catch {}
      }}
    >
      <span className="flex rounded-full border border-slate-200 bg-slate-100 p-1 gap-1 text-slate-500">
        {[Sun, Moon].map((Icon, i) => (
          <span
            key={i}
            className={
              "p-1.5 rounded-full " +
              (i === Number(dark) ? "bg-white shadow-sm text-teal-700" : "")
            }
          >
            <Icon size={16} />
          </span>
        ))}
      </span>
    </button>
  );
}
