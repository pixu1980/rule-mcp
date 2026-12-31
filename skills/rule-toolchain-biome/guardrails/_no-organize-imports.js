/** Guardrail `biome-no-organize-imports`: the top-level key is gone in 2.x. */
import { parseBiomeConfig } from "./_biome-config.js";

export const biomeNoOrganizeImports = {
  id: "biome-no-organize-imports",
  label: "No top-level organizeImports",
  description: "Biome 2.x moved import ordering to assist.actions.source.organizeImports; a top-level organizeImports key is old configuration.",
  check: (code) => {
    const config = parseBiomeConfig(code);

    if (!config) {
      return { pass: true, note: "Not a biome.json config, skipping" };
    }

    if (Object.hasOwn(config, "organizeImports")) {
      return {
        pass: false,
        failCount: 1,
        detail: ["top-level organizeImports key"],
        suggestion: 'Move import ordering to assist.actions.source.organizeImports: "on".',
      };
    }

    return { pass: true, failCount: 0, detail: [] };
  },
};
