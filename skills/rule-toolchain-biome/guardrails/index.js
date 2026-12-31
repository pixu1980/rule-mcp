/** The rules rule-toolchain-biome owns, in canonical order. */
import { biomeFilesIncludes } from "./_files-includes.js";
import { biomeNoLinterAll } from "./_no-linter-all.js";
import { biomeNoOrganizeImports } from "./_no-organize-imports.js";
import { biomeSchemaVersion } from "./_schema-version.js";

export const GUARDRAILS = [biomeNoOrganizeImports, biomeFilesIncludes, biomeNoLinterAll, biomeSchemaVersion];
