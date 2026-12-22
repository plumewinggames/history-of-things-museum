import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { sanitizeRedirectPath } from "@/lib/auth/permissions";
import { getCurrentUser } from "@/lib/auth/server";
import {
  areDemoUsersEnabled,
  DEMO_ACCOUNTS,
  getDemoPassword,
} from "@/lib/auth/users";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In",
};

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const nextPath = sanitizeRedirectPath(next, "/account");
  const existing = await getCurrentUser();
  if (existing) {
    redirect(nextPath);
  }

  const demoEnabled = areDemoUsersEnabled();

  return (
    <LoginForm
      demoEnabled={demoEnabled}
      demoAccounts={demoEnabled ? DEMO_ACCOUNTS : []}
      defaultDemoPassword={demoEnabled ? getDemoPassword() : ""}
      nextPath={nextPath}
    />
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-14 space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-mono uppercase tracking-widest text-accent">
          Curatorial Access
        </p>
        <h1 className="font-display text-3xl font-bold">Sign In</h1>
        <p className="text-sm text-muted">
          Authenticate to access your account, suggest artifact edits, or review submissions.
        </p>
      </div>

      <Suspense fallback={<div className="text-sm text-muted">Loading sign-in form...</div>}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
