/** Guardrail `eslint-no-formatting-rules`: formatting lives in Prettier or Biome, not ESLint. */

const FORMATTING = new Set(["quotes", "semi", "indent", "comma-dangle"]);

/** One rule setting: quoted or bare key, optional plugin prefix, and its severity value. */
const RULE_ENTRY = /(?:^|[{,\s])["']?(?:[\w@.-]+\/)*([\w-]+)["']?\s*:\s*(\[[^\]]*\]|"[^"]*"|'[^']*'|[^\s,}\]]+)/gu;

/** First severity token of a rule value; `off` and `0` turn the rule off. */
function severity(value) {
  const token = value.replace(/^\[\s*/u, "").match(/^["']?([^"'\],\s]+)/u)?.[1] ?? "";

  return token.toLowerCase();
}

export const eslintNoFormattingRules = {
  id: "eslint-no-formatting-rules",
  label: "No formatting rules in ESLint",
  description: "Formatting is the formatter's job. Rules such as quotes, semi, indent and comma-dangle belong to Prettier or Biome, and ESLint no longer ships them.",
  check: (code) => {
    const offenders = [];

    for (const match of String(code).matchAll(RULE_ENTRY)) {
      const key = match[1];

      if (!FORMATTING.has(key)) {
        continue;
      }

      const level = severity(match[2]);

      if (level === "off" || level === "0") {
        continue;
      }

      offenders.push(`${key}: ${match[2].trim()}`);
    }

    return {
      pass: offenders.length === 0,
      failCount: offenders.length,
      detail: offenders.slice(0, 10),
      suggestion: "Remove formatting rules (quotes, semi, indent, comma-dangle) from ESLint and format with Prettier or Biome.",
    };
  },
};
