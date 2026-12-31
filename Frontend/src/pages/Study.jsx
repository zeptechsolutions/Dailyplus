import {
  clock,
  liters,
  duration,
  Duration,
  Liters,
  Dial,
  Week,
  Password,
} from "../components/Controls";
import React, { useState, useEffect } from "react";
import { api } from "../service/api";
import {
  Panel,
  State,
  useData,
  Form,
  Field,
  Action,
  Progress,
} from "../components/common";
import { today } from "../utils/dates";
export default function Study({ user }) {
  const now = today(user.settings.timezone),
    [date, setDate] = useState(now),
    s = useData("/study/subjects"),
    q = useData("/study/sessions"),
    [seconds, setSeconds] = useState(1500),
    [end, setEnd] = useState(null);
  useEffect(() => {
    if (!end) return;
    const tick = () => {
      const n = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(n);
      if (!n) setEnd(null);
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [end]);
  const rows = (q.data || []).filter((x) => x.date === date),
    total = rows.reduce((a, x) => a + x.minutes, 0);
  return (
    <>
      <header className="page-intro">
        <span className="eyebrow">ENFOQUE Y CRECIMIENTO</span>
        <h1>Estudio</h1>
        <p>Dedica tiempo a lo que quieres aprender.</p>
      </header>
      <Field
        label="Fecha"
        type="date"
        value={date}
        max={now}
        onChange={(e) => setDate(e.target.value)}
      />
      <Panel title="Meta diaria">
        <div className="big">{duration(total)}</div>
        <small>Meta · {duration(user.settings.studyGoal)}</small>
        <div></div>
        <Progress value={(total / user.settings.studyGoal) * 100} />
      </Panel>
      <Panel title="Pomodoro">
        <div className="timer">
          <div
            className="ring"
            style={{ "--percent": (seconds / 1500) * 100 + "%" }}
          >
            <div>
              <strong>
                {String(Math.floor(seconds / 60)).padStart(2, "0")}:
                {String(seconds % 60).padStart(2, "0")}
              </strong>
              <small>{end ? "Enfoque" : "Pomodoro"}</small>
            </div>
          </div>
        </div>
        <div className="actions timer-actions">
          <button
            onClick={() =>
              end ? setEnd(null) : setEnd(Date.now() + (seconds || 1500) * 1000)
            }
          >
            {end ? "Pausar" : "Iniciar"}
          </button>
          <button
            className="secondary"
            onClick={() => {
              setEnd(null);
              setSeconds(1500);
            }}
          >
            Reiniciar
          </button>
        </div>
        <small>Registra la sesión al terminar.</small>
      </Panel>
      <Panel title="Nueva materia">
        <Form
          onSave={async (f) => {
            await api("/study/subjects", "POST", f);
            await s.load();
          }}
        >
          <Field label="Materia" name="name" required />
        </Form>
      </Panel>
      <State query={s}>
        <Panel title="Registrar sesión">
          <Form
            onSave={async (f) => {
              await api("/study/sessions", "POST", {
                ...f,
                minutes: Number(f.minutes),
                date,
              });
              await q.load();
            }}
          >
            <label>
              Materia
              <select name="subject" required>
                <option value="">Seleccionar</option>
                {(s.data || [])
                  .filter((x) => x.active)
                  .map((x) => (
                    <option key={x._id} value={x._id}>
                      {x.name}
                    </option>
                  ))}
              </select>
            </label>
            <Duration />
            <label>
              Notas
              <textarea name="notes" maxLength={1000} />
            </label>
          </Form>
        </Panel>
      </State>
      <State query={q}>
        <Panel title="Sesiones">
          {rows.map((x) => (
            <div className="item" key={x._id}>
              <div>
                {s.data?.find((a) => a._id === x.subject)?.name || "Materia"} ·{" "}
                {duration(x.minutes)}
                <small>{x.notes}</small>
              </div>
              <Action
                onClick={async () => {
                  await api("/study/sessions/" + x._id, "DELETE");
                  await q.load();
                }}
              >
                Eliminar
              </Action>
            </div>
          ))}
        </Panel>
      </State>
    </>
  );
}
