/** The rules rule-styleguide-markdown owns, in canonical order. */
import { mdFenceLanguage } from "./_fence-language.js";
import { mdFinalNewline } from "./_final-newline.js";
import { mdHeadingOrder } from "./_heading-order.js";
import { mdNoTrailingSpaces } from "./_no-trailing-spaces.js";
import { mdRelativeLinks } from "./_relative-links.js";
import { mdSingleH1 } from "./_single-h1.js";

export const GUARDRAILS = [mdFenceLanguage, mdFinalNewline, mdHeadingOrder, mdNoTrailingSpaces, mdRelativeLinks, mdSingleH1];
