# BASIS — Trading Journal (MERN)

A trading journal for futures order flow: log fills (manually or by
import), get FIFO-matched realized P&L on closed trades, and
mark-to-market unrealized P&L on open positions once you feed it live
prices.

```
trading-journal-mern/
  server/   Express + MongoDB (Mongoose) API, JWT auth
  client/   React (Vite) frontend
```

## Why it's built this way

- **FIFO matching happens server-side**, from raw fills stored in Mongo
  — never from a pre-computed P&L number. That means changing a
  contract's $-per-point in Settings retroactively recalculates every
  trade, with no data migration.
- **No hardcoded tick values.** ASX interest-rate futures (IR, YT, XT,
  IB, ZN, ...) price off yield, so their $ value per tick moves with
  the yield level — there's no single number that's always correct.
  You set "$ per 1.00 of price movement" per contract in Settings
  (back it out from one confirmed trade on your statement), and it's
  stored per-user in Mongo.
- **Auth is stateless JWT**, so the API has no server-side session
  state — you can run multiple instances behind a load balancer with
  zero sticky-session logic.
- **Trades are derived, not stored.** `GET /api/trades` reads a user's
  raw fills and computes closed trades + open positions on the fly.
  For a personal journal this is trivially fast; the code has a note
  in `tradesController.js` about the next step if fill volume ever
  gets large enough to need it precomputed.

## Getting started

### 1. MongoDB

Use a local MongoDB or an [Atlas](https://www.mongodb.com/atlas) free
cluster. You'll need a connection string like:

```
mongodb+srv://<user>:<password>@<cluster>.mongodb.net/trading-journal
```

### 2. Server

```bash
cd server
cp .env.example .env
# edit .env: paste in MONGODB_URI, and a random JWT_SECRET
#   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
npm install
npm run dev
```

Runs on `http://localhost:5000`. Health check: `GET /api/health`.

### 3. Client

```bash
cd client
npm install
npm run dev
```

Runs on `http://localhost:5173` and proxies `/api` requests to the
server (see `vite.config.js`) — no CORS setup needed for local dev.

### 4. Use it

Open `http://localhost:5173`, register an account, and start adding
fills — either one at a time with the **Add a fill** form, or by
importing a CSV/Excel export (**Import file**). Open **Settings** and
set a $-per-point value for each contract prefix you trade so P&L
isn't $0.

## Manual fills vs. file import

Both write to the same `Fill` collection:

- **Manual** (`POST /api/fills`) — adds one fill. Used by the "Add a
  fill" form. Also `PUT /api/fills/:id` to edit and `DELETE
  /api/fills/:id` to remove one.
- **Import** (`POST /api/fills/upload`) — parses a CSV/XLSX and
  **replaces** all of a user's fills with what's in the file. Good for
  bulk re-imports; not additive. If you want imports to merge with
  manual entries instead of replacing them, that's a one-function
  change in `fillsController.js` (`replaceFillsForUser` → an
  insert-only version).
- **Sheet sync** (`POST /api/fills/sync-sheet`) — same replace
  behavior, fetched server-side from a Google Sheet published as CSV
  (avoids the CORS issues a client-side fetch would hit).

## Live prices & unrealized P&L

Every fill that hasn't been matched into a closed trade is an **open
position** (`GET /api/trades` returns these separately from closed
`trades`). To value them, the app needs a live price per contract
prefix:

- Right now, prices are entered by hand in the **Open Positions**
  table (`PUT /api/prices` — `{ prefix, price }`), stored in the
  `LivePrice` collection with `source: "manual"`.
- **When you have your market-data API details** (base URL, auth, and
  how it names IR/YT/ZN/IB/XT etc.), open
  `server/src/services/marketDataProvider.js` — there's one function,
  `fetchLivePricesFromApi()`, to fill in. It should return
  `{ [prefix]: price }`. Wire it to run on a timer (or hit
  `POST /api/prices/sync` from a cron job / the client) and every
  unrealized P&L number updates automatically — nothing else in the
  app needs to change, since `positionsService.computeUnrealized()`
  already treats manual and API-sourced prices identically.

## Scaling notes

- Mongo indexes are set on `{ user, date }` and `{ user, contract,
  date }` on `Fill` — the two access patterns this app actually uses.
- `helmet`, `compression`, and rate limiting (`express-rate-limit`)
  are on by default in `app.js`.
- The API is stateless (JWT, no sessions), so it scales horizontally —
  put N instances behind a load balancer pointed at the same Mongo
  cluster.
- `mongoose.connect` uses a pooled connection (`maxPoolSize: 20` by
  default in `config/db.js`) shared across requests in each instance.

## API summary

| Method | Path                  | Notes                                  |
|--------|-----------------------|-----------------------------------------|
| POST   | /api/auth/register    | `{ name, email, password }`             |
| POST   | /api/auth/login       | `{ email, password }`                   |
| GET    | /api/auth/me          | current user                            |
| GET    | /api/fills            | paginated, `?page&limit`                |
| POST   | /api/fills            | manual single fill                      |
| PUT    | /api/fills/:id        | edit a fill                             |
| DELETE | /api/fills/:id        | delete a fill                           |
| DELETE | /api/fills            | clear all fills                         |
| POST   | /api/fills/upload     | multipart `file` (csv/xlsx)             |
| POST   | /api/fills/sync-sheet | `{ url }` published Google Sheet CSV    |
| GET    | /api/settings         | point values, data order, sheet URL     |
| PUT    | /api/settings         | update settings                         |
| GET    | /api/trades           | closed trades, summary, open positions  |
| GET    | /api/prices           | live prices on file                     |
| PUT    | /api/prices           | `{ prefix, price }` manual set          |
| DELETE | /api/prices/:prefix   | remove a live price                     |
| POST   | /api/prices/sync      | scaffolded — wire up your API here      |

All routes except `/auth/register`, `/auth/login`, and `/health`
require `Authorization: Bearer <token>`.
