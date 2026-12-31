/** The rules rule-backend-express owns, in canonical order. */
import { expressAsyncErrorsForwarded } from "./_async-errors-forwarded.js";
import { expressErrorHandler } from "./_error-handler.js";
import { expressErrorMiddlewareLast } from "./_error-middleware-last.js";
import { expressGracefulShutdown } from "./_graceful-shutdown.js";
import { expressNoSyncFs } from "./_no-sync-fs.js";
import { expressOwnerNamed } from "./_owner-named.js";

export const GUARDRAILS = [expressAsyncErrorsForwarded, expressErrorMiddlewareLast, expressGracefulShutdown, expressNoSyncFs, expressOwnerNamed, expressErrorHandler];
