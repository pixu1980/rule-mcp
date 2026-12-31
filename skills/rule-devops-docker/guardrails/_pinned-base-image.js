/** Guardrail `docker-pinned-base-image`: base images pin a version, never a floating tag. */

const FROM = /^\s*FROM\s+(?:--\S+\s+)*(\S+)(?:\s+AS\s+\S+)?/gimu;
import { isDockerfile } from "./_docker-source.js";

function pinned(image) {
  if (image === "scratch" || image.includes("@sha256:")) return true;
  const colon = image.lastIndexOf(":");
  if (colon === -1) return false;
  const tag = image.slice(colon + 1);
  return tag !== "latest" && /\d/u.test(tag);
}

export const dockerPinnedBaseImage = {
  id: "docker-pinned-base-image",
  label: "Base images pin a version",
  description: "Every image derives from the alpine variant of the Node major and pins a version. `node:latest`, `node:alpine` and untagged bases float between builds.",
  check: (code, context) => {
    if (!isDockerfile(context?.fileName)) {
      return { pass: true, note: "Not a Dockerfile, skipping" };
    }
    const detail = [];
    for (const match of String(code).matchAll(FROM)) {
      if (!pinned(match[1])) detail.push(`unpinned base image: FROM ${match[1]}`);
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Pin the image by major and variant, for example FROM node:22-alpine.",
    };
  },
};
