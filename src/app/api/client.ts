const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://visionary-tool-apis.onrender.com/api/v1";

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
  try {
    if (token) {
      localStorage.setItem("sw_api_token", token);
    } else {
      localStorage.removeItem("sw_api_token");
    }
  } catch {
    // localStorage unavailable (SSR / private mode) — token still held in memory
  }
}

export function getAuthToken(): string | null {
  if (authToken) return authToken;
  try {
    authToken = localStorage.getItem("sw_api_token");
  } catch {
    // ignore
  }
  return authToken;
}

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAuthToken();
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(res.status, body?.message || `Request failed (${res.status})`);
  }

  return body.data as T;
}
