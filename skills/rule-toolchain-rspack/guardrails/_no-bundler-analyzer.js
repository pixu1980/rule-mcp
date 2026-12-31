/** Guardrail `rspack-no-bundler-analyzer`: --analyze and webpack-bundler-analyzer are removed in 2.x. */

/** A documented text or stylesheet file is not a build command. */
const DOCUMENT = /\.(?:md|mdx|txt|css|scss|html)$/iu;

/** The removed CLI flag or analyzer package name. */
const ANALYZER = /(?:^|[\s"'`])--analyze\b|webpack-bundler-analyzer/u;

export const rspackNoBundlerAnalyzer = {
  id: "rspack-no-bundler-analyzer",
  label: "No --analyze or webpack-bundler-analyzer",
  description: "Rspack 2.x removed the built-in webpack-bundler-analyzer and the --analyze flag from @rspack/cli. Use Rsdoctor for bundle analysis.",
  check: (code, context) => {
    if (DOCUMENT.test(String(context?.fileName ?? ""))) {
      return { pass: true, note: "Not a build command, skipping" };
    }

    if (!ANALYZER.test(String(code))) {
      return { pass: true, failCount: 0, detail: [] };
    }

    return {
      pass: false,
      failCount: 1,
      detail: ["--analyze or webpack-bundler-analyzer is removed in 2.x"],
      suggestion: "Remove the flag or plugin and use Rsdoctor for bundle analysis.",
    };
  },
};
