/** Guardrail `platform-no-second-chooser`: rule-frontend owns the framework selection table. */

function normalize(file) {
  return String(file).replaceAll("\\", "/");
}

function parseTables(code) {
  const tables = [];
  let current = null;

  for (const line of String(code).split("\n")) {
    if (!/^\s*\|.*\|\s*$/u.test(line)) {
      current = null;
      continue;
    }

    const cells = line
      .trim()
      .replace(/^\|/u, "")
      .replace(/\|$/u, "")
      .split("|")
      .map((cell) => cell.trim());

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

export const platformNoSecondChooser = {
  id: "platform-no-second-chooser",
  label: "No second framework chooser",
  description:
    "Rule-frontend owns the framework selection table. A second chooser in the web umbrella answers the same question with different wording and drifts when a framework is added or retired.",
  check: (code, context) => {
    const fileName = normalize(context?.fileName ?? "");

    if (/(?:^|\/)rule-frontend\/SKILL\.md$/u.test(fileName)) {
      return { pass: true, note: "rule-frontend owns the framework chooser" };
    }

    const chooser = parseTables(code).find((table) => /^framework$/iu.test(table.header[0] ?? "") && /^skill\b/iu.test(table.header[1] ?? ""));

    if (!chooser) {
      return { pass: true, note: "No framework-selection table" };
    }

    return {
      pass: false,
      failCount: 1,
      detail: ["framework-selection table outside rule-frontend belongs to the framework owner"],
      suggestion: "Remove the second framework table and link rule-frontend, which owns the framework choice.",
    };
  },
};
