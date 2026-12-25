/** Shared JSON/JSONC file triggers and dialect-aware parsing. */

import { stripComments, trailingCommaIndices } from "./_json-scan.js";

const JSON_FILE = /\.json$/iu;
const JSONC_FILE = /\.jsonc$/iu;

/** Normalize a file name for extension checks. */
export function normalize(fileName) {
  return String(fileName ?? "").replaceAll("\\", "/");
}

/** Is this a strict .json file? */
export function isJsonFile(fileName) {
  return JSON_FILE.test(normalize(fileName));
}

/** Is this a JSONC file? */
export function isJsoncFile(fileName) {
  return JSONC_FILE.test(normalize(fileName));
}

/** Is this either JSON dialect this skill owns? */
export function isJsonLike(fileName) {
  return isJsonFile(fileName) || isJsoncFile(fileName);
}

/** Parse strict JSON or JSONC (comments and trailing commas allowed). */
export function parseJson(code, fileName) {
  if (!isJsoncFile(fileName)) {
    return JSON.parse(String(code));
  }

  const cleaned = stripComments(code);
  const drop = new Set(trailingCommaIndices(cleaned));
  const withoutCommas = [...cleaned].filter((_, index) => !drop.has(index)).join("");

  return JSON.parse(withoutCommas);
}
