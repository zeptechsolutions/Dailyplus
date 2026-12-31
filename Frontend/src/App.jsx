import { disconnect } from "./components/Push";
import React, { useEffect, useState } from "react";
import { Routes, Route, NavLink, Navigate, Link } from "react-router-dom";
import {
  House,
  Droplets,
  BookOpen,
  CheckCircle,
  Menu,
  CalendarDays,
  ChartNoAxesColumn,
  Target,
  Bell,
  Settings,
} from "lucide-react";
import { api } from "./service/api";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Hydration from "./pages/Hydration";
import Study from "./pages/Study";
import Habits from "./pages/Habits";
import { Goals, Reminders, Calendar, Stats, Profile } from "./pages/Planning";
const nav = [
    ["/", "Inicio", House],
    ["/agua", "Agua", Droplets],
    ["/estudio", "Estudio", BookOpen],
    ["/habitos", "Hábitos", CheckCircle],
    ["/mas", "Más", Menu],
  ],
  more = [
    ["/calendario", "Calendario", CalendarDays],
    ["/estadisticas", "Estadísticas y rachas", ChartNoAxesColumn],
    ["/objetivos", "Objetivos", Target],
    ["/recordatorios", "Recordatorios", Bell],
    ["/perfil", "Configuración", Settings],
  ];
export default function App() {
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const check = async () => {
    setLoading(true);
    setError("");
    try {
      setUser(await api("/auth/profile"));
    } catch (e) {
      if (e.status !== 401) setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    check();
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = user?.settings?.theme || "dark";
  }, [user]);
  if (loading) return <main className="auth">Cargando Dayli+…</main>;
  if (error)
    return (
      <main className="auth">
        <p role="alert">{error}</p>
        <button onClick={check}>Reintentar conexión</button>
      </main>
    );
  if (!user) return <Auth onLogin={setUser} />;
  return (
    <div className="shell">
      <aside>
        <Link className="brand" to="/">
          <img width="34" height="34" src="/icon-192.png" alt="" /> Dayli
          <span>+</span>
        </Link>
        <div className="sidebar-note">TU ESPACIO PERSONAL</div>
        <nav>
          {nav.map(([path, name, Icon]) => (
            <NavLink end={path === "/"} key={path} to={path}>
              <Icon size={22} />
              <span>{name}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-profile">
          <Link to="/perfil" className="avatar">
            {user.name.slice(0, 1).toUpperCase()}
          </Link>
          <div>
            {user.name}
            <small>Mi espacio</small>
          </div>
        </div>
      </aside>
      <main className="content">
        <div className="mobile-brand">
          <Link className="brand" to="/">
            <img width="34" height="34" src="/icon-192.png" alt="" /> Dayli
            <span>+</span>
          </Link>
          <span>Un día a la vez.</span>
        </div>
        <Routes>
          <Route path="/" element={<Dashboard user={user} />} />
          <Route path="/agua" element={<Hydration user={user} />} />
          <Route path="/estudio" element={<Study user={user} />} />
          <Route path="/habitos" element={<Habits user={user} />} />
          <Route path="/objetivos" element={<Goals user={user} />} />
          <Route path="/recordatorios" element={<Reminders />} />
          <Route path="/calendario" element={<Calendar user={user} />} />
          <Route path="/estadisticas" element={<Stats user={user} />} />
          <Route
            path="/perfil"
            element={
              <Profile
                user={user}
                onUser={setUser}
                onLogout={async () => {
                  await disconnect().catch(() => {});
                  await api("/auth/logout", "POST", {});
                  setUser(null);
                }}
              />
            }
          />
          <Route
            path="/mas"
            element={
              <>
                <h1>Más</h1>
                {more.map(([path, name, Icon]) => (
                  <Link className="panel item" key={path} to={path}>
                    <Icon />
                    {name}
                    <span>›</span>
                  </Link>
                ))}
              </>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
