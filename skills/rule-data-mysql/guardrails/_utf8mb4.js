/** Guardrail `mysql-utf8mb4`: tables declare utf8mb4, never utf8/utf8mb3. */

import { isSqlFile } from "./_data-mysql-source.js";

const CREATE = /CREATE\s+TABLE[\s\S]*?;/giu;
const LEGACY_UTF8 = /\butf8(?:mb3)?\b/giu;

export const mysqlUtf8mb4 = {
  id: "mysql-utf8mb4",
  label: "Tables use utf8mb4",
  description: "utf8/utf8mb3 cannot store four-byte characters and hits index length limits. Every table declares utf8mb4 explicitly.",
  check: (code, context) => {
    if (!isSqlFile(context?.fileName)) {
      return { pass: true, note: "Not a SQL file, skipping" };
    }
    const text = String(code);
    const detail = [];
    for (const match of text.matchAll(LEGACY_UTF8)) {
      detail.push(`legacy charset ${match[0]}; use utf8mb4 everywhere`);
    }
    for (const statement of text.matchAll(CREATE)) {
      if (!/utf8mb4/iu.test(statement[0]) && !/charset\s*=?\s*(?!utf8mb4)\w+/iu.test(statement[0])) {
        detail.push("charset-less CREATE TABLE; declare DEFAULT CHARSET=utf8mb4");
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Declare DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci on every table and never use utf8 or utf8mb3.",
    };
  },
};
