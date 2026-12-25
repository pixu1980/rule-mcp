/** Guardrail `tdd-no-tautological-assert`: an assertion on a literal proves nothing. */

import { isTestFile, stripCommentsOnly } from "./_test-source.js";

const LITERAL = String.raw`(?:true|false|null|undefined|-?\d+(?:\.\d+)?|"[^"\n]*"|'[^'\n]*'|\x60[^\x60\n]*\x60|\[\s*\]|\{\s*\})`;
const SAME = new RegExp(String.raw`expect\s*\(\s*${LITERAL}\s*\)\s*\.\s*(?:toBe|toEqual|toStrictEqual)\s*\(\s*${LITERAL}\s*\)`, "gu");
const TRUTHY = new RegExp(String.raw`expect\s*\(\s*${LITERAL}\s*\)\s*\.\s*(?:toBeTruthy|toBeFalsy|toBeNull|toBeUndefined)\s*\(\s*\)`, "gu");
const ASSERT = new RegExp(String.raw`\bassert\s*\.\s*(?:strictEqual|equal|deepEqual|deepStrictEqual)\s*\(\s*${LITERAL}\s*,\s*${LITERAL}\s*\)`, "gu");

export const tddNoTautologicalAssert = {
  id: "tdd-no-tautological-assert",
  label: "No assertion on a literal",
  description: "An assertion that compares a literal with a literal, such as expect(true).toBe(true), proves nothing and reads as coverage.",
  check: (code, context) => {
    if (!isTestFile(context?.fileName)) {
      return { pass: true, note: "Not a test file, skipping" };
    }

    const text = stripCommentsOnly(code);
    const detail = [];

    for (const pattern of [SAME, TRUTHY, ASSERT]) {
      for (const match of text.matchAll(pattern)) {
        detail.push(`assertion on a literal: ${match[0].replaceAll(/\s+/gu, " ").trim()}`);
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Assert on the computed result and the observable behavior; a literal compared with itself proves nothing.",
    };
  },
};
