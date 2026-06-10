# Working in this repo

SwapAway is a Next.js 16 (App Router) + Prisma (SQLite) full-stack app for
peer-to-peer home & vehicle swapping. See `README.md` for the full architecture.

## Conventions

- **Layers:** UI (`src/app`, `src/components`) → API (`src/app/api`) →
  services (`src/lib`) → Prisma. UI never touches the DB directly except in
  Server Components, which still go through `src/lib/prisma`.
- **Auth:** use `getCurrentUser()` from `src/lib/auth.ts`. Every mutating route
  must re-check authorization server-side.
- **Validation:** validate request bodies with Zod at the top of each Route
  Handler before touching Prisma.
- **Theme:** all colors/spacing tokens live in `src/app/globals.css`. Prefer
  the semantic classes (`.panel`, `.btn-primary`, `.pill`, `.input`) and CSS
  variables over hard-coded values so the theme stays swappable.

## Next.js 16 specifics

This project runs Next.js 16 (App Router). A few request-time APIs are async:

- `cookies()` from `next/headers` returns a Promise — `await` it.
- Page/route `params` and page `searchParams` are Promises — `await` them.

## Common tasks

```bash
npm run dev        # dev server
npm run db:reset   # wipe + recreate + reseed the SQLite DB
npm run build      # production build (also typechecks)
```
