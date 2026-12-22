import Link from "next/link";
import { hasPermission } from "@/lib/auth/permissions";
import type { AuthUser } from "@/lib/types";

export function SiteHeader({ user }: { user: AuthUser | null }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="font-display text-xl font-bold tracking-tight text-foreground hover:text-accent transition-colors shrink-0"
        >
          History of Things
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2 text-sm overflow-x-auto">
          <Link
            href="/explore"
            className="px-3 py-1.5 rounded-md text-muted hover:text-foreground hover:bg-surface-muted transition-colors whitespace-nowrap"
          >
            Explore
          </Link>
          <Link
            href="/compare"
            className="px-3 py-1.5 rounded-md text-muted hover:text-foreground hover:bg-surface-muted transition-colors whitespace-nowrap"
          >
            Compare
          </Link>
          <Link
            href="/search"
            className="px-3 py-1.5 rounded-md text-muted hover:text-foreground hover:bg-surface-muted transition-colors whitespace-nowrap"
          >
            Search
          </Link>
          {user && hasPermission(user.role, "create_artifacts") && (
            <Link
              href="/contribute"
              className="px-3 py-1.5 rounded-md text-muted hover:text-foreground hover:bg-surface-muted transition-colors whitespace-nowrap"
            >
              Contribute
            </Link>
          )}
          {user && hasPermission(user.role, "review_revisions") && (
            <Link
              href="/curator"
              className="px-3 py-1.5 rounded-md text-muted hover:text-foreground hover:bg-surface-muted transition-colors whitespace-nowrap"
            >
              Curator
            </Link>
          )}
          {user && hasPermission(user.role, "manage_users") && (
            <Link
              href="/admin"
              className="px-3 py-1.5 rounded-md text-muted hover:text-foreground hover:bg-surface-muted transition-colors whitespace-nowrap"
            >
              Admin
            </Link>
          )}
          {user ? (
            <Link
              href="/account"
              className="ml-1 px-3 py-1.5 rounded-full border border-border bg-surface text-foreground hover:border-accent transition-colors whitespace-nowrap font-medium"
            >
              {user.name.split(" ")[0]} ({user.role})
            </Link>
          ) : (
            <Link
              href="/login"
              className="ml-1 px-3.5 py-1.5 rounded-full bg-foreground text-background hover:bg-accent transition-colors whitespace-nowrap font-medium"
            >
              Sign In
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
