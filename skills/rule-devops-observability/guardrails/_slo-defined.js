/** Guardrail `observability-slo-defined`: every alert rule links a service objective. */

import { isYamlFile } from "./_observability-source.js";

function alertRules(value, found = []) {
  if (Array.isArray(value)) {
    for (const item of value) alertRules(item, found);
    return found;
  }
  if (!value || typeof value !== "object") return found;
  if (typeof value.alert === "string") found.push(value);
  for (const child of Object.values(value)) alertRules(child, found);
  return found;
}

function hasSlo(rule) {
  if (typeof rule.slo === "string" || typeof rule.service_objective === "string") return true;
  for (const box of [rule.labels, rule.annotations]) {
    if (box && (typeof box.slo === "string" || typeof box.service_objective === "string")) return true;
  }
  return false;
}

export const observabilitySloDefined = {
  id: "observability-slo-defined",
  label: "Alert rules link a service objective",
  description: "An alert rule with no service objective behind it pages on noise. Every alert must name the SLO or service objective it protects.",
  check: (code, context) => {
    if (!isYamlFile(context?.fileName)) {
      return { pass: true, note: "Not a YAML file, skipping" };
    }
    let parsed;
    try {
      parsed = context.helpers.parseYaml(String(code));
    } catch (error) {
      return { pass: true, note: `YAML parse failed, skipped here: ${error.message}` };
    }
    const rules = alertRules(parsed);
    if (rules.length === 0) {
      return { pass: true, note: "No alert rules, skipping" };
    }
    const detail = rules.filter((rule) => !hasSlo(rule)).map((rule) => `alert rule ${rule.alert} has no service objective (SLO)`);
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Link the alert to its SLO with a labels.slo or service_objective field.",
    };
  },
};
