import type { AuthUser, Role } from "@/lib/types";

export interface DemoAccount extends AuthUser {
  description: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: "user_reader",
    email: "reader@historyofthings.local",
    name: "Aria Reader",
    role: "reader",
    description: "Browse exhibitions, comparisons, and personal account.",
  },
  {
    id: "user_contributor",
    email: "contributor@historyofthings.local",
    name: "Leo Contributor",
    role: "contributor",
    description: "Suggest edits to artifacts and submit new entries with attribution.",
  },
  {
    id: "user_curator",
    email: "curator@historyofthings.local",
    name: "Maya Curator",
    role: "curator",
    description: "Review, approve, or reject community revisions in the moderation queue.",
  },
  {
    id: "user_admin",
    email: "admin@historyofthings.local",
    name: "Soren Admin",
    role: "admin",
    description: "Full platform access including user and role governance.",
  },
];

export function areDemoUsersEnabled(): boolean {
  if (process.env.NODE_ENV !== "production") {
    return true;
  }
  return (
    process.env.ALLOW_DEMO_USERS === "true" &&
    Boolean(process.env.DEMO_PASSWORD && process.env.DEMO_PASSWORD.trim().length > 0)
  );
}

export function getDemoPassword(): string {
  return process.env.DEMO_PASSWORD?.trim() || "museum-demo";
}

export function authenticateDemoUser(email: string, password: string): AuthUser | null {
  if (!areDemoUsersEnabled()) return null;
  const normalizedEmail = email.trim().toLowerCase();
  const account = DEMO_ACCOUNTS.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!account) return null;

  const expectedPassword = getDemoPassword();
  if (password !== expectedPassword) return null;

  return {
    id: account.id,
    email: account.email,
    name: account.name,
    role: account.role,
  };
}

export function listVisibleUsers(): Array<AuthUser & { status: string }> {
  return DEMO_ACCOUNTS.map((u) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role as Role,
    status: areDemoUsersEnabled() ? "Demo Active" : "Disabled in Prod",
  }));
}
