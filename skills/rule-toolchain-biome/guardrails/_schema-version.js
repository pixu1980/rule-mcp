/** Guardrail `biome-schema-version`: the $schema matches the pinned Biome 2.6.11 line. */
import { parseBiomeConfig } from "./_biome-config.js";

const SCHEMA = /^https:\/\/biomejs\.dev\/schemas\/(\d+\.\d+\.\d+)\/schema\.json$/;
const PINNED = "2.6.11";

export const biomeSchemaVersion = {
  id: "biome-schema-version",
  label: "$schema matches the pinned 2.6.11 line",
  description: "A $schema on the 1.x or 2.5 line keeps the editor completing keys that the pinned 2.6.11 install no longer has.",
  check: (code) => {
    const config = parseBiomeConfig(code);

    if (!config) {
      return { pass: true, note: "Not a biome.json config, skipping" };
    }

    const schema = config.$schema;

    if (typeof schema !== "string" || !schema.includes("biomejs.dev")) {
      return { pass: true, note: "No Biome $schema, skipping" };
    }

    const match = SCHEMA.exec(schema);

    if (match && match[1] === PINNED) {
      return { pass: true, failCount: 0, detail: [] };
    }

    return {
      pass: false,
      failCount: 1,
      detail: [`$schema is ${schema}, expected ${PINNED}`],
      suggestion: `Pin $schema to https://biomejs.dev/schemas/${PINNED}/schema.json.`,
    };
  },
};
