/** The rules rule-styleguide-naming owns, in canonical order. */
import { namingBooleanPrefix } from "./_boolean-prefix.js";
import { namingConstantsUpperSnake } from "./_constants-upper-snake.js";
import { fileNaming } from "./_file-naming.js";
import { namingFileSuffix } from "./_file-suffix.js";
import { namingNoTypePrefix } from "./_no-type-prefix.js";

export const GUARDRAILS = [fileNaming, namingBooleanPrefix, namingConstantsUpperSnake, namingFileSuffix, namingNoTypePrefix];
