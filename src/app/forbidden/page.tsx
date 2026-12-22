import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Access Forbidden",
};

export default function ForbiddenPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-5">
      <div className="mx-auto h-12 w-12 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <h1 className="font-display text-3xl font-bold">403 · Insufficient Role</h1>
      <p className="text-sm text-muted">
        Your current account does not have permission to open this wing. Sign in with an account holding the required role or return to the museum.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link
          href="/account"
          className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold hover:border-accent"
        >
          View Account
        </Link>
        <Link
          href="/"
          className="rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-background hover:bg-accent"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
