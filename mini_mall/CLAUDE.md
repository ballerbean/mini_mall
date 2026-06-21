# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack

Next.js 16 (App Router) + TypeScript (strict) + Prisma 5 + SQLite + TailwindCSS 4 + Auth.js v5 (JWT)

## Commands

```bash
npm run dev          # Start dev server (port 3000)
npm run build        # Production build
npm run lint         # ESLint
npm run db:migrate   # prisma migrate dev
npm run db:seed      # Seed the database
npm run db:studio    # Prisma Studio GUI
```

## Architecture

```
src/
├── app/            # App Router pages (Server Components by default)
├── actions/        # Server Actions — all write mutations go here, no REST API routes
├── components/     # UI components
├── lib/            # Prisma singleton, Auth.js config, validations, utils, membership
└── types/          # Shared TypeScript types (Prisma payload types)
middleware.ts       # Route protection via Auth.js middleware
```

## Key Patterns

- **No REST API** (except `/api/auth/[...nextauth]`). All mutations are Server Actions in `src/actions/`.
- **URL searchParams for filtering**: Product search, category filter, pagination all live in URL params (`?q=...&category=...&page=...`). Server Components read them via `searchParams` prop.
- **Client Components only at leaves**: Only interactive elements (forms, buttons, search input) are `"use client"`. Wrapping grids and cards stay server-rendered.

## Auth

- Auth.js v5 with Credentials provider + JWT sessions
- `middleware.ts` protects `/admin/*`, `/cart/*`, `/checkout/*`, `/orders/*`
- Admin pages also have a server-side check in `src/app/admin/layout.tsx`
- Seed accounts: `admin@example.com` / `admin123` and `user@example.com` / `user123`

## Database

- SQLite file at `prisma/dev.db`
- Singleton PrismaClient in `src/lib/prisma.ts` (cached on `globalThis` in dev)
- After schema changes, run `prisma generate` then `prisma migrate dev`

## Membership Tiers

| Level | Threshold (cumulative spend) | Discount |
|-------|------|----------|
| 0 (普通会员) | — | 0% |
| 1 (心悦1级) | ≥¥2,000 | 5% |
| 2 (心悦2级) | ≥¥5,000 | 8% |
| 3 (心悦3级) | ≥¥8,000 | 10% |

Config in `src/lib/membership.ts`. Tiers auto-calculated from `User.totalSpent` during checkout.
`totalSpent` accumulates original prices (not discounted) so discounts don't slow progress.
