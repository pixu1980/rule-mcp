/** Labeled pairs for the scaffold configuration rules added with .gitattributes and health files. */

const CONFIG = "rule-styleguide-configuration";

/** @type {Array<{rule: string, skill: string, label: "good"|"bad", fileName: string, mode: string, why: string, code: string}>} */
export const SCAFFOLD_CORPUS = [
  {
    rule: "scaffold-gitattributes",
    skill: CONFIG,
    label: "bad",
    fileName: ".gitattributes",
    mode: "scaffold",
    why: "a .gitattributes with no eol=lf normalization",
    code: "* text=auto\n*.png binary\n",
  },
  {
    rule: "scaffold-gitattributes",
    skill: CONFIG,
    label: "good",
    fileName: ".gitattributes",
    mode: "scaffold",
    why: "text files normalize to LF and binary assets stay binary",
    code: "* text=auto eol=lf\n\n*.png binary\n",
  },
  {
    rule: "scaffold-env-example",
    skill: CONFIG,
    label: "bad",
    fileName: ".env.example",
    mode: "scaffold",
    why: "a non-placeholder value in a secret-named env var",
    code: "NODE_ENV=development\nJWT_SECRET=notemptyvalue\n",
  },
  {
    rule: "scaffold-env-example",
    skill: CONFIG,
    label: "good",
    fileName: ".env.example",
    mode: "scaffold",
    why: "an empty secret placeholder and local database URL",
    code: "NODE_ENV=development\nDATABASE_URL=postgresql://localhost:5432/db\nJWT_SECRET=\n",
  },
  {
    rule: "scaffold-editorconfig-md",
    skill: CONFIG,
    label: "bad",
    fileName: ".editorconfig",
    mode: "scaffold",
    why: "an .editorconfig with no Markdown section",
    code: "root = true\n[*]\nindent_size = 2\n",
  },
  {
    rule: "scaffold-editorconfig-md",
    skill: CONFIG,
    label: "good",
    fileName: ".editorconfig",
    mode: "scaffold",
    why: "the editorconfig carries a Markdown section",
    code: "root = true\n[*]\nindent_size = 2\n\n[*.md]\ntrim_trailing_whitespace = false\n",
  },
  {
    rule: "scaffold-no-eslintrc",
    skill: CONFIG,
    label: "bad",
    fileName: ".eslintrc.json",
    mode: "scaffold",
    why: "ESLint 10 removed the .eslintrc format",
    code: "{}\n",
  },
  {
    rule: "scaffold-no-eslintrc",
    skill: CONFIG,
    label: "good",
    fileName: "eslint.config.mjs",
    mode: "scaffold",
    why: "flat config is the only supported ESLint 10 configuration",
    code: "export default [];\n",
  },
];
