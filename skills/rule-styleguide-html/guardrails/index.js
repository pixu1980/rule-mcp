/** The rules rule-styleguide-html owns, in canonical order. */
import { dataPartNaming } from "./_data-part-naming.js";
import { htmlBoilerplate } from "./_boilerplate.js";
import { htmlImgDimensions } from "./_img-dimensions.js";
import { htmlLandmarks } from "./_landmarks.js";
import { htmlNoObsoleteElements } from "./_no-obsolete-elements.js";
import { htmlValidNesting } from "./_valid-nesting.js";
import { semanticHtml } from "./_semantic-html.js";

export const GUARDRAILS = [dataPartNaming, htmlBoilerplate, htmlImgDimensions, htmlLandmarks, htmlNoObsoleteElements, htmlValidNesting, semanticHtml];
