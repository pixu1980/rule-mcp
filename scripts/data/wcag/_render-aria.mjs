/** @module scripts/data/wcag/render-aria - generated _aria.data.js source text */

/**
 * Render the vendored ARIA 1.2 snapshot.
 *
 * @param {{roles: string[], abstractRoles: string[], attributes: string[], required: Record<string, string[]>, conditionalRequired: string[]}} aria
 * @param {string} generatedOn
 * @returns {string}
 */
export function renderAria(aria, generatedOn) {
  const roleLines = aria.roles.map((role) => `  ${JSON.stringify(role)},`).join("\n");
  const abstractLines = aria.abstractRoles.map((role) => `  ${JSON.stringify(role)},`).join("\n");
  const attributeLines = aria.attributes.map((attribute) => `  ${JSON.stringify(attribute)},`).join("\n");
  const requiredLines = Object.entries(aria.required)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([role, names]) => `  ${JSON.stringify(role)}: [${names.map((name) => JSON.stringify(name)).join(", ")}],`)
    .join("\n");
  const conditionalLines = aria.conditionalRequired.map((role) => `  ${JSON.stringify(role)},`).join("\n");

  return `/**
 * @module core/wcag-data/aria
 *
 * WAI-ARIA 1.2 roles, attributes and required states, vendored. Data file: exempt from the size cap.
 *
 * GENERATED FILE - do not edit by hand.
 * Regenerate with \`node scripts/data/wcag/index.mjs --apply\`, or \`pnpm wcag:update\`.
 *
 * Source: https://www.w3.org/TR/wai-aria-1.2/
 * Generated: ${generatedOn}
 *
 * Vendored rather than fetched so the ARIA guardrails stay deterministic and
 * the server never needs the network to answer a role or attribute question.
 *
 * @see module:core/wcag-data - the criteria snapshot that shares this updater
 */

/** The WAI-ARIA version this snapshot comes from. */
export const ARIA_VERSION = "1.2";

/** Where the data came from, for provenance in the ADR and the report. */
export const ARIA_SOURCE = "https://www.w3.org/TR/wai-aria-1.2/";

/** When this snapshot was generated, in ISO date form. */
export const ARIA_GENERATED = "${generatedOn}";

/** Concrete roles authors may put in a role attribute. */
export const ARIA_ROLES = [
${roleLines}
];

/** Abstract ontology roles; authors MUST NOT use these in content. */
export const ARIA_ABSTRACT_ROLES = [
${abstractLines}
];

/** Every aria-* attribute WAI-ARIA 1.2 defines. */
export const ARIA_ATTRIBUTES = [
${attributeLines}
];

/** Required states and properties for each role that has them. */
export const ARIA_REQUIRED = {
${requiredLines}
};

/** Roles whose required state applies only when the element is focusable. */
export const ARIA_CONDITIONAL_REQUIRED = [
${conditionalLines}
];
`;
}
