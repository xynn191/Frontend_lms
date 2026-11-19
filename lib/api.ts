type ApiError = { error?: string };

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL belum dikonfigurasi.");
  }

  const token = typeof window === "undefined" ? null : localStorage.getItem("auth_token");
  const response = await fetch(`${apiUrl}${path}`, {
    ...init,
    headers: {
      ...(init.body && !(init.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

  const payload = (await response.json().catch(() => ({}))) as T & ApiError;
  if (!response.ok) {
    if (response.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("auth_token");
    }
    throw new Error(payload.error ?? "Permintaan ke server gagal.");
  }

  return payload;
}

export type ApiResponse<T> = { data: T };

export function fileUrl(path: string | undefined): string {
  if (!path) return "";
  const base = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/api\/?$/, "");
  return `${base}${path}`;
}
