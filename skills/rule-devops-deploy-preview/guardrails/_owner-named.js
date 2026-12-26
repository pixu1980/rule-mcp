/** Guardrail `preview-owner-named`: delegating sections name an owner skill. */

import { isMarkdown } from "./_preview-source.js";

const LEAF = /rule-devops-deploy-preview\//u;
const DELEGATING_HEADING = /^#{2,3}\s+(see also|related|references|delegat\w*)\b/iu;
const OWNER_ID = /\brule-(?!mcp\b)[a-z0-9]+(?:-[a-z0-9]+)*\b/u;

export const previewOwnerNamed = {
  id: "preview-owner-named",
  label: "Delegating sections name their owner",
  description: "A section that delegates the pipeline, runtime or port detection must name the owning rule skill. A bare reference leaves the reader no owner to load.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "").replaceAll("\\", "/");
    if (!isMarkdown(fileName)) {
      return { pass: true, note: "Not a Markdown document, skipping" };
    }
    if (fileName && !LEAF.test(fileName)) {
      return { pass: true, note: "Not the Deploy-preview leaf, skipping" };
    }
    const lines = String(code).split("\n");
    const detail = [];
    for (let index = 0; index < lines.length; index += 1) {
      const heading = /^#{2,3}\s+(.+)$/u.exec(lines[index]);
      if (!heading || !DELEGATING_HEADING.test(lines[index])) continue;
      const level = lines[index].match(/^#+/u)?.[0].length ?? 2;
      const body = [];
      let cursor = index + 1;
      while (cursor < lines.length) {
        const next = /^(#{1,3})\s+/u.exec(lines[cursor]);
        if (next && next[1].length <= level) break;
        body.push(lines[cursor]);
        cursor += 1;
      }
      const text = body.join("\n").trim();
      if (text && !OWNER_ID.test(text)) {
        detail.push(`delegating section "${heading[1]}" names no owner skill`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Name the owning rule skill (for example rule-devops-docker or rule-devops) in the delegating section.",
    };
  },
};
