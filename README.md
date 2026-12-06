# pullOwl

An agent that reviews GitHub pull requests and reports what is dangerous, what needs a fix, and
what is optional.

## Local development

Start Postgres and Redis:

```sh
docker compose up -d
```

Apply database migrations:

```sh
pnpm --filter @pull-owl/db db:migrate
```

Run all services from the repository root:

```sh
pnpm dev
```

The development services load environment variables from the root `.env` file.

The review agent itself is configured in `harness.config.ts` (model and provider) and `prompt.md`
(review instructions).

### Evaluating the reviewer

The review agent lives in `packages/agents`. Its cases, fixtures, and gates live beside it under
`src/evals/`:

```sh
pnpm --filter @pull-owl/agents eval              # every suite, three trials per case
pnpm --filter @pull-owl/agents eval --suite=floor
pnpm --filter @pull-owl/agents eval --case=ownership-check-removed --trials=1
```

The suite spends model tokens. A run writes a baseline to `src/evals/baselines/` and compares
against the committed one, so a result you trust should be committed; see
`docs/decision/0004-evaluate-the-reviewer-with-planted-defects.md` for what the suites mean.
Fast checks that need no model:

```sh
pnpm --filter @pull-owl/agents test
```

### Environment

| Variable | Used by | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | api, worker, db | Postgres connection string |
| `REDIS_URL` | api, worker | BullMQ connection string, defaults to `redis://localhost:6379` |
| `OPENROUTER_API_KEY` | worker | Model access through the gateway in `harness.config.ts` |
| `BETTER_AUTH_SECRET` | api | Session signing secret |
| `BETTER_AUTH_URL` | api | Public API URL, defaults to `http://localhost:3000` |
| `WEB_URL` | api | Allowed web origin for CORS, defaults to `http://localhost:5173` |
| `VITE_API_URL` | platform | API base URL, defaults to `http://localhost:3000` |
