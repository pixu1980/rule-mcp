/** Labeled pairs for the five rule-backend-fastify guardrails. */

const SKILL = "rule-backend-fastify";
const APP = "src/routes/users.ts";
const PLUGIN = "src/plugins/db.ts";
const BODY = "skills/rule-backend-fastify/SKILL.md";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, fileList?: string[], why: string, code: string}>} */
export const BACKEND_FASTIFY_CORPUS = [
  {
    rule: "fastify-schema-every-route",
    skill: SKILL,
    label: "bad",
    fileName: APP,
    why: "the inline route registration has no schema block",
    code: 'fastify.get("/users", async (req, reply) => {\n  return db.findUsers();\n});\n',
  },
  {
    rule: "fastify-schema-every-route",
    skill: SKILL,
    label: "good",
    fileName: APP,
    why: "the inline route declares a response schema",
    code: 'fastify.get("/users", { schema: { response: { 200: { type: "array" } } } }, async (req, reply) => {\n  return db.findUsers();\n});\n',
  },
  {
    rule: "fastify-plugin-encapsulation",
    skill: SKILL,
    label: "bad",
    fileName: PLUGIN,
    why: "decorate adds shared state outside fastify-plugin",
    code: 'fastify.decorate("db", dbPool);\n',
  },
  {
    rule: "fastify-plugin-encapsulation",
    skill: SKILL,
    label: "good",
    fileName: PLUGIN,
    why: "the decorator sits inside a fastify-plugin wrapper",
    code: 'import fp from "fastify-plugin";\nexport default fp(async (fastify) => {\n  fastify.decorate("db", dbPool);\n});\n',
  },
  {
    rule: "fastify-heading-names-framework",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    why: "the testing heading names NestJS instead of Fastify",
    code: "## NestJS Testing\n\n- app.inject() for integration tests\n",
  },
  {
    rule: "fastify-heading-names-framework",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    why: "the heading names Fastify",
    code: "## Fastify Testing\n\n- app.inject() for integration tests\n",
  },
  {
    rule: "fastify-owner-named",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    why: "the schema validation section delegates without an owner",
    code: "## Fastify Schema Validation & Serialization\n\n- Use JSON Schema for validation\n",
  },
  {
    rule: "fastify-owner-named",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    why: "the section names the validation, logging and pooling owners",
    code: "## Fastify Schema Validation & Serialization\n\nFormats stay with rule-data-validation; logging with rule-devops-observability; pooling with rule-data (connection-pool).\n",
  },
  {
    rule: "fastify-route-schema",
    skill: SKILL,
    label: "bad",
    fileName: APP,
    why: "the fastify.route object has no schema block",
    code: 'fastify.route({ method: "GET", url: "/users", handler: async () => db.findUsers() });\n',
  },
  {
    rule: "fastify-route-schema",
    skill: SKILL,
    label: "good",
    fileName: APP,
    why: "the fastify.route object declares a schema",
    code: 'fastify.route({ method: "GET", url: "/users", schema: { querystring: { type: "object" } }, handler: async () => db.findUsers() });\n',
  },
];
