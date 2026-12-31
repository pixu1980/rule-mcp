/** Guardrail `postgresql-no-serial`: identity replaces serial and bigserial. */

import { isSqlFile } from "./_data-postgresql-source.js";

const SERIAL = /\b(?:big|small)?serial\b/giu;

export const postgresqlNoSerial = {
  id: "postgresql-no-serial",
  label: "Identity replaces serial ids",
  description: "serial/bigserial create implicit sequences and confuse permissions and ownership. Use GENERATED ALWAYS AS IDENTITY.",
  check: (code, context) => {
    if (!isSqlFile(context?.fileName)) {
      return { pass: true, note: "Not a SQL file, skipping" };
    }
    const detail = [];
    for (const match of String(code).matchAll(SERIAL)) {
      detail.push(`serial type ${match[0]}; use GENERATED ALWAYS AS IDENTITY`);
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Declare ids as BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY instead of serial or bigserial.",
    };
  },
};
