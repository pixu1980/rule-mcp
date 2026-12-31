/** Guardrail `ci-protected-deploy`: deploy jobs run only on a protected ref. */

import { isPipelineFile } from "./_ci-source.js";

const DEPLOY_JOB = /^([A-Za-z0-9_-]*deploy[A-Za-z0-9_-]*):\s*$/imu;
const PROTECTED = /\bprotected\b|CI_DEFAULT_BRANCH|CI_COMMIT_BRANCH\s*==|\bonly:\s*\[?main\b|\$CI_COMMIT_TAG|environment:\s*production/iu;

function jobBlock(text, startIndex) {
  const lines = text.slice(startIndex).split("\n").slice(1);
  const block = [];
  for (const line of lines) {
    if (/^\S/u.test(line)) break;
    block.push(line);
  }
  return block.join("\n");
}

export const ciProtectedDeploy = {
  id: "ci-protected-deploy",
  label: "Deploy jobs run on a protected ref",
  description: "A deploy job allowed on every ref can ship untested branches; restrict it to a protected branch or tag.",
  check: (code, context) => {
    if (!isPipelineFile(context?.fileName)) return { pass: true, note: "Not a CI pipeline file, skipping" };
    const text = String(code).replaceAll("\r\n", "\n");
    const detail = [];
    for (const match of text.matchAll(new RegExp(DEPLOY_JOB.source, "gimu"))) {
      const block = jobBlock(text, match.index);
      if (!PROTECTED.test(block)) detail.push(`deploy job ${match[1]} has no protected ref restriction`);
    }
    if (detail.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: detail.length,
      detail,
      suggestion: "Restrict the deploy job with protected rules or a production environment.",
    };
  },
};
