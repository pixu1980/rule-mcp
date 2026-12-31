/** Guardrail `validation-checksum-required`: IBAN, VAT and card patterns include checksums. */

import { isJsFile } from "./_data-validation-source.js";

const IBAN = /iban/iu;
const IBAN_CHECK = /mod[\s-]?97|%\s*97\b|validateIban\b/iu;
const CARD = /(?:card|visa|mastercard)/iu;
const CARD_CHECK = /luhn|%\s*10\b|luhnValid\b/iu;
const VAT = /vat/iu;
const VAT_CHECK = /vies|checkVat|checksum|% ?97/iu;

export const validationChecksumRequired = {
  id: "validation-checksum-required",
  label: "Checksum-bearing formats include checksum checks",
  description:
    "An IBAN, VAT or payment card pattern without its checksum step accepts mistyped values. IBAN needs ISO 7064 mod-97, cards need Luhn, VAT needs VIES or a national checksum where one exists.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a validation schema file, skipping" };
    }
    const text = String(code);
    const detail = [];
    if (IBAN.test(text) && !IBAN_CHECK.test(text)) {
      detail.push("IBAN pattern has no mod-97 checksum step (ISO 13616 / ISO 7064)");
    }
    if (CARD.test(text) && !CARD_CHECK.test(text)) {
      detail.push("payment card pattern has no Luhn checksum step (ISO/IEC 7812)");
    }
    if (VAT.test(text) && !VAT_CHECK.test(text)) {
      detail.push("VAT pattern has no VIES or national checksum step");
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Pair format regexes with their checksum: mod-97 for IBAN, Luhn for cards, VIES/national checksum for VAT.",
    };
  },
};
