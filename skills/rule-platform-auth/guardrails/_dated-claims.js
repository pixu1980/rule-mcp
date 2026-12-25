/** Guardrail `auth-dated-claims`: a year in prose carries a named source nearby. */

const YEAR = /\b(?:19|20)\d{2}\b/u;
const SOURCE = /\b(?:RFC\s+\d+|OWASP|NCSC|NIST|IETF|ISO\s+\d+|OAuth|WebAuthn|W3C|draft-\d+|doi|source)\b|https?:\/\/|\[[^\]]+\]\([^)]+\)/iu;

function validReviewedDate(value) {
  const text = String(value);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(text);

  if (!match) {
    return false;
  }

  const date = new Date(`${text}T00:00:00Z`);

  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text && date.getTime() <= Date.now();
}

function proseLines(code) {
  const lines = [];
  let inFence = false;

  for (const line of String(code).split("\n")) {
    if (line.trimStart().startsWith("```")) {
      inFence = !inFence;
      continue;
    }

    if (!inFence && !/^\s*reviewed:\s*/u.test(line)) {
      lines.push(line);
    }
  }

  return lines;
}

const AUTH_DOCUMENT = /(?:^|\/)(?:skills\/)?rule-platform-auth\/(?:SKILL\.md|references\/)/u;

export const authDatedClaims = {
  id: "auth-dated-claims",
  label: "Year-stamped claims carry a nearby source",
  description: "A year in auth prose is a dated claim that rots silently unless it names its source. Name the RFC, standard, vendor or URL near the year, or remove the year.",
  check: (code, context) => {
    if (context?.fileName && !AUTH_DOCUMENT.test(String(context.fileName).replaceAll("\\", "/"))) {
      return { pass: true, note: "Not an auth skill document, skipping" };
    }

    const detail = [];
    const reviewed = context?.metadata?.reviewed;

    if (reviewed !== undefined && reviewed !== null && reviewed !== "" && !validReviewedDate(reviewed)) {
      detail.push(`reviewed date "${reviewed}" must be a valid ISO date not in the future`);
    }

    const lines = proseLines(code);

    for (let index = 0; index < lines.length; index += 1) {
      const year = YEAR.exec(lines[index]);

      if (!year) {
        continue;
      }

      const window = lines.slice(Math.max(0, index - 2), index + 3).join(" ");

      if (!SOURCE.test(window)) {
        detail.push(`year ${year[0]} appears with no source nearby: ${lines[index].trim()}`);
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Name the source (RFC, OWASP, URL) next to the year, or remove the year; keep reviewed as a valid past or today ISO date.",
    };
  },
};
