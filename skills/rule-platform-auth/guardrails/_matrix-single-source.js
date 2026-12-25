/** Guardrail `auth-matrix-single-source`: the archetype matrix lives once in the body. */

function normalize(file) {
  return String(file).replaceAll("\\", "/");
}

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

function isArchetypeMatrix(table) {
  return table.header.some((cell) => /\b(?:archetype|use ?case|scenario)\b/iu.test(cell));
}

const AUTH_DOCUMENT = /(?:^|\/)(?:skills\/)?rule-platform-auth\/(?:SKILL\.md|references\/)/u;

export const authMatrixSingleSource = {
  id: "auth-matrix-single-source",
  label: "The archetype matrix has one source",
  description: "The archetype decision matrix belongs once in the auth skill body. A second table or a copy in references drifts and gives two answers to the same question.",
  check: (code, context) => {
    const fileName = normalize(context?.fileName ?? "");

    if (fileName && !AUTH_DOCUMENT.test(fileName)) {
      return { pass: true, note: "Not an auth skill document, skipping" };
    }

    const references = /(?:^|\/)references\//u.test(fileName);
    const matrices = parseTables(code).filter(isArchetypeMatrix);
    const detail = [];

    if (references && matrices.length > 0) {
      detail.push(`archetype matrix is restated in a reference file: ${fileName}`);
    }

    if (matrices.length > 1) {
      detail.push(`archetype matrix appears in ${matrices.length} tables in one document`);
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Keep the archetype matrix as the single source in SKILL.md; reference files link to it instead of copying it.",
    };
  },
};
