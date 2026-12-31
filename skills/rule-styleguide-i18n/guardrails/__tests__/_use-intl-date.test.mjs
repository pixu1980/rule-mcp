/** Red suite for i18n-use-intl-date: dates are formatted with explicit Intl. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { i18nUseIntlDate } from "../_use-intl-date.js";

const check = (code, fileName = "src/App.jsx") => i18nUseIntlDate.check(code, { fileName });

test("i18n-use-intl-date passes explicit Intl formatting and locale args", () => {
  assert.equal(check('const label = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(date);').pass, true);
  assert.equal(check('const label = date.toLocaleDateString(locale, { timeZone: "UTC" });').pass, true);
  assert.match(check("const label = date.getMonth();", "README.md").note, /skip/i);
});

test("i18n-use-intl-date rejects hand-built dates and empty locale calls", () => {
  for (const code of [
    'const label = date.getMonth() + "/" + date.getDate();',
    "const label = date.toLocaleDateString();",
    "const label = date.toLocaleTimeString();",
    "const label = new Date().toISOString().slice(0, 10);",
  ]) {
    const result = check(code);
    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /date|Intl/iu);
    assert.match(result.suggestion, /Intl\.DateTimeFormat|Intl/iu);
  }
});
