/** Guardrail `bmad-install-stale`: install commands name stable or preview and avoid the retired package command. */

const RETIRED = /\bnpm\s+(?:i|install)\s+(?:-g|--global)\s+bmad-method\b|\bnpm\s+(?:i|install)\s+bmad-method\s+(?:-g|--global)\b/iu;
const INSTALL = /\b(?:npx|pnpx|pnpm\s+dlx|bunx|yarn\s+dlx)\s+(?:bmad-method(?:\s+install)?|skills\s+add\s+bmad-code-org\/BMAD-METHOD)\b/iu;
const CHANNEL = /\b(?:stable|preview)\b/iu;

export const bmadInstallStale = {
  id: "bmad-install-stale",
  label: "BMAD install names stable or preview and avoids the retired command",
  description:
    "BMAD ships a stable v6 line through npx bmad-method install and a v7 preview through npx skills add bmad-code-org/BMAD-METHOD; npm i -g bmad-method is retired and a channel-less instruction goes stale.",
  check: (code) => {
    const lines = String(code).split("\n");
    const offenders = [];

    for (const [index, line] of lines.entries()) {
      if (RETIRED.test(line)) {
        offenders.push(`retired install command: ${line.trim()}`);
        continue;
      }

      if (!INSTALL.test(line)) {
        continue;
      }

      const window = lines.slice(Math.max(0, index - 2), index + 2).join("\n");

      if (!CHANNEL.test(window)) {
        offenders.push(`install instruction with no stable/preview channel: ${line.trim()}`);
      }
    }

    return {
      pass: offenders.length === 0,
      failCount: offenders.length,
      detail: offenders.slice(0, 10),
      suggestion: "Name the dated stable v6 command (npx bmad-method install) or the dated preview v7 command (npx skills add bmad-code-org/BMAD-METHOD).",
    };
  },
};
