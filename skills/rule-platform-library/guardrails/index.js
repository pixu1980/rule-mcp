/** The rules rule-platform-library owns, in canonical order. */
import { libraryChangelogGenerated } from "./_changelog-generated.js";
import { libraryNoDuplicateFileTree } from "./_no-duplicate-file-tree.js";
import { libraryNoLocalPublish } from "./_no-local-publish.js";
import { libraryNoStaleSkillId } from "./_no-stale-skill-id.js";
import { libraryOwnerNamed } from "./_owner-named.js";
import { librarySemverLanguage } from "./_semver-language.js";

export const GUARDRAILS = [libraryChangelogGenerated, libraryNoDuplicateFileTree, libraryNoLocalPublish, libraryNoStaleSkillId, libraryOwnerNamed, librarySemverLanguage];
