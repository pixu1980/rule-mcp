/** Labeled pairs for the five new rule-frontend-vue guardrails (vue-no-class-binding already has its pair). */

const SKILL = "rule-frontend-vue";
const VUE_BODY = "skills/rule-frontend-vue/SKILL.md";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, fileList?: string[], why: string, code: string}>} */
export const FRONTEND_VUE_CORPUS = [
  {
    rule: "vue-no-duplicate-core-rules",
    skill: SKILL,
    label: "bad",
    fileName: VUE_BODY,
    why: "the body restates the shared markup and CSS core rules",
    code: "1. **Zero CSS classes** - only element selectors.\n2. **Zero inline styles** - external CSS files.\n",
  },
  {
    rule: "vue-no-duplicate-core-rules",
    skill: SKILL,
    label: "good",
    fileName: VUE_BODY,
    why: "the core rules collapse to one pointer at the owners",
    code: "The inherited markup and CSS rules live in rule-styleguide-css and rule-styleguide-html.\n",
  },
  {
    rule: "vue-scaffold-terminated",
    skill: SKILL,
    label: "bad",
    fileName: VUE_BODY,
    why: "a decorated Guardrails heading cannot terminate the scaffold block",
    code: "## Project Scaffolding\n\nGenerate config.\n\n## Guardrails (Testable Assertions)\n\n- [ ] check\n",
  },
  {
    rule: "vue-scaffold-terminated",
    skill: SKILL,
    label: "good",
    fileName: VUE_BODY,
    why: "the exact Guardrails heading terminates the scaffold block",
    code: "## Project Scaffolding\n\nGenerate config.\n\n## Guardrails\n\n- [ ] check\n",
  },
  {
    rule: "vue-aux-served",
    skill: SKILL,
    label: "bad",
    fileName: VUE_BODY,
    fileList: [VUE_BODY, "skills/rule-frontend-vue/checklists/decision-matrix.md"],
    why: "an auxiliary file outside references/ is neither served nor declared",
    code: "## Tools\n\nNo companion file is named here.\n",
  },
  {
    rule: "vue-aux-served",
    skill: SKILL,
    label: "good",
    fileName: VUE_BODY,
    fileList: [VUE_BODY, "skills/rule-frontend-vue/references/checklists/decision-matrix.md"],
    why: "the moved file under references/ is served by the resource",
    code: "## Tools\n\nReferences live under references/.\n",
  },
  {
    rule: "vue-owner-named",
    skill: SKILL,
    label: "bad",
    fileName: VUE_BODY,
    why: "a delegating section names no owner skill",
    code: "## See also\n\n- [Vue docs](https://vuejs.org)\n",
  },
  {
    rule: "vue-owner-named",
    skill: SKILL,
    label: "good",
    fileName: VUE_BODY,
    why: "a delegating section names the owning skill",
    code: "## See also\n\n- [rule-styleguide-css](../rule-styleguide-css/SKILL.md)\n",
  },
  {
    rule: "vue-no-stale-skill-id",
    skill: SKILL,
    label: "bad",
    fileName: VUE_BODY,
    fileList: [VUE_BODY],
    why: "a skill id names no skill directory",
    code: "Use rule-frontend-missing for the component model.\n",
  },
  {
    rule: "vue-no-stale-skill-id",
    skill: SKILL,
    label: "good",
    fileName: VUE_BODY,
    fileList: [VUE_BODY, "skills/rule-frontend-vue/SKILL.md"],
    why: "the skill id names an existing directory",
    code: "Use rule-frontend-vue for the component model.\n",
  },
];
