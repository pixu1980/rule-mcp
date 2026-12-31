/** Red suite for i18n-key-convention: translation keys are semantic and namespaced. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { i18nKeyConvention } from "../_key-convention.js";

const check = (code, fileName = "src/App.jsx") => i18nKeyConvention.check(code, { fileName });

test("i18n-key-convention passes semantic namespaced keys", () => {
  assert.equal(check('const label = t("checkout.button.submit");').pass, true);
  assert.equal(check('const label = i18n.t("cart.summary", { count });').pass, true);
  assert.equal(check('const label = intl.formatMessage({ id: "form.save" });').pass, true);
  assert.match(check('const label = t("Save changes");', "README.md").note, /skip/i);
});

test("i18n-key-convention rejects keys that repeat English or are not namespaced", () => {
  for (const code of ['t("click_here_to_pay")', 't("ClickHere")', 't("Save changes")', 't("error_3")', 't("submit")']) {
    const result = check(code);
    assert.equal(result.pass, false, code);
    assert.match(result.detail.join(" "), /key|semantic|namespace/iu);
    assert.match(result.suggestion, /checkout\.button\.submit|semantic|dot/iu);
  }
});
