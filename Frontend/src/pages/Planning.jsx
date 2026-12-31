import Push from "../components/Push";
import { Link } from "react-router-dom";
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
import React, { useState } from "react";
import { api } from "../service/api";
import {
  Panel,
  State,
  useData,
  Form,
  Field,
  Days,
  getDays,
  Action,
  Progress,
} from "../components/common";
import { today, shift, label } from "../utils/dates";
export { default as Goals } from "./Goals";
export function Reminders() {
  const q = useData("/reminders"),
    [edit, setEdit] = useState(null);
  return (
    <>
      <h1>Recordatorios</h1>
      <p>
        <Link className="text-link" to="/perfil">
          Configurar notificaciones →
        </Link>
      </p>
      <Panel title={edit ? "Editar recordatorio" : "Nuevo recordatorio"}>
        <Form
          key={edit?._id || "new"}
          onSave={async (f) => {
            const days = getDays(f);
            if (!days.length) throw Error("Selecciona días");
            await api(
              "/reminders" + (edit ? "/" + edit._id : ""),
              edit ? "PATCH" : "POST",
              { name: f.name, time: f.time, days },
            );
            setEdit(null);
            await q.load();
          }}
        >
          <Field
            label="Nombre"
            name="name"
            defaultValue={edit?.name}
            required
          />
          <Week initial={edit?.days} />
          <Dial initial={edit?.time} />
        </Form>
        {edit && <button onClick={() => setEdit(null)}>Cancelar</button>}
      </Panel>
      <State query={q}>
        <Panel title="Mis recordatorios">
          {(q.data || []).map((r) => (
            <div className="item wrap" key={r._id}>
              <div>
                {r.name}
                <small>
                  {clock(r.time)} · {r.active ? "Activo" : "Pausado"}
                </small>
              </div>
              <div className="actions">
                <button className="secondary" onClick={() => setEdit(r)}>
                  Editar
                </button>
                <Action
                  onClick={async () => {
                    await api("/reminders/" + r._id, "PATCH", {
                      active: !r.active,
                    });
                    await q.load();
                  }}
                >
                  {r.active ? "Pausar" : "Activar"}
                </Action>
                <Action
                  onClick={async () => {
                    if (confirm("¿Eliminar recordatorio?")) {
                      await api("/reminders/" + r._id, "DELETE");
                      await q.load();
                    }
                  }}
                >
                  Eliminar
                </Action>
              </div>
            </div>
          ))}
        </Panel>
      </State>
    </>
  );
}
export function Calendar({ user }) {
  const now = today(user.settings.timezone),
    [month, setMonth] = useState(now.slice(0, 7)),
    [selected, setSelected] = useState(now);
  const start = month + "-01",
    next = new Date(start + "T00:00:00Z");
  next.setUTCMonth(next.getUTCMonth() + 1);
  const end = shift(next.toISOString().slice(0, 10), -1),
    q = useData(`/dashboard/calendar?start=${start}&end=${end}`),
    d = q.data?.find((x) => x.date === selected);
  return (
    <>
      <h1>Calendario</h1>
      <Field
        label="Mes"
        type="month"
        value={month}
        onChange={(e) => {
          if (e.target.value) {
            setMonth(e.target.value);
            setSelected(e.target.value + "-01");
          }
        }}
      />
      <State query={q}>
        <Panel title="Actividad mensual">
          <div className="calendar">
            {["D", "L", "M", "X", "J", "V", "S"].map((x, i) => (
              <small key={"h" + i}>{x}</small>
            ))}
            {Array.from(
              { length: new Date(start + "T00:00:00Z").getUTCDay() },
              (_, i) => (
                <span key={"blank" + i} />
              ),
            )}
            {q.data?.map((x) => (
              <button
                key={x.date}
                className={selected === x.date ? "selected" : "secondary"}
                onClick={() => setSelected(x.date)}
              >
                {Number(x.date.slice(-2))}
                <small>{x.date <= now ? x.percent + "%" : "—"}</small>
              </button>
            ))}
          </div>
        </Panel>
        {d && (
          <Panel title={label(d.date)}>
            <p>
              {liters(d.water)} · {duration(d.study)}
            </p>
            {d.tasks.map((t) => (
              <div className="item" key={t.id}>
                {t.name}
                <span>{t.completed ? "✓" : "Pendiente"}</span>
              </div>
            ))}
            {d.reminders.map((r) => (
              <div className="item" key={r._id}>
                {r.name}
                <span>{clock(r.time)}</span>
              </div>
            ))}
          </Panel>
        )}
      </State>
    </>
  );
}
export function Stats({ user }) {
  const now = today(user.settings.timezone),
    [range, setRange] = useState(7),
    q = useData(`/dashboard/stats?start=${shift(now, 1 - range)}&end=${now}`),
    r = useData("/dashboard/streaks");
  return (
    <>
      <h1>Estadísticas</h1>
      <label>
        Periodo
        <select
          value={range}
          onChange={(e) => setRange(Number(e.target.value))}
        >
          <option value={7}>7 días</option>
          <option value={30}>30 días</option>
          <option value={90}>90 días</option>
        </select>
      </label>
      <State query={q}>
        {q.data && (
          <>
            <div className="tiles">
              <Panel title="Agua">
                <strong>{liters(q.data.totalWater)}</strong>
              </Panel>
              <Panel title="Estudio">
                <strong>{duration(q.data.totalStudy)}</strong>
              </Panel>
            </div>
            <Panel title="Cumplimiento">
              <div className="big">{q.data.average}%</div>
              {q.data.days.map((d) => (
                <div className="chartrow" key={d.date}>
                  <small>{d.date.slice(5)}</small>
                  <Progress value={d.percent} />
                  <small>{d.percent}%</small>
                </div>
              ))}
            </Panel>
          </>
        )}
      </State>
      <State query={r}>
        <Panel title="Rachas">
          {r.data?.map((x) => (
            <div className="item" key={x.habit}>
              <div>
                {x.name}
                <small>Récord: {x.best}</small>
              </div>
              <strong>{x.current} días</strong>
            </div>
          ))}
        </Panel>
      </State>
    </>
  );
}
export function Profile({ user, onUser, onLogout }) {
  return (
    <>
      <h1>Configuración</h1>
      <Push />
      <Panel title={user.name}>
        <p>{user.email}</p>
        <Form
          onSave={async (f) =>
            onUser(
              await api("/auth/settings", "PATCH", {
                waterGoal: Number(f.waterGoal),
                studyGoal: Number(f.studyGoal),
                theme: f.theme,
              }),
            )
          }
        >
          <b>Agua diaria</b>
          <Liters name="waterGoal" initial={user.settings.waterGoal} />
          <b>Estudio diario</b>
          <Duration name="studyGoal" initial={user.settings.studyGoal} />
          <label>
            Tema
            <select name="theme" defaultValue={user.settings.theme}>
              <option value="dark">Dark Wellness</option>
              <option value="light">Claro</option>
            </select>
          </label>
        </Form>
      </Panel>
      <details className="panel fold">
        <summary>
          Cambiar contraseña <span>+</span>
        </summary>
        <Form onSave={(f) => api("/auth/password", "PATCH", f)}>
          <Password legacy name="current" label="Contraseña actual" />
          <Password newKey label="Nueva contraseña de 8 caracteres" />
        </Form>
      </details>
      <Action onClick={onLogout}>Cerrar sesión</Action>
    </>
  );
}
