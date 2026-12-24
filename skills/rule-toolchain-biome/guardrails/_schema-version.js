/** Guardrail `biome-schema-version`: the $schema matches the Biome 2.x line. */
import { parseBiomeConfig } from "./_biome-config.js";

const SCHEMA = /^https:\/\/biomejs\.dev\/schemas\/(\d+)\.\d+\.\d+\/schema\.json$/;

export const biomeSchemaVersion = {
  id: "biome-schema-version",
  label: "$schema matches the 2.x line",
  description: "A $schema on the 1.x line or off the 2.x version keeps the editor completing keys that no longer exist.",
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

    if (match && match[1] === "2") {
      return { pass: true, failCount: 0, detail: [] };
    }

    return {
      pass: false,
      failCount: 1,
      detail: [`$schema is ${schema}`],
      suggestion: "Pin $schema to https://biomejs.dev/schemas/<installed 2.x version>/schema.json.",
    };
  },
};
