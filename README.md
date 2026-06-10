# SwapAway — TravelNow

**Travel more by swapping homes and vehicles, peer-to-peer, for free.**

People want to travel but drop out because of cost. SwapAway removes the single
biggest line item — lodging and transport — by connecting members who mutually
exchange their homes and/or vehicles for a set period. No money ever changes
hands, and every accepted swap generates a plain-language **legal agreement**
that both members e-sign in-app.

This repo is a complete, working full-stack application: authentication,
listings, search, swap proposals, real-time-ish messaging, and an
auto-generated exchange agreement with electronic signatures.

---

## Table of contents

- [Tech stack](#tech-stack)
- [System design](#system-design)
- [Project structure & modularity](#project-structure--modularity)
- [Data model](#data-model)
- [The legal layer](#the-legal-layer)
- [Running locally](#running-locally)
- [Demo accounts](#demo-accounts)
- [API reference](#api-reference)
- [Design system](#design-system)

---

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| **Framework** | [Next.js 16](https://nextjs.org) (App Router) | One codebase for server-rendered pages **and** the REST API (Route Handlers). Server Components fetch data directly from the DB with no client waterfall. |
| **Language** | TypeScript (strict) | End-to-end type safety from the database row to the React prop. |
| **Database** | SQLite | Zero-config and file-based — clone and run. Swappable for Postgres by changing one line in `schema.prisma`. |
| **ORM** | [Prisma 6](https://www.prisma.io) | Typed queries, declarative schema, and migrations. The generated client is the single source of truth for data shapes. |
| **Auth** | `bcryptjs` + `jsonwebtoken` in an httpOnly cookie | Stateless sessions, no third-party auth dependency, passwords hashed with bcrypt. |
| **Validation** | [Zod](https://zod.dev) | Every API request body is parsed and validated at the boundary; invalid input never reaches the database. |
| **Styling** | Tailwind v4 + a small semantic CSS token layer | Utility classes for layout, a themeable token system (`globals.css`) for the brand. The entire look is controlled from one file. |
| **Fonts** | `next/font` (DM Sans + Space Grotesk) | Self-hosted, zero layout shift. |

### Why Next.js App Router specifically

- **Server Components** (e.g. `dashboard/page.tsx`, `browse/page.tsx`) query
  Prisma directly on the server and stream HTML — fast first paint, no exposed
  API for read paths, no loading spinners for initial data.
- **Client Components** (e.g. `SwapRoom.tsx`, `NewListingForm.tsx`) handle the
  interactive bits (messaging, signing, forms) and talk to the REST API.
- **Route Handlers** under `src/app/api/**` are the typed REST backend, reused
  by client components and available to any external consumer.

---

## System design

```
                         ┌──────────────────────────────────────────┐
   Browser               │              Next.js server              │
 ┌──────────┐  request   │  ┌───────────────┐    ┌────────────────┐ │
 │  React   │──────────► │  │ Server         │    │ Route Handlers │ │
 │  pages   │            │  │ Components     │    │  (REST API)    │ │
 │ (RSC +   │ ◄──────────│  │ (read paths)   │    │ (write paths)  │ │
 │  client) │   HTML     │  └───────┬────────┘    └────────┬───────┘ │
 └────┬─────┘            │          │     services layer    │        │
      │   fetch()        │          ▼      (src/lib/*)       ▼        │
      └────────────────► │   ┌──────────────────────────────────┐    │
          JSON           │   │ auth · prisma · agreement · format │   │
                         │   └──────────────────┬─────────────────┘   │
                         │                      ▼                      │
                         │              ┌──────────────┐               │
                         │              │  SQLite (Prisma)             │
                         │              └──────────────┘               │
                         └──────────────────────────────────────────┘
```

**Layered, with a clear dependency direction.** Nothing in the UI talks to the
database directly; everything goes through the `lib/` services layer.

1. **Presentation** — pages and components in `src/app` and `src/components`.
2. **Transport** — Route Handlers in `src/app/api` validate input (Zod),
   enforce authorization, and return JSON.
3. **Services / domain** — `src/lib`: the Prisma client singleton, auth
   (hashing, JWT, session cookie), the agreement generator, and formatting
   helpers. This is the only layer that knows about persistence and crypto.
4. **Persistence** — Prisma + SQLite.

**Security model**

- Passwords are bcrypt-hashed; plaintext is never stored or logged.
- Sessions are signed JWTs in an `httpOnly`, `sameSite=lax` cookie — not
  readable by JavaScript, mitigating XSS token theft.
- **Authorization is enforced server-side on every mutation.** A user can only
  see and act on swaps they are a party to; only the host can accept/decline,
  only the proposer can cancel; illegal state transitions return `400`.
- Validation happens at the API boundary, so the database only ever sees
  well-formed data.

**State machine for a swap**

```
PENDING ──accept──►  ACCEPTED ──complete──► COMPLETED
   │                    │
   ├──decline──► DECLINED
   └──cancel───► CANCELLED
```

The agreement can only be drafted/signed once a swap is `ACCEPTED`, and a swap
can only be completed from `ACCEPTED`. These rules live in
`src/app/api/swaps/[id]/route.ts` and are not bypassable from the client.

---

## Project structure & modularity

```
src/
├── app/
│   ├── layout.tsx            # Root shell: fonts, NavBar, footer
│   ├── page.tsx              # Landing page (Server Component)
│   ├── globals.css           # The ENTIRE theme — design tokens + semantic classes
│   ├── browse/               # Search + filter listings
│   ├── listings/
│   │   ├── [id]/             # Listing detail + propose-swap
│   │   └── new/              # Create a listing
│   ├── dashboard/            # Owner hub: listings + swap activity
│   ├── messages/             # Swaps inbox
│   ├── swaps/[id]/           # A single swap "room"
│   ├── profile/              # Edit profile
│   ├── legal/                # How it works + the legal explainer
│   └── api/                  # REST backend (Route Handlers)
│       ├── auth/             # signup · login · logout · me
│       ├── listings/         # list/search · create · get · pause
│       ├── swaps/            # create · list · status · messages · agreement
│       └── profile/          # update profile
├── components/               # Reusable UI (presentational + interactive)
│   ├── NavBar.tsx · Avatar.tsx · ListingCard.tsx · ListingMedia.tsx
│   ├── StatusBadge.tsx
│   ├── AuthForm.tsx · NewListingForm.tsx · ProposeSwapForm.tsx · ProfileForm.tsx
│   ├── SwapRoom.tsx          # Actions + agreement + live chat, in one place
│   └── ...
└── lib/                      # Services / domain layer
    ├── prisma.ts             # Prisma client singleton
    ├── auth.ts               # hashing, JWT, session cookie, getCurrentUser()
    ├── agreement.ts          # generates the exchange agreement text
    └── format.ts             # date/JSON/status helpers
prisma/
├── schema.prisma            # The data model
└── seed.ts                  # Demo users, listings, and an in-progress swap
```

**How modularity shows up in practice:**

- **One source of truth for the look.** Components reference semantic classes
  (`.panel`, `.btn-primary`, `.pill`) and CSS variables (`--coral`, `--line`).
  The app was redesigned from a dark theme to this minimalist light theme by
  rewriting **only `globals.css`** — zero component changes.
- **One source of truth for auth.** `getCurrentUser()` is the single guard used
  by every page and API route.
- **One source of truth for the legal text.** `generateAgreement()` is a pure
  function used by both the API and the seed script.
- **Composable UI.** `SwapRoom` is assembled from small, independently
  understandable pieces (`SwapActions`, `AgreementPanel`, `MessageThread`).

---

## Data model

`prisma/schema.prisma`:

- **User** — credentials, profile, avatar color.
- **Listing** — a `HOME` or `VEHICLE`, with type-specific fields (bedrooms/guests
  vs. vehicle kind/seats), an availability window, amenities, and photos.
- **SwapProposal** — links a proposer and a host, the host's listing, an
  optional offered listing (reciprocal vs. one-way), dates, and a status.
- **Message** — chat messages scoped to a swap.
- **Agreement** — the generated terms plus two e-signature flags and timestamps
  (one per member), unique per swap.

SQLite has no arrays/enums, so list fields (`photos`, `amenities`) are stored as
JSON strings and parsed via `lib/format.ts`; enum-like fields (`type`, `status`)
are validated strings.

---

## The legal layer

This is the part that makes a free, peer-to-peer exchange actually workable.
Because no money changes hands, the **agreement between members is the product's
core protection.** The in-app `/legal` page explains it to users; here is the
engineering and reasoning behind it.

**1. The exchange is structured as a barter, not a rental.** Members exchange
*access*, never cash. There is no monetary consideration, so each swap is a
reciprocal (or one-way) **license to occupy / use** for a fixed period — not a
tenancy or a paid short-term rental. That keeps swaps outside most
lodging-tax and short-term-rental licensing regimes (which are triggered by
*payment* for accommodation) and avoids creating tenant protections that a paid
lease would.

**2. Every accepted swap auto-generates a written, signed agreement.** The
moment a host accepts, `generateAgreement()` produces a plain-language
**Peer-to-Peer Exchange Agreement** naming both members, both assets, the dates,
and the terms. Both parties **e-sign in-app**, and the signed copy with
timestamps is retained on the swap record. A dated, signed instrument is what
turns an informal handshake into something a member can rely on.

**3. The agreement covers the things disputes actually arise over:**

- **Care & condition** — return as received, ordinary wear excepted.
- **Responsibilities** — utilities beyond ordinary use, tolls, fuel, fines,
  and disclosure of house rules / operating instructions.
- **Right to offer & insurance** — each member warrants they may lawfully lend
  the asset and that required insurance is in force.
- **Damage & liability** — prompt reporting and good-faith coordination on
  repair/replacement.
- **Cancellation** — written notice through the platform before the swap begins.

**4. The platform is a facilitator, not a party.** SwapAway introduces members
and provides the template + record-keeping. It is **not** a party to any
exchange, takes no cut, and is not a broker, insurer, or guarantor. This is
stated explicitly in the generated text and on `/legal`.

**5. Insurance is flagged, not assumed.** Uncompensated guests/borrowers are
usually treated differently from paying renters by home and auto policies — but
this is policy-specific, so the product asks members to confirm their own
coverage and disclose anything a guest must know (e.g. named-driver
requirements on a vehicle).

> The generated agreement is a template to make expectations explicit. It is not
> legal advice; laws differ by jurisdiction, and members are pointed to seek
> local advice for high-value exchanges.

See `src/lib/agreement.ts` for the generator and `src/app/legal/page.tsx` for
the user-facing explainer.

---

## Running locally

Requirements: Node 18+ and npm.

```bash
# 1. Install dependencies (also runs `prisma generate` via postinstall)
npm install

# 2. Create the SQLite database from the schema
npm run db:push

# 3. Seed demo users, listings, and an in-progress swap
npm run db:seed

# 4. Start the dev server
npm run dev
# → http://localhost:3000
```

Helpful scripts:

| Script | Does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run db:push` | Sync the schema to SQLite |
| `npm run db:seed` | Load demo data |
| `npm run db:reset` | Wipe + re-create + re-seed |
| `npm run db:studio` | Open Prisma Studio (DB GUI) |

`.env` holds `DATABASE_URL` and `JWT_SECRET` (change the secret in production).

---

## Demo accounts

After seeding, log in with any of these (password `password123` for all):

| Email | Who |
| --- | --- |
| `maya@example.com` | Lisbon loft + classic convertible; has incoming proposals |
| `diego@example.com` | Mexico City camper van; proposed a swap with Maya |
| `aiko@example.com` | Kyoto machiya; proposed a swap with Maya |

---

## API reference

All routes are JSON. Auth is via the session cookie set on login/signup.

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/signup` | Create account + start session |
| `POST` | `/api/auth/login` | Start session |
| `POST` | `/api/auth/logout` | End session |
| `GET` | `/api/auth/me` | Current user |
| `GET` | `/api/listings` | List/search (`?q=&type=&mine=1`) |
| `POST` | `/api/listings` | Create a listing |
| `GET` | `/api/listings/:id` | Listing detail |
| `DELETE` | `/api/listings/:id` | Pause (soft-delete) a listing |
| `GET` | `/api/swaps` | All swaps involving me |
| `POST` | `/api/swaps` | Propose a swap |
| `GET` | `/api/swaps/:id` | Swap detail (participants only) |
| `PATCH` | `/api/swaps/:id` | `accept` · `decline` · `cancel` · `complete` |
| `GET` / `POST` | `/api/swaps/:id/messages` | Read / send messages |
| `POST` | `/api/swaps/:id/agreement` | Draft the agreement (accepted swaps) |
| `PATCH` | `/api/swaps/:id/agreement` | E-sign as the current member |
| `PATCH` | `/api/profile` | Update name / location / bio |

---

## Design system

A deliberately minimal aesthetic: a warm-paper canvas, near-black ink, thin
hairlines, generous whitespace, and a single coral accent used sparingly. Two
typefaces — **Space Grotesk** for display, **DM Sans** for text. All of it is
defined as design tokens at the top of `src/app/globals.css`, so the theme is
re-skinnable from one place.

---

Built as a complete reference implementation — authentication, a relational data
model, a validated REST API, server-rendered pages, an interactive client, and a
real legal workflow, all in one cleanly layered codebase.
