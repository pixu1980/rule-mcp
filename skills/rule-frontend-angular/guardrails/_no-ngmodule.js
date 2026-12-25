/** Guardrail `angular-no-ngmodule`: standalone components, no NgModule. */

import { isTsFile } from "./_angular-source.js";

const NGMODULE = /@NgModule\s*\(/u;

export const angularNoNgmodule = {
  id: "angular-no-ngmodule",
  label: "No NgModule in a standalone-components codebase",
  description: "Standalone components bootstrap without NgModules. An @NgModule decorator keeps the module-era wiring the skill replaced.",
  check: (code, context) => {
    if (!isTsFile(context?.fileName)) {
      return { pass: true, note: "Not a TypeScript or JavaScript file, skipping" };
    }
    const matches = String(code).match(new RegExp(NGMODULE.source, "gu"));
    return {
      pass: !matches,
      failCount: matches?.length ?? 0,
      detail: matches ? ["@NgModule found in a standalone-components codebase"] : [],
      suggestion: "Remove the NgModule and bootstrap the standalone root component with bootstrapApplication.",
    };
  },
};
