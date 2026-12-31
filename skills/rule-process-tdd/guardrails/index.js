/** The rules rule-process-tdd owns, in canonical order. */
import { tddNoAssertionlessTest } from "./_no-assertionless-test.js";
import { tddNoFocusedTest } from "./_no-focused-test.js";
import { tddNoMockedSubject } from "./_no-mocked-subject.js";
import { tddNoTautologicalAssert } from "./_no-tautological-assert.js";

export const GUARDRAILS = [tddNoAssertionlessTest, tddNoFocusedTest, tddNoMockedSubject, tddNoTautologicalAssert];
