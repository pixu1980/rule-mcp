/** Guardrail `router-no-unsupported-platform`: every named platform has a skill serving it. */

import { descriptionText, frontmatterTags } from "./_platform-source.js";

const PLATFORM_SKILLS = {
  desktop: "rule-platform-desktop",
  electron: "rule-toolchain-electron",
  tauri: "rule-toolchain-tauri",
  auth: "rule-platform-auth",
  authentication: "rule-platform-auth",
  library: "rule-platform-library",
  mobile: "rule-platform-mobile",
  expo: "rule-platform-mobile",
  "react-native": "rule-platform-mobile",
  web: "rule-platform-web",
};
const ROUTER_TAGS = new Set(["platform", "index"]);
const UNSERVED = /\b(?:vr|watchos|wearos|capacitor)\b/iu;

export const platformRouterNoUnsupportedPlatform = {
  id: "router-no-unsupported-platform",
  label: "Named platforms have a serving skill",
  description: "A platform named in the description or tags with no skill serving it is an unsupportable promise.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!context?.helpers?.router?.isRouterSkill(fileName, "rule-platform")) {
      return { pass: true, note: "Not the platform router guide, skipping" };
    }
    const files = Array.isArray(context?.fileList) ? new Set(context.fileList.map((file) => String(file).replaceAll("\\", "/"))) : null;
    const detail = [];
    for (const tag of frontmatterTags(code)) {
      if (ROUTER_TAGS.has(tag)) continue;
      const skill = PLATFORM_SKILLS[tag];
      if (!skill) detail.push(`platform tag ${tag} is unsupported: no skill serves it`);
      else if (files && !files.has(`skills/${skill}/SKILL.md`)) detail.push(`platform tag ${tag} points at missing skill ${skill}`);
    }
    const description = descriptionText(code);
    const unserved = UNSERVED.exec(description);
    if (unserved) detail.push(`platform named in description "${unserved[0]}" has no serving skill`);
    for (const [word, skill] of Object.entries(PLATFORM_SKILLS)) {
      if (new RegExp(`\\b${word}\\b`, "iu").test(description) && files && !files.has(`skills/${skill}/SKILL.md`)) {
        detail.push(`platform ${word} in description has no serving skill ${skill}`);
      }
    }
    if (detail.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: detail.length,
      detail: [...new Set(detail)],
      suggestion: "Remove the unsupported platform claim or add the leaf skill that serves it.",
    };
  },
};
