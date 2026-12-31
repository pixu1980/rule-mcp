/** Labeled pairs for the five new rule-frontend-react guardrails (the two existing rules already have pairs). */

const SKILL = "rule-frontend-react";
const REACT_BODY = "skills/rule-frontend-react/SKILL.md";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, fileList?: string[], ruleIds?: string[], why: string, code: string}>} */
export const FRONTEND_REACT_CORPUS = [
  {
    rule: "react-guardrail-ids-real",
    skill: SKILL,
    label: "bad",
    fileName: REACT_BODY,
    ruleIds: ["react-hooks-rules", "react-no-classname", "barrel-file-tree", "data-part-naming"],
    why: "the body names the near-miss id barrel-file that no folder exports",
    code: "Key rules enforced: **barrel-file**, **data-part-naming**.\n",
  },
  {
    rule: "react-guardrail-ids-real",
    skill: SKILL,
    label: "good",
    fileName: REACT_BODY,
    ruleIds: ["react-hooks-rules", "react-no-classname", "barrel-file-tree", "data-part-naming"],
    why: "every named id is exported by a guardrails folder",
    code: "Key rules enforced: **barrel-file-tree**, **data-part-naming**.\n",
  },
  {
    rule: "react-css-modules-consistent",
    skill: SKILL,
    label: "bad",
    fileName: REACT_BODY,
    why: "the body forbids CSS Modules while the Guardrails section allows them",
    code: "6. **No CSS-in-JS, no CSS Modules, no Tailwind**.\n\n**external-css** (CSS Modules or adoptedStyleSheets)\n",
  },
  {
    rule: "react-css-modules-consistent",
    skill: SKILL,
    label: "good",
    fileName: REACT_BODY,
    why: "body and Guardrails both allow CSS Modules",
    code: "6. **No CSS-in-JS, no Tailwind** - external `.css` files or CSS Modules only.\n\n**external-css** (CSS Modules or adoptedStyleSheets)\n",
  },
  {
    rule: "react-scaffold-terminated",
    skill: SKILL,
    label: "bad",
    fileName: REACT_BODY,
    why: "a decorated Guardrails heading cannot terminate the scaffold block",
    code: "## Project Scaffolding\n\nGenerate config.\n\n## Guardrails (Testable Assertions)\n\n- [ ] check\n",
  },
  {
    rule: "react-scaffold-terminated",
    skill: SKILL,
    label: "good",
    fileName: REACT_BODY,
    why: "the exact Guardrails heading terminates the scaffold block",
    code: "## Project Scaffolding\n\nGenerate config.\n\n## Guardrails\n\n- [ ] check\n",
  },
  {
    rule: "react-aux-served",
    skill: SKILL,
    label: "bad",
    fileName: REACT_BODY,
    fileList: [REACT_BODY, "skills/rule-frontend-react/examples/performance/01-render.md", "skills/rule-frontend-react/checklists/decision-matrix.md"],
    why: "examples and auxiliary files outside references/ are undeclared",
    code: "## Tools\n\nNo companion file is named here.\n",
  },
  {
    rule: "react-aux-served",
    skill: SKILL,
    label: "good",
    fileName: REACT_BODY,
    fileList: [REACT_BODY, "skills/rule-frontend-react/references/review.md", "skills/rule-frontend-react/references/examples/performance/01-render.md"],
    why: "moved files under references/ are served by the resource",
    code: "## Tools\n\nReferences live under references/.\n",
  },
  {
    rule: "react-no-duplicate-core-rules",
    skill: SKILL,
    label: "bad",
    fileName: REACT_BODY,
    why: "the body restates the shared markup and CSS core rules",
    code: "1. **Zero CSS classes** - only element selectors.\n2. **Zero inline styles** - external CSS files.\n",
  },
  {
    rule: "react-no-duplicate-core-rules",
    skill: SKILL,
    label: "good",
    fileName: REACT_BODY,
    why: "the core rules collapse to one pointer at the owners",
    code: "The inherited markup and CSS rules live in rule-styleguide-css and rule-styleguide-html.\n",
  },
];
