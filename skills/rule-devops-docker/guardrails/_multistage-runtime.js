/** Guardrail `docker-multistage-runtime`: runtime stage does not run or ship the build toolchain. */

import { isDockerfile } from "./_docker-source.js";

const FROM_LINE = /^\s*FROM\s+/imu;
const BUILT_RUNTIME = /^\s*RUN\s+.*\b(?:pnpm|npm|yarn|bun)\s+(?:install|ci|add|build)\b|\b(?:pnpm|npm|yarn|bun)\s+run\s+build\b/imu;

export const dockerMultistageRuntime = {
  id: "docker-multistage-runtime",
  label: "Production Dockerfile uses a minimal runtime stage",
  description:
    "The runtime stage ships only the built output. A single-stage image or a runtime stage that runs the package manager/build carries the build toolchain into production.",
  check: (code, context) => {
    if (!isDockerfile(context?.fileName)) {
      return { pass: true, note: "Not a Dockerfile, skipping" };
    }
    const text = String(code);
    const starts = [...text.matchAll(/^\s*FROM\s+/gimu)].map((match) => match.index);
    if (starts.length < 2) {
      return {
        pass: false,
        failCount: 1,
        detail: ["single-stage Dockerfile: runtime ships the build toolchain"],
        suggestion: "Split into deps, build and runtime stages and copy only the built output into the runtime stage.",
      };
    }
    const runtime = text.slice(starts.at(-1));
    if (BUILT_RUNTIME.test(runtime)) {
      return {
        pass: false,
        failCount: 1,
        detail: ["runtime stage runs the build toolchain (package manager install/build)"],
        suggestion: "Move install and build to the build stage; copy only dist (and production node_modules) into runtime.",
      };
    }
    return { pass: true, note: "Runtime stage is minimal" };
  },
};
