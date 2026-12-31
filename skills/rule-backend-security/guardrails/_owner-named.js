/** Guardrail `security-owner-named`: strategy sections point at rule-platform-auth, lifecycle sections name owners. */

import { isSecurityLeaf } from "./_backend-security-source.js";

const DELEGATING = /choosing a credential|authentication and authorization|^jwts$|oauth|mfa|step-up strategy|credential strategy/iu;
const OWNER = /\brule-(?!mcp\b)[a-z0-9]+(?:-[a-z0-9]+)*\b|\b(?:cors-explicit|error-exposure|helmet-headers|input-validation|rate-limiting|sql-injection)\b/u;

export const securityOwnerNamed = {
  id: "security-owner-named",
  label: "Auth strategy and lifecycle sections name their owner",
  description:
    "Sections keeping authentication strategy must point at rule-platform-auth; lifecycle and hardening sections point at the owning rule ids. A restated strategy names no owner.",
  check: (code, context) => {
    if (!isSecurityLeaf(context?.fileName)) {
      return { pass: true, note: "Not the backend security leaf, skipping" };
    }
    const text = String(code);
    const lines = text.split("\n");
    const detail = [];
    for (let index = 0; index < lines.length; index += 1) {
      const heading = /^#{2,3}\s+(.+)$/u.exec(lines[index]);
      if (!heading || !DELEGATING.test(heading[1])) continue;
      const level = lines[index].match(/^#+/u)?.[0].length ?? 2;
      const body = [];
      let cursor = index + 1;
      while (cursor < lines.length) {
        const next = /^(#{1,3})\s+/u.exec(lines[cursor]);
        if (next && next[1].length <= level) break;
        body.push(lines[cursor]);
        cursor += 1;
      }
      const sectionText = body.join("\n").trim();
      if (sectionText && !OWNER.test(sectionText)) {
        detail.push(`section "${heading[1]}" keeps an auth strategy/lifecycle rule without naming its owner`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Point strategy sections at rule-platform-auth and lifecycle sections at the security/backend rule ids.",
    };
  },
};
