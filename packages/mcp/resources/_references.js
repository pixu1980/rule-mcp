/** Read and list a skill's auxiliary files under its `references/` folder. */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { resolvedSkills } from "../tools/router/_skill-resolution.js";

const REFERENCES = "references";

function referencesRoot(skillName) {
  const entry = resolvedSkills().get(skillName);

  if (!entry) {
    return null;
  }

  const root = join(entry.dir, REFERENCES);

  return existsSync(root) && statSync(root).isDirectory() ? root : null;
}

function walk(root, current, files) {
  for (const entry of readdirSync(current, { withFileTypes: true })) {
    const full = join(current, entry.name);

    if (entry.isDirectory()) {
      walk(root, full, files);
    } else if (entry.isFile()) {
      const name = relative(root, full).replaceAll("\\", "/");
      files.push({ name, path: `${REFERENCES}/${name}`, size: statSync(full).size });
    }
  }
}

/** Every reference file for a skill, sorted by its relative name. */
export function listReferences(skillName) {
  const root = referencesRoot(skillName);

  if (!root) {
    return [];
  }

  const files = [];
  walk(root, root, files);

  return files.sort((left, right) => left.name.localeCompare(right.name));
}

/** One reference body by its relative name, or null when it does not exist. */
export function readReference(skillName, name) {
  const root = referencesRoot(skillName);

  if (!root || !name || String(name).includes("..") || String(name).startsWith("/")) {
    return null;
  }

  const rootPath = resolve(root);
  const file = resolve(rootPath, String(name).replaceAll("\\", "/"));

  if (!file.startsWith(`${rootPath}${sep}`) || !existsSync(file) || !statSync(file).isFile()) {
    return null;
  }

  return readFileSync(file, "utf8");
}

/** MIME type for one reference body, by extension. */
export function referenceMimeType(name) {
  if (/\.md$/iu.test(String(name))) {
    return "text/markdown";
  }

  if (/\.json$/iu.test(String(name))) {
    return "application/json";
  }

  return "text/plain";
}
