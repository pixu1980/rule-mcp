/** The pseudo-locale script transforms strings and preserves markup and placeholders. */
import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { pseudoLocalize, pseudoLocalizeMessages } from "../../ci/pseudo-locale/index.mjs";

const SCRIPT = fileURLToPath(new URL("../../ci/pseudo-locale/index.mjs", import.meta.url));

test("pseudoLocalize accents, wraps and lengthens a string", () => {
  const result = pseudoLocalize("Save changes");

  assert.match(result, /^\[.*\]$/u);
  assert.notEqual(result, "Save changes");
  assert.match(result, /[áéíóúçñšĥŵ]/u, "letters are accented");
  assert.ok(result.length > "Save changes".length, "the string grows");
  assert.match(result, /~/u, "padding marks the expansion");
  assert.equal(pseudoLocalize(""), "");
  assert.equal(pseudoLocalize(" ".repeat(3)), " ".repeat(3));
});

test("pseudoLocalize preserves placeholders, ICU braces, tags and URLs", () => {
  const result = pseudoLocalize("Hello {name}, you have {count, plural, one {# item} other {# items}} in <strong>cart</strong> at https://example.com");

  assert.match(result, /\{name\}/u);
  assert.match(result, /\{count, plural, one \{# item\} other \{# items\}\}/u);
  assert.match(result, /<strong>cart<\/strong>|<\/strong>/u);
  assert.match(result, /https:\/\/example\.com/u);
});

test("pseudoLocalizeMessages walks nested objects and arrays without touching values", () => {
  const source = { greeting: "Hello", nested: { title: "Save {name}", count: 3, ok: true }, list: ["One", null] };
  const result = pseudoLocalizeMessages(source);

  assert.equal(result.nested.count, 3);
  assert.equal(result.nested.ok, true);
  assert.equal(result.list[1], null);
  assert.match(result.greeting, /^\[.*\]$/u);
  assert.match(result.nested.title, /\{name\}/u);
  assert.match(result.list[0], /^\[.*\]$/u);
});

test("the CLI reads a locale JSON file and writes the pseudo locale to stdout", () => {
  const dir = mkdtempSync(join(tmpdir(), "rule-pseudo-locale-"));
  const file = join(dir, "en.json");

  try {
    writeFileSync(file, JSON.stringify({ greeting: "Save changes", nested: { title: "Hello {name}" } }) + "\n");
    const result = spawnSync(process.execPath, [SCRIPT, file], { encoding: "utf8" });

    assert.equal(result.status, 0, result.stderr);
    const parsed = JSON.parse(result.stdout);

    assert.match(parsed.greeting, /^\[.*\]$/u);
    assert.match(parsed.nested.title, /\{name\}/u);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
