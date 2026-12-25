/** Unit tests for the four scaffold configuration guardrails. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { SCAFFOLD_GUARDRAILS } from "../_scaffold.js";

const rule = (id) => {
  const found = SCAFFOLD_GUARDRAILS.find((entry) => entry.id === id);
  assert.ok(found, `rule not found: ${id}`);
  return found;
};
const scaffold = (id, code, context = {}) => rule(id).check(code, { mode: "scaffold", ...context });

test("scaffold-gitattributes requires LF normalization", () => {
  assert.equal(scaffold("scaffold-gitattributes", "* text=auto eol=lf\n*.png binary\n").pass, true);
  for (const bad of ["* text=auto\n*.png binary\n", "*.png binary\n", ""]) {
    const report = scaffold("scaffold-gitattributes", bad);
    assert.equal(report.pass, false, bad);
    assert.match(report.suggestion, /gitattributes|eol=lf/u);
  }
  assert.match(rule("scaffold-gitattributes").check("", {}).note, /scaffold mode/u);
});

test("scaffold-env-example rejects missing env files and embedded secrets", () => {
  assert.equal(scaffold("scaffold-env-example", "NODE_ENV=development\nDATABASE_URL=postgresql://localhost:5432/db\nJWT_SECRET=\n").pass, true);
  assert.equal(scaffold("scaffold-env-example", "JWT_SECRET=change-me\nAPI_KEY=<your-key>\n").pass, true);
  for (const bad of ["", "JWT_SECRET=notemptyvalue\n", ["DATABASE_URL=", "postgresql://user", ":", "pw@localhost:5432/db\n"].join(""), "API_TOKEN=plainvalue123\n"]) {
    const report = scaffold("scaffold-env-example", bad);
    assert.equal(report.pass, false, bad);
    assert.match(report.suggestion, /secret|\.env\.example/u);
  }
  assert.match(rule("scaffold-env-example").check("JWT_SECRET=notemptyvalue\n", {}).note, /scaffold mode/u);
});

test("scaffold-editorconfig-md requires a Markdown section", () => {
  assert.equal(scaffold("scaffold-editorconfig-md", "root = true\n[*]\nindent_size = 2\n\n[*.md]\ntrim_trailing_whitespace = false\n").pass, true);
  const bad = scaffold("scaffold-editorconfig-md", "root = true\n[*]\nindent_size = 2\n");
  assert.equal(bad.pass, false);
  assert.match(bad.suggestion, /Markdown|\[\*\.md\]/u);
  assert.match(rule("scaffold-editorconfig-md").check("", {}).note, /scaffold mode/u);
});

test("scaffold-no-eslintrc rejects a legacy eslintrc file and passes flat config", () => {
  assert.equal(scaffold("scaffold-no-eslintrc", "{}\n", { fileName: ".eslintrc.json" }).pass, false);
  assert.equal(scaffold("scaffold-no-eslintrc", "module.exports = {}\n", { fileName: ".eslintrc.cjs" }).pass, false);
  assert.equal(scaffold("scaffold-no-eslintrc", "", { fileName: "package.json", fileList: [".eslintrc.json", "package.json"] }).pass, false);
  assert.equal(scaffold("scaffold-no-eslintrc", "export default [];\n", { fileName: "eslint.config.mjs" }).pass, true);
  assert.match(scaffold("scaffold-no-eslintrc", "{}", { fileName: "eslint.config.mjs" }).note, /flat config|scaffold/u);
  assert.match(rule("scaffold-no-eslintrc").check("{}", { fileName: ".eslintrc.json" }).note, /scaffold mode/u);
});
