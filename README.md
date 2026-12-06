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

Run the services in separate terminals:

```sh
pnpm --filter @pull-owl/api dev
pnpm --filter @pull-owl/platform dev
pnpm --filter @pull-owl/worker dev
```

The review agent itself is configured in `harness.config.ts` (model and provider) and `prompt.md`
(review instructions).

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
