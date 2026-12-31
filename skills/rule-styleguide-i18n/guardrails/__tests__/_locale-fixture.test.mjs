/** Locale snapshots for en, de, it and ar dates, numbers, plurals and RTL layout. */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

import { LOCALE_SNAPSHOTS } from "../../../../scripts/__tests__/fixtures/i18n/locale-snapshots.mjs";
import { i18nRtlLogicalProperties } from "../_rtl-logical-properties.js";

const DATE = new Date("2026-12-25T15:30:00Z");
const COUNTS = [0, 1, 2, 3, 11, 100];
const LOCALES = ["en", "de", "it", "ar"];

test("locale snapshots match Intl for dates, currencies, numbers and plurals", () => {
  for (const locale of LOCALES) {
    const expected = LOCALE_SNAPSHOTS[locale];
    const plural = new Intl.PluralRules(locale);

    assert.equal(expected.lang, locale);
    assert.equal(new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Rome" }).format(DATE), expected.date, `${locale} date snapshot`);
    assert.equal(new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(1234.5), expected.currency, `${locale} currency snapshot`);
    assert.equal(new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(1234567.89), expected.number, `${locale} number snapshot`);
    for (const count of COUNTS) {
      assert.equal(plural.select(count), expected.plurals[String(count)], `${locale} plural ${count}`);
    }
  }
});

test("locale snapshots and the shared stylesheet cover the RTL layout", () => {
  assert.deepEqual(
    LOCALES.map((locale) => LOCALE_SNAPSHOTS[locale].dir),
    ["ltr", "ltr", "ltr", "rtl"],
  );

  const css = readFileSync(new URL("../../../../scripts/__tests__/fixtures/i18n/layout.css", import.meta.url), "utf8");
  const result = i18nRtlLogicalProperties.check(css, { fileName: "layout.css" });

  assert.equal(result.pass, true, JSON.stringify(result.detail ?? []));
  assert.match(css, /margin-inline-start/u);
  assert.match(css, /text-align: start/u);
});
