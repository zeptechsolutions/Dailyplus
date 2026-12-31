const base = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "/api" : "http://localhost:4000/api")
).replace(/\/$/, "");
export async function api(path, method = "GET", body) {
  const response = await fetch(base + path, {
    method,
    credentials: "include",
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  if (!response.ok)
    throw Object.assign(
      new Error(data?.message || `Error ${response.status}`),
      { status: response.status },
    );
  return data;
}
