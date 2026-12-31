/** Guardrail `router-no-unsupported-platform`: every framework named in the table has a serving skill. */

const META_LINK = /\]\(\.\.\/(rule-meta-[a-z0-9-]+)\/SKILL\.md\)/gu;

export const metaRouterNoUnsupportedPlatform = {
  id: "router-no-unsupported-platform",
  label: "Frameworks named have a serving skill",
  description: "A framework named in the table or tags with no skill serving it sends the reader to a missing leaf.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    if (!context?.helpers?.router?.isRouterSkill(fileName, "rule-meta")) {
      return { pass: true, note: "Not the meta router guide, skipping" };
    }
    if (!Array.isArray(context?.fileList)) return { pass: true, note: "No file list supplied, skipping" };
    const files = new Set(context.fileList.map((file) => String(file).replaceAll("\\", "/")));
    const missing = [];
    for (const match of String(code).matchAll(META_LINK)) {
      if (!files.has(`skills/${match[1]}/SKILL.md`)) missing.push(match[1]);
    }
    if (missing.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: missing.length,
      detail: [...new Set(missing)].map((skill) => `unsupported framework skill ${skill} has no skill serving it`),
      suggestion: "Remove the unsupported framework row or add the serving meta leaf.",
    };
  },
};
