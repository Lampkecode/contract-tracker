# Contract Tracker

A personal, local-first web app to **discover, track, and apply for U.S. government
software/programming contracts** posted on [SAM.gov](https://sam.gov). It pulls
opportunities from the official SAM.gov "Get Opportunities" API, caches them in a
local SQLite file, and gives you a filterable list, a detail view with the official
"how to respond" path, a personal pipeline (Interested → Pursuing → Applied → Passed),
and a dashboard of upcoming deadlines and new matches.

Single user, runs on your machine. No accounts, no hosting, no auto-bidding.

> **It does not submit bids.** SAM.gov has no programmatic bid submission. This app
> deep-links to the official posting, surfaces the contacts and instructions, and
> tracks your status — you respond through SAM.gov yourself. Most awards require an
> **active SAM.gov entity registration (UEI)**; the app flags this on every opportunity.

![Opportunities list with filters and fit scores](docs/screenshots/opportunities.png)

<img src="docs/screenshots/detail.png" width="560" alt="Opportunity detail with fit score and pipeline tracking">

## Stack

TypeScript end-to-end: Node + Express + better-sqlite3 (backend), React + Vite
(frontend). One `npm run dev` starts both.

## Setup

1. **Prerequisites:** Node 18+ (built and tested on Node 24). No Python needed.

2. **Get a free API key.** SAM.gov uses an api.data.gov key:
   - Sign up at **https://api.data.gov/signup/** — you get a key by email instantly.
   - (The same key works across data.gov APIs, including SAM.gov.)

3. **Configure:**
   ```bash
   cd contract-tracker
   npm install
   cp .env.example .env
   ```
   Open `.env` and paste your key:
   ```
   SAM_API_KEY=your_key_here
   ```
   The key is read only from this env var and is **never** stored in code. `.env` is
   gitignored — don't commit it.

4. **Run:**
   ```bash
   npm run dev
   ```
   - Frontend: http://localhost:5173
   - API: http://localhost:3001 (the dev server proxies `/api` to it)

   On first run the database is empty. Click **Refresh now** in the header to pull the
   latest opportunities for your default NAICS codes. A background refresh also runs on
   startup and on a schedule (see below).

## Production-style run

```bash
npm start
```
Builds the frontend and serves it from the Express server at http://localhost:3001.

## Configuring what gets pulled

All defaults live in [`config/filters.ts`](config/filters.ts) — edit them, no code
changes needed elsewhere:

- `DEFAULT_NAICS` — NAICS codes pulled on each refresh (one API call per code).
  Defaults: `541511, 541512, 541513, 541519` (custom programming, systems design, etc.).
- `DEFAULT_PSC_PREFIX` — PSC series for the default search. Default `D3` (IT/telecom).
- `DEFAULT_LOOKBACK_DAYS` — how far back each refresh looks (default 90; SAM caps a
  single query at 1 year).

Environment knobs (in `.env`):
- `REFRESH_CRON` — background refresh schedule (default `0 */6 * * *`, every 6 hours).
- `REFRESH_ON_STARTUP` — run a pull when the server starts (`true`/`false`).
- `PORT` — backend port (default 3001).

## How it works (and two API realities)

- **Refresh** loops your configured NAICS codes (the API takes one code per call),
  upserting results into `data/sam.db`. Everything else — keyword, PSC prefix,
  set-aside, place, posted/deadline dates, value — is filtered **client-side over the
  cache**, so you can combine filters the API can't and avoid hammering it.
- **Descriptions** are fetched lazily: the API returns a description *URL*, so the
  full text is loaded (with your key) the first time you open an opportunity, then cached.
- **Contract value** is best-effort. SAM only exposes a dollar figure *after award*
  (`award.amount`) — there's no estimated value for open solicitations. The value
  filter only matches notices that carry an amount; everything else shows
  "Value not listed." No invented numbers.

## Tests

```bash
npm test          # vitest: client-side filter + SAM→DB mapper
npm run typecheck # tsc on server and web
```

## Project layout

```
config/filters.ts   configurable NAICS/PSC/lookback defaults
server/             Express API, SQLite, SAM client, refresh job
  sam.ts            SAM.gov API client
  refresh.ts        loops NAICS -> upserts; cron + manual
  filter.ts         pure client-side filtering (unit-tested)
  mapper.ts         SAM record -> DB row (unit-tested)
  routes/           opportunities, pipeline, searches, dashboard, refresh
web/                React + Vite frontend (list, detail, pipeline, dashboard, saved)
data/sam.db         local cache (created on first run; gitignored)
```

## Optional: use it from your phone

It's local-only by design. If you want it on other devices on your network, run it and
point a tunnel at port 5173/3001 (e.g. [Tailscale](https://tailscale.com/) or a
reverse proxy). Nothing in the app requires it.
