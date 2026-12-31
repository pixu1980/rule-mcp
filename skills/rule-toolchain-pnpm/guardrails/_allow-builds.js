/** Guardrail `pkg-allow-builds`: workspace build scripts are explicitly approved. */

/** The workspace settings file. */
const WORKSPACE_FILE = /(?:^|[\\/])pnpm-workspace\.ya?ml$/u;

/** A `allowBuilds` map entry with a boolean approval. */
const ENTRY = /^[ \t]+["']?[^#:\s][^:#]*["']?\s*:\s*(true|false)\s*(?:#.*)?$/u;

export const pkgAllowBuilds = {
  id: "pkg-allow-builds",
  label: "Build scripts are explicitly approved",
  description:
    "strictDepBuilds fails the install when a dependency runs a build script nobody approved. allowBuilds names each approved package (true) or denied package (false), and dangerouslyAllowAllBuilds is never set.",
  check: (code, context) => {
    if (!WORKSPACE_FILE.test(String(context?.fileName ?? ""))) {
      return { pass: true, note: "Not a pnpm-workspace.yaml, skipping" };
    }

    const lines = String(code).split("\n");
    const problems = [];

    for (const line of lines) {
      if (/^strictDepBuilds\s*:\s*false\b/u.test(line)) {
        problems.push("strictDepBuilds is false");
      }

      if (/^dangerouslyAllowAllBuilds\s*:\s*true\b/u.test(line)) {
        problems.push("dangerouslyAllowAllBuilds is true");
      }
    }

    const start = lines.findIndex((line) => /^allowBuilds\s*:/u.test(line));

    if (start === -1) {
      problems.push("no allowBuilds map");
    } else {
      let entries = 0;
      let invalid = 0;

      for (let index = start + 1; index < lines.length; index += 1) {
        const line = lines[index];

        if (line.trim() === "" || line.trim().startsWith("#")) {
          continue;
        }

        if (/^\S/u.test(line)) {
          break;
        }

        if (/^[ \t]+-\s/u.test(line)) {
          continue;
        }

        if (ENTRY.test(line)) {
          entries += 1;
        } else if (line.includes(":")) {
          invalid += 1;
        }
      }

      if (entries === 0 && invalid === 0) {
        problems.push("allowBuilds names no packages");
      }

      if (invalid > 0) {
        problems.push("allowBuilds entries must be true or false");
      }
    }

    return {
      pass: problems.length === 0,
      failCount: problems.length,
      detail: problems,
      suggestion: "Set strictDepBuilds: true and list each approved package in allowBuilds (true to allow, false to deny); never set dangerouslyAllowAllBuilds.",
    };
  },
};
