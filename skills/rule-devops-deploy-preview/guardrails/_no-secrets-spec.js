/** Guardrail `preview-no-secrets-spec`: App Spec envs carry placeholders or SECRET references. */

import { isYamlFile } from "./_preview-source.js";

const SECRET_KEY = /(?:TOKEN|SECRET|PASSWORD|PASSWD|API_KEY|PRIVATE_KEY)/iu;

function scanEnvs(value, detail) {
  if (Array.isArray(value)) {
    for (const item of value) scanEnvs(item, detail);
    return;
  }
  if (!value || typeof value !== "object") return;
  const key = typeof value.key === "string" ? value.key : "";
  const type = typeof value.type === "string" ? value.type.toUpperCase() : "";
  if (key && SECRET_KEY.test(key) && type !== "SECRET") {
    const literal = value.value;
    if (typeof literal === "string" && literal.trim() !== "" && !/^\$\{[^}]+\}$/u.test(literal.trim())) {
      detail.push(`literal secret value in App Spec for ${key}`);
    }
  }
  for (const child of Object.values(value)) scanEnvs(child, detail);
}

export const previewNoSecretsSpec = {
  id: "preview-no-secrets-spec",
  label: "No literal secrets in the App Spec",
  description: "Secrets belong in DigitalOcean as type: SECRET or a `${PLACEHOLDER}` envsubst reference, never as a literal value inside the template.",
  check: (code, context) => {
    if (!isYamlFile(context?.fileName)) {
      return { pass: true, note: "Not a YAML template, skipping" };
    }
    let parsed;
    try {
      parsed = context.helpers.parseYaml(String(code));
    } catch {
      return { pass: true, note: "YAML does not parse, skipped here" };
    }
    const detail = [];
    scanEnvs(parsed, detail);
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Replace the literal with `${PLACEHOLDER}` and list it in the envsubst whitelist, or declare type: SECRET.",
    };
  },
};
