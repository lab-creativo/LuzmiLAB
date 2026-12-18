import { ThemeSwitch } from "./ThemeSwitch";
import { Form, Field, Brand } from "./ui";
import type { Save } from "../types";
export function Login({ save }: { save: Save }) {
  return (
    <main className="min-h-dvh grid place-items-center p-5">
      <section className="card w-full max-w-sm p-7 stack">
        <div className="row">
          <Brand />
          <ThemeSwitch />
        </div>
        <h1 className="text-xl mt-4">Acceso al equipo</h1>
        <Form submit="Iniciar sesión" onSave={(a) => save("login", a)}>
          <Field
            required
            label="Usuario"
            name="login"
            autoComplete="username"
          />
          <Field
            required
            type="password"
            name="pw"
            label="Contraseña"
            autoComplete="current-password"
          />
        </Form>
      </section>
    </main>
  );
}
