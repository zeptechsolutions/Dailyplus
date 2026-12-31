import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { authRequired } from "../utils/auth.js";
import { wrap, fail } from "../utils/errors.js";
import { Device, defaults, key, send } from "../utils/push.js";
const r = Router();
r.use(
  authRequired,
  rateLimit({ windowMs: 60000, max: 30, keyGenerator: (req) => req.user.id }),
);
r.get("/", (req, res) => res.json({ key, defaults }));
function filter(req) {
  const endpoint = req.body?.endpoint;
  if (typeof endpoint !== "string" || endpoint.length > 2048)
    fail(400, "Suscripción inválida");
  return { user: req.user.id, endpoint };
}
r.post(
  "/status",
  wrap(async (req, res) => {
    const device = await Device.findOne(filter(req));
    res.json({ active: !!device, prefs: device?.prefs || defaults });
  }),
);
r.put(
  "/",
  wrap(async (req, res) => {
    if (!key) fail(503, "Faltan claves VAPID");
    const f = filter(req),
      { keys, prefs } = req.body;
    let u;
    try {
      u = new URL(f.endpoint);
    } catch {
      fail(400, "Destino inválido");
    }
    if (
      u.protocol !== "https:" ||
      u.port ||
      u.username ||
      u.password ||
      (!u.hostname.endsWith(".push.apple.com") &&
        ![
          "web.push.apple.com",
          "fcm.googleapis.com",
          "updates.push.services.mozilla.com",
        ].includes(u.hostname))
    )
      fail(400, "Servicio push no admitido");
    if (
      typeof keys?.auth !== "string" ||
      typeof keys?.p256dh !== "string" ||
      !/^[\w-]{87}$/.test(keys?.p256dh) ||
      !/^[\w-]{22}$/.test(keys?.auth)
    )
      fail(400, "Claves de dispositivo inválidas");
    const options = Object.fromEntries(
      Object.keys(defaults).map((k) => [
        k,
        typeof prefs?.[k] === "boolean" ? prefs[k] : defaults[k],
      ]),
    );
    await Device.updateOne(
      f,
      {
        $set: {
          keys: { auth: keys.auth, p256dh: keys.p256dh },
          prefs: options,
          since: new Date(),
        },
      },
      { upsert: true },
    );
    res.json({ active: true, prefs: options });
  }),
);
r.delete(
  "/",
  wrap(async (req, res) => {
    await Device.deleteOne(filter(req));
    res.sendStatus(204);
  }),
);
r.post(
  "/test",
  wrap(async (req, res) => {
    const d = await Device.findOne(filter(req));
    if (!d) fail(404, "Activa este dispositivo");
    if (
      !(await send(d, {
        title: "Dayli+",
        body: "Tu aviso de prueba llegó.",
        path: "/perfil",
        tag: "test",
      }))
    )
      fail(410, "Vuelve a activar las notificaciones");
    res.sendStatus(204);
  }),
);
export default r;
