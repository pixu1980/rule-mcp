/** @module scripts/data/wcag/aria - parse the WAI-ARIA 1.2 REC role and attribute tables */

const ROLES = /<section class="role[^"]*" id="([a-z-]+)"/gu;
const ATTRIBUTES = /<(?:section|div)[^>]*class="[^"]*(?:property|state)[^"]*"[^>]*id="(aria-[a-z-]+)"/gu;
const ROLE_REFERENCE = /<a href="#[a-z-]+" class="role-reference"><code>([a-z-]+)<\/code><\/a>/gu;
const REQUIRED_CELL = /<td class="role-required-properties">([\s\S]*?)<\/td>/gu;
const ARIA_NAME = /aria-[a-z-]+/gu;

function uniqueSorted(values) {
  return [...new Set(values)].sort((left, right) => left.localeCompare(right));
}

function abstractRoles(html) {
  const start = html.indexOf('id="abstract_roles"');
  const section = start === -1 ? "" : html.slice(start, html.indexOf("</section>", start));

  return uniqueSorted([...section.matchAll(ROLE_REFERENCE)].map((match) => match[1]));
}

function requiredFor(html, role) {
  const start = html.indexOf(`<section class="role notoc" id="${role}"`);

  if (start === -1) {
    return { required: [], conditional: false };
  }

  const section = html.slice(start, html.indexOf("</section>", start));
  const required = [];
  let conditional = false;

  for (const match of section.matchAll(REQUIRED_CELL)) {
    const text = match[1]
      .replaceAll(/<[^>]+>/gu, " ")
      .replaceAll(/\s+/gu, " ")
      .trim();
    const names = text.match(ARIA_NAME) ?? [];

    if (names.length > 0 && /\bif\b/iu.test(text)) {
      conditional = true;
    }

    required.push(...names);
  }

  return { required: uniqueSorted(required), conditional };
}

/**
 * Parse role names, abstract roles, attribute names and required states from
 * the WAI-ARIA 1.2 Recommendation HTML.
 *
 * @param {string} html
 * @returns {{roles: string[], abstractRoles: string[], attributes: string[], required: Record<string, string[]>, conditionalRequired: string[]}}
 */
export function parseAria(html) {
  const allRoles = uniqueSorted([...html.matchAll(ROLES)].map((match) => match[1]));
  const abstract = abstractRoles(html);
  const abstractSet = new Set(abstract);
  const roles = allRoles.filter((role) => !abstractSet.has(role));
  const attributes = uniqueSorted([...html.matchAll(ATTRIBUTES)].map((match) => match[1]));
  const required = {};
  const conditionalRequired = [];

  for (const role of roles) {
    const entry = requiredFor(html, role);

    if (entry.required.length > 0) {
      required[role] = entry.required;
    }

    if (entry.conditional) {
      conditionalRequired.push(role);
    }
  }

  if (roles.length < 70 || abstract.length < 10 || attributes.length < 40) {
    throw new Error(`ARIA source shape changed: ${roles.length} roles, ${abstract.length} abstract, ${attributes.length} attributes`);
  }

  return { roles, abstractRoles: abstract, attributes, required, conditionalRequired: uniqueSorted(conditionalRequired) };
}
