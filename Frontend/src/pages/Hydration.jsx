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
  Progress,
  Form,
  Field,
  Action,
} from "../components/common";
import { today } from "../utils/dates";
export default function Hydration({ user }) {
  const now = today(user.settings.timezone),
    [date, setDate] = useState(now),
    q = useData("/hydration"),
    rows = (q.data || []).filter((x) => x.date === date),
    total = rows.reduce((a, x) => a + x.amount, 0),
    goal = user.settings.waterGoal;
  const add = async (amount) => {
    await api("/hydration", "POST", { amount, date });
    await q.load();
  };
  return (
    <>
      <header className="page-intro">
        <span className="eyebrow">BIENESTAR DIARIO</span>
        <h1>Hidratación</h1>
        <p>Un vaso a la vez, más cerca de tu meta.</p>
      </header>
      <Field
        label="Fecha"
        type="date"
        value={date}
        max={now}
        onChange={(e) => setDate(e.target.value)}
      />
      <State query={q}>
        <Panel title="Consumo diario">
          <div className="water-display">
            <div
              className="ring water-ring"
              style={{ "--percent": Math.min(100, (total / goal) * 100) + "%" }}
            >
              <div>
                <strong>{liters(total)}</strong>
                <small>de {liters(goal)}</small>
              </div>
            </div>
            <div>
              <strong>
                {total >= goal
                  ? "¡Meta alcanzada!"
                  : `${liters(goal - total)} restantes`}
              </strong>
              <p>Registra tu próximo vaso aquí abajo.</p>
            </div>
          </div>
          <Progress value={(total / goal) * 100} />
          <p>Meta: {liters(goal)}</p>
          <div className="actions quick-water">
            {[250, 500, 750].map((n) => (
              <Action key={n} onClick={() => add(n)}>
                +{liters(n)}
              </Action>
            ))}
          </div>
          <Form onSave={(f) => add(Math.round(f.amount * 1000))}>
            <Field
              label="Otra cantidad en litros"
              name="amount"
              type="number"
              inputMode="decimal"
              step=".001"
              min=".001"
              max="10"
              required
            />
          </Form>
        </Panel>
        <Panel title="Registros">
          {rows.map((x) => (
            <div className="item" key={x._id}>
              {liters(x.amount)}
              <Action
                onClick={async () => {
                  await api("/hydration/" + x._id, "DELETE");
                  await q.load();
                }}
              >
                Eliminar
              </Action>
            </div>
          ))}
          {!rows.length && <p>Sin registros.</p>}
        </Panel>
      </State>
    </>
  );
}
