/** Guardrail `solidjs-aux-served`: auxiliary files are served under references/ or declared by the body. */

function normalize(file) {
  return String(file).replaceAll("\\", "/").replace(/^\.\//u, "");
}

function skillName(fileName) {
  const match = /(?:^|\/)skills\/([^/]+)\//u.exec(normalize(fileName ?? ""));
  return match?.[1] ?? "";
}

export const solidjsAuxServed = {
  id: "solidjs-aux-served",
  label: "Auxiliary files are served or declared",
  description:
    "An auxiliary file under checklists/, knowledge/, prompts/ or templates/ is unreachable unless the body declares it. Files under references/ are served by the resource; everything else must be linked or declared in SKILL.md.",
  check: (code, context) => {
    const files = context?.fileList;
    if (!Array.isArray(files)) {
      return { pass: true, note: "No repository file list, skipping" };
    }
    const skill = skillName(context?.fileName);
    if (!skill) {
      return { pass: true, note: "Not a skill document, skipping" };
    }
    const root = `skills/${skill}/`;
    const body = String(code);
    const detail = [];
    for (const file of files.map(normalize)) {
      if (!file.startsWith(root)) continue;
      const relative = file.slice(root.length);
      if (relative === "SKILL.md" || relative.startsWith("guardrails/")) continue;
      const served = relative.startsWith("references/");
      const basename = relative.split("/").at(-1) ?? relative;
      const declared = body.includes(relative) || body.includes(basename);
      if (!served && !declared) {
        detail.push(`unserved auxiliary file not declared in the body: ${relative}`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Move the file under references/ so the resource serves it, or declare and link it in SKILL.md.",
    };
  },
};
