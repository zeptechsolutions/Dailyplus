import { Router } from "express";
import {
  habits,
  complete,
  logs,
  archive,
} from "../controllers/habit.controller.js";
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
r.get("/logs", wrap(logs));
r.put("/:id/complete", wrap(complete));
r.get("/", wrap(habits.list));
r.post("/", wrap(habits.create));
r.patch("/:id", wrap(habits.update));
r.delete("/:id", wrap(archive));
export default r;
