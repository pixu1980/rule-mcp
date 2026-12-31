/** Guardrail `node-env-validated-at-boot`: process.env is validated once at startup. */

import { isJsFile } from "./_backend-node-source.js";

const ENV_READ = /process\.env\.[A-Za-z_]\w*/u;
const VALIDATION_FILE = /(?:^|\/)(?:initEnv|env|config)[^/]*\.[cm]?[jt]sx?$/iu;

export const nodeEnvValidatedAtBoot = {
  id: "node-env-validated-at-boot",
  label: "Environment is validated at boot",
  description: "Reading process.env inside handlers or modules spreads unvalidated strings through the app. Parse and validate env once at startup and pass typed config.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "").replaceAll("\\", "/");
    if (!isJsFile(fileName)) {
      return { pass: true, note: "Not a Node source file, skipping" };
    }
    if (VALIDATION_FILE.test(fileName)) return { pass: true, failCount: 0, detail: [] };
    const match = ENV_READ.exec(String(code));
    if (!match) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: [`${match[0]} read at the use site; validate environment once at boot`],
      suggestion: "Validate process.env in initEnv.ts with a schema once at startup and inject typed config.",
    };
  },
};
