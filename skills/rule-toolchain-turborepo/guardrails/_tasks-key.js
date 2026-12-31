/** Guardrail `turbo-tasks-key`: turbo.json uses tasks, not pipeline. */
import { parseTurboConfig } from "./_config.js";

export const turboTasksKey = {
  id: "turbo-tasks-key",
  label: "tasks replaces pipeline",
  description: "Turborepo 2.x reads tasks in turbo.json; a config that still uses pipeline is not read.",
  check: (code, context) => {
    const config = parseTurboConfig(code, context);

    if (!config) {
      return { pass: true, note: "Not a turbo config, skipping" };
    }

    if (Object.hasOwn(config, "pipeline")) {
      return {
        pass: false,
        failCount: 1,
        detail: ["pipeline key in turbo config"],
        suggestion: "Rename pipeline to tasks (pnpm dlx @turbo/codemod rename-pipeline).",
      };
    }

    return { pass: true, failCount: 0, detail: [] };
  },
};
