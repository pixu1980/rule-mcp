/** Provider manifest validation: closed field set, no hidden keys. */

import { HOST_MAJOR } from "./_negotiate.js";

/** Contract version this host speaks. */
export const CONTRACT_VERSION = "1.0.0";

const REQUIRED_FIELDS = ["schemaVersion", "id", "version", "contractVersion", "capabilities", "entrypoint"];
const ALLOWED_FIELDS = new Set([...REQUIRED_FIELDS, "requires"]);

/**
 * Validate a provider manifest against the closed field set.
 * @param {any} manifest
 * @returns {{ok: boolean, errors: string[]}}
 */
export function validateManifest(manifest) {
  const errors = [];

  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
    return { ok: false, errors: ["manifest: expected an object"] };
  }

  for (const field of REQUIRED_FIELDS) {
    if (!Object.hasOwn(manifest, field)) {
      errors.push(`manifest.${field}: required`);
    }
  }

  for (const key of Object.keys(manifest)) {
    if (!ALLOWED_FIELDS.has(key)) {
      errors.push(`manifest.${key}: unexpected property`);
    }
  }

  if (manifest.schemaVersion !== undefined && manifest.schemaVersion !== CONTRACT_VERSION) {
    errors.push("manifest.schemaVersion: expected " + CONTRACT_VERSION);
  }

  for (const field of ["id", "version", "contractVersion", "entrypoint"]) {
    if (manifest[field] !== undefined && (typeof manifest[field] !== "string" || manifest[field].length === 0)) {
      errors.push(`manifest.${field}: non-empty string expected`);
    }
  }

  if (typeof manifest.contractVersion === "string" && manifest.contractVersion.length > 0) {
    const major = Number(manifest.contractVersion.split(".", 1)[0]);

    if (!Number.isInteger(major) || major !== HOST_MAJOR) {
      errors.push(`manifest.contractVersion: major ${HOST_MAJOR} expected`);
    }
  }

  if (manifest.capabilities !== undefined) {
    const valid = Array.isArray(manifest.capabilities) && manifest.capabilities.every((item) => typeof item === "string" && item.length > 0);

    if (!valid) {
      errors.push("manifest.capabilities: array of non-empty strings expected");
    }
  }

  if (manifest.requires !== undefined && (manifest.requires === null || typeof manifest.requires !== "object" || Array.isArray(manifest.requires))) {
    errors.push("manifest.requires: object expected");
  }

  return { ok: errors.length === 0, errors };
}
