/** Guardrail `comment-no-bare-marker`: pending markers name the issue that closes them. */

import { commentLines, isSourceFile, scanComments, stripUrls } from "./_comments.js";

const MARKER = /\b(?:TODO|FIXME|XXX|HACK)\b/gu;
const REFERENCE = /(?:#\d+\b|\bADR\s*\d+\b|\b[A-Z]{2,}-\d+\b|https?:\/\/\S+)/u;

export const commentNoBareMarker = {
  id: "comment-no-bare-marker",
  label: "Pending markers name the issue that closes them",
  description: "TODO, FIXME, XXX and HACK are allowed only with an issue or ADR reference on the same line; a bare marker is a promise nobody tracks.",
  check: (code, context) => {
    if (!isSourceFile(context?.fileName)) {
      return { pass: true, note: "Not a source file, skipping" };
    }

    const detail = [];

    for (const comment of scanComments(code)) {
      for (const line of commentLines(comment)) {
        const markers = stripUrls(line).match(MARKER);

        if (markers && !REFERENCE.test(line)) {
          detail.push(`${markers.join(", ")} without an issue reference: ${line}`);
        }
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Add the tracking reference (for example #142, ADR 167 or the issue URL), or delete the marker.",
    };
  },
};
