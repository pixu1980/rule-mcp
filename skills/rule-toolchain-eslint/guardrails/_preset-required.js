/** Guardrail `eslint-preset-required`: hand-picked rules sit on top of a preset, never alone. */

/** A config that writes its own rules object. */
const RULES = /\brules\s*:/u;

/** A preset, an extends list or any `configs.` spread brings a base into the config. */
const PRESET = /\bextends\s*:|\bpreset\s*:|\bconfigs\s*(?:\.|\[)/u;

export const eslintPresetRequired = {
  id: "eslint-preset-required",
  label: "A rules block starts from a preset",
  description:
    "A rules object without a preset is a hand-maintained list that drifts from every new release. Start from recommended or unopinionated and override only what the project needs.",
  check: (code) => {
    const body = String(code);

    if (!RULES.test(body)) {
      return { pass: true, note: "No rules block, skipping" };
    }

    if (PRESET.test(body)) {
      return { pass: true, failCount: 0, detail: [] };
    }

    return {
      pass: false,
      failCount: 1,
      detail: ["rules configured with no preset or extends"],
      suggestion: "Start from unicorn.configs.recommended (or unopinionated) or js.configs.recommended, then override.",
    };
  },
};
