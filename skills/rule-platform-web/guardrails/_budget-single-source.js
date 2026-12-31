/** Guardrail `platform-budget-single-source`: performance numbers live in one budget table. */

const WEB_DOCUMENT = /(?:^|\/)(?:skills\/)?rule-platform-web\/(?:SKILL\.md|references\/)/u;
const METRIC = /\b(?:LCP|INP|CLS|TBT|TTI)\b/iu;
const NUMBER = /\d/u;

export const platformBudgetSingleSource = {
  id: "platform-budget-single-source",
  label: "Performance budgets have one table",
  description: "Performance numbers restated in prose drift from the budget table and give two targets for the same metric. Keep every metric target in one table and link to it.",
  check: (code, context) => {
    if (context?.fileName && !WEB_DOCUMENT.test(String(context.fileName).replaceAll("\\", "/"))) {
      return { pass: true, note: "Not a web skill document, skipping" };
    }

    const lines = String(code).split("\n");
    const detail = [];

    for (const [index, line] of lines.entries()) {
      if (/^\s*\|/u.test(line)) {
        continue;
      }

      if (METRIC.test(line) && NUMBER.test(line)) {
        detail.push(`performance numbers restated outside the budget table on line ${index + 1}: ${line.trim()}`);
      }
    }

    if (detail.length === 0) {
      return { pass: true, note: "Budget numbers stay in the table" };
    }

    return {
      pass: false,
      failCount: detail.length,
      detail,
      suggestion: "Keep the numbers in one budget table as the single source; link to the table instead of repeating figures.",
    };
  },
};
