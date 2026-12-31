# Billing service

Billing service is an internal tool that turns usage events into invoices so the finance team closes the month faster, unlike the spreadsheet it replaces.

## Architecture overview

The billing service reads usage events from the queue, stores invoices in PostgreSQL, and exposes one HTTP endpoint. A worker drains the queue and retries failed writes.

## Prerequisites

- Node.js version from `.nvmrc`
- `pnpm`
- Docker

## Quick start

```sh
pnpm install
pnpm dev
```

## Development workflow

- `pnpm dev` - run locally
- `pnpm test` - run the tests
- `pnpm lint` and `pnpm format` - keep checks clean

## Seed policy

Run `pnpm seed` once per fresh database, then re-run it after schema changes.

## Docker usage

```sh
docker compose up
```

Ports come from `compose.yaml`.

## Documentation

Run `pnpm docs` to serve the local guide.

## License

Internal use only; see [LICENSE](LICENSE).

## Agent extras

Not an agent repository.
