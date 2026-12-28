/** Guardrail `ci-image-digest-pinned`: CI images are pinned by digest, not a floating tag. */

import { isPipelineFile } from "./_ci-source.js";

const IMAGE = /^\s*image:\s*["']?([^"'\s#]+)/gmu;

export const ciImageDigestPinned = {
  id: "ci-image-digest-pinned",
  label: "CI images are pinned by digest",
  description: "A CI image pinned by a tag can move under the pipeline; pin it by sha256 digest.",
  check: (code, context) => {
    if (!isPipelineFile(context?.fileName)) return { pass: true, note: "Not a CI pipeline file, skipping" };
    const bad = [];
    for (const match of String(code).matchAll(IMAGE)) {
      if (!/@sha256:[0-9a-f]{64}/iu.test(match[1])) bad.push(match[1]);
    }
    if (bad.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: bad.length,
      detail: bad.map((image) => `CI image ${image} is not pinned by digest`),
      suggestion: "Pin each image to @sha256:<digest> instead of a tag.",
    };
  },
};
