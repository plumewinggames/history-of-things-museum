import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Cormorant_Garamond, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteHeaderAuth } from "@/components/SiteHeaderAuth";
import "./globals.css";

const playfair = Cormorant_Garamond({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "History of Things — Interactive Museum of Product Evolution",
    template: "%s | History of Things",
  },
  description:
    "Explore the engineering lineages of iconic automobiles, smartphones, and consoles with interactive timeline scrubbers, spec-delta math, and side-by-side comparisons.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${jakarta.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Suspense fallback={<SiteHeader user={null} />}>
          <SiteHeaderAuth />
        </Suspense>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-border bg-surface-muted/60 mt-16">
          <div className="mx-auto max-w-6xl px-4 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-muted">
            <div>
              <span className="font-display font-semibold text-foreground">History of Things</span>
              <span className="mx-2">·</span>
              <span>Archival Museum &amp; Spec-Delta Encyclopedia</span>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link href="/explore" className="hover:text-foreground transition-colors">
                Explore
              </Link>
              <Link href="/compare" className="hover:text-foreground transition-colors">
                Compare
              </Link>
              <Link href="/search" className="hover:text-foreground transition-colors">
                Search
              </Link>
              <a href="/sitemap.xml" className="hover:text-foreground transition-colors">
                Sitemap
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
