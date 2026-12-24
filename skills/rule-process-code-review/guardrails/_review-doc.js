/** Shared markdown-table reader for the review-document guardrails. */

/** The five columns a review findings table carries. */
export const REVIEW_COLUMNS = ["Finding", "Severity", "Status", "Evidence", "Summary"];

const REVIEW_FILE = /(?:^|\/)docs\/reviews\/[^/]+\.md$/u;

/** Whether a checked path is a persona review document. */
export function isReviewFile(fileName) {
  return REVIEW_FILE.test(String(fileName ?? ""));
}

function splitRow(line) {
  const cells = [];
  let current = "";
  let index = 0;
  const body = line.trim().replace(/^\|/u, "").replace(/\|$/u, "");

  while (index < body.length) {
    const char = body[index];

    if (char === "\\" && index + 1 < body.length) {
      current += char + body[index + 1];
      index += 2;
      continue;
    }

    if (char === "|") {
      cells.push(current);
      current = "";
      index += 1;
      continue;
    }

    current += char;
    index += 1;
  }

  cells.push(current);

  return cells.map((cell) => cell.replaceAll(String.raw`\|`, "|").trim());
}

function cleanHeader(cell) {
  return cell.replaceAll(/[`*_]/gu, "").trim();
}

function isSeparator(cells) {
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/u.test(cell.trim()));
}

/** Every markdown table in a document, headers plus data rows, separators removed. */
export function parseTables(body) {
  const lines = String(body).split("\n");
  const tables = [];

  for (let index = 0; index < lines.length; index += 1) {
    if (!lines[index].trimStart().startsWith("|")) {
      continue;
    }

    const block = [];

    while (index < lines.length && lines[index].trimStart().startsWith("|")) {
      block.push(lines[index]);
      index += 1;
    }

    if (block.length < 2) {
      continue;
    }

    const headers = splitRow(block[0]).map(cleanHeader);
    const separator = splitRow(block[1]);

    if (!isSeparator(separator)) {
      continue;
    }

    const rows = block
      .slice(2)
      .map(splitRow)
      .filter((cells) => cells.length > 0 && !isSeparator(cells));
    tables.push({ headers, rows });
  }

  return tables;
}

/** The 0-based index of a named column, or -1. */
export function columnIndex(table, name) {
  const wanted = name.toLowerCase();

  return table.headers.findIndex((header) => header.toLowerCase() === wanted);
}

/** Tables that look like findings tables: at least two of the five review columns. */
export function findingTables(body) {
  return parseTables(body).filter((table) => table.headers.filter((header) => REVIEW_COLUMNS.some((column) => column.toLowerCase() === header.toLowerCase())).length >= 2);
}

/** Tables that carry a named column. */
export function tablesWithColumn(body, column) {
  return parseTables(body).filter((table) => columnIndex(table, column) !== -1);
}
