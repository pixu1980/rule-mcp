/** Guardrail `ui-reuse-system-component`: a system component is not reimplemented locally. */
import { guard } from "./_scope.js";

const ID = "ui-reuse-system-component";
const DECLARED = [
  /\bexport\s+(?:default\s+)?(?:async\s+)?function\s+([A-Z][A-Za-z0-9]*)/gu,
  /\bfunction\s+([A-Z][A-Za-z0-9]*)/gu,
  /\bclass\s+([A-Z][A-Za-z0-9]*)\s+extends\b/gu,
  /\bexport\s+const\s+([A-Z][A-Za-z0-9]*)\s*=/gu,
];
const SYSTEM_PATH = /(?:^|\/)(?:components|ui|design-system)\//iu;
const COMPONENT_FILE = /(?:^|\/)([A-Z][A-Za-z0-9]*)\.[a-z0-9]+$/u;

export const uiReuseSystemComponent = {
  id: ID,
  label: "System component is reused, not reimplemented locally",
  description: "Search the design system before creating a local component. A declaration under src/ whose name matches a system component file is a local reimplementation.",
  check: (code, context) => {
    const skip = guard(code, context, ID);

    if (skip) {
      return skip;
    }

    const files = context?.fileList;

    if (!Array.isArray(files) || files.length === 0) {
      return { pass: true, note: "No system component listing, skipping" };
    }

    const declared = new Set();

    for (const pattern of DECLARED) {
      for (const match of String(code).matchAll(pattern)) {
        declared.add(match[1]);
      }
    }

    if (declared.size === 0) {
      return { pass: true, note: "No component declaration, skipping" };
    }

    const system = new Map();

    for (const file of files) {
      const name = COMPONENT_FILE.exec(file)?.[1];

      if (name && SYSTEM_PATH.test(file)) {
        system.set(name, file);
      }
    }

    const offenders = [...declared].filter((name) => system.has(name)).map((name) => `${name} duplicates ${system.get(name)}`);

    return {
      pass: offenders.length === 0,
      failCount: offenders.length,
      detail: offenders,
      suggestion: "Import the system component instead of declaring a local one, or add a reasoned rule-mcp-allow: ui-reuse-system-component comment.",
    };
  },
};
