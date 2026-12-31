import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import * as push from "web-push";
import vm from "node:vm";
import fs from "node:fs";
const pair = push.generateVAPIDKeys();
Object.assign(process.env, {
  MONGODB_URI: "mongodb://localhost/test",
  JWT_SECRET: randomBytes(32).toString("hex"),
  VAPID_PRIVATE_KEY: pair.privateKey,
  VAPID_PUBLIC_KEY: pair.publicKey,
  VAPID_SUBJECT: "mailto:test@example.org",
});
const { due, local, defaults } = await import("./src/utils/push.js");
const { default: app } = await import("./src/App.js");
const server = app.listen(0, "127.0.0.1");
await new Promise((ok) => server.once("listening", ok));
try {
  assert.equal(
    (await fetch("http://127.0.0.1:" + server.address().port + "/api/push"))
      .status,
    401,
  );
} finally {
  server.close();
}
assert.equal(
  local(new Date("2026-12-31T06:00Z"), "America/El_Salvador").time,
  "00:00",
);
const sample = (time, logs = [], water = 2000) =>
  due(
    { ...defaults, water: true },
    "2026-12-31",
    time,
    [
      {
        _id: "a",
        name: "Snack",
        active: true,
        days: [4],
        createdDay: "2026-12-30",
        time,
      },
    ],
    logs,
    [],
    water,
    60,
    { waterGoal: 2000, studyGoal: 60 },
  );
assert.equal(sample("10:00").length, 1);
assert.equal(sample("10:00", [], 1000).length, 2);
assert.equal(sample("10:00", [{ habit: "a", completed: true }]).length, 0);
assert.equal(sample("22:00").length, 0);
const client = push.generateVAPIDKeys();
const req = push.generateRequestDetails(
  {
    endpoint: "https://web.push.apple.com/test",
    keys: {
      auth: randomBytes(16).toString("base64url"),
      p256dh: client.publicKey,
    },
  },
  JSON.stringify(sample("10:00")[0]),
);
assert(req.body.length > 0);
const handlers = {};
let data, url;
vm.runInNewContext(fs.readFileSync("../Frontend/public/sw.js", "utf8"), {
  URL,
  location: { origin: "https://example.org" },
  clients: { matchAll: async () => [], openWindow: (u) => (url = u) },
  self: {
    addEventListener: (k, v) => (handlers[k] = v),
    registration: {
      showNotification: (t, o) => {
        data = o.data;
      },
    },
  },
});
let work;
handlers.push({
  data: { json: () => sample("10:00")[0] },
  waitUntil: (x) => (work = x),
});
await work;
handlers.notificationclick({
  notification: { data, close() {} },
  waitUntil: (x) => (work = x),
});
await work;
assert.equal(url, "https://example.org/habitos");
console.log("OK");
