"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import type { DemoAccount } from "@/lib/auth/users";

interface LoginFormProps {
  demoEnabled: boolean;
  demoAccounts: DemoAccount[];
  defaultDemoPassword: string;
  nextPath: string;
}

export function LoginForm({
  demoEnabled,
  demoAccounts,
  defaultDemoPassword,
  nextPath,
}: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submitCredentials(targetEmail: string, targetPassword: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: targetEmail,
          password: targetPassword,
          next: nextPath,
        }),
      });
      const data = (await res.json()) as { error?: string; redirectTo?: string };
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
      } else {
        router.push(data.redirectTo || "/account");
        router.refresh();
      }
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void submitCredentials(email, password);
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border bg-surface p-6 space-y-4 shadow-sm"
      >
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-accent">
          <Lock className="h-3.5 w-3.5" />
          <span>Signed HttpOnly Session</span>
        </div>

        {error && (
          <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="curator@historyofthings.local"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-foreground px-4 py-2.5 text-sm font-semibold text-background hover:bg-accent disabled:opacity-50 transition-colors"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      {demoEnabled ? (
        <div className="rounded-2xl border border-border bg-surface-muted/50 p-5 space-y-3">
          <div className="text-xs font-mono uppercase tracking-wider text-muted">
            Demo Accounts (Dev / Opt-in)
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {demoAccounts.map((acct) => (
              <button
                key={acct.id}
                type="button"
                onClick={() => {
                  setEmail(acct.email);
                  setPassword(defaultDemoPassword);
                  void submitCredentials(acct.email, defaultDemoPassword);
                }}
                className="text-left rounded-xl border border-border bg-surface p-3 hover:border-accent transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">{acct.name}</span>
                  <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-mono uppercase">
                    {acct.role}
                  </span>
                </div>
                <div className="text-xs text-muted mt-1">{acct.description}</div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-surface p-4 text-xs text-muted">
          Demo accounts are disabled in production unless <code className="font-mono">ALLOW_DEMO_USERS=&quot;true&quot;</code> and <code className="font-mono">DEMO_PASSWORD</code> are configured.
        </div>
      )}
    </div>
  );
}
