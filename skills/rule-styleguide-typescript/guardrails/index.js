/** The rules rule-styleguide-typescript owns, in canonical order. */
import { tsCatchUnknown } from "./_catch-unknown.js";
import { tsNoDoubleAssertion } from "./_no-double-assertion.js";
import { tsNoExplicitAny } from "./_no-explicit-any.js";
import { tsNoInlineTypeGymnastics } from "./_no-inline-type-gymnastics.js";
import { tsNoNonNullAssertion } from "./_no-non-null-assertion.js";
import { tsNoRecordStringUnknown } from "./_no-record-string-unknown.js";
import { tsNoUncheckedSuppression } from "./_no-unchecked-suppression.js";
import { tsUnionOverEnum } from "./_union-over-enum.js";

export const GUARDRAILS = [
  tsCatchUnknown,
  tsNoDoubleAssertion,
  tsNoExplicitAny,
  tsNoInlineTypeGymnastics,
  tsNoNonNullAssertion,
  tsNoRecordStringUnknown,
  tsNoUncheckedSuppression,
  tsUnionOverEnum,
];
