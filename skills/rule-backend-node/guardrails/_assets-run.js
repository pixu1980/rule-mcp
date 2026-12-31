/** Guardrail `node-assets-run`: template scripts have a test or dry run. */

import { isNodeLeaf } from "./_backend-node-source.js";

function normalize(file) {
  return String(file).replaceAll("\\", "/").replace(/^\.\//u, "");
}

export const nodeAssetsRun = {
  id: "node-assets-run",
  label: "Template scripts are tested or dry run",
  description: "A shipped template script with no test or dry run drifts silently. Exercise every script under assets/templates/scripts/.",
  check: (code, context) => {
    if (!isNodeLeaf(context?.fileName)) {
      return { pass: true, note: "Not the Node leaf, skipping" };
    }
    const files = context?.fileList;
    if (!Array.isArray(files)) {
      return { pass: true, note: "No repository file list, skipping" };
    }
    const root = "skills/rule-backend-node/";
    const normalized = files.map(normalize);
    const detail = [];
    for (const file of normalized) {
      if (!file.startsWith(`${root}assets/templates/scripts/`)) continue;
      const stem = file
        .split("/")
        .at(-1)
        .replace(/\.[^.]+$/u, "");
      const tested = normalized.some((other) => {
        if (other === file) return false;
        if (!/(?:^|\/)(?:tests?|__tests__)\//u.test(other)) return false;
        return other.includes(stem) || other.includes("dry-run") || other.includes("dry_run");
      });
      if (!tested) detail.push(`template script ${file.slice(root.length)} has no test or dry run`);
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Add a test or temp-directory dry run that executes each template script.",
    };
  },
};
