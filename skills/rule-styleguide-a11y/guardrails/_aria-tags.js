/** Opening-tag extraction with attribute parsing for the ARIA guardrails. */

import { scanMarkup, skipBraces, staticExpression, tagEnd, VOID } from "./_aria-scan.js";

function parseAttributes(rawTag, name) {
  const body = rawTag.slice(1 + name.length, rawTag.lastIndexOf(">")).replace(/\/\s*$/u, "");
  const attrs = {};
  let index = 0;

  while (index < body.length) {
    while (index < body.length && /\s/u.test(body[index])) {
      index += 1;
    }

    if (index >= body.length) {
      break;
    }

    if (body[index] === "{") {
      const end = skipBraces(body, index);
      index = end === -1 ? body.length : end + 1;
      continue;
    }

    if (body[index] === "/" || body[index] === ">") {
      index += 1;
      continue;
    }

    const nameMatch = /^[^\s=/>]+/u.exec(body.slice(index));

    if (!nameMatch) {
      index += 1;
      continue;
    }

    const attr = nameMatch[0];
    index += attr.length;

    while (index < body.length && /\s/u.test(body[index])) {
      index += 1;
    }

    let value = true;

    if (body[index] === "=") {
      index += 1;
      while (index < body.length && /\s/u.test(body[index])) {
        index += 1;
      }

      if (body[index] === '"' || body[index] === "'") {
        const quote = body[index];
        const end = body.indexOf(quote, index + 1);
        value = end === -1 ? body.slice(index + 1) : body.slice(index + 1, end);
        index = end === -1 ? body.length : end + 1;
      } else if (body[index] === "{") {
        const end = skipBraces(body, index);
        value = staticExpression(end === -1 ? body.slice(index + 1) : body.slice(index + 1, end));
        index = end === -1 ? body.length : end + 1;
      } else {
        const plain = /^[^\s>]+/u.exec(body.slice(index));
        value = plain ? plain[0] : "true";
        index += plain ? plain[0].length : 0;
      }
    }

    const key = attr.toLowerCase();

    if (!(key in attrs)) {
      attrs[key] = value;
    }
  }

  return attrs;
}

/** Lowercase markup opening tags with parsed attributes and ancestor names. */
export function openingTags(code, context, helpers) {
  const raw = String(code);
  const scan = scanMarkup(raw, context, helpers);
  const tags = [];
  const stack = [];

  for (let index = 0; index < scan.length;) {
    if (scan[index] !== "<") {
      index += 1;
      continue;
    }

    if (scan.startsWith("</", index)) {
      const match = /^<\/\s*([a-z][\w-]*)/iu.exec(scan.slice(index));
      const end = tagEnd(scan, index);

      if (match && end !== -1) {
        const at = stack.lastIndexOf(match[1].toLowerCase());

        if (at !== -1) {
          stack.length = at;
        }

        index = end + 1;
        continue;
      }
    }

    if (scan.startsWith("<!", index) || scan.startsWith("<?", index)) {
      const end = scan.indexOf(">", index);
      index = end === -1 ? scan.length : end + 1;
      continue;
    }

    const match = /^<([A-Za-z][\w.-]*)(?=[\s/>])/u.exec(scan.slice(index));

    if (!match) {
      index += 1;
      continue;
    }

    const end = tagEnd(scan, index);

    if (end === -1) {
      index += 1;
      continue;
    }

    const rawName = match[1];
    const name = rawName.toLowerCase();

    if (rawName === name) {
      const rawTag = raw.slice(index, end + 1);
      const attrs = parseAttributes(rawTag, rawName);
      tags.push({ name, raw: rawTag, attrs, ancestors: [...stack] });

      if (!/\/\s*>$/u.test(rawTag) && !VOID.has(name)) {
        stack.push(name);
      }
    }

    index = end + 1;
  }

  return tags;
}
