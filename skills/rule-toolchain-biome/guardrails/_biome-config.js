/** Shared helper: parse one biome.json body, or undefined when it is not a JSON object. */
export function parseBiomeConfig(code) {
  try {
    const value = JSON.parse(code);

    return value && typeof value === "object" && !Array.isArray(value) ? value : undefined;
  } catch {
    return undefined;
  }
}
