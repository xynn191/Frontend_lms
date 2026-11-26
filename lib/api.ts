type ApiError = { error?: string };

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

const apiCache = new Map<string, { timestamp: number; data: unknown }>();

export function clearApiCache(): void {
  apiCache.clear();
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL belum dikonfigurasi.");
  }

  const method = (init.method || "GET").toUpperCase();
  const isGet = method === "GET";
  const noCache =
    Boolean(
      init.headers &&
        (init.headers as Record<string, string>)["Cache-Control"] === "no-cache"
    );

  // Bust cache on any mutation (POST, PUT, DELETE, PATCH)
  if (!isGet) {
    clearApiCache();
  } else if (!noCache) {
    const cached = apiCache.get(path);
    if (cached && Date.now() - cached.timestamp < 10000) {
      return cached.data as T;
    }
  }

  const token =
    typeof window === "undefined" ? null : localStorage.getItem("auth_token");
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
      clearApiCache();
    }
    throw new Error(payload.error ?? "Permintaan ke server gagal.");
  }

  if (isGet && !noCache) {
    apiCache.set(path, { timestamp: Date.now(), data: payload });
  }

  return payload;
}

export type ApiResponse<T> = { data: T };

export function fileUrl(path: string | undefined): string {
  if (!path) return "";
  const base = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/api\/?$/, "");
  return `${base}${path}`;
}
