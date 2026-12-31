/** Routing prompts added by the rule-backend router plan: one per backend leaf, none names a skill. */

/** @type {Array<{ prompt: string, expect: string, area: string, note?: string }>} */
export const BACKEND_ROUTING_CORPUS = [
  {
    prompt: "express middleware order for error handling",
    expect: "backend-express",
    area: "backend",
    note: "routes to the Express leaf without naming the skill",
  },
  {
    prompt: "fastify route schema validation",
    expect: "backend-fastify",
    area: "backend",
    note: "routes to the Fastify leaf without naming the skill",
  },
  {
    prompt: "graphql query depth limit and n+1 resolvers",
    expect: "backend-graphql",
    area: "backend",
    note: "routes to the GraphQL leaf without naming the skill",
  },
  {
    prompt: "hono secure headers on edge runtime",
    expect: "backend-hono",
    area: "backend",
    note: "routes to the Hono leaf without naming the skill",
  },
  {
    prompt: "nestjs modules dependency injection validation pipe",
    expect: "backend-nestjs",
    area: "backend",
    note: "routes to the NestJS leaf without naming the skill",
  },
  {
    prompt: "node runtime outbound http timeout and memory",
    expect: "backend-node",
    area: "backend",
    note: "routes to the Node runtime leaf without naming the skill",
  },
  {
    prompt: "jwt verification and csrf cookie protection",
    expect: "backend-security",
    area: "backend",
    note: "routes to the backend security leaf without naming the skill",
  },
  {
    prompt: "worker_threads pool for server cpu tasks",
    expect: "backend-workers",
    area: "backend",
    note: "routes to the server workers leaf without naming the skill",
  },
];
