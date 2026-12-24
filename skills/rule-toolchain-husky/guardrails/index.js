/** The rules rule-toolchain-husky owns, in canonical order. */
import { huskyCommitlintScope } from "./_commitlint-scope.js";
import { huskyHooksPresent } from "./_hooks-present.js";
import { huskyLintStagedScope } from "./_lint-staged-scope.js";

export const GUARDRAILS = [huskyCommitlintScope, huskyLintStagedScope, huskyHooksPresent];
