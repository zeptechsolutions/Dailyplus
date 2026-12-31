import Hydration from "../models/hydration.model.js";
import { crud } from "../utils/crud.js";
import { day } from "../utils/dates.js";
import { fail } from "../utils/errors.js";
export const hydration = crud(
  Hydration,
  ["amount", "date"],
  async (req, data, item) => {
    data.date = day(req, data.date ?? item?.date);
    if (data.date > day(req)) fail(400, "Fecha futura");
  },
);
