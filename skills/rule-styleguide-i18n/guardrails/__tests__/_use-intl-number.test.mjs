/** Red suite for i18n-use-intl-number: numbers and currencies use explicit Intl. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { i18nUseIntlNumber } from "../_use-intl-number.js";

const check = (code, fileName = "src/App.jsx") => i18nUseIntlNumber.check(code, { fileName });

test("i18n-use-intl-number passes explicit Intl number and unit formatting", () => {
  assert.equal(check('const price = new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(amount);').pass, true);
  assert.equal(check('const distance = new Intl.NumberFormat(locale, { style: "unit", unit: "kilometer" }).format(value);').pass, true);
  assert.match(check("const price = amount.toFixed(2);", "README.md").note, /skip/i);
});

test("i18n-use-intl-number rejects toFixed, empty toLocaleString and currency concatenation", () => {
  for (const code of [
    "const price = amount.toFixed(2);",
    'const price = "$" + amount.toFixed(2);',
    "const price = amount.toLocaleString();",
    'const price = amount.toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g, ",");',
    'const price = "€" + amount;',
  ]) {
    const result = check(code);
    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /number|currency|Intl/iu);
    assert.match(result.suggestion, /Intl\.NumberFormat|Intl/iu);
  }
});
