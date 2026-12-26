/** Labeled pairs for the five new rule-frontend-svelte guardrails (svelte-no-class-directive already has its pair). */

const SKILL = "rule-frontend-svelte";
const SVELTE_BODY = "skills/rule-frontend-svelte/SKILL.md";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, fileList?: string[], ruleIds?: string[], why: string, code: string}>} */
export const FRONTEND_SVELTE_CORPUS = [
  {
    rule: "svelte-guardrail-ids-real",
    skill: SKILL,
    label: "bad",
    fileName: SVELTE_BODY,
    ruleIds: ["no-css-classes", "barrel-file-tree", "data-part-naming"],
    why: "the checklist names invented guardrail-* ids that no folder exports",
    code: "- [ ] **guardrail-no-css-classes**: CSS uses element selectors only.\n",
  },
  {
    rule: "svelte-guardrail-ids-real",
    skill: SKILL,
    label: "good",
    fileName: SVELTE_BODY,
    ruleIds: ["no-css-classes", "barrel-file-tree", "data-part-naming"],
    why: "every named id is exported by a guardrails folder",
    code: "- [ ] **no-css-classes**: CSS uses element selectors only.\n",
  },
  {
    rule: "svelte-scaffold-terminated",
    skill: SKILL,
    label: "bad",
    fileName: SVELTE_BODY,
    why: "a decorated Guardrails heading cannot terminate the scaffold block",
    code: "## Project Scaffolding\n\nGenerate config.\n\n## Guardrails (Testable Assertions)\n\n- [ ] check\n",
  },
  {
    rule: "svelte-scaffold-terminated",
    skill: SKILL,
    label: "good",
    fileName: SVELTE_BODY,
    why: "the exact Guardrails heading terminates the scaffold block",
    code: "## Project Scaffolding\n\nGenerate config.\n\n## Guardrails\n\n- [ ] check\n",
  },
  {
    rule: "svelte-aux-served",
    skill: SKILL,
    label: "bad",
    fileName: SVELTE_BODY,
    fileList: [SVELTE_BODY, "skills/rule-frontend-svelte/checklists/decision-matrix.md"],
    why: "an auxiliary file outside references/ is neither served nor declared",
    code: "## Tools\n\nNo companion file is named here.\n",
  },
  {
    rule: "svelte-aux-served",
    skill: SKILL,
    label: "good",
    fileName: SVELTE_BODY,
    fileList: [SVELTE_BODY, "skills/rule-frontend-svelte/references/checklists/decision-matrix.md"],
    why: "the moved file under references/ is served by the resource",
    code: "## Tools\n\nReferences live under references/.\n",
  },
  {
    rule: "svelte-no-stale-file-ref",
    skill: SKILL,
    label: "bad",
    fileName: SVELTE_BODY,
    fileList: [SVELTE_BODY],
    why: "a linked styleguide file does not exist",
    code: "See [comments](../rule-styleguide/comments.md) for JSDoc.\n",
  },
  {
    rule: "svelte-no-stale-file-ref",
    skill: SKILL,
    label: "good",
    fileName: SVELTE_BODY,
    fileList: [SVELTE_BODY, "skills/rule-styleguide-comments/SKILL.md"],
    why: "the linked skill file exists in the tree",
    code: "See [comments](../rule-styleguide-comments/SKILL.md) for JSDoc.\n",
  },
  {
    rule: "svelte-no-duplicate-core-rules",
    skill: SKILL,
    label: "bad",
    fileName: SVELTE_BODY,
    why: "the body restates the shared markup and CSS core rules",
    code: "1. **Zero CSS classes** - only element selectors.\n2. **Zero inline styles** - external CSS files.\n",
  },
  {
    rule: "svelte-no-duplicate-core-rules",
    skill: SKILL,
    label: "good",
    fileName: SVELTE_BODY,
    why: "the shared core rules collapse to one pointer at the owners",
    code: "The inherited markup and CSS rules live in rule-styleguide-css and rule-styleguide-html.\n",
  },
];
