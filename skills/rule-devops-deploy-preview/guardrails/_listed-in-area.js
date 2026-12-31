/** Guardrail `preview-listed-in-area`: rule-devops table lists the preview leaf. */

import { isMarkdown } from "./_preview-source.js";

const AREA_ROUTER = /(?:^|\/)skills\/rule-devops\/SKILL\.md$/u;
const ROW = /\[rule-devops-deploy-preview\]\([^)]*rule-devops-deploy-preview\/SKILL\.md\)/u;

export const previewListedInArea = {
  id: "preview-listed-in-area",
  label: "Devops area table lists the preview leaf",
  description: "The rule-devops table must carry a row linking rule-devops-deploy-preview. A leaf missing from its area table is reachable only by guessing its name.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "").replaceAll("\\", "/");
    if (!isMarkdown(fileName) || (fileName && !AREA_ROUTER.test(fileName))) {
      return { pass: true, note: "Not the devops area router, skipping" };
    }
    if (ROW.test(String(code))) {
      return { pass: true, note: "Area table lists rule-devops-deploy-preview" };
    }
    return {
      pass: false,
      failCount: 1,
      detail: ["rule-devops table has no row for rule-devops-deploy-preview"],
      suggestion: "Add a rule-devops-deploy-preview row linking ../rule-devops-deploy-preview/SKILL.md in skills/rule-devops/SKILL.md.",
    };
  },
};
