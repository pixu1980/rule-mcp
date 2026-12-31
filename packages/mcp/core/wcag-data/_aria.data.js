/**
 * @module core/wcag-data/aria
 *
 * WAI-ARIA 1.2 roles, attributes and required states, vendored. Data file: exempt from the size cap.
 *
 * GENERATED FILE - do not edit by hand.
 * Regenerate with `node scripts/data/wcag/index.mjs --apply`, or `pnpm wcag:update`.
 *
 * Source: https://www.w3.org/TR/wai-aria-1.2/
 * Generated: 2026-12-24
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
export const ARIA_GENERATED = "2026-12-24";

/** Concrete roles authors may put in a role attribute. */
export const ARIA_ROLES = [
  "alert",
  "alertdialog",
  "application",
  "article",
  "banner",
  "blockquote",
  "button",
  "caption",
  "cell",
  "checkbox",
  "code",
  "columnheader",
  "combobox",
  "complementary",
  "contentinfo",
  "definition",
  "deletion",
  "dialog",
  "directory",
  "document",
  "emphasis",
  "feed",
  "figure",
  "form",
  "generic",
  "grid",
  "gridcell",
  "group",
  "heading",
  "img",
  "insertion",
  "link",
  "list",
  "listbox",
  "listitem",
  "log",
  "main",
  "marquee",
  "math",
  "menu",
  "menubar",
  "menuitem",
  "menuitemcheckbox",
  "menuitemradio",
  "meter",
  "navigation",
  "none",
  "note",
  "option",
  "paragraph",
  "presentation",
  "progressbar",
  "radio",
  "radiogroup",
  "region",
  "row",
  "rowgroup",
  "rowheader",
  "scrollbar",
  "search",
  "searchbox",
  "separator",
  "slider",
  "spinbutton",
  "status",
  "strong",
  "subscript",
  "superscript",
  "switch",
  "tab",
  "table",
  "tablist",
  "tabpanel",
  "term",
  "textbox",
  "time",
  "timer",
  "toolbar",
  "tooltip",
  "tree",
  "treegrid",
  "treeitem",
];

/** Abstract ontology roles; authors MUST NOT use these in content. */
export const ARIA_ABSTRACT_ROLES = ["command", "composite", "input", "landmark", "range", "roletype", "section", "sectionhead", "select", "structure", "widget", "window"];

/** Every aria-* attribute WAI-ARIA 1.2 defines. */
export const ARIA_ATTRIBUTES = [
  "aria-activedescendant",
  "aria-atomic",
  "aria-autocomplete",
  "aria-busy",
  "aria-checked",
  "aria-colcount",
  "aria-colindex",
  "aria-colspan",
  "aria-controls",
  "aria-current",
  "aria-describedby",
  "aria-details",
  "aria-disabled",
  "aria-dropeffect",
  "aria-errormessage",
  "aria-expanded",
  "aria-flowto",
  "aria-grabbed",
  "aria-haspopup",
  "aria-hidden",
  "aria-invalid",
  "aria-keyshortcuts",
  "aria-label",
  "aria-labelledby",
  "aria-level",
  "aria-live",
  "aria-modal",
  "aria-multiline",
  "aria-multiselectable",
  "aria-orientation",
  "aria-owns",
  "aria-placeholder",
  "aria-posinset",
  "aria-pressed",
  "aria-readonly",
  "aria-relevant",
  "aria-required",
  "aria-roledescription",
  "aria-rowcount",
  "aria-rowindex",
  "aria-rowspan",
  "aria-selected",
  "aria-setsize",
  "aria-sort",
  "aria-valuemax",
  "aria-valuemin",
  "aria-valuenow",
  "aria-valuetext",
];

/** Required states and properties for each role that has them. */
export const ARIA_REQUIRED = {
  checkbox: ["aria-checked"],
  combobox: ["aria-controls", "aria-expanded"],
  heading: ["aria-level"],
  menuitemcheckbox: ["aria-checked"],
  meter: ["aria-valuenow"],
  option: ["aria-selected"],
  radio: ["aria-checked"],
  scrollbar: ["aria-controls", "aria-valuenow"],
  separator: ["aria-valuenow"],
  slider: ["aria-valuenow"],
  switch: ["aria-checked"],
};

/** Roles whose required state applies only when the element is focusable. */
export const ARIA_CONDITIONAL_REQUIRED = ["separator"];
