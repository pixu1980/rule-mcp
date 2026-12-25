/** Serve a skill URI: whole body, summary, references listing or reference body. */

import { readSkill } from "../tools/router/index.js";
import { listReferences, readReference, referenceMimeType } from "./_references.js";

function json(uri, value) {
  return { contents: [{ uri, mimeType: "application/json", text: JSON.stringify(value, null, 2) }] };
}

/** The answer for a rule:// skill URI with an optional section, or null when the skill is unknown. */
export function serveSkillResource(uri, skillName, section) {
  const content = readSkill(skillName);

  if (!content) {
    return null;
  }

  if (section === "summary") {
    const lines = content.split("\n").slice(0, 30).join("\n");

    return { contents: [{ uri, mimeType: "text/markdown", text: `# ${skillName} (summary)\n\n${lines}\n\n...` }] };
  }

  if (section === "references") {
    return json(uri, listReferences(skillName));
  }

  if (section?.startsWith("references/")) {
    const name = decodeURIComponent(section.slice("references/".length));
    const body = readReference(skillName, name);

    if (body === null) {
      return { contents: [{ uri, mimeType: "text/plain", text: "Reference not found" }] };
    }

    return { contents: [{ uri, mimeType: referenceMimeType(name), text: body }] };
  }

  return { contents: [{ uri, mimeType: "text/markdown", text: content }] };
}
