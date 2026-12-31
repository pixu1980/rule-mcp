/** Guardrail `tauri-command-allowlisted`: every Rust command has an explicit allowlist entry. */

import { isRustFile } from "./_tauri-source.js";

const COMMAND = /#\[tauri::command\]\s*(?:pub\s+)?(?:async\s+)?fn\s+([A-Za-z_]\w*)/gu;
const ALLOWLINE = /allowlist|permissions|capabilities/iu;

function allowlisted(code, name) {
  const kebab = name.replaceAll("_", "-");
  if (code.includes(`allow-${kebab}`)) return true;
  return code.split("\n").some((line) => ALLOWLINE.test(line) && (line.includes(name) || line.includes(kebab)));
}

export const tauriCommandAllowlisted = {
  id: "tauri-command-allowlisted",
  label: "Rust commands are allowlisted",
  description: "A Tauri command registered without an explicit allowlist or permission entry is reachable without review. Declare the capability permission beside the command.",
  check: (code, context) => {
    if (!isRustFile(context?.fileName)) {
      return { pass: true, note: "Not a Rust source file, skipping" };
    }
    const text = String(code);
    const commands = [...text.matchAll(COMMAND)].map((match) => match[1]);
    const missing = commands.filter((name) => !allowlisted(text, name));
    return {
      pass: missing.length === 0,
      failCount: missing.length,
      detail: missing.map((name) => `command "${name}" has no allowlist entry`),
      suggestion: "Add an explicit capability permission such as allow-<command> or an allowlist line naming the command.",
    };
  },
};
