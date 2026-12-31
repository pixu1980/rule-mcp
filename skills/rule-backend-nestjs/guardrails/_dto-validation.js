/** Guardrail `nestjs-dto-validation`: request bodies are validated DTO classes. */

// Boundary: this core rule checks the @Body() parameter uses a DTO class with
// validation decorators; `nestjs-validation-pipe` checks a ValidationPipe is
// registered to enforce those DTOs.

import { isJsFile } from "./_backend-nestjs-source.js";

const BODY = /@Body\s*\(\s*\)\s+\w+\s*:\s*([A-Za-z_$][\w$]*)/gu;

export const nestjsDtoValidation = {
  id: "nestjs-dto-validation",
  label: "Request bodies use validated DTO classes",
  description: "A @Body() parameter typed as any, unknown, object or a plain interface skips class-validator metadata. Type it as a DTO class carrying class-validator decorators.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a NestJS source file, skipping" };
    }
    const text = String(code);
    const detail = [];
    for (const match of text.matchAll(BODY)) {
      const type = match[1];
      if (["any", "unknown", "object"].includes(type)) {
        detail.push(`@Body() parameter typed as ${type}; use a validated DTO class`);
        continue;
      }
      const classBlock = new RegExp(`class\\s+${type}\\b`, "gu").test(text);
      if (!classBlock) {
        detail.push(`@Body() type ${type} is not a DTO class (interfaces cannot carry validator decorators)`);
      } else if (!/@(?:Is|Min|Max|Length|Matches|Validate|Array|Nested)\w*\s*\(|class-validator/u.test(text)) {
        detail.push(`DTO class ${type} carries no class-validator decorators`);
      }
    }
    BODY.lastIndex = 0;
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Declare a DTO class with class-validator decorators and type @Body() with that class.",
    };
  },
};
