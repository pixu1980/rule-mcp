/** Guardrail `rspack-devtool-not-sourcemap`: devtool is the source-map option, not sourcemap. */
import { isJsConfig } from "./_config.js";

/** A `sourcemap` property key, bare or quoted. */
const SOURCEMAP = /(?:^|[{,\s])["']?sourcemap["']?\s*:/iu;

export const rspackDevtoolNotSourcemap = {
  id: "rspack-devtool-not-sourcemap",
  label: "Use devtool, not sourcemap",
  description: "Rspack reads devtool for source maps; a sourcemap key is ignored configuration that hides whether a production map is emitted.",
  check: (code, context) => {
    if (!isJsConfig(context)) {
      return { pass: true, note: "Not a JS config, skipping" };
    }

    if (!SOURCEMAP.test(String(code))) {
      return { pass: true, failCount: 0, detail: [] };
    }

    return {
      pass: false,
      failCount: 1,
      detail: ["sourcemap key in the Rspack config"],
      suggestion: 'Replace sourcemap with devtool: false in production, or "source-map"/"hidden-source-map" when maps are stored privately.',
    };
  },
};
