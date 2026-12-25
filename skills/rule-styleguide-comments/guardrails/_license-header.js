/** Guardrail `comment-license-header`: a source file carries SPDX or central LICENSE + REUSE.toml terms. */

import { isSourceFile } from "./_comments.js";

const COMMENT_LINE = /^\s*(?:\/\/|\/\*|\*|#|<!--)/u;

function headerLines(code) {
  const lines = String(code).split("\n");
  const start = /^#!/.test(lines[0] ?? "") ? 1 : 0;

  return lines.slice(start, start + 3).filter((line) => COMMENT_LINE.test(line));
}

function hasCentralTerms(files) {
  if (!Array.isArray(files)) {
    return false;
  }

  const hasLicense = files.some((file) => /(?:^|\/)LICENSE$/u.test(String(file)));
  const hasReuse = files.some((file) => /(?:^|\/)REUSE\.toml$/u.test(String(file)));

  return hasLicense && hasReuse;
}

export const commentLicenseHeader = {
  id: "comment-license-header",
  label: "Source files carry SPDX terms or central LICENSE + REUSE.toml metadata",
  description:
    "A source file states its license with SPDX-FileCopyrightText and SPDX-License-Identifier, or the repository carries the same grant centrally in LICENSE and REUSE.toml (ADR 167). A file with neither leaves its terms implicit.",
  check: (code, context) => {
    if (!isSourceFile(context?.fileName)) {
      return { pass: true, note: "Not a source file, skipping" };
    }

    const lines = headerLines(code);
    const holder = lines.find((line) => /SPDX-FileCopyrightText:\s*\S+/u.test(line));
    const identifier = lines.find((line) => /SPDX-License-Identifier:\s*\S+/u.test(line));

    if (holder && identifier && holder !== identifier) {
      return { pass: true, note: "Per-file SPDX header present" };
    }

    if (!Array.isArray(context?.fileList)) {
      return { pass: true, note: "No repository file list, skipping" };
    }

    if (hasCentralTerms(context.fileList)) {
      return { pass: true, note: "Central LICENSE and REUSE.toml terms present" };
    }

    return {
      pass: false,
      failCount: 1,
      detail: ["source file has no SPDX header and no central LICENSE + REUSE.toml terms"],
      suggestion: "Add the two-line SPDX header (SPDX-FileCopyrightText + SPDX-License-Identifier) or document the grant in LICENSE and REUSE.toml.",
    };
  },
};
