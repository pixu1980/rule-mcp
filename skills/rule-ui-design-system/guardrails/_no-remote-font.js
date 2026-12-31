/** Guardrail `ui-no-remote-font`: no unapproved remote font dependency. */
import { guard } from "./_scope.js";

const ID = "ui-no-remote-font";
const FONT_HOST = /https?:\/\/(?:fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|fonts\.bunny\.net|fast\.fonts\.net)\b[^\s"')]*/giu;
const REMOTE_FONT_FACE = /@font-face\s*\{[^}]*url\(\s*["']?https?:\/\/[^)"']+/giu;

export const uiNoRemoteFont = {
  id: ID,
  label: "No unapproved remote font dependency",
  description: "Fonts are self-hosted or approved explicitly. A remote font stylesheet or remote @font-face URL under src/ is a blocking third-party dependency.",
  check: (code, context) => {
    const skip = guard(code, context, ID);

    if (skip) {
      return skip;
    }

    const body = String(code);
    const offenders = [...(body.match(FONT_HOST) ?? []), ...(body.match(REMOTE_FONT_FACE) ?? []).map((match) => `@font-face remote url`)];

    return {
      pass: offenders.length === 0,
      failCount: offenders.length,
      detail: [...new Set(offenders)].slice(0, 10),
      suggestion: "Self-host the font files and reference them locally, or approve the dependency with /* rule-mcp-allow: ui-no-remote-font -- <reason> */.",
    };
  },
};
