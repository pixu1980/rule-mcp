/** Guardrail `json-schema-present`: a declared contract declares $schema. */

import { isJsonLike, normalize, parseJson } from "./_json.js";

const CONTRACT_FILE = /\.(?:schema|contract)\.jsonc?$/iu;

function isContractObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function hasSchema(value) {
  return isContractObject(value) && typeof value.$schema === "string" && value.$schema.trim() !== "";
}

export const jsonSchemaPresent = {
  id: "json-schema-present",
  label: "Declared contract files carry $schema",
  description:
    "A JSON file that is a contract — a *.schema.json or *.contract.json file, or an object carrying schemaVersion — declares its schema with $schema and is validated against it in CI.",
  check: (code, context) => {
    if (!isJsonLike(context?.fileName)) {
      return { pass: true, note: "Not a JSON file, skipping" };
    }

    let parsed;

    try {
      parsed = parseJson(code, context.fileName);
    } catch {
      return { pass: true, note: "Invalid JSON; json-valid reports it" };
    }

    const declared = CONTRACT_FILE.test(normalize(context.fileName)) || (isContractObject(parsed) && Object.hasOwn(parsed, "schemaVersion"));

    if (!declared) {
      return { pass: true, note: "Not a declared contract file, skipping" };
    }

    if (hasSchema(parsed)) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: 1,
      detail: [`declared contract ${context.fileName} has no $schema`],
      suggestion: "Add a $schema field pointing to the contract schema and validate the file against it in CI.",
    };
  },
};
