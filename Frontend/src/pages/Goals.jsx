import { useState } from "react";
import { Droplets, BookOpen, CheckCircle2, Target, Plus } from "lucide-react";
import { api } from "../service/api";
import { today, shift, label } from "../utils/dates";
import {
  useData,
  State,
  Form,
  Field,
  Progress,
  Action,
} from "../components/common";
import { Liters, Duration, liters, duration } from "../components/Controls";
const metrics = {
  water: ["Agua", Droplets, "Beber agua"],
  study: ["Estudio", BookOpen, "Tiempo de estudio"],
  habits: ["Hábitos", CheckCircle2, "Completar actividades"],
  manual: ["Personal", Target, ""],
};
const format = (type, n) =>
  type === "water" ? liters(n) : type === "study" ? duration(n) : n;
function Editor({ g, now, close, refresh }) {
  const [type, choose] = useState(g.metric || "water"),
    [start, from] = useState(g.startDate || now),
    [end, to] = useState(g.endDate || shift(now, 6)),
    [name, set] = useState(g.name || "");
  const initial = g.metric === type ? g.target : undefined;
  return (
    <section className="panel">
      <h2>{g._id ? "Editar objetivo" : "¿Qué quieres lograr?"}</h2>
      <Form
        button={g._id ? "Guardar cambios" : "Crear objetivo"}
        onSave={async (f) => {
          if (start > end) throw Error("Revisa las fechas del objetivo");
          await api(
            "/goals" + (g._id ? "/" + g._id : ""),
            g._id ? "PATCH" : "POST",
            {
              name: name.trim() || metrics[type][2],
              target: +f.target,
              metric: type,
              startDate: start,
              endDate: end,
              progress: +f.progress || 0,
            },
          );
          close();
          await refresh();
        }}
      >
        <div className="templates">
          {Object.entries(metrics).map(([key, [text, Icon]]) => (
            <button
              type="button"
              key={key}
              aria-pressed={type === key}
              onClick={() => {
                choose(key);
                set("");
              }}
            >
              <Icon />
              {text}
            </button>
          ))}
        </div>
        <Field
          label="Nombre del objetivo"
          placeholder={metrics[type][2] || "Ej. Leer 50 páginas"}
          value={name}
          onChange={(e) => set(e.target.value)}
          maxLength={100}
          required={type === "manual"}
        />
        <b>Meta total del periodo</b>
        {type === "water" ? (
          <Liters name="target" initial={initial || 2000} />
        ) : type === "study" ? (
          <Duration name="target" initial={initial || 60} max={999999} />
        ) : (
          <Field
            key={type}
            type="number"
            label={type === "habits" ? "Actividades completadas" : "Cantidad"}
            name="target"
            min="1"
            defaultValue={initial || 7}
            required
          />
        )}
        {type === "manual" ? (
          <Field
            label="Cantidad completada"
            type="number"
            name="progress"
            min="0"
            defaultValue={g.metric === type ? g.progress : 0}
            required
          />
        ) : (
          <small>
            Se suma automáticamente lo que registres durante estas fechas.
          </small>
        )}
        <b>¿En cuánto tiempo?</b>
        <div className="choices">
          {[1, 7, 30].map((n) => (
            <button
              type="button"
              key={n}
              aria-pressed={start === now && end === shift(now, n - 1)}
              onClick={() => {
                from(now);
                to(shift(now, n - 1));
              }}
            >
              {n === 1 ? "Hoy" : n + " días"}
            </button>
          ))}
        </div>
        <Field
          type="date"
          label="Desde"
          required
          value={start}
          onChange={(e) => from(e.target.value)}
        />
        <Field
          type="date"
          label="Hasta"
          required
          min={start}
          value={end}
          onChange={(e) => to(e.target.value)}
        />
      </Form>
      <button className="secondary" onClick={close}>
        Cancelar
      </button>
    </section>
  );
}
export default function Goals({ user }) {
  const q = useData("/goals"),
    [edit, set] = useState(null),
    now = today(user.settings.timezone);
  return (
    <>
      <h1>Objetivos</h1>
      {edit ? (
        <Editor g={edit} now={now} close={() => set(null)} refresh={q.load} />
      ) : (
        <>
          <button className="add" onClick={() => set({})}>
            <Plus /> Nuevo objetivo
          </button>
          <State query={q}>
            {q.data?.length === 0 && (
              <p>Elige una meta y un plazo para ver aquí tus avances.</p>
            )}
            {q.data?.map((g) => (
              <section className="panel" key={g._id}>
                <span className="eyebrow">
                  {metrics[g.metric][0]} · {label(g.startDate)} —{" "}
                  {label(g.endDate)}
                </span>
                <h2>{g.name}</h2>
                <strong>
                  {format(g.metric, g.progress)} de {format(g.metric, g.target)}{" "}
                  · {g.percent}%
                </strong>
                <Progress value={g.percent} />
                <div className="actions">
                  {g.metric === "manual" && (
                    <Action
                      onClick={async () => {
                        await api("/goals/" + g._id, "PATCH", {
                          progress: g.progress + 1,
                        });
                        await q.load();
                      }}
                    >
                      +1
                    </Action>
                  )}
                  <button className="secondary" onClick={() => set(g)}>
                    Editar
                  </button>
                  <Action
                    onClick={async () => {
                      if (confirm("¿Eliminar objetivo?")) {
                        await api("/goals/" + g._id, "DELETE");
                        await q.load();
                      }
                    }}
                  >
                    Eliminar
                  </Action>
                </div>
              </section>
            ))}
          </State>
        </>
      )}
    </>
  );
}
