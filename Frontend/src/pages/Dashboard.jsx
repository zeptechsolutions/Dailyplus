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
import React from "react";
import { Link } from "react-router-dom";
import {
  Droplets,
  BookOpen,
  ArrowUpRight,
  CheckCircle2,
  CalendarDays,
  Bell,
  Sparkles,
  Plus,
} from "lucide-react";
import { api } from "../service/api";
import { useData, Panel, State, Progress, Action } from "../components/common";
import { today, label } from "../utils/dates";
export default function Dashboard({ user }) {
  const date = today(user.settings.timezone),
    q = useData("/dashboard?date=" + date),
    d = q.data;
  return (
    <>
      <header className="welcome">
        <div>
          <span className="eyebrow">
            <CalendarDays size={15} /> {label(date)}
          </span>
          <h1>
            Hola, {user.name.split(" ")[0]} <span className="wave">✳</span>
          </h1>
          <p>Tu bienestar empieza con pequeños pasos.</p>
        </div>
        <Link className="avatar" to="/perfil" aria-label="Mi perfil">
          {user.name.slice(0, 1).toUpperCase()}
        </Link>
      </header>
      <State query={q}>
        {d && (
          <>
            <section className="hero">
              <div>
                <span className="eyebrow">
                  <Sparkles size={16} /> TU DÍA, A TU RITMO
                </span>
                <h2>{d.percent >= 100 ? "¡Meta cumplida!" : "Tu progreso"}</h2>
                <p>
                  {d.tasks.filter((t) => t.completed).length +
                    Number(d.water >= d.waterGoal) +
                    Number(d.study >= d.studyGoal)}{" "}
                  de {d.tasks.length + 2} metas del día, incluyendo agua y
                  estudio.
                </p>
                <Link className="hero-link" to="/estadisticas">
                  Ver mi progreso <ArrowUpRight size={16} />
                </Link>
              </div>
              <div
                className="ring"
                style={{
                  "--percent": Math.max(0, Math.min(100, d.percent)) + "%",
                }}
              >
                <div>
                  <strong>{d.percent}%</strong>
                  <small>del día</small>
                </div>
              </div>
            </section>
            <div className="section-heading">
              <h2>Tu bienestar</h2>
              <span>Hoy</span>
            </div>
            <div className="tiles metrics">
              {[
                [
                  Droplets,
                  "Hidratación",
                  d.water,
                  d.waterGoal,
                  "L",
                  "/agua",
                  "water",
                ],
                [
                  BookOpen,
                  "Estudio",
                  d.study,
                  d.studyGoal,
                  "min",
                  "/estudio",
                  "study",
                ],
              ].map(([Icon, name, value, goal, unit, path, tone]) => (
                <Link className={"panel metric " + tone} to={path} key={path}>
                  <div className="metric-top">
                    <span className="icon-tile">
                      <Icon size={23} />
                    </span>
                    <ArrowUpRight size={17} />
                  </div>
                  <h2>{name}</h2>
                  <strong>
                    {tone === "water" ? liters(value) : duration(value)}
                  </strong>
                  <Progress value={(value / goal) * 100} />
                  <small>
                    Meta: {tone === "water" ? liters(goal) : duration(goal)}
                  </small>
                </Link>
              ))}
            </div>
            <div className="dashboard-grid">
              <section className="panel">
                <div className="section-heading">
                  <h2>Actividades de hoy</h2>
                  <Link className="text-link" to="/habitos">
                    <Plus size={17} /> Nueva
                  </Link>
                </div>
                {!d.tasks.length && (
                  <div className="empty">
                    <CheckCircle2 />
                    <strong>Un día por organizar</strong>
                    <p>
                      Crea tu primera actividad y empieza a construir tu rutina.
                    </p>
                    <Link className="text-link" to="/habitos">
                      Crear actividad
                    </Link>
                  </div>
                )}
                {d.tasks.map((t) => (
                  <div
                    className={"item task " + (t.completed ? "done" : "")}
                    key={t.id}
                  >
                    <span className="task-icon">
                      <CheckCircle2 size={20} />
                    </span>
                    <div className="grow">
                      {t.name}
                      <small>{clock(t.time)}</small>
                    </div>
                    <Action
                      onClick={async () => {
                        await api(`/habits/${t.id}/complete`, "PUT", {
                          date,
                          completed: !t.completed,
                        });
                        await q.load();
                      }}
                    >
                      {t.completed ? "Hecho ✓" : "Completar"}
                    </Action>
                  </div>
                ))}
              </section>
              <Panel title="Recordatorios de hoy">
                {!d.reminders.length && (
                  <div className="empty">
                    <Bell />
                    <strong>Todo tranquilo</strong>
                    <p>No tienes recordatorios para hoy.</p>
                    <Link className="text-link" to="/recordatorios">
                      Añadir recordatorio
                    </Link>
                  </div>
                )}
                {d.reminders.map((r) => (
                  <div className="item" key={r._id}>
                    {r.name}
                    <span>{clock(r.time)}</span>
                  </div>
                ))}
              </Panel>
            </div>
          </>
        )}
      </State>
    </>
  );
}
