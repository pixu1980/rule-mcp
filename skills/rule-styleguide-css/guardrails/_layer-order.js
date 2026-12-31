/** Guardrail `css-layer-order`: named @layer blocks follow an explicit order statement. */

import { cssOf } from "./_css-utils.js";

export const cssLayerOrder = {
  id: "css-layer-order",
  label: "Named cascade layers declare their order before use",
  description: "A named @layer block without a preceding @layer order statement leaves the cascade order implicit in source order, so moving a file changes who wins.",
  check: (code, context) => {
    const css = cssOf(code, context);

    if (!css.trim()) {
      return { pass: true, note: "No CSS block found, skipping" };
    }

    const statements = [...css.matchAll(/@layer\s+([^;{}]+);/gu)].map((match) => ({
      index: match.index,
      names: match[1]
        .split(",")
        .map((name) => name.trim())
        .filter(Boolean),
    }));
    const blocks = [...css.matchAll(/@layer\s+([a-z][\w.-]*)\s*\{/giu)].map((match) => ({ index: match.index, name: match[1] }));

    if (blocks.length === 0) {
      return { pass: true, note: "No named layer blocks, skipping" };
    }

    const first = statements[0];
    const ordered = new Set(statements.flatMap((statement) => statement.names));
    const detail = [];

    for (const block of blocks) {
      if (!first) {
        detail.push(`@layer ${block.name} has no explicit @layer order statement`);
      } else if (block.index < first.index) {
        detail.push(`@layer ${block.name} appears before the @layer order statement`);
      } else if (!ordered.has(block.name)) {
        detail.push(`@layer ${block.name} is not named in the @layer order statement`);
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Declare one @layer statement at the top, for example `@layer base, components, utilities;`, and name every layer there.",
    };
  },
};
