/** Red suite for library-no-duplicate-file-tree: the one-barrel-per-folder tree stays with its owner. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform-library")?.guardrails ?? []).find((entry) => entry.id === "library-no-duplicate-file-tree");
assert.ok(rule, "rule not found: library-no-duplicate-file-tree");

const LIB = "skills/rule-platform-library/SKILL.md";
const check = (code) => rule.check(code, { fileName: LIB });
const tree = "## File Tree Convention\n\n```\nproject/\n├── src/\n│   ├── index.js           <- Public API barrel\n│   └── _internal.js       <- Internal implementation\n```\n";

test("library-no-duplicate-file-tree passes a pointer to the file tree owner", () => {
  assert.equal(check("See rule-styleguide-file-tree for the tree and the one-barrel-per-folder convention.\n").pass, true);
  assert.equal(check("This skill keeps the public API contract and dual build only.\n").pass, true);
});

test("library-no-duplicate-file-tree rejects a second tree convention", () => {
  for (const code of [tree, "## Barrel Pattern\n\nEvery folder has an `index.js` that exports the public API.\n"]) {
    const result = check(code);

    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /file tree|barrel|duplicate|rule-styleguide-file-tree/iu);
    assert.match(result.suggestion, /rule-styleguide-file-tree|pointer|owner/iu);
  }
});
