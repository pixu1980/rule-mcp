/** The rules rule-styleguide-git owns, in canonical order. */
import { commitBodyWrap } from "./_body-wrap.js";
import { commitDcoTrailer } from "./_dco-trailer.js";
import { commitNoWip } from "./_no-wip.js";
import { commitScopeRequired } from "./_scope-required.js";
import { commitSubjectLength } from "./_subject-length.js";
import { commitSubjectPattern } from "./_subject-pattern.js";

export const GUARDRAILS = [commitBodyWrap, commitDcoTrailer, commitNoWip, commitScopeRequired, commitSubjectLength, commitSubjectPattern];
