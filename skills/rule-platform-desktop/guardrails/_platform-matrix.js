/** Guardrail `desktop-platform-matrix`: the target matrix agrees with the framework table. */

function cellsOf(line) {
  return line
    .trim()
    .replace(/^\|/u, "")
    .replace(/\|$/u, "")
    .split("|")
    .map((cell) => cell.trim());
}

function parseTables(code) {
  const tables = [];
  let current = null;

  for (const line of String(code).split("\n")) {
    if (!/^\s*\|.*\|\s*$/u.test(line)) {
      current = null;
      continue;
    }

    const cells = cellsOf(line);

    if (cells.every((cell) => /^:?-{2,}:?$/u.test(cell))) {
      continue;
    }

    if (!current) {
      current = { header: cells, rows: [] };
      tables.push(current);
    } else {
      current.rows.push(cells);
    }
  }

  return tables;
}

function isYes(cell) {
  return /^(?:yes|true|✓|✔|supported)$/iu.test(cell.trim());
}

function isNo(cell) {
  return /^(?:no|false|✗|✘|—|-|unsupported)$/iu.test(cell.trim());
}

export const desktopPlatformMatrix = {
  id: "desktop-platform-matrix",
  label: "Target matrix agrees with the framework table",
  description:
    "The framework table lists supported platforms and the target matrix marks them per framework. A platform listed in the framework table but marked unavailable in the target matrix, or the reverse, is drift.",
  check: (code, context) => {
    if (context?.fileName && !/\.md$/iu.test(String(context.fileName))) {
      return { pass: true, note: "Not a skill document, skipping" };
    }

    const tables = parseTables(code);
    const frameworkTable = tables.find((table) => /^framework$/iu.test(table.header[0] ?? "") && table.header.some((cell) => /platform/iu.test(cell)));
    const matrix = tables.find((table) => /^platform$/iu.test(table.header[0] ?? "") && table.header.length > 1);

    if (!frameworkTable || !matrix) {
      return { pass: true, note: "No framework table or target matrix, skipping" };
    }

    const platformColumn = frameworkTable.header.findIndex((cell) => /platform/iu.test(cell));
    const supported = new Map();

    for (const row of frameworkTable.rows) {
      const framework = (row[0] ?? "").trim().toLowerCase();
      const platforms = new Set(
        (row[platformColumn] ?? "")
          .split(/[,/]/u)
          .map((name) => name.trim().toLowerCase())
          .filter(Boolean),
      );

      if (framework) {
        supported.set(framework, platforms);
      }
    }

    const detail = [];

    for (let column = 1; column < matrix.header.length; column += 1) {
      const framework = matrix.header[column].trim().toLowerCase();
      const known = supported.get(framework);

      if (!known) {
        continue;
      }

      for (const row of matrix.rows) {
        const platform = (row[0] ?? "").trim();
        const cell = row[column] ?? "";
        const listed = known.has(platform.toLowerCase());

        if (isNo(cell) && listed) {
          detail.push(`drift: ${platform} is listed for ${matrix.header[column]} in the framework table but the target matrix says ${cell}`);
        } else if (isYes(cell) && !listed) {
          detail.push(`drift: ${platform} is marked ${cell} for ${matrix.header[column]} in the target matrix but missing from the framework table`);
        }
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Update the target matrix or the framework table so both list the same supported platforms.",
    };
  },
};
