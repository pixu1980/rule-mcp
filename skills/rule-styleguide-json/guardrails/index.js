/** The rules rule-styleguide-json owns, in canonical order. */
import { jsonDateIso8601 } from "./_date-iso8601.js";
import { jsonNoComments } from "./_no-comments.js";
import { jsonNoTrailingComma } from "./_no-trailing-comma.js";
import { jsonSchemaPresent } from "./_schema-present.js";
import { jsonValid } from "./_valid.js";

export const GUARDRAILS = [jsonDateIso8601, jsonNoComments, jsonNoTrailingComma, jsonSchemaPresent, jsonValid];
