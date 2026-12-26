/** Guardrail `nestjs-validation-pipe` (backlog): a ValidationPipe is registered. */

// Boundary: the core `nestjs-dto-validation` checks @Body() uses a validated
// DTO class; this retained backlog id checks the ValidationPipe is registered.

import { isJsFile } from "./_backend-nestjs-source.js";

const NEST_APP = /NestFactory\.create\s*\(|app\.useGlobalPipes\s*\(|@Module\s*\(/u;
const PIPE = /ValidationPipe|APP_PIPE/u;

export const nestjsValidationPipe = {
  id: "nestjs-validation-pipe",
  label: "ValidationPipe is registered",
  description: "DTO decorators do nothing until a ValidationPipe enforces them. Register it globally with useGlobalPipes or APP_PIPE in the application module.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a NestJS bootstrap file, skipping" };
    }
    const text = String(code);
    if (!NEST_APP.test(text) || PIPE.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["ValidationPipe is not registered (nestjs-validation-pipe); DTO decorators are not enforced"],
      suggestion: "Add app.useGlobalPipes(new ValidationPipe({ whitelist: true })) or provide APP_PIPE in AppModule.",
    };
  },
};
