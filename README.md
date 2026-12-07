# leetcode-sync

LeetCode stats as **a REST API and a CLI**, built on one NestJS codebase.

- **API** (`src/main.ts`): serves your synced public LeetCode stats from MongoDB. Reads never call LeetCode; data is only fetched on `POST /api/v1/sync`. Powers the stats dashboard on [vinayaksaxena.netlify.app](https://vinayaksaxena.netlify.app).
- **CLI** (`src/cli.ts`): checks your session, prints stats, lists solved problems, exports JSON, and triggers a sync on the deployed API.

```
 Portfolio ── GET /api/v1/stats ──▶ StatsController ──▶ StatsService ──▶ StatsRepository ──▶ MongoDB (1 doc)
 CLI `sync` ─ POST /api/v1/sync ──▶ (x-sync-token)          └── ProfileService ──▶ LeetCode GraphQL
 CLI `profile` / `export` ───────────────────────────────────┘
```

## Architecture

| Layer        | Files                                                                      | Notes                                                                                                                                                             |
| ------------ | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Entry points | `src/main.ts`, `src/cli.ts`                                                | Separate root modules: `AppModule` (HTTP + Mongo) and `CliAppModule` (no server, no DB).                                                                          |
| Controllers  | `modules/stats/stats.controller.ts`, `modules/health/health.controller.ts` | Thin HTTP layer, documented with Swagger at `/docs`.                                                                                                              |
| Services     | `modules/stats/stats.service.ts`, `modules/leetcode/*`                     | Business logic shared by the API and the CLI.                                                                                                                     |
| Repository   | `modules/stats/stats.repository.ts`                                        | MongoDB access. Each sync **overwrites** the single stats document (`_id` = username, upsert) and deletes any other, so the collection never holds stale entries. |
| Guard        | `modules/stats/guards/sync-token.guard.ts`                                 | `POST /sync` needs the `x-sync-token` header (constant-time compare).                                                                                             |

### API

| Method | Path             | Description                                                                                                                                     |
| ------ | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET`  | `/api/v1/stats`  | Last synced stats (`404` until the first sync). Cached for 1h.                                                                                  |
| `POST` | `/api/v1/sync`   | Fetch from LeetCode and overwrite the stored stats. Requires `x-sync-token`. A LeetCode failure returns `502` and leaves stored data untouched. |
| `GET`  | `/api/v1/health` | Database status and stored document count.                                                                                                      |
| `GET`  | `/docs`          | Swagger UI.                                                                                                                                     |

## Deploy (Render + MongoDB Atlas)

1. Create a free **MongoDB Atlas** M0 cluster, add a database user, allow access from anywhere (`0.0.0.0/0`), and copy the connection string.
2. In **Render**, choose _New → Blueprint_ and select this repo. `render.yaml` creates the service; paste the Atlas string into `MONGODB_URI`. `SYNC_TOKEN` is generated for you.
3. Once it is live, run the first sync (below). Free instances sleep when idle, so the first request after a while can take ~1 minute.

Run the API locally with `npm run start:dev` and the variables from `.env.example`.

## CI/CD

**CI** — [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every pull request and every push to `main`:

| Step            | Why                                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------------------- |
| `npm ci`        | Installs exactly what `package-lock.json` pins; fails if it and `package.json` disagree                       |
| `npm run build` | Compiles the TypeScript, so type errors fail the check                                                        |
| `docker build`  | Builds the same image Render deploys, so a broken Dockerfile shows up in the PR instead of as a failed deploy |

**CD** — Render deploys from `main` (`autoDeploy: true` in `render.yaml`): every merge builds the Docker image and replaces the running service. Render does not wait for the CI check, so merge only green pull requests.

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Get your LeetCode session cookie

Only `login`, `stats` and `list` need this. The API and the `profile` / `export` commands use public data. The CLI authenticates using your `LEETCODE_SESSION` cookie instead of a username/password login:

1. Log in to [leetcode.com](https://leetcode.com) in your browser.
2. Open DevTools → **Application** (Chrome) or **Storage** (Firefox) → **Cookies** → `https://leetcode.com`.
3. Copy the value of the `LEETCODE_SESSION` cookie.

### 3. Configure environment variables

Copy `.env.example` to `.env` and fill in what you need.

### 4. Build the project

```bash
npm run build
```

### 5. Link the CLI globally

```bash
npm link
```

This registers `leetcode-sync` as a real executable on your `PATH` (backed by `dist/main.js`). Do this once per machine — after that, `leetcode-sync <command>` works from anywhere.

> Note: type the full `leetcode-sync <command>`, never a bare command name like `login` on its own — `login` is also a real macOS/Unix system command (for switching OS users), and if you type it without the `leetcode-sync` prefix your shell will run that instead and prompt you for OS credentials, not your LeetCode session.

## Running the CLI

Once linked:

```bash
leetcode-sync <command> [options]
```

During development, run against source with:

```bash
npm run cli:dev -- <command> [options]
```

### Available commands

#### `login`

Verifies that your `LEETCODE_SESSION` cookie is valid.

```bash
leetcode-sync login
```

```text
✓ Logged in as <your-username>
```

#### `stats`

Shows your accepted/failed/untouched question counts and beats-percentage by difficulty.

```bash
leetcode-sync stats
```

#### `list`

Lists your solved problems (frontend ID, difficulty, title). By default this fetches a single page (50 problems).

```bash
leetcode-sync list
```

Use `--all` (or `-a`) to page through the full list of solved problems:

```bash
leetcode-sync list --all
```

```
Found 487 problems

   1  Easy    Two Sum
   2  Medium  Add Two Numbers
   4  Hard    Merge k Sorted Lists
...
```

#### `profile`

Public stats for `LEETCODE_USERNAME` (or `--username`). No session needed. Add `--json` for raw output.

```bash
leetcode-sync profile
```

#### `export`

Writes the same JSON the API serves. The portfolio uses this as its offline fallback:

```bash
leetcode-sync export --out ../Desktop/PortFolio/src/leetcode-snapshot.json
```

#### `sync`

Asks the deployed API to refresh its stored stats. Needs `LEETCODE_SYNC_API_URL` and `SYNC_TOKEN`:

```bash
leetcode-sync sync
```

## Development

```bash
# API with hot reload
npm run start:dev

# type-check / lint
npm run lint

# formatting (CI does not check this yet)
npx prettier --check .
```
