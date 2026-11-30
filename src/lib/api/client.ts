const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string | null;
  // Login answers 401 for bad credentials, which is a form error rather than an
  // expired session, so it skips the global sign-out.
  skipAuthRedirect?: boolean;
};

type UnauthorizedHandler = () => void;

let onUnauthorized: UnauthorizedHandler | null = null;

// The store cannot be imported here (store → authSlice → authApi → client), so it
// registers its sign-out handler at startup instead.
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  onUnauthorized = handler;
}

/** Drops empty values so absent filters never reach the API as blank params. */
export function toQueryString(query: object): string {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }

  const queryString = params.toString();
  return queryString ? `?${queryString}` : "";
}

/** Nest's ValidationPipe sends `message` as an array of field errors; the first is the useful one. */
function messageFrom(data: { message?: string | string[] } | undefined, fallback: string) {
  return (Array.isArray(data?.message) ? data.message[0] : data?.message) ?? fallback;
}

async function settle<T>(response: Response, skipAuthRedirect: boolean): Promise<T> {
  const isJson = response.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await response.json() : undefined;

  if (!response.ok) {
    if (response.status === 401 && !skipAuthRedirect) {
      onUnauthorized?.();
    }
    throw new ApiError(response.status, messageFrom(data, "Something went wrong. Please try again."));
  }

  return data as T;
}

/**
 * The single place an API response becomes either data or a plain message string.
 * Every caller toasts `error.message` rather than digging through a response body.
 */
export async function apiFetch<T>(
  path: string,
  { method = "GET", body, token, skipAuthRedirect = false }: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Unable to reach the server. Please try again.");
  }

  return settle<T>(response, skipAuthRedirect);
}

/** Multipart, so the browser sets the content type and its boundary itself. */
export async function apiUpload<T>(path: string, token: string, formData: FormData): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
  } catch {
    throw new ApiError(0, "Unable to reach the server. Please try again.");
  }

  return settle<T>(response, false);
}
