import React, { useEffect, useState } from "react";
import { api } from "../service/api";
export function useData(path) {
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setData(await api(path));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    let live = true;
    setData(null);
    setLoading(true);
    setError("");
    api(path)
      .then((x) => live && setData(x))
      .catch((e) => live && setError(e.message))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [path]);
  return { data, error, loading, load };
}
export function Panel({ title, children }) {
  const fold = /^(Nueva |Nuevo |Registrar sesión)/.test(title);
  return fold ? (
    <details className="panel fold">
      <summary>
        {title}
        <span aria-hidden="true">+</span>
      </summary>
      {children}
    </details>
  ) : (
    <section className="panel">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
export function State({ query, children }) {
  return (
    <>
      {query.error ? (
        <p role="alert" className="error">
          {query.error} <button onClick={query.load}>Reintentar</button>
        </p>
      ) : query.loading && !query.data ? (
        <div className="loading-state" role="status">
          <span className="spinner" /> Cargando…
        </div>
      ) : (
        children
      )}
    </>
  );
}
export function Progress({ value = 0 }) {
  return (
    <div
      className="progress"
      role="progressbar"
      aria-valuenow={Math.min(100, value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}
export function Form({ onSave, children, button = "Guardar" }) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [saved, setSaved] = useState(false);
  return (
    <form
      onChange={() => setSaved(false)}
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        setBusy(true);
        setSaved(false);
        setError("");
        try {
          await onSave(Object.fromEntries(new FormData(form)));
          form.reset();
          setSaved(true);
        } catch (e) {
          setError(e.message);
        } finally {
          setBusy(false);
        }
      }}
    >
      {children}
      {saved && (
        <p className="success" role="status">
          ✓ Guardado correctamente
        </p>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button disabled={busy}>{busy ? "Guardando…" : button}</button>
    </form>
  );
}
export function Field({ label, ...props }) {
  return (
    <label>
      {label}
      <input {...props} />
    </label>
  );
}
export function Days({ initial = [0, 1, 2, 3, 4, 5, 6] }) {
  return (
    <fieldset>
      <legend>Días</legend>
      <div className="days">
        {["D", "L", "M", "X", "J", "V", "S"].map((d, i) => (
          <label key={i}>
            <input
              type="checkbox"
              name={"day" + i}
              defaultChecked={initial.includes(i)}
            />
            {d}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
export const getDays = (f) =>
  Array.from({ length: 7 }, (_, i) => i).filter((i) => f["day" + i]);
export function Action({ onClick, children }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <span className="action">
      <button
        className="secondary"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError("");
          try {
            await onClick();
          } catch (e) {
            setError(e.message);
          } finally {
            setBusy(false);
          }
        }}
      >
        {children}
      </button>
      {error && (
        <small role="alert" className="error">
          {error}
        </small>
      )}
    </span>
  );
}
