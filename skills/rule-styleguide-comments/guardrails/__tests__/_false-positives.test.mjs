/** False-positive matrix: markers in strings, URLs and template literals are not comments. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rules = (layered.get("rule-styleguide-comments")?.guardrails ?? []).filter((entry) => entry.id.startsWith("comment-"));
assert.equal(rules.length, 4, "four comment-* rules must be registered");

const header = "// SPDX-FileCopyrightText: 2025-2026 pixu1980\n// SPDX-License-Identifier: MIT\n";
const checkAll = (code, fileName = "src/widget.js") => {
  const failures = [];

  for (const rule of rules) {
    const report = rule.check(code, { fileName });

    if (!report.pass) {
      failures.push(`${rule.id}: ${report.detail.join("; ")}`);
    }
  }

  return failures;
};

test("comment markers inside strings, URLs and template literals do not count", () => {
  for (const extra of [
    'const marker = "// TODO: not a comment";\n',
    'const suppression = "// eslint-disable-next-line no-console";\n',
    'const deprecated = "/** @deprecated */";\n',
    "const template = `// @ts-ignore\\n// TODO: inside template\\n/** @deprecated */`;\n",
    "// See https://example.com/TODO and https://example.com/@ts-ignore\n",
    "// Report to https://example.com/eslint-disable-next-line for details\n",
    "// The URL https://example.com/@deprecated is documentation.\n",
  ]) {
    assert.deepEqual(checkAll(`${header}${extra}`), [], extra);
  }
});
