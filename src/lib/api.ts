/**
 * Client-safe helper for the authenticated API routes.
 *
 * This module runs in the client bundle. It must not import the DB client or
 * server services — those pull in the Neon connection string and
 * would leak it into the client. All server work happens behind the `+api.ts`
 * routes; here we only attach the Clerk bearer token and do a relative
 * `fetch('/api/...')`.
 *
 * Relative paths (no hardcoded origin) are intentional: per the Expo Router API
 * routes docs, in development relative fetches target the Metro dev-server
 * origin automatically, and in production the origin is set via the
 * `expo-router` config plugin's `origin` field.
 * See: https://docs.expo.dev/router/web/api-routes/
 */

/** Token getter matching Clerk's `useAuth().getToken` signature. */
export type GetToken = () => Promise<string | null>;

export type ApiErrorCode = "auth" | "generic";

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status?: number;

  constructor(code: ApiErrorCode, message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

export function isAuthApiError(err: unknown): err is ApiError {
  return err instanceof ApiError && err.code === "auth";
}

async function requireToken(getToken: GetToken): Promise<string> {
  const token = await getToken();
  if (!token) {
    throw new ApiError("auth", "You need to be signed in to do that.");
  }
  return token;
}

export async function authenticatedFetch(
  path: string,
  getToken: GetToken,
  init: RequestInit = {},
): Promise<Response> {
  const token = await requireToken(getToken);
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return fetch(path, {
    ...init,
    headers,
  });
}
