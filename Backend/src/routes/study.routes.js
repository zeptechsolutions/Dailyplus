import { Router } from "express";
import { subjects, sessions } from "../controllers/study.controller.js";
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
mount("/subjects", subjects, false);
mount("/sessions", sessions);
export default r;
