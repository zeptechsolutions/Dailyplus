import { useState } from "react";
import { api } from "../service/api";
import { Form, Field } from "../components/common";
import { Password } from "../components/Controls";
export default function Auth({ onLogin }) {
  const [register, change] = useState(false),
    [legacy, old] = useState(false);
  return (
    <main className="auth">
      <img className="wordmark" src="/dayli.webp" alt="Dayli+" />
      <section className="panel">
        <h1>{register ? "Crea tu cuenta" : "Iniciar sesión"}</h1>
        <Form
          key={String(register)}
          button={register ? "Crear cuenta" : "Entrar"}
          onSave={async (f) =>
            onLogin(
              await api(
                "/auth/" + (register ? "register" : "login"),
                "POST",
                f,
              ),
            )
          }
        >
          {register && (
            <Field label="Nombre" name="name" required maxLength={80} />
          )}
          <Field
            label="Correo"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
          <Password key={String(legacy)} legacy={legacy} newKey={register} />
          {!register && (
            <button
              type="button"
              className="plain"
              onClick={() => old(!legacy)}
            >
              {legacy
                ? "Usar 8 caracteres"
                : "Mi contraseña anterior tiene más de 8 caracteres"}
            </button>
          )}
        </Form>
        <button
          className="secondary"
          onClick={() => {
            change(!register);
            old(false);
          }}
        >
          {register ? "Ya tengo cuenta" : "Crear cuenta"}
        </button>
      </section>
    </main>
  );
}
