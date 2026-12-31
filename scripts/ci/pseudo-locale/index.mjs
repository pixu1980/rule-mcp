#!/usr/bin/env node
/**
 * @module scripts/ci/pseudo-locale
 *
 * Transform a locale JSON file into a pseudo locale: every human-readable
 * string is accented, wrapped in brackets and lengthened by roughly 40%.
 * Placeholders, ICU braces, HTML tags and URLs are preserved.
 *
 * Usage: node scripts/ci/pseudo-locale/index.mjs <messages.json>
 *        node scripts/ci/pseudo-locale/index.mjs - < messages.json
 */

import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const ACCENTS = {
  a: "á",
  b: "ƀ",
  c: "ç",
  d: "ď",
  e: "é",
  f: "ƒ",
  g: "ĝ",
  h: "ĥ",
  i: "í",
  j: "ĵ",
  k: "ķ",
  l: "ĺ",
  m: "ɱ",
  n: "ñ",
  o: "ö",
  p: "þ",
  q: "ǫ",
  r: "ŕ",
  s: "š",
  t: "ţ",
  u: "ü",
  v: "ṽ",
  w: "ŵ",
  x: "ẋ",
  y: "ý",
  z: "ž",
};

const TOKEN = /(<[^>]+>|\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}|https?:\/\/\S+)/u;

function accentLetter(letter) {
  const lower = letter.toLowerCase();
  const mapped = ACCENTS[lower];

  if (!mapped) {
    return letter;
  }

  return letter === lower ? mapped : mapped.toUpperCase();
}

function accentSegment(segment) {
  return [...segment].map(accentLetter).join("");
}

/** Pseudo-localize one message string. */
export function pseudoLocalize(text) {
  const value = String(text);

  if (value.trim() === "") {
    return value;
  }

  const parts = value.split(TOKEN);
  const accented = parts.map((part, index) => (index % 2 === 0 ? accentSegment(part) : part)).join("");
  const padding = "~".repeat(Math.max(1, Math.ceil(value.length * 0.4)));

  return `[${accented} ${padding}]`;
}

/** Pseudo-localize every string leaf in a nested message object. */
export function pseudoLocalizeMessages(value) {
  if (typeof value === "string") {
    return pseudoLocalize(value);
  }

  if (Array.isArray(value)) {
    return value.map(pseudoLocalizeMessages);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, pseudoLocalizeMessages(entry)]));
  }

  return value;
}

function main() {
  const argument = process.argv[2];

  if (argument === "--help") {
    process.stdout.write("usage: pseudo-locale <messages.json> (use - or omit to read stdin)\n");
    return;
  }

  const raw = !argument || argument === "-" ? readFileSync(0, "utf8") : readFileSync(argument, "utf8");
  const messages = JSON.parse(raw);

  process.stdout.write(`${JSON.stringify(pseudoLocalizeMessages(messages), null, 2)}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    process.stderr.write(`pseudo-locale: ${error.message}\n`);
    process.exitCode = 1;
  }
}
