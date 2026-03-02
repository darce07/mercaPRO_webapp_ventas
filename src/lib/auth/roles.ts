export const APP_ROLES = ["USER", "ADMIN"] as const;

export type AppRole = (typeof APP_ROLES)[number];

export function normalizeRole(value: unknown): AppRole {
  if (value === "ADMIN") return "ADMIN";
  return "USER";
}
