/** The rules rule-backend-fastify owns, in canonical order. */
import { fastifyHeadingNamesFramework } from "./_heading-names-framework.js";
import { fastifyOwnerNamed } from "./_owner-named.js";
import { fastifyPluginEncapsulation } from "./_plugin-encapsulation.js";
import { fastifyRouteSchema } from "./_route-schema.js";
import { fastifySchemaEveryRoute } from "./_schema-every-route.js";

export const GUARDRAILS = [fastifySchemaEveryRoute, fastifyPluginEncapsulation, fastifyHeadingNamesFramework, fastifyOwnerNamed, fastifyRouteSchema];
