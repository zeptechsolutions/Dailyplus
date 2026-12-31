import { useState, useEffect } from "react";
import { api } from "../service/api";
import { BellRing } from "lucide-react";
const labels = {
  habits: "Hábitos y snacks · a su hora",
  reminders: "Recordatorios de la agenda",
  water: "Agua · cada 2 h de 8 AM a 8 PM",
  study: "Estudio pendiente · 6 PM",
  summary: "Resumen · 7 AM y 9 PM",
  goals: "Vencimientos · 5 PM",
  streak: "Hábitos pendientes · 8 PM",
  quiet: "Silencio · 10 PM a 6 AM",
};
const supported = () =>
  window.isSecureContext &&
  "serviceWorker" in navigator &&
  "PushManager" in window &&
  "Notification" in window;
export async function disconnect() {
  if (!supported()) return;
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager?.getSubscription();
  if (sub) {
    try {
      await api("/push", "DELETE", { endpoint: sub.endpoint });
    } finally {
      await sub.unsubscribe();
    }
  }
}
export default function Push() {
  const [key, setKey] = useState(""),
    [prefs, setPrefs] = useState({}),
    [sub, setSub] = useState(null),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const ios =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const install =
    ios &&
    !navigator.standalone &&
    !matchMedia("(display-mode: standalone)").matches;
  async function run(fn) {
    setBusy(true);
    setMessage("");
    try {
      await fn();
    } catch (e) {
      setMessage(
        e.name === "NotAllowedError"
          ? "Revisa el permiso de notificaciones en Ajustes."
          : e.message,
      );
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    if (!install && supported())
      run(async () => {
        const config = await api("/push");
        setKey(config.key);
        setPrefs(config.defaults);
        if (!config.key)
          setMessage("Configura las claves VAPID en el backend.");
        const reg = await navigator.serviceWorker.getRegistration();
        const existing = await reg?.pushManager?.getSubscription();
        if (existing) {
          const status = await api("/push/status", "POST", {
            endpoint: existing.endpoint,
          });
          if (status.active) {
            setSub(existing);
            setPrefs(status.prefs);
          }
        }
      });
  }, []);
  async function save(s, options) {
    const result = await api("/push", "PUT", { ...s.toJSON(), prefs: options });
    setSub(s);
    setPrefs(result.prefs);
  }
  async function enable() {
    const permission = await Notification.requestPermission();
    if (permission !== "granted")
      throw Error(
        "Permite las notificaciones desde los ajustes del dispositivo.",
      );
    const reg = await navigator.serviceWorker.register("/sw.js");
    await navigator.serviceWorker.ready;
    const old = await reg.pushManager.getSubscription();
    if (old) await old.unsubscribe();
    const bytes = Uint8Array.from(
      atob(key.replace(/-/g, "+").replace(/_/g, "/")),
      (c) => c.charCodeAt(0),
    );
    const s = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: bytes,
    });
    try {
      await save(s, prefs);
    } catch (e) {
      await s.unsubscribe();
      throw e;
    }
  }
  return (
    <section className="panel alerts">
      <h2>
        <BellRing size={20} /> Notificaciones
      </h2>
      {install ? (
        <p>
          En Safari, toca Compartir → Añadir a pantalla de inicio. Abre Dayli+
          desde su icono.
        </p>
      ) : !supported() ? (
        <p>Abre la app mediante HTTPS en un dispositivo compatible.</p>
      ) : (
        <>
          <small>
            {sub
              ? "Activas en este dispositivo"
              : "Desactivadas en este dispositivo"}
          </small>
          {sub ? (
            <>
              <fieldset disabled={busy}>
                {Object.entries(labels).map(([k, label]) => (
                  <label key={k}>
                    {label}
                    <input
                      type="checkbox"
                      role="switch"
                      checked={!!prefs[k]}
                      onChange={() =>
                        run(() => save(sub, { ...prefs, [k]: !prefs[k] }))
                      }
                    />
                  </label>
                ))}
              </fieldset>
              <button
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    await api("/push/test", "POST", { endpoint: sub.endpoint });
                    setMessage("Prueba enviada al servicio push.");
                  })
                }
              >
                Enviar prueba
              </button>
              <button
                className="secondary"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    await disconnect();
                    setSub(null);
                  })
                }
              >
                Desactivar en este dispositivo
              </button>
            </>
          ) : (
            <button disabled={!key || busy} onClick={() => run(enable)}>
              Activar notificaciones
            </button>
          )}
          <small role="status">{busy ? "Procesando…" : message}</small>
        </>
      )}
    </section>
  );
}
