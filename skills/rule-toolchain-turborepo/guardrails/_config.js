/** Shared JSONC reader for the Turborepo config guardrails. */

/** A turbo.json or turbo.jsonc file name. */
const TURBO_FILE = /(?:^|[\\/])turbo\.jsonc?$/u;

/** Remove JSONC comments without touching string contents. */
function stripComments(text) {
  let out = "";
  let index = 0;
  let inString = false;

  while (index < text.length) {
    const char = text[index];
    const next = text[index + 1];

    if (inString) {
      out += char;

      if (char === "\\") {
        out += text[index + 1] ?? "";
        index += 2;
        continue;
      }

      if (char === '"') {
        inString = false;
      }

      index += 1;
      continue;
    }

    if (char === '"') {
      inString = true;
      out += char;
      index += 1;
      continue;
    }

    if (char === "/" && next === "/") {
      while (index < text.length && text[index] !== "\n") {
        index += 1;
      }
      continue;
    }

    if (char === "/" && next === "*") {
      index += 2;

      while (index < text.length && !(text[index] === "*" && text[index + 1] === "/")) {
        index += 1;
      }

      index += 2;
      continue;
    }

    out += char;
    index += 1;
  }

  return out;
}

/** Parse a JSONC turbo config, or undefined when this is not one. */
export function parseTurboConfig(code, context) {
  const name = String(context?.fileName ?? "");

  if (!TURBO_FILE.test(name) && name !== "") {
    return undefined;
  }

  let parsed;

  try {
    const text = stripComments(String(code)).replace(/,\s*([}\]])/gu, "$1");

    parsed = JSON.parse(text);
  } catch {
    return undefined;
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return undefined;
  }

  if (name === "" && !("tasks" in parsed || "pipeline" in parsed || "globalEnv" in parsed)) {
    return undefined;
  }

  return parsed;
}

/** The task map of a turbo config, or an empty object. */
export function tasksOf(config) {
  return config.tasks && typeof config.tasks === "object" ? config.tasks : {};
}
