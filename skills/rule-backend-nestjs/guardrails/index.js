/** The rules rule-backend-nestjs owns, in canonical order. */
import { nestjsAuthzInGuard } from "./_authz-in-guard.js";
import { nestjsDtoValidation } from "./_dto-validation.js";
import { nestjsNoLogicInController } from "./_no-logic-in-controller.js";
import { nestjsOwnerNamed } from "./_owner-named.js";
import { nestjsValidationPipe } from "./_validation-pipe.js";

export const GUARDRAILS = [nestjsAuthzInGuard, nestjsDtoValidation, nestjsNoLogicInController, nestjsOwnerNamed, nestjsValidationPipe];
