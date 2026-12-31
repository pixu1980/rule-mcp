/** Shared readers for the Rspack config guardrails. */

/** A JavaScript or TypeScript config file, or an unnamed snippet. */
export function isJsConfig(context) {
  const name = String(context?.fileName ?? "");

  return name === "" || /\.(?:js|mjs|cjs|ts|mts|cts)$/iu.test(name);
}

/** The body of `key: { ... }` in a config object, or undefined when absent. */
export function blockOf(code, key) {
  const match = new RegExp(`(?:^|[{,\\s])["']?${key}["']?\\s*:\\s*\\{`, "u").exec(code);

  if (!match) {
    return undefined;
  }

  const start = match.index + match[0].length;
  let depth = 1;

  for (let index = start; index < code.length; index += 1) {
    if (code[index] === "{") {
      depth += 1;
    } else if (code[index] === "}") {
      depth -= 1;

      if (depth === 0) {
        return code.slice(start, index);
      }
    }
  }

  return code.slice(start);
}

/** Whether a config object body carries a property key. */
export function hasKey(body, key) {
  return new RegExp(`(?:^|[{,\\s])["']?${key}["']?\\s*:`, "u").test(body);
}
