# History of Things

An interactive museum and specification-delta encyclopedia documenting the engineering evolution of iconic human-made artifacts.

## Features (Sprints 1–6)

1. **Explorer & Taxonomy (Sprint 1):** 10 archival categories, 3 curated lineages (Audi 80 → A4, Apple iPhone, Sony PlayStation), and 18 richly documented artifacts with Prisma + PostgreSQL schema and seed JSON fallback.
2. **Museum Scrubber & Views (Sprint 2):** Interactive timeline slider, clickable year chips, Left/Right keyboard navigation, crossfading hero stage, animated spec-delta badges (e.g., PS1 → PS2 memory `+1500%`), and linkable Exhibition / Wiki toggle (`?view=wiki`).
3. **Comparison Engine (Sprint 3):** Side-by-side 2- or 3-artifact diff table (`Unchanged`, `Changed`, `Added`, `Removed`) with percent-delta math, interactive overlay reveal slider, pretty `/compare/[pair]` routes, and quick-compare drawer.
4. **Search & SEO (Sprint 4):** Instant search with Category, Decade, and Maker filters synced to URL params, plus `sitemap.xml`, `robots.txt`, JSON-LD structured data, and dynamic OpenGraph images.
5. **Auth & RBAC (Sprint 5):** Signed `httpOnly` cookie sessions (7-day expiry), 4 roles (`reader`, `contributor`, `curator`, `admin`), Next.js `proxy.ts` route protection, and server-side page guards.
6. **Contribution & Moderation (Sprint 6):** "Suggest Edit" modal, `specTemplate`-driven `/contribute` creation wizard, mandatory image license & source URL validation, and `/curator` diff review queue.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification Commands

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

## Deploying to Vercel + Managed PostgreSQL

1. Create a PostgreSQL database (e.g., Neon, Supabase, or Vercel Postgres) and set `DATABASE_URL` in your Vercel project environment variables.
2. Push the Prisma schema:
   ```bash
   npx prisma db push
   ```
3. Set required production environment variables in Vercel:
   - `NEXT_PUBLIC_SITE_URL="https://your-domain.com"`
   - `AUTH_SECRET="<32+ char random secret>"`
   - `ALLOW_DEMO_USERS="false"` (or `"true"` with `DEMO_PASSWORD` set if you want demo logins enabled)
4. Deploy with `vercel --prod` or connect your Git repository to Vercel.
