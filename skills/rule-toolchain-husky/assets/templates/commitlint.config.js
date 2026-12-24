export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "scope-empty": [2, "never"],
    "type-enum": [2, "always", ["feat", "fix", "docs", "style", "refactor", "perf", "test", "build", "ci", "chore", "revert"]],
    "subject-case": [2, "never", ["start-case", "pascal-case"]],
    "header-max-length": [2, "always", 72],
  },
};
