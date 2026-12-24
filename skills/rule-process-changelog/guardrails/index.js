/** The rules rule-process-changelog owns, in canonical order. */
import { changelogEntryShape } from "./_entry-shape.js";
import { changelogFormatterIgnored } from "./_formatter-ignored.js";
import { changelogHeaderGenerated } from "./_header-generated.js";
import { changelogOmittedTypesStated } from "./_omitted-types-stated.js";
import { changelogReleaseFetchDepth } from "./_release-fetch-depth.js";

export const GUARDRAILS = [changelogHeaderGenerated, changelogEntryShape, changelogReleaseFetchDepth, changelogOmittedTypesStated, changelogFormatterIgnored];
