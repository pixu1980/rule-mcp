/** Guardrail `pkg-minimum-release-age`: the workspace cooldown is set at or above the floor. */

/** The workspace settings file. */
const WORKSPACE_FILE = /(?:^|[\\/])pnpm-workspace\.ya?ml$/u;

/** The documented pnpm default cooldown: 1440 minutes (one day). */
const FLOOR_MINUTES = 1440;

export const pkgMinimumReleaseAge = {
  id: "pkg-minimum-release-age",
  label: "minimumReleaseAge sets a cooldown at or above the floor",
  description:
    "minimumReleaseAge holds a newly published release back until it has survived in the registry. pnpm measures it in minutes: 1440 (one day) is the documented floor, and a workspace sets it explicitly.",
  check: (code, context) => {
    if (!WORKSPACE_FILE.test(String(context?.fileName ?? ""))) {
      return { pass: true, note: "Not a pnpm-workspace.yaml, skipping" };
    }

    const match = /^minimumReleaseAge\s*:\s*([^#\n]+)/mu.exec(String(code));

    if (!match) {
      return {
        pass: false,
        failCount: 1,
        detail: [`no minimumReleaseAge set (floor ${FLOOR_MINUTES} minutes)`],
        suggestion: `Set minimumReleaseAge: ${FLOOR_MINUTES} or higher in pnpm-workspace.yaml.`,
      };
    }

    const raw = match[1].trim().replace(/^["']|["']$/gu, "");
    const minutes = Number(raw);

    if (!Number.isInteger(minutes) || minutes < FLOOR_MINUTES) {
      return {
        pass: false,
        failCount: 1,
        detail: [`minimumReleaseAge ${raw} is below the ${FLOOR_MINUTES} minute floor`],
        suggestion: `Set minimumReleaseAge to at least ${FLOOR_MINUTES} minutes (one day).`,
      };
    }

    return { pass: true, failCount: 0, detail: [] };
  },
};
