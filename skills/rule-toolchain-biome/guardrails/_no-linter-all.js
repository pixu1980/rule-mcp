/** Guardrail `biome-no-linter-all`: linter.rules.all is gone in 2.x. */
import { parseBiomeConfig } from "./_biome-config.js";

export const biomeNoLinterAll = {
  id: "biome-no-linter-all",
  label: "No linter.rules.all",
  description: "Biome 2.x removed linter.rules.all; rules.preset is the base and a few group overrides are named explicitly.",
  check: (code) => {
    const config = parseBiomeConfig(code);

    if (!config) {
      return { pass: true, note: "Not a biome.json config, skipping" };
    }

    if (Object.hasOwn(config.linter?.rules ?? {}, "all")) {
      return {
        pass: false,
        failCount: 1,
        detail: ["linter.rules.all key"],
        suggestion: 'Use linter.rules.preset: "recommended" and name only the group overrides you need.',
      };
    }

    return { pass: true, failCount: 0, detail: [] };
  },
};
