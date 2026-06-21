export function normalizeAuthRedirectPath(value: string | null | undefined, fallback = "/account"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }

  if (value.startsWith("/account/login") || value.startsWith("/account/register")) {
    return fallback;
  }

  return value;
}
