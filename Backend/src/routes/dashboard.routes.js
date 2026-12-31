import { Router } from "express";
import {
  dashboard,
  calendar,
  stats,
  streaks,
} from "../controllers/dashboard.controller.js";
import { wrap } from "../utils/errors.js";
import { authRequired } from "../utils/auth.js";
const r = Router();
r.use(authRequired);
function mount(path, c, remove = true) {
  const id = (path === "/" ? "" : path) + "/:id";
  r.get(path, wrap(c.list));
  r.post(path, wrap(c.create));
  r.patch(id, wrap(c.update));
  if (remove) r.delete(id, wrap(c.remove));
}
r.get("/", wrap(dashboard));
r.get("/calendar", wrap(calendar));
r.get("/stats", wrap(stats));
r.get("/streaks", wrap(streaks));
export default r;
