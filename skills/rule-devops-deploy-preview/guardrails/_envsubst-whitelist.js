/** Guardrail `preview-envsubst-whitelist`: envsubst uses an explicit placeholder whitelist. */

import { isGitlabCi } from "./_preview-source.js";

const ENVSUBST = /envsubst\s+(?:"([^"]+)"|'([^']+)')?\s*<?/u;

function scripts(value, found = []) {
  if (typeof value === "string") {
    if (value.includes("envsubst")) found.push(value);
    return found;
  }
  if (Array.isArray(value)) {
    for (const item of value) scripts(item, found);
    return found;
  }
  if (value && typeof value === "object") {
    for (const child of Object.values(value)) scripts(child, found);
  }
  return found;
}

export const previewEnvsubstWhitelist = {
  id: "preview-envsubst-whitelist",
  label: "envsubst uses an explicit whitelist",
  description:
    "Every `${PLACEHOLDER}` in the App Spec must be listed in the deploy job's envsubst whitelist. A bare envsubst substitutes whatever it finds and reaches DigitalOcean literally if a needed placeholder is missing.",
  check: (code, context) => {
    if (!isGitlabCi(context?.fileName)) {
      return { pass: true, note: "Not a GitLab CI template, skipping" };
    }
    let parsed;
    try {
      parsed = context.helpers.parseYaml(String(code));
    } catch {
      return { pass: true, note: "YAML does not parse, skipped here" };
    }
    const detail = [];
    const lines = scripts(parsed);
    if (lines.length === 0) {
      return { pass: true, note: "No envsubst call in this file" };
    }
    for (const text of lines) {
      for (const line of text.split("\n")) {
        if (!line.includes("envsubst")) continue;
        const match = ENVSUBST.exec(line);
        const whitelist = match?.[1] ?? match?.[2] ?? "";
        if (!/\$\{[A-Z0-9_]+\}/u.test(whitelist)) {
          detail.push(`envsubst call has no explicit placeholder whitelist: ${line.trim()}`);
        }
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Pass the whitelist as a quoted argument, listing every `${PLACEHOLDER}` the App Spec uses.",
    };
  },
};
