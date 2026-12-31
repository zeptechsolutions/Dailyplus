import { Router } from "express";
import { goals, listGoals } from "../controllers/goal.controller.js";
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
r.get("/", wrap(listGoals));
r.post("/", wrap(goals.create));
r.patch("/:id", wrap(goals.update));
r.delete("/:id", wrap(goals.remove));
export default r;
