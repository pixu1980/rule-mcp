/** Labeled pairs for the four rule-toolchain-tauri guardrails. */

const SKILL = "rule-toolchain-tauri";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, why: string, code: string}>} */
export const TOOLCHAIN_TAURI_CORPUS = [
  {
    rule: "tauri-command-allowlisted",
    skill: SKILL,
    label: "bad",
    fileName: "src-tauri/src/lib.rs",
    why: "a tauri command is registered with no explicit allowlist entry",
    code: "#[tauri::command]\nfn delete_file(path: String) {}\n",
  },
  {
    rule: "tauri-command-allowlisted",
    skill: SKILL,
    label: "good",
    fileName: "src-tauri/src/lib.rs",
    why: "the command has an explicit allowlist entry",
    code: '#[tauri::command]\nfn delete_file(path: String) {}\nconst PERMISSIONS: &[&str] = &["allow-delete-file"];\n',
  },
  {
    rule: "tauri-csp-configured",
    skill: SKILL,
    label: "bad",
    fileName: "src-tauri/tauri.conf.json",
    why: "tauri.conf.json has no CSP",
    code: '{"app": {"security": {"capabilities": []}}}\n',
  },
  {
    rule: "tauri-csp-configured",
    skill: SKILL,
    label: "good",
    fileName: "src-tauri/tauri.conf.json",
    why: "the security block sets a CSP",
    code: '{"app": {"security": {"csp": "default-src \'self\'"}}}\n',
  },
  {
    rule: "tauri-update-signed",
    skill: SKILL,
    label: "bad",
    fileName: "src-tauri/tauri.conf.json",
    why: "the updater has endpoints but no public key",
    code: '{"plugins": {"updater": {"endpoints": ["https://updates.example.com/{{target}}"]}}}\n',
  },
  {
    rule: "tauri-update-signed",
    skill: SKILL,
    label: "good",
    fileName: "src-tauri/tauri.conf.json",
    why: "the updater carries a public key",
    code: '{"plugins": {"updater": {"endpoints": ["https://updates.example.com/{{target}}"], "pubkey": "signed-public-key"}}}\n',
  },
  {
    rule: "tauri-owner-named",
    skill: SKILL,
    label: "bad",
    fileName: "skills/rule-toolchain-tauri/SKILL.md",
    why: "a packaging section delegates to another owner without naming a rule skill",
    code: "## Packaging\n\nPackaging is delegated to the release team.\n",
  },
  {
    rule: "tauri-owner-named",
    skill: SKILL,
    label: "good",
    fileName: "skills/rule-toolchain-tauri/SKILL.md",
    why: "a delegating packaging section names the owning skill",
    code: "## Packaging\n\nPackaging is delegated to rule-devops-release.\n",
  },
];
