/** Guardrail `nestjs-no-logic-in-controller`: controllers route and delegate only. */

import { isJsFile } from "./_backend-nestjs-source.js";

const CONTROLLER = /@Controller\s*\(/u;
const LOGIC = /\bif\s*\(|\bswitch\s*\(|\b[A-Za-z_$]*repository\b|\.save\s*\(|\.query\s*\(/iu;

export const nestjsNoLogicInController = {
  id: "nestjs-no-logic-in-controller",
  label: "Controllers delegate business logic to services",
  description: "A controller that branches, computes or talks to a repository becomes a second business layer. Controllers route, validate through DTOs and delegate to services.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a NestJS source file, skipping" };
    }
    const text = String(code);
    if (!CONTROLLER.test(text) || !LOGIC.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["business logic or persistence inside a controller method; delegate to a service"],
      suggestion: "Move branching and repository calls into a service; keep the controller method a thin route/validate/delegate wrapper.",
    };
  },
};
