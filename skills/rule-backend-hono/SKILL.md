---
name: rule-backend-hono
description: >-
  Use when building Hono 4+ edge-compatible APIs. Covers middleware, Zod validation, RPC-style type sharing, and multi-runtime deployment.
tags:
  - "hono"
  - "ultrafast"
  - "edge"
  - "api"
  - "serverless"
  - "workers"
  - "rpc"
  - "lightweight"
  - "multiruntime"
  - "typescript"
  - "cloudflare"
  - "workers"
  - "serverless"
frameworks: [all]
inherits: [rule-backend]
guardrails:
  - hono-bindings-typed
  - hono-middleware-order
  - hono-runtime-portability
  - hono-owner-named
  - hono-secure-headers
---

# rule-backend-hono - Hono Best Practices

## Hono Architecture

- Lightweight, framework-agnostic - runs on Node.js, Cloudflare Workers, Bun, Deno
- **Router-first** - choose `smartRouter` for broadest runtime compatibility
- Middleware chain is the application - every feature is middleware
- RPC-style type sharing between client and server

```typescript
import { Hono } from "hono";
import { cors } from "hono/cors";
import { jwt } from "hono/jwt";

const app = new Hono();

app.use("/api/*", cors({ origin: ALLOWED_ORIGINS }));
app.use("/api/*", jwt({ secret: process.env.JWT_SECRET! }));

app.get("/api/v1/users/:id", async (c) => {
  const id = c.req.param("id");
  const user = await db.getUser(id);
  return c.json(user);
});
```

## Hono Request Validation

Value formats and schemas are owned by
[rule-data-validation](../rule-data-validation/SKILL.md); transport hardening
and header policy stay with
[rule-backend-security](../rule-backend-security/SKILL.md); secure headers
middleware wiring is checked by `hono-secure-headers`.

- `zod` + `@hono/zod-openapi` for request validation and OpenAPI generation
- Type inference from Zod schemas for end-to-end type safety
- Automatic 400 responses on validation failure

## Hono Performance Characteristics

- **Smallest and fastest** Node.js/edge framework (< 20KB bundle)
- ~45k req/s on Node.js 20 - comparable to Fastify
- Zero-dependency core - add only what you need
- Built-in middleware tree for optimal performance

## Hono Multi-Runtime Deployment

The six inherited `rule-backend` rules keep one owner (ADR 338); Hono changes
their enforcement on edge and serverless runtimes:

| Inherited rule     | Hono translation                                                     |
| ------------------ | -------------------------------------------------------------------- |
| `helmet-headers`   | `hono/secure-headers` middleware at the app boundary                 |
| `cors-explicit`    | `hono/cors` with an explicit origin list, never `*` with credentials |
| `rate-limiting`    | edge/gateway/WAF or shared store, not an in-memory isolate handler   |
| `error-exposure`   | `app.onError` returns stable error codes without traces or secrets   |
| `input-validation` | Zod + `@hono/zod-openapi` at the route boundary (unchanged)          |
| `sql-injection`    | parameterized queries across D1/Hyperdrive bindings (unchanged)      |

```typescript
// Node.js
serve(app);
// Cloudflare Worker
export default app;
// Bun
export default app;
```

## Hono RPC Client

- `@hono/rpc-client` for type-safe API calls from frontend
- Shared types between `api/` and `web/` packages
- No code generation - types inferred from server code

## Hono Testing

- `app.request()` for integration tests (no HTTP server)
- `@hono/testing` for full request/response cycle
- Works with Vitest out of the box

## See also

- [rule-mcp](../rule/SKILL.md) - Central skill index and dispatcher
- [rule-backend](../rule-backend/SKILL.md) - Backend umbrella
- [rule-data-postgresql](../rule-data-postgresql/SKILL.md) - PostgreSQL
