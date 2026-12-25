/** Guardrail `auth-owner-named`: a delegating section names its owner skill. */

const DELEGATING_HEADING = /^#{2,3}\s+(see also|related|core rules?|references|lifecycle|delegat\w*)\b/iu;
const OWNER_ID = /\brule-[a-z0-9]+(?:-[a-z0-9]+)*\b/u;
const AUTH_DOCUMENT = /(?:^|\/)(?:skills\/)?rule-platform-auth\/(?:SKILL\.md|references\/)/u;

export const authOwnerNamed = {
  id: "auth-owner-named",
  label: "Delegating sections name their owner",
  description:
    "A section that delegates lifecycle or protocol guidance must name the owning rule skill. A bare reference to the backend or the styleguide gives the reader no owner to load.",
  check: (code, context) => {
    if (context?.fileName && !AUTH_DOCUMENT.test(String(context.fileName).replaceAll("\\", "/"))) {
      return { pass: true, note: "Not an auth skill document, skipping" };
    }

    const lines = String(code).split("\n");
    const detail = [];

    for (let index = 0; index < lines.length; index += 1) {
      const heading = /^#{2,3}\s+(.+)$/u.exec(lines[index]);

      if (!heading || !DELEGATING_HEADING.test(lines[index])) {
        continue;
      }

      const level = lines[index].match(/^#+/u)?.[0].length ?? 2;
      const body = [];
      let cursor = index + 1;

      while (cursor < lines.length) {
        const next = /^(#{1,3})\s+/u.exec(lines[cursor]);

        if (next && next[1].length <= level) {
          break;
        }
        body.push(lines[cursor]);
        cursor += 1;
      }

      const text = body.join("\n").trim();

      if (text && !OWNER_ID.test(text)) {
        detail.push(`delegating section "${heading[1]}" names no owner skill`);
      }
    }

    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Name the owning rule skill (for example rule-backend-security) in the delegating section.",
    };
  },
};
