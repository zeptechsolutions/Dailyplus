import { useState } from "react";
import { Eye, EyeOff, Clock3, Check } from "lucide-react";
export const liters = (n) =>
  Number((n / 1000).toFixed(3)).toLocaleString("es-SV") + " L";
export const duration = (n) =>
  Math.floor(n / 60) + " h " + String(n % 60).padStart(2, "0") + " min";
export const clock = (t) =>
  t
    ? (+t.slice(0, 2) % 12 || 12) +
      t.slice(2, 5) +
      (+t.slice(0, 2) < 12 ? " AM" : " PM")
    : "Sin horario";
export function Password({
  newKey = false,
  legacy = false,
  name = "password",
  label = "Contraseña",
}) {
  const [show, set] = useState(false);
  return (
    <label>
      {label}
      <div className="secret">
        <input
          name={name}
          required
          autoComplete={newKey ? "new-password" : "current-password"}
          type={show ? "text" : "password"}
          minLength={legacy ? 1 : 8}
          maxLength={legacy ? undefined : 8}
          placeholder={legacy ? "Contraseña anterior" : "8 caracteres"}
        />
        <button
          type="button"
          aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
          onClick={() => set(!show)}
        >
          {show ? <EyeOff /> : <Eye />}
        </button>
      </div>
    </label>
  );
}
export function Duration({ name = "minutes", initial = 25, max = 1440 }) {
  const [n, set] = useState(initial);
  const h = Math.floor(n / 60),
    m = n % 60;
  return (
    <div className="duration">
      <input type="hidden" name={name} value={n} />
      <strong>{duration(n)}</strong>
      <div className="choices">
        {[15, 30, 45, 60, 90].map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={n === v}
            onClick={() => set(v)}
          >
            {v < 60 ? v + " min" : v === 60 ? "1 h" : "1½ h"}
          </button>
        ))}
      </div>
      {["Horas", "Minutos"].map((x, i) => (
        <label key={x}>
          {x} · {i ? m : h}
          <input
            type="range"
            min={0}
            max={i ? 59 : Math.max(12, h)}
            value={i ? m : h}
            onChange={(e) =>
              set(
                Math.max(
                  1,
                  Math.min(
                    max,
                    i
                      ? h * 60 + Number(e.target.value)
                      : Number(e.target.value) * 60 + m,
                  ),
                ),
              )
            }
          />
        </label>
      ))}
      <div className="choices">
        {["− 1 h", "− 1 min", "+ 1 min", "+ 1 h"].map((x, i) => (
          <button
            type="button"
            key={x}
            onClick={() =>
              set(Math.max(1, Math.min(max, n + [-60, -1, 1, 60][i])))
            }
          >
            {x}
          </button>
        ))}
      </div>
    </div>
  );
}
export function Liters({ initial = 250, name = "amount", max }) {
  const [v, set] = useState(initial / 1000);
  return (
    <>
      <div className="choices">
        {(name === "amount"
          ? [0.25, 0.5, 0.75, 1]
          : [1, 1.5, 2, 2.5, 3, 4]
        ).map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={Number(v) === n}
            onClick={() => set(n)}
          >
            {n} L
          </button>
        ))}
      </div>
      <label>
        Litros
        <input
          type="number"
          inputMode="decimal"
          value={v}
          onChange={(e) => set(e.target.value)}
          step=".001"
          min=".001"
          max={max}
          required
        />
      </label>
      <input type="hidden" name={name} value={Math.round(v * 1000)} />
    </>
  );
}
export function Dial({ initial, optional = false }) {
  const [t, set] = useState(initial || "08:00"),
    [minutes, mode] = useState(false),
    [enabled, toggle] = useState(!optional || !!initial);
  const h = +t.slice(0, 2),
    m = +t.slice(3),
    pm = h >= 12;
  const update = (a, b) =>
    set([a, b].map((v) => String(v).padStart(2, "0")).join(":"));
  return (
    <div className="picker">
      <input type="hidden" name="time" value={enabled ? t : ""} />
      {optional && (
        <button
          className="secondary"
          type="button"
          onClick={() => toggle(!enabled)}
        >
          <Clock3 size={17} /> {enabled ? "Quitar horario" : "Elegir horario"}
        </button>
      )}
      {enabled && (
        <>
          <div className="choices">
            {["Hora", "Minutos"].map((x, i) => (
              <button
                type="button"
                key={x}
                aria-pressed={minutes === !!i}
                onClick={() => mode(!!i)}
              >
                {x}
              </button>
            ))}
            {["AM", "PM"].map((x, i) => (
              <button
                type="button"
                key={x}
                aria-pressed={pm === !!i}
                onClick={() => update((h % 12) + i * 12, m)}
              >
                {x}
              </button>
            ))}
          </div>
          <div className="dial">
            <strong>{clock(t)}</strong>
            {Array.from({ length: 12 }, (_, i) => (
              <button
                type="button"
                key={i}
                style={{
                  left: 50 + 40 * Math.sin((i * Math.PI) / 6) + "%",
                  top: 50 - 40 * Math.cos((i * Math.PI) / 6) + "%",
                }}
                aria-pressed={minutes ? m === i * 5 : h % 12 === i}
                onClick={() => {
                  if (minutes) update(h, i * 5);
                  else {
                    update(i + 12 * pm, m);
                    mode(true);
                  }
                }}
              >
                {minutes ? String(i * 5).padStart(2, "0") : i || 12}
              </button>
            ))}
          </div>
          <label>
            Minuto exacto · {m}
            <input
              type="range"
              min="0"
              max="59"
              value={m}
              onChange={(e) => update(h, +e.target.value)}
            />
          </label>
        </>
      )}
    </div>
  );
}
export function Week({ initial = [0, 1, 2, 3, 4, 5, 6] }) {
  const [days, set] = useState(initial);
  return (
    <fieldset>
      <legend>Repetir</legend>
      <div className="choices">
        {["Todos", "Lun a vie", "Fin de semana"].map((x, i) => (
          <button
            key={x}
            type="button"
            onClick={() =>
              set(
                [
                  [0, 1, 2, 3, 4, 5, 6],
                  [1, 2, 3, 4, 5],
                  [0, 6],
                ][i],
              )
            }
          >
            {x}
          </button>
        ))}
      </div>
      <div className="choices week">
        {["D", "L", "M", "X", "J", "V", "S"].map((x, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={days.includes(i)}
            onClick={() =>
              set(days.includes(i) ? days.filter((d) => d !== i) : [...days, i])
            }
          >
            {x}
          </button>
        ))}
      </div>
      {days.map((i) => (
        <input key={i} type="hidden" name={"day" + i} value="on" />
      ))}
    </fieldset>
  );
}
