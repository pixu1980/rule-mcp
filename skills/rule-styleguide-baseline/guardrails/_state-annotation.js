/** Guardrail `baseline-state-annotation`: a curated feature recommendation names its state. */

import { BASELINE_FEATURES } from "./_baseline-data.js";
import { isMarkdownFile, markdownSentences } from "./_markdown.js";

const RECOMMEND =
  /\b(?:use|using|prefer|reach\s+for|adopt|recommend|consider|switch\s+to|rely\s+on|enable|add|choose|pick|leverage|take\s+advantage\s+of|start\s+using|migrate\s+to)\b/iu;
const STATE = /\b(?:widely\s+available|newly\s+available|limited\s+availability)\b/iu;

export const baselineStateAnnotation = {
  id: "baseline-state-annotation",
  label: "A curated feature recommendation names its Baseline state",
  description:
    "A sentence that recommends one of the curated platform features must also say whether it is widely available, newly available or limited availability, in that same sentence.",
  check: (code, context) => {
    if (!isMarkdownFile(context?.fileName)) {
      return { pass: true, note: "Not a Markdown file, skipping" };
    }

    const detail = [];

    for (const sentence of markdownSentences(code)) {
      if (!RECOMMEND.test(sentence) || STATE.test(sentence)) {
        continue;
      }

      const feature = BASELINE_FEATURES.find((entry) => entry.pattern.test(sentence));

      if (feature) {
        detail.push(`feature recommendation has no Baseline state (${feature.name}): ${sentence}`);
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Add widely available, newly available or limited availability to the sentence that recommends the feature.",
    };
  },
};
