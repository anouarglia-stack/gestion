const BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export async function api(path: string, init: RequestInit = {}) {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("api_token")
      : null;

  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

  if (!res.ok) {
    throw new Error(`API ${res.status}`);
  }

  return res.json();
}
