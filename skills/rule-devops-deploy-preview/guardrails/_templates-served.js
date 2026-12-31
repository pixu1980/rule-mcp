/** Guardrail `preview-templates-served`: templates are served under references/ or declared. */

function normalize(file) {
  return String(file).replaceAll("\\", "/").replace(/^\.\//u, "");
}

export const previewTemplatesServed = {
  id: "preview-templates-served",
  label: "Templates are served or declared",
  description: "A template under assets/ is unreachable through the skill surface. Move templates under references/ so the resource serves them, or declare the file in SKILL.md.",
  check: (code, context) => {
    const fileName = normalize(context?.fileName ?? "");
    if (!/(?:^|\/)skills\/rule-devops-deploy-preview\/SKILL\.md$/u.test(fileName)) {
      return { pass: true, note: "Not the deploy-preview leaf, skipping" };
    }
    const files = context?.fileList;
    if (!Array.isArray(files)) {
      return { pass: true, note: "No repository file list, skipping" };
    }
    const root = "skills/rule-devops-deploy-preview/";
    const body = String(code);
    const detail = [];
    for (const file of files.map(normalize)) {
      if (!file.startsWith(root)) continue;
      const relative = file.slice(root.length);
      if (relative === "SKILL.md" || relative.startsWith("guardrails/")) continue;
      const isTemplate = relative.startsWith("assets/templates/") || relative.startsWith("references/templates/");
      if (!isTemplate) continue;
      const served = relative.startsWith("references/");
      const basename = relative.split("/").at(-1) ?? relative;
      const declared = body.includes(relative) || body.includes(basename);
      if (!served && !declared) {
        detail.push(`unserved template not declared in the body: ${relative}`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Move templates under references/templates/ so the resource serves them, or declare and link them in SKILL.md.",
    };
  },
};
