/** Attribute helpers shared by the ARIA guardrails. */

import { openingTags } from "./_aria-tags.js";

export { openingTags };

export function hasAttr(tag, name) {
  return Object.hasOwn(tag.attrs, name);
}

/** A static string value, or null when the attribute is missing, boolean or dynamic. */
export function attrValue(tag, name) {
  if (!hasAttr(tag, name)) {
    return undefined;
  }

  return typeof tag.attrs[name] === "string" ? tag.attrs[name] : null;
}

/** Lowercase role tokens, [] when absent, null when the value is dynamic. */
export function roleTokens(tag) {
  if (!hasAttr(tag, "role")) {
    return [];
  }

  const value = attrValue(tag, "role");

  if (value === null) {
    return null;
  }

  return value
    .trim()
    .split(/\s+/u)
    .filter(Boolean)
    .map((token) => token.toLowerCase());
}

export function isFocusable(tag) {
  if (["button", "input", "select", "textarea", "summary"].includes(tag.name)) {
    return true;
  }

  if ((tag.name === "a" || tag.name === "area") && hasAttr(tag, "href")) {
    return true;
  }

  if (!hasAttr(tag, "tabindex")) {
    return false;
  }

  const value = attrValue(tag, "tabindex");

  return value === null || !value.trim().startsWith("-");
}
