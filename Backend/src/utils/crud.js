import { fail } from "./errors.js";
export const pick = (body, keys) =>
  Object.fromEntries(
    keys.filter((k) => Object.hasOwn(body, k)).map((k) => [k, body[k]]),
  );
export function crud(Model, keys, prepare = async () => {}) {
  const filter = (req) => ({ user: req.user.id });
  const find = async (req) => {
    const item = await Model.findOne({ ...filter(req), _id: req.params.id });
    if (!item) fail(404, "Registro no encontrado");
    return item;
  };
  return {
    list: async (req, res) =>
      res.json(
        await Model.find(filter(req)).sort({ createdAt: -1 }).limit(1000),
      ),
    create: async (req, res) => {
      const data = pick(req.body, keys);
      await prepare(req, data, null);
      res.status(201).json(await Model.create({ ...data, ...filter(req) }));
    },
    update: async (req, res) => {
      const item = await find(req);
      const data = pick(req.body, keys);
      await prepare(req, data, item);
      item.set(data);
      await item.save();
      res.json(item);
    },
    remove: async (req, res) => {
      const item = await find(req);
      await item.deleteOne();
      res.sendStatus(204);
    },
  };
}
