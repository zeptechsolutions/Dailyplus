import Subject from "../models/subject.model.js";
import Session from "../models/studySession.model.js";
import { crud } from "../utils/crud.js";
import { day } from "../utils/dates.js";
import { fail } from "../utils/errors.js";
export const subjects = crud(Subject, ["name", "active"]);
export const sessions = crud(
  Session,
  ["subject", "date", "minutes", "notes"],
  async (req, data, item) => {
    data.date = day(req, data.date ?? item?.date);
    if (data.date > day(req)) fail(400, "Fecha futura");
    if (
      !(await Subject.exists({
        _id: data.subject ?? item?.subject,
        user: req.user.id,
      }))
    )
      fail(400, "Materia inválida");
  },
);
