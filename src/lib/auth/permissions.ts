import type { Permission, Role } from "@/lib/types";

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  reader: ["read_public"],
  contributor: ["read_public", "suggest_edits", "create_artifacts"],
  curator: ["read_public", "suggest_edits", "create_artifacts", "review_revisions"],
  admin: [
    "read_public",
    "suggest_edits",
    "create_artifacts",
    "review_revisions",
    "manage_users",
  ],
};

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function getRequiredPermissionForPath(pathname: string): Permission | null {
  if (pathname.startsWith("/admin")) return "manage_users";
  if (pathname.startsWith("/curator")) return "review_revisions";
  if (pathname.startsWith("/contribute")) return "create_artifacts";
  if (pathname.startsWith("/account")) return "read_public";
  return null;
}

export function sanitizeRedirectPath(nextPath: string | null | undefined, fallback = "/account"): string {
  if (!nextPath) return fallback;
  const trimmed = nextPath.trim();
  // Block protocol-relative URLs (//evil.com), absolute URLs (https://...), backslashes, etc.
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  return trimmed;
}
