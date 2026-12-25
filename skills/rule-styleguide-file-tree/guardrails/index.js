/** The rules rule-styleguide-file-tree owns, in canonical order. */
import { barrelExportsMatchFiles } from "./_barrel-exports-match-files.js";
import { barrelFileTree } from "./_barrel-file-tree.js";
import { componentExportCheck } from "./_component-export-check.js";
import { componentFilePrefix } from "./_component-file-prefix.js";
import { componentFolderBarrel } from "./_component-folder-barrel.js";
import { fileTreeDepth } from "./_depth.js";
import { fileTreeDistUntouched } from "./_dist-untouched.js";
import { fileTreeOrphanStylesheet } from "./_orphan-stylesheet.js";
import { fileTreeSingleHtmlEntry } from "./_single-html-entry.js";
import { fileTreeTestPlacement } from "./_test-placement.js";

export const GUARDRAILS = [
  barrelExportsMatchFiles,
  barrelFileTree,
  componentExportCheck,
  componentFilePrefix,
  componentFolderBarrel,
  fileTreeDepth,
  fileTreeDistUntouched,
  fileTreeOrphanStylesheet,
  fileTreeSingleHtmlEntry,
  fileTreeTestPlacement,
];
