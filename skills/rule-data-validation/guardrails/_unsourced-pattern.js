/** Guardrail `validation-unsourced-pattern`: every country format cites its standard. */

import { isValidationLeaf } from "./_data-validation-source.js";

const FORMAT_SECTION = /email|phone|postal|vat|tax|identifier|bank|iban|card|address|entity/iu;
const CITED =
  /\bRFC\s*\d|ITU-T|ISO(?:[/-]IEC)?\s*\d|E\.164|VIES|DPR\s*\d|Luhn|Standard Schema|documented APIs|national\s+(?:postal|tax|postal authority|tax authority|numbering)|sources?:/iu;
const SKIP = /^(?:Table of Contents|See also)$/iu;

export const validationUnsourcedPattern = {
  id: "validation-unsourced-pattern",
  label: "Country formats cite a standard",
  description: "A country format with no cited standard cannot be checked or updated when the authority changes it. Name the standard or authority beside the pattern.",
  check: (code, context) => {
    if (!isValidationLeaf(context?.fileName)) {
      return { pass: true, note: "Not the validation leaf, skipping" };
    }
    const lines = String(code).split("\n");
    const detail = [];
    for (let index = 0; index < lines.length; index += 1) {
      const heading = /^##\s+(.+)$/u.exec(lines[index]);
      if (!heading || SKIP.test(heading[1]) || !FORMAT_SECTION.test(heading[1])) continue;
      const body = [];
      let cursor = index + 1;
      while (cursor < lines.length && !/^#{1,2}\s+/u.test(lines[cursor])) {
        body.push(lines[cursor]);
        cursor += 1;
      }
      const text = body.join("\n").trim();
      if (text && !CITED.test(text)) {
        detail.push(`section "${heading[1]}" has country formats but no cited standard or source`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Cite the standard or authority beside the format (RFC 5322, ITU-T E.164, ISO 13616, ISO/IEC 7812, EU VIES, DPR 396/1974, national postal/tax authority).",
    };
  },
};
