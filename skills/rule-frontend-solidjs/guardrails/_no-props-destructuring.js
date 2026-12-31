/** Guardrail `solidjs-no-props-destructuring`: props stay whole and are read as props.X. */

import { isJsFile } from "./_solidjs-source.js";

const PATTERNS = [/\bfunction\s+[A-Z][A-Za-z0-9_$]*\s*\(\s*\{/gu, /\bconst\s+[A-Z][A-Za-z0-9_$]*\s*=\s*\(\s*\{/gu, /\b(?:const|let|var)\s*\{[^}]*\}\s*=\s*props\b/gu];

export const solidjsNoPropsDestructuring = {
  id: "solidjs-no-props-destructuring",
  label: "Props are not destructured",
  description: "Destructuring component props breaks Solid's fine-grained reactivity. Keep props whole and read props.X at the point of use.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a JavaScript or TypeScript file, skipping" };
    }
    const text = String(code);
    const matches = PATTERNS.flatMap((pattern) => [...text.matchAll(pattern)]);
    return {
      pass: matches.length === 0,
      failCount: matches.length,
      detail: matches.map(() => "destructured props break Solid fine-grained reactivity"),
      suggestion: "Keep the props object whole: function Component(props) { return <article>{props.todo.title}</article>; }.",
    };
  },
};
