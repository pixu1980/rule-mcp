/** Guardrail `library-no-local-publish`: publishing belongs to the release owner. */

const LOCAL_PUBLISH = /\b(?:pnpm|npm|yarn)\s+publish\b|\bpublish to pnpm\b|\bpublish(?:ing)? from (?:a |the )?laptop\b/iu;

export const libraryNoLocalPublish = {
  id: "library-no-local-publish",
  label: "No local publish step",
  description:
    "Publishing is owned by rule-process-npm-release, including trusted publishing from CI. A local publish command in a library skill routes around that process and is factually wrong about pnpm.",
  check: (code, context) => {
    if (context?.fileName && !/\.md$/iu.test(String(context.fileName))) {
      return { pass: true, note: "Not a skill document, skipping" };
    }

    const hits = String(code)
      .split("\n")
      .map((line, index) => ({ line: line.trim(), number: index + 1 }))
      .filter(({ line }) => LOCAL_PUBLISH.test(line) || /\bpublish to pnpm\b/iu.test(line));

    if (hits.length === 0) {
      return { pass: true, note: "No local publish step" };
    }

    return {
      pass: false,
      failCount: hits.length,
      detail: hits.map(({ line, number }) => `local publish step on line ${number}: ${line} (owned by rule-process-npm-release)`),
      suggestion: "Remove the local publish step and link rule-process-npm-release, which owns publishing and trusted publishing.",
    };
  },
};
