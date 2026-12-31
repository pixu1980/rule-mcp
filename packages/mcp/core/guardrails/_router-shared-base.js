/** Shared low-level path and skill helpers for the router guardrails. */

const SKILL_PATH = /(?:^|\/)skills\/([^/]+)\/SKILL\.md$/u;

export function normalize(fileName) {
  return String(fileName ?? "").replaceAll("\\", "/");
}

export function skillPath(skillName) {
  return `skills/${skillName}/SKILL.md`;
}

export function resolveTarget(fileName, target) {
  const parts = normalize(fileName).split("/").slice(0, -1);
  for (const segment of String(target).replaceAll("\\", "/").split("/")) {
    if (segment === ".." && parts.length > 0) {
      parts.pop();
    } else if (segment !== "." && segment !== "") {
      parts.push(segment);
    }
  }
  return parts.join("/");
}

export function knownSkills(fileList) {
  if (!Array.isArray(fileList)) {
    return null;
  }
  return new Set(fileList.map((file) => SKILL_PATH.exec(normalize(file))?.[1]).filter((name) => typeof name === "string"));
}

export function isSkillMarkdown(fileName) {
  return SKILL_PATH.test(normalize(fileName));
}
