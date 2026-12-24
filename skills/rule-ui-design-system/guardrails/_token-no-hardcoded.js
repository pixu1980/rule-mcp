/** Guardrail `ui-token-no-hardcoded`: no raw hex or spacing where a token exists. */
import { guard } from "./_scope.js";

const ID = "ui-token-no-hardcoded";
const HEX = /(?<![-\w])#[0-9a-f]{3,8}\b/giu;
const SPACING = /^\s*(?:margin|padding|gap)(?:-[a-z-]+)?\s*:\s*([^;]+)/iu;
const RAW_DISTANCE = /(?<![\w.])(?!0(?:px|rem)?(?:\b|[^\w.]))(\d*\.?\d+)(?:px|rem)\b/giu;

export const uiTokenNoHardcoded = {
  id: ID,
  label: "No raw hex or spacing where tokens exist",
  description:
    "A file under src/ that already uses design tokens must not hardcode hex colors or raw margin, padding and gap distances. Use var(--token) or a documented escape hatch.",
  check: (code, context) => {
    const skip = guard(code, context, ID);

    if (skip) {
      return skip;
    }

    const body = String(code);

    if (!/(?:var\(\s*--|--[a-z0-9-]+\s*:)/iu.test(body)) {
      return { pass: true, note: "No token usage, skipping" };
    }

    const offenders = [];

    for (const line of body.split("\n")) {
      const trimmed = line.trim();

      if (trimmed === "" || trimmed.startsWith("/*") || trimmed.startsWith("//") || trimmed.startsWith("*")) {
        continue;
      }

      if (/^\s*--[a-z0-9-]+\s*:/iu.test(line)) {
        continue;
      }

      if ((line.match(HEX) ?? []).length > 0) {
        offenders.push(`raw hex color: ${trimmed}`);
        continue;
      }

      const match = SPACING.exec(line);

      if (match && (match[1].match(RAW_DISTANCE) ?? []).length > 0) {
        offenders.push(`raw spacing: ${trimmed}`);
      }
    }

    return {
      pass: offenders.length === 0,
      failCount: offenders.length,
      detail: offenders.slice(0, 10),
      suggestion: "Use var(--token) for colors and spacing, or add a reasoned rule-mcp-allow: ui-token-no-hardcoded comment.",
    };
  },
};
