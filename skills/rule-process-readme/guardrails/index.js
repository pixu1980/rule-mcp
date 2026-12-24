/** The rules rule-process-readme owns, in canonical order. */
import { readmeNoDirectoryTree } from "./_directory-tree.js";
import { readmeNoFabricatedNumbers } from "./_fabricated-numbers.js";
import { readmeGettingStarted } from "./_getting-started.js";
import { readmeNoHandMaintainedChangelog } from "./_hand-maintained-changelog.js";
import { readmeOpeningBlock } from "./_opening-block.js";

export const GUARDRAILS = [readmeOpeningBlock, readmeGettingStarted, readmeNoFabricatedNumbers, readmeNoDirectoryTree, readmeNoHandMaintainedChangelog];
