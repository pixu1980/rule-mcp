/** Guardrail `node-assets-served`: shipped template scripts are served or declared by path. */

import { isNodeLeaf } from "./_backend-node-source.js";

function normalize(file) {
  return String(file).replaceAll("\\", "/").replace(/^\.\//u, "");
}

export const nodeAssetsServed = {
  id: "node-assets-served",
  label: "Template scripts are served or declared",
  description:
    "A template script under assets/templates/ is unreachable through the skill surface. Move it under references/ so the resource serves it, or declare its relative path in SKILL.md.",
  check: (code, context) => {
    if (!isNodeLeaf(context?.fileName)) {
      return { pass: true, note: "Not the Node leaf, skipping" };
    }
    const files = context?.fileList;
    if (!Array.isArray(files)) {
      return { pass: true, note: "No repository file list, skipping" };
    }
    const root = "skills/rule-backend-node/";
    const body = String(code);
    const detail = [];
    for (const file of files.map(normalize)) {
      if (!file.startsWith(root)) continue;
      const relative = file.slice(root.length);
      if (!relative.startsWith("assets/templates/")) continue;
      const declared = body.includes(relative);
      if (!declared) detail.push(`unserved template not declared by path: ${relative}`);
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Move template scripts under references/templates/ so they are served, or declare their assets/templates/ relative path in SKILL.md.",
    };
  },
};
