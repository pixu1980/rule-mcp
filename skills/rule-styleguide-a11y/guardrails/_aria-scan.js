/** Markup/JS scanning primitives for the ARIA guardrails. */

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
const JSX_FILE = /\.[jt]sx$/iu;

export function blank(text) {
  return text.replaceAll(/[^\n]/gu, " ");
}

export function maskHtml(code) {
  return code.replaceAll(/<!--[\s\S]*?-->/gu, blank).replaceAll(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/giu, blank);
}

function localMaskLiterals(code) {
  const out = [...code];
  let quote;
  let escaped = false;

  for (const [index, char] of out.entries()) {
    if (quote) {
      if (escaped) {
        escaped = false;
        out[index] = char === "\n" ? "\n" : " ";
        continue;
      }
      if (char === "\\") {
        escaped = true;
        out[index] = " ";
        continue;
      }
      if (char === quote) {
        quote = undefined;
        continue;
      }
      out[index] = char === "\n" ? "\n" : " ";
      continue;
    }
    if (char === "'" || char === '"' || char === "`") {
      quote = char;
    }
  }

  return out.join("");
}

export function maskJs(code, helpers) {
  const mask = typeof helpers?.maskLiterals === "function" ? helpers.maskLiterals : localMaskLiterals;
  let scan = mask(code);

  scan = scan.replaceAll(/\/\*[\s\S]*?\*\//gu, blank).replaceAll(/<!--[\s\S]*?-->/gu, blank);

  return scan.replaceAll(/(?<!:)\/\/[^\n]*/gu, blank);
}

export function scanMarkup(code, context, helpers) {
  const raw = String(code);

  return JSX_FILE.test(String(context?.fileName ?? "")) ? maskJs(raw, helpers) : maskHtml(raw);
}

export function skipBraces(text, start) {
  let depth = 0;
  let quote = null;

  for (let index = start; index < text.length; index += 1) {
    const char = text[index];

    if (quote) {
      if (char === "\\") {
        index += 1;
      } else if (char === quote) {
        quote = null;
      }
      continue;
    }

    if (char === "'" || char === '"' || char === "`") {
      quote = char;
    } else if (char === "{") {
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        return index;
      }
    }
  }

  return -1;
}

export function tagEnd(text, start) {
  let quote = null;
  let braces = 0;

  for (let index = start + 1; index < text.length; index += 1) {
    const char = text[index];

    if (quote) {
      if (char === "\\") {
        index += 1;
      } else if (char === quote) {
        quote = null;
      }
      continue;
    }

    if (char === "'" || char === '"' || char === "`") {
      quote = char;
    } else if (char === "{") {
      braces += 1;
    } else if (char === "}") {
      braces = Math.max(0, braces - 1);
    } else if (char === ">" && braces === 0) {
      return index;
    }
  }

  return -1;
}

export function staticExpression(expression) {
  const trimmed = expression.trim();
  const quoted = /^(['"])([^'"\n]*)\1$/u.exec(trimmed);

  if (quoted) {
    return quoted[2];
  }

  const template = /^`([^`$]*)`$/u.exec(trimmed);

  return template ? template[1] : null;
}

export { VOID };
