/** Guardrail `a11y-redundant-role`: native elements do not repeat their own role. */

import { a11yRule } from "./_a11y-helpers.js";
import { attrValue, hasAttr, openingTags, roleTokens } from "./_aria.js";

const SECTIONING = new Set(["article", "aside", "main", "nav", "section"]);
const STATIC = {
  article: "article",
  aside: "complementary",
  button: "button",
  datalist: "listbox",
  details: "group",
  dialog: "dialog",
  fieldset: "group",
  figure: "figure",
  hr: "separator",
  li: "listitem",
  main: "main",
  meter: "meter",
  nav: "navigation",
  ol: "list",
  optgroup: "group",
  option: "option",
  p: "paragraph",
  progress: "progressbar",
  summary: "button",
  table: "table",
  tbody: "rowgroup",
  td: "cell",
  textarea: "textbox",
  tfoot: "rowgroup",
  thead: "rowgroup",
  tr: "row",
  ul: "list",
};
const INPUT_ROLES = {
  button: "button",
  checkbox: "checkbox",
  email: "textbox",
  image: "button",
  number: "spinbutton",
  radio: "radio",
  range: "slider",
  reset: "button",
  search: "searchbox",
  submit: "button",
  tel: "textbox",
  text: "textbox",
  url: "textbox",
};

function named(tag) {
  return ["aria-label", "aria-labelledby", "title"].some((name) => {
    const value = attrValue(tag, name);
    return value === null || (typeof value === "string" && value.trim() !== "");
  });
}

function implicitRole(tag) {
  const { name } = tag;

  if (name === "a" || name === "area") {
    return hasAttr(tag, "href") ? "link" : null;
  }

  if (name === "img") {
    return attrValue(tag, "alt") === "" ? null : "img";
  }

  if (/^h[1-6]$/u.test(name)) {
    return "heading";
  }

  if (name === "input") {
    const type = attrValue(tag, "type");
    return INPUT_ROLES[(typeof type === "string" ? type.trim() : "text").toLowerCase()] ?? null;
  }

  if (name === "select") {
    const multiple = hasAttr(tag, "multiple");
    const size = attrValue(tag, "size");
    return multiple || (typeof size === "string" && Number(size) > 1) ? "listbox" : "combobox";
  }

  if (name === "header") {
    return tag.ancestors.some((ancestor) => SECTIONING.has(ancestor)) ? null : "banner";
  }

  if (name === "footer") {
    return tag.ancestors.some((ancestor) => SECTIONING.has(ancestor)) ? null : "contentinfo";
  }

  if (name === "section" || name === "form") {
    return named(tag) ? name : null;
  }

  if (name === "th") {
    return attrValue(tag, "scope") === "row" ? "rowheader" : "columnheader";
  }

  return STATIC[name] ?? null;
}

export const a11yRedundantRole = a11yRule({
  id: "a11y-redundant-role",
  wcag: "4.1.2",
  label: "A native element does not repeat its own role",
  description: "A role equal to the element's native semantics adds noise and can change how assistive technology resolves the role; native HTML already carries it.",
  suggestion: "Remove the redundant role and let the native element expose its role",
  find: (code, context) => {
    const hits = [];

    for (const tag of openingTags(code, context, context?.helpers)) {
      const native = implicitRole(tag);
      const tokens = roleTokens(tag);

      if (native !== null && tokens?.includes(native)) {
        hits.push(`${tag.raw} repeats native role "${native}" on <${tag.name}>`);
      }
    }

    return hits;
  },
});
