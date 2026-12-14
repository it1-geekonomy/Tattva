const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:6061/api"
).replace(/\/+$/, "");

export type AdminUser = {
  id: string;
  fullName: string;
  email: string;
  role: string;
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function getErrorMessage(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    const messages = value.filter(
      (message): message is string => typeof message === "string",
    );
    return messages.length ? messages.join(", ") : undefined;
  }
  return undefined;
}

function getResponseMessage(payload: unknown): string | undefined {
  return isRecord(payload) ? getErrorMessage(payload.message) : undefined;
}

export async function adminApi(
  path: string,
  init: RequestInit = {},
): Promise<unknown> {
  const accessToken = window.localStorage.getItem("tattva-admin-token");
  if (!accessToken) {
    window.localStorage.removeItem("tattva-admin-user");
    window.location.replace("/control/login");
    throw new Error("Your admin session has expired. Sign in again.");
  }

  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${accessToken}`);
  const isFormData =
    typeof FormData !== "undefined" && init.body instanceof FormData;
  if (init.body && !headers.has("Content-Type") && !isFormData) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers,
  });
  const responseText = await response.text();
  let payload: unknown;

  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch {
      if (response.ok) {
        throw new Error("The API returned an invalid JSON response.");
      }
    }
  }

  if (response.status === 401) {
    window.localStorage.removeItem("tattva-admin-token");
    window.localStorage.removeItem("tattva-admin-user");
    window.location.replace("/control/login");
    throw new Error("Your admin session has expired. Sign in again.");
  }

  if (!response.ok) {
    throw new Error(
      getResponseMessage(payload) ?? `Request failed (${response.status}).`,
    );
  }

  return payload;
}
