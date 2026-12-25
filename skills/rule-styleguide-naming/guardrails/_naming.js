/** Shared naming-file trigger and source masking helpers. */

const SOURCE = /\.(?:js|jsx|ts|tsx|mjs|cjs|vue|svelte)$/iu;
const NAMING_FILE = /\.(?:js|jsx|ts|tsx|mjs|cjs|vue|svelte|css)$/iu;

/** Normalize a file name for extension checks. */
export function normalize(fileName) {
  return String(fileName ?? "").replaceAll("\\", "/");
}

/** Is this a JavaScript/TypeScript source or component file? */
export function isNamingSource(fileName) {
  return SOURCE.test(normalize(fileName));
}

/** Is this any file the naming rules inspect, including stylesheets? */
export function isNamingFile(fileName) {
  return NAMING_FILE.test(normalize(fileName));
}

/** Mask comments and quoted strings so declarations inside prose cannot match. */
export function maskSource(code) {
  const text = String(code);
  let out = "";
  let quote = null;
  let escaped = false;
  let mode = "code";

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (mode === "code") {
      if (char === '"' || char === "'" || char === "`") {
        quote = char;
        mode = "string";
        out += " ";
      } else if (char === "/" && next === "/") {
        mode = "line";
        out += "  ";
        index += 1;
      } else if (char === "/" && next === "*") {
        mode = "block";
        out += "  ";
        index += 1;
      } else {
        out += char;
      }

      continue;
    }

    if (mode === "line") {
      if (char === "\n") {
        mode = "code";
        out += "\n";
      } else {
        out += " ";
      }

      continue;
    }

    if (mode === "block") {
      if (char === "*" && next === "/") {
        mode = "code";
        out += "  ";
        index += 1;
      } else {
        out += char === "\n" ? "\n" : " ";
      }

      continue;
    }

    if (escaped) {
      escaped = false;
    } else if (char === "\\") {
      escaped = true;
    } else if (char === quote) {
      mode = "code";
      quote = null;
    }

    out += char === "\n" ? "\n" : " ";
  }

  return out;
}

/** Brace depth at every offset of the masked source. */
export function braceDepths(text) {
  const depths = new Array(text.length);
  let depth = 0;

  for (let index = 0; index < text.length; index += 1) {
    depths[index] = depth;

    if (text[index] === "{") {
      depth += 1;
    } else if (text[index] === "}") {
      depth = Math.max(0, depth - 1);
    }
  }

  return depths;
}
