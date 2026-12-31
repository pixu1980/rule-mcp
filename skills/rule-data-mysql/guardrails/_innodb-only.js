/** Guardrail `mysql-innodb-only`: MySQL tables use InnoDB, never MyISAM. */

import { isSqlFile } from "./_data-mysql-source.js";

const ENGINE = /\bENGINE\s*=\s*([A-Za-z0-9_]+)\b/giu;

export const mysqlInnodbOnly = {
  id: "mysql-innodb-only",
  label: "InnoDB is the storage engine",
  description: "MyISAM and other engines drop transactions, foreign keys and crash safety. MySQL tables use ENGINE=InnoDB.",
  check: (code, context) => {
    if (!isSqlFile(context?.fileName)) {
      return { pass: true, note: "Not a SQL file, skipping" };
    }
    const detail = [];
    for (const match of String(code).matchAll(ENGINE)) {
      if (match[1].toLowerCase() !== "innodb") {
        detail.push(`storage engine ${match[1]} is not InnoDB; MyISAM drops transactions and foreign keys`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Use ENGINE=InnoDB for every table; MyISAM is not an option.",
    };
  },
};
