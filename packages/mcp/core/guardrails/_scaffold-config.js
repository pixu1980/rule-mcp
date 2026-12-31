/** Configuration scaffold rules added with the .gitattributes and health policy. */

const SCAFFOLD_CONFIG_CHECK = (fileName, id, label, checkFunction) => ({
  id,
  label,
  description: `Project must satisfy the ${fileName} scaffold rule.`,
  check: (code, context) => {
    if (context?.mode !== "scaffold") {
      return { pass: true, note: "Only checked in scaffold mode" };
    }

    return checkFunction(code, context);
  },
});

const PLACEHOLDER = /^(?:|change[-_ ]?me|example|placeholder|your[-_ ].*|<.*>|\$\{.*\}|\[.*\]|todo|xxx+)$/iu;
const SECRET_NAME = /(?:SECRET|TOKEN|PASSWORD|PASSWD|PASS|API_KEY|ACCESS_KEY|PRIVATE_KEY)/iu;
const CREDENTIAL_URI = /\b[a-z][a-z0-9+.-]*:\/\/[^/\s:@]+:[^/\s:@]+@/iu;

function secretsIn(code) {
  const hits = [];

  for (const raw of String(code).split("\n")) {
    const line = raw.trim();

    if (line === "" || line.startsWith("#")) {
      continue;
    }

    if (CREDENTIAL_URI.test(line)) {
      hits.push(line);
      continue;
    }

    const assignment = /^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/u.exec(line);

    if (!assignment || !SECRET_NAME.test(assignment[1])) {
      continue;
    }

    const value = assignment[2].trim().replaceAll(/^["']|["']$/gu, "");

    if (value !== "" && !PLACEHOLDER.test(value)) {
      hits.push(line);
    }
  }

  return hits;
}

const legacyEslint = /(?:^|\/)\.eslintrc(?:\.[^/]*)?$/iu;

export const SCAFFOLD_CONFIG_GUARDRAILS = [
  SCAFFOLD_CONFIG_CHECK(".gitattributes", "scaffold-gitattributes", "gitattributes normalizes line endings", (code) => {
    const normalized = /\beol=lf\b/u.test(code);

    return {
      pass: normalized,
      failCount: normalized ? 0 : 1,
      suggestion: "Create .gitattributes with `* text=auto eol=lf` and a binary asset list.",
    };
  }),
  SCAFFOLD_CONFIG_CHECK(".env.example", "scaffold-env-example", ".env.example carries no secrets", (code) => {
    const empty = String(code).trim() === "";
    const secrets = secretsIn(code);

    return {
      pass: !empty && secrets.length === 0,
      failCount: empty || secrets.length === 0 ? 1 : secrets.length,
      detail: empty ? ["no .env.example content"] : secrets,
      suggestion: "Create .env.example with empty or placeholder values; never put a real secret or credential URI in it.",
    };
  }),
  SCAFFOLD_CONFIG_CHECK(".editorconfig", "scaffold-editorconfig-md", "EditorConfig covers Markdown", (code) => {
    const hasMarkdown = /^\s*\[[^\]]*\*\.md[^\]]*\]\s*$/mu.test(code);

    return {
      pass: hasMarkdown,
      failCount: hasMarkdown ? 0 : 1,
      suggestion: "Add a `[*.md]` section to .editorconfig (trim_trailing_whitespace = false for Markdown).",
    };
  }),
  {
    id: "scaffold-no-eslintrc",
    label: "No legacy .eslintrc file",
    description: "ESLint 10 removed the .eslintrc format; eslint.config.mjs flat config is the only supported configuration.",
    check: (code, context) => {
      if (context?.mode !== "scaffold") {
        return { pass: true, note: "Only checked in scaffold mode" };
      }

      const fileName = String(context?.fileName ?? "");
      const listed = Array.isArray(context?.fileList) && context.fileList.some((file) => legacyEslint.test(String(file)));

      if (legacyEslint.test(fileName) || listed) {
        return {
          pass: false,
          failCount: 1,
          detail: ["legacy .eslintrc file is forbidden"],
          suggestion: "Delete the .eslintrc* file and use eslint.config.mjs flat config (ESLint 10).",
        };
      }

      return { pass: true, note: "No legacy .eslintrc file; flat config is the scaffold default" };
    },
  },
];
