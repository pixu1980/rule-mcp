/** The rules rule-backend-hono owns, in canonical order. */
import { honoBindingsTyped } from "./_bindings-typed.js";
import { honoMiddlewareOrder } from "./_middleware-order.js";
import { honoOwnerNamed } from "./_owner-named.js";
import { honoRuntimePortability } from "./_runtime-portability.js";
import { honoSecureHeaders } from "./_secure-headers.js";

export const GUARDRAILS = [honoBindingsTyped, honoMiddlewareOrder, honoRuntimePortability, honoOwnerNamed, honoSecureHeaders];
