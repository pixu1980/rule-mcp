/** Guardrail `solidjs-no-stale-file-ref`: referenced files exist in the repository tree. */

import { isMarkdown } from "./_solidjs-source.js";

const LEAF = /rule-frontend-solidjs\//u;
const LINK = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/gu;
const BARE_FILE = /\b(?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+\.md\b/gu;

function normalize(file) {
  return String(file).replaceAll("\\", "/").replace(/^\.\//u, "");
}

function resolvePath(baseFile, target) {
  const parts = normalize(baseFile).split("/").slice(0, -1);
  for (const segment of normalize(target).split("/")) {
    if (segment === "" || segment === ".") continue;
    if (segment === "..") parts.pop();
    else parts.push(segment);
  }
  return parts.join("/");
}

function external(target) {
  return /^(?:[a-z][a-z0-9+.-]*:|#|\/)/iu.test(target);
}

export const solidjsNoStaleFileRef = {
  id: "solidjs-no-stale-file-ref",
  label: "File references resolve",
  description:
    "A linked or named file in the SolidJS leaf must exist in the tree. A reference to comments.md, css.md or a11y.md under rule-styleguide sends the reader to a file that does not exist.",
  check: (code, context) => {
    const fileName = normalize(context?.fileName ?? "");
    if (!isMarkdown(fileName) || (fileName && !LEAF.test(fileName))) {
      return { pass: true, note: "Not the SolidJS leaf, skipping" };
    }
    const files = context?.fileList;
    if (!Array.isArray(files)) {
      return { pass: true, note: "No repository file list, skipping" };
    }
    const normalized = files.map(normalize);
    const detail = new Set();
    let inFence = false;
    for (const line of String(code).split("\n")) {
      if (line.trimStart().startsWith("```")) {
        inFence = !inFence;
        continue;
      }
      if (inFence) continue;
      for (const match of line.matchAll(LINK)) {
        const target = match[1].split("#")[0];
        if (!target || external(target)) continue;
        if (!normalized.includes(resolvePath(fileName, target))) {
          detail.add(`stale file reference: ${target}`);
        }
      }
      for (const match of line.matchAll(BARE_FILE)) {
        const token = match[0];
        if (!line.includes(`${token})`) && !normalized.some((file) => file === token || file.endsWith(`/${token}`))) {
          detail.add(`stale file reference: ${token}`);
        }
      }
    }
    const items = [...detail];
    return {
      pass: items.length === 0,
      failCount: items.length,
      detail: items,
      suggestion: "Point the reference at an existing file in the tree (for example the real skill SKILL.md) or fix the path.",
    };
  },
};
