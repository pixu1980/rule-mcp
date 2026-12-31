/** The rules rule-devops-testing owns, in canonical order. */
import { testingCoverageThresholds } from "./_coverage-thresholds.js";
import { testingExpoExceptionLinked } from "./_expo-exception-linked.js";
import { testingNoStaleSkillId } from "./_no-stale-skill-id.js";
import { testingOwnerNamed } from "./_owner-named.js";
import { testingSingleRunner } from "./_single-runner.js";
import { testingThresholdsSingleSource } from "./_thresholds-single-source.js";
import { testCoverageThresholds } from "./_test-coverage-thresholds.js";
import { testNoFixedSleep } from "./_no-fixed-sleep.js";
import { testNoFocused } from "./_no-focused.js";
import { testSetupRequired } from "./_setup-required.js";

export const GUARDRAILS = [
  testingSingleRunner,
  testingExpoExceptionLinked,
  testingCoverageThresholds,
  testingThresholdsSingleSource,
  testingOwnerNamed,
  testingNoStaleSkillId,
  testCoverageThresholds,
  testNoFocused,
  testNoFixedSleep,
  testSetupRequired,
];
