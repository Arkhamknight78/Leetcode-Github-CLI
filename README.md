# leetcode-sync

A CLI that talks to LeetCode's GraphQL API directly — no browser extension required — to check your session, view stats, and list your solved problems. Built with NestJS.

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Get your LeetCode session cookie

The CLI authenticates using your `LEETCODE_SESSION` cookie instead of a username/password login:

1. Log in to [leetcode.com](https://leetcode.com) in your browser.
2. Open DevTools → **Application** (Chrome) or **Storage** (Firefox) → **Cookies** → `https://leetcode.com`.
3. Copy the value of the `LEETCODE_SESSION` cookie.

### 3. Configure environment variables

Create a `.env` file in the project root:

```bash
LEETCODE_SESSION=<paste-your-session-cookie-here>
```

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

During development, you can skip the build/link step and run directly against source with:

```bash
npm run dev -- <command> [options]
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

## Development

```bash
# run against source with hot reload
npm run dev

# type-check / lint
npm run lint

# run tests
npm run test
```
