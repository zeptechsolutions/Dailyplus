export const wrap = (fn) => (req, res, next) =>
  Promise.resolve()
    .then(() => fn(req, res, next))
    .catch(next);
export function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}
export function errorHandler(err, req, res, next) {
  const status =
    err.status ||
    (err.code === 11000
      ? 409
      : ["ValidationError", "CastError"].includes(err.name)
        ? 400
        : 500);
  res
    .status(status)
    .json({
      message:
        status === 500
          ? "Error interno"
          : err.code === 11000
            ? "Registro duplicado"
            : err.message,
    });
}
