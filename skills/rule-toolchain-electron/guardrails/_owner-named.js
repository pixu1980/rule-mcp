/** Guardrail `electron-owner-named`: delegating packaging, signing or CI names its owner. */

import { isMarkdownFile } from "./_electron-source.js";

const TARGET_HEADING = /^#{2,3}\s+(.+)$/u;
const TARGET_TOPIC = /packaging|signing|distribution|auto-update|\bci\b|release/iu;
const DELEGATING = /\b(?:delegat\w*|owned by|belongs to|handled by|covered by)\b/iu;
const OWNER_ID = /\brule-[a-z0-9]+(?:-[a-z0-9]+)*\b/u;

export const electronOwnerNamed = {
  id: "electron-owner-named",
  label: "Delegating packaging, signing or CI names an owner",
  description: "A section that delegates packaging, signing or CI must name the owning rule skill. A bare hand-off leaves the reader no owner to load.",
  check: (code, context) => {
    if (!isMarkdownFile(context?.fileName)) {
      return { pass: true, note: "Not a Markdown skill document, skipping" };
    }
    const lines = String(code).split("\n");
    const detail = [];
    for (let index = 0; index < lines.length; index += 1) {
      const heading = TARGET_HEADING.exec(lines[index]);
      if (!heading || !TARGET_TOPIC.test(heading[1])) continue;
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
      if (text && DELEGATING.test(text) && !OWNER_ID.test(text)) {
        detail.push(`section "${heading[1]}" delegates packaging, signing or CI without naming an owner`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Name the owning rule skill (for example rule-devops or rule-platform-web) in the delegating section.",
    };
  },
};
