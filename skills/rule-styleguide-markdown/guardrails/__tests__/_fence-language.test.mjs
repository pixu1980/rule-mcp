/** Red suite for md-fence-language: fenced code blocks name their language. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { mdFenceLanguage } from "../_fence-language.js";

const check = (code, fileName = "doc.md") => mdFenceLanguage.check(code, { fileName });

test("md-fence-language passes backtick and tilde fences with a language and nested examples", () => {
  assert.equal(check("```js\nconst x = 1;\n```\n").pass, true);
  assert.equal(check("~~~bash\npnpm test\n~~~\n").pass, true);
  assert.equal(check("````md\n```js\nconst x = 1;\n```\n````\n").pass, true);
  assert.match(check("```\nraw\n```", "notes.mdx").note, /skip/i);
});

test("md-fence-language rejects a fence with no language", () => {
  for (const code of ["```\nraw\n```\n", "~~~\nraw\n~~~\n"]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /fence|language/iu);
    assert.match(result.suggestion, /language|specify/iu);
  }
});
