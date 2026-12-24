/** Guardrail `biome-files-includes`: the removed include and ignore keys never appear. */
import { parseBiomeConfig } from "./_biome-config.js";

export const biomeFilesIncludes = {
  id: "biome-files-includes",
  label: "files.includes replaces include and ignore",
  description: "Biome 2.x removed files.include and files.ignore; files.includes carries both the inclusion and the exclusion patterns.",
  check: (code) => {
    const config = parseBiomeConfig(code);

    if (!config) {
      return { pass: true, note: "Not a biome.json config, skipping" };
    }

    const files = config.files ?? {};
    const removed = ["include", "ignore"].filter((key) => Object.hasOwn(files, key));

    if (removed.length > 0) {
      return {
        pass: false,
        failCount: removed.length,
        detail: removed.map((key) => `files.${key} is a removed key`),
        suggestion: 'Use files.includes with negated patterns such as "!**/dist".',
      };
    }

    return { pass: true, failCount: 0, detail: [] };
  },
};
