/** Guardrail `review-evidence-resolves`: every Evidence pointer resolves from the repository root. */

import { columnIndex, findingTables, isReviewFile } from "./_review-doc.js";

const URL_SCHEME = /^(?:file|https?|mailto):/iu;
const PATH_LIKE = /[\\/.#]/u;

function evidenceTarget(cell) {
  let value = String(cell ?? "").trim();
  const link = /^\[[^\]]*\]\(([^)]+)\)$/u.exec(value);

  if (link) {
    value = link[1].trim();
  }

  value = value.replace(/^`+|`+$/gu, "").trim();

  if (/^<.*>$/u.test(value)) {
    value = value.slice(1, -1).trim();
  }

  if (value === "" || /^(?:-|n\/a|none)$/iu.test(value)) {
    return null;
  }

  const first = value.split(/\s+/u)[0].replace(/[,;:]+$/u, "");

  if (first !== value && !PATH_LIKE.test(first) && !URL_SCHEME.test(first)) {
    return null;
  }

  return first;
}

function resolves(raw, files) {
  if (URL_SCHEME.test(raw) || raw.startsWith("#")) {
    return true;
  }

  let candidate = raw.replace(/^<|>$/gu, "").replace(/^\.\//u, "").replace(/^\/+/u, "");

  try {
    candidate = decodeURIComponent(candidate);
  } catch {
    // Keep the raw text; it will simply fail to resolve.
  }

  candidate = candidate.split("#")[0].split("?")[0];

  if (candidate === "") {
    return true;
  }

  const segments = [];

  for (const part of candidate.split("/")) {
    if (part === "" || part === ".") {
      continue;
    }

    if (part === "..") {
      if (segments.length === 0) {
        return false;
      }

      segments.pop();
      continue;
    }

    segments.push(part);
  }

  const normalized = segments.join("/");

  return files.some((file) => {
    const path = String(file).replace(/^\.\//u, "").replace(/^\/+/u, "");

    return path === normalized || path.startsWith(`${normalized}/`);
  });
}

export const reviewEvidenceResolves = {
  id: "review-evidence-resolves",
  label: "Review Evidence pointers resolve from the repository root",
  description:
    "Every finding names where its evidence lives, as a repo-relative path, an anchor, or a file URL. A path that does not resolve from the repository root is a finding nobody can re-check.",
  check: (code, context) => {
    if (!isReviewFile(context?.fileName)) {
      return { pass: true, note: "Not a review document, skipping" };
    }

    const files = context?.fileList;

    if (!Array.isArray(files)) {
      return { pass: true, note: "No repository file list, skipping" };
    }

    const tables = findingTables(String(code)).filter((table) => columnIndex(table, "Evidence") !== -1);

    if (tables.length === 0) {
      return { pass: true, note: "No evidence table, skipping" };
    }

    const detail = [];

    for (const table of tables) {
      const evidenceIndex = columnIndex(table, "Evidence");

      for (const row of table.rows) {
        const raw = (row[evidenceIndex] ?? "").trim();
        const target = evidenceTarget(raw);

        if (target !== null && !resolves(target, files)) {
          detail.push(`${target} does not resolve from the repository root`);
        }
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Point Evidence at a repo-relative path that exists, optionally with an anchor, or use a file URL.",
    };
  },
};
