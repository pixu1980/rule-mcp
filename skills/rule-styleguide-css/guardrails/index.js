/** The rules rule-styleguide-css owns, in canonical order. */
import { cssCommentsRequired } from "./_css-comments-required.js";
import { cssFlexFirst } from "./_css-flex-first.js";
import { cssLayerOrder } from "./_layer-order.js";
import { cssNestingDepth } from "./_nesting-depth.js";
import { cssNoEllipsis } from "./_no-ellipsis.js";
import { cssNoImportant } from "./_no-important.js";
import { cssUnitSystem } from "./_unit-system.js";
import { externalCss } from "./_external-css.js";
import { noCssClasses } from "./_no-css-classes.js";
import { noInlineStyles } from "./_no-inline-styles.js";

export const GUARDRAILS = [
  cssCommentsRequired,
  cssFlexFirst,
  cssLayerOrder,
  cssNestingDepth,
  cssNoEllipsis,
  cssNoImportant,
  cssUnitSystem,
  externalCss,
  noCssClasses,
  noInlineStyles,
];
