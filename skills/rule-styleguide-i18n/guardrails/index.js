/** The rules rule-styleguide-i18n owns, in canonical order. */
import { i18nKeyConvention } from "./_key-convention.js";
import { i18nNoHardcodedStrings } from "./_no-hardcoded-strings.js";
import { i18nNoStringConcat } from "./_no-string-concat.js";
import { i18nRtlLogicalProperties } from "./_rtl-logical-properties.js";
import { i18nUseIntlDate } from "./_use-intl-date.js";
import { i18nUseIntlNumber } from "./_use-intl-number.js";

export const GUARDRAILS = [i18nKeyConvention, i18nNoHardcodedStrings, i18nNoStringConcat, i18nRtlLogicalProperties, i18nUseIntlDate, i18nUseIntlNumber];
