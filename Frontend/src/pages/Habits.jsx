import { useState } from "react";
import {
  Apple,
  BookOpen,
  Footprints,
  Moon,
  Plus,
  Music,
  Sun,
} from "lucide-react";
import { api } from "../service/api";
import {
  Panel,
  State,
  useData,
  Form,
  Field,
  getDays,
  Action,
} from "../components/common";
import { Dial, Week, clock } from "../components/Controls";
import { today } from "../utils/dates";
const options = [
  ["Snack", Apple, "10:00"],
  ["Leer", BookOpen, "19:00"],
  ["Caminar", Footprints, "07:00"],
  ["Piano", Music, "17:00"],
  ["Dormir", Moon, "22:00"],
  ["Otro", Sun, ""],
];
export default function Habits({ user }) {
  const now = today(user.settings.timezone),
    [date, setDate] = useState(now),
    q = useData("/habits"),
    logs = useData("/habits/logs"),
    [edit, setEdit] = useState(null);
  return (
    <>
      <h1>Hábitos</h1>
      {edit ? (
        <section className="panel">
          <h2>{edit._id ? "Editar hábito" : "Elige una actividad"}</h2>
          <Form
            button={edit._id ? "Guardar cambios" : "Crear hábito"}
            onSave={async (f) => {
              const days = getDays(f);
              if (!days.length || !edit.name.trim())
                throw Error("Elige un nombre y al menos un día");
              await api(
                "/habits" + (edit._id ? "/" + edit._id : ""),
                edit._id ? "PATCH" : "POST",
                { name: edit.name.trim(), days, time: f.time || null },
              );
              setEdit(null);
              await q.load();
            }}
          >
            {!edit._id && (
              <div className="templates">
                {options.map(([name, Icon, time]) => (
                  <button
                    type="button"
                    key={name}
                    aria-pressed={edit.option === name}
                    onClick={() =>
                      setEdit({
                        name: name === "Otro" ? "" : name,
                        option: name,
                        time,
                      })
                    }
                  >
                    <Icon />
                    {name}
                  </button>
                ))}
              </div>
            )}
            <Field
              label="Nombre"
              placeholder="Ej. Snack de la tarde"
              value={edit.name}
              onChange={(e) => setEdit({ ...edit, name: e.target.value })}
              required
              maxLength={100}
            />
            <Week initial={edit.days} />
            <Dial key={edit.option} initial={edit.time} optional />
          </Form>
          <button className="secondary" onClick={() => setEdit(null)}>
            Cancelar
          </button>
        </section>
      ) : (
        <>
          <button className="add" onClick={() => setEdit({ name: "" })}>
            <Plus /> Nuevo hábito
          </button>
          <Field
            label="Ver rutina del día"
            type="date"
            value={date}
            max={now}
            onChange={(e) => setDate(e.target.value || now)}
          />
          <State query={q}>
            <State query={logs}>
              <Panel title="Mi rutina">
                {!q.data?.some((h) => h.active) && (
                  <p>
                    Empieza con un snack, una lectura o una actividad propia.
                  </p>
                )}
                {q.data
                  ?.filter((h) => h.active)
                  .map((h) => {
                    const done = logs.data?.some(
                        (l) =>
                          l.habit === h._id && l.date === date && l.completed,
                      ),
                      scheduled =
                        h.createdDay <= date &&
                        h.days.includes(
                          new Date(date + "T00:00:00Z").getUTCDay(),
                        );
                    return (
                      <div className="item wrap" key={h._id}>
                        <div>
                          <b>{h.name}</b>
                          <small>
                            {clock(h.time)} ·{" "}
                            {h.days.length === 7
                              ? "Todos los días"
                              : h.days
                                  .map(
                                    (i) =>
                                      [
                                        "Dom",
                                        "Lun",
                                        "Mar",
                                        "Mié",
                                        "Jue",
                                        "Vie",
                                        "Sáb",
                                      ][i],
                                  )
                                  .join(" ")}
                          </small>
                        </div>
                        <div className="actions">
                          {scheduled && (
                            <Action
                              onClick={async () => {
                                await api(
                                  "/habits/" + h._id + "/complete",
                                  "PUT",
                                  { date, completed: !done },
                                );
                                await logs.load();
                              }}
                            >
                              {done ? "✓ Hecho" : "Completar"}
                            </Action>
                          )}
                          <button
                            className="secondary"
                            onClick={() => setEdit(h)}
                          >
                            Editar
                          </button>
                          <Action
                            onClick={async () => {
                              if (confirm("¿Archivar actividad?")) {
                                await api("/habits/" + h._id, "DELETE");
                                await q.load();
                              }
                            }}
                          >
                            Archivar
                          </Action>
                        </div>
                      </div>
                    );
                  })}
              </Panel>
            </State>
          </State>
        </>
      )}
    </>
  );
}
