/** Guardrail `ui-token-two-level`: a component token skips the semantic layer. */
import { guard } from "./_scope.js";

const ID = "ui-token-two-level";
const SEMANTIC_OR_PRIMITIVE = /^--(?:foundation|color|space|radius|font|text|shadow|border|duration)-/iu;
const RAW_VALUE = /(?:#[0-9a-f]{3,8}\b|\b\d*\.?\d+(?:px|rem)\b)/iu;

function componentTokens(node, path, out) {
  if (!node || typeof node !== "object" || Array.isArray(node)) {
    return;
  }

  for (const [key, value] of Object.entries(node)) {
    const next = `${path}.${key}`;

    if (value && typeof value === "object" && Object.hasOwn(value, "$value")) {
      out.push([next, value.$value]);
    } else if (value && typeof value === "object") {
      componentTokens(value, next, out);
    }
  }
}

export const uiTokenTwoLevel = {
  id: ID,
  label: "Component tokens reference semantic roles",
  description: "A component token must reference a semantic role, never a primitive palette token or a raw value. The semantic layer is what a theme remaps.",
  check: (code, context) => {
    const name = String(context?.fileName ?? "");
    const skip = guard(code, context, ID, (fileName) => /(?:^|\/)tokens\.json$/u.test(fileName));

    if (skip) {
      return skip;
    }

    const body = String(code);
    const offenders = [];

    if (/(?:^|\/)tokens\.json$/u.test(name)) {
      try {
        const parsed = JSON.parse(body);

        if (parsed.component) {
          const tokens = [];
          componentTokens(parsed.component, "component", tokens);

          for (const [path, value] of tokens) {
            const alias = typeof value === "string" ? value : "";
            const skips = /\.primitive\./u.test(alias) || !/^\{foundation\./u.test(alias);

            if (skips) {
              offenders.push(`${path}: ${JSON.stringify(value)}`);
            }
          }
        }
      } catch {
        return { pass: true, note: "Unparseable tokens.json, skipping" };
      }
    } else {
      for (const line of body.split("\n")) {
        const match = /^\s*(--[a-z0-9-]+)\s*:\s*([^;]+);/iu.exec(line);

        if (!match || SEMANTIC_OR_PRIMITIVE.test(match[1])) {
          continue;
        }

        const value = match[2].trim();

        if (value.includes("var(--foundation-") || RAW_VALUE.test(value)) {
          offenders.push(`${match[1].trim()}: ${value}`);
        }
      }
    }

    return {
      pass: offenders.length === 0,
      failCount: offenders.length,
      detail: offenders.slice(0, 10),
      suggestion: "Reference a semantic role such as var(--color-primary) or {foundation.color.semantic.primary}.",
    };
  },
};
