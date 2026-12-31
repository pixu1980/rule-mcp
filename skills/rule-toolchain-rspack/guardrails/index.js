/** The rules rule-toolchain-rspack owns, in canonical order. */
import { rspackDevtoolNotSourcemap } from "./_devtool-not-sourcemap.js";
import { rspackHtmlPlugin } from "./_html-plugin.js";
import { rspackNoBundlerAnalyzer } from "./_no-bundler-analyzer.js";
import { rspackNoExperimentsCss } from "./_no-experiments-css.js";

export const GUARDRAILS = [rspackNoExperimentsCss, rspackHtmlPlugin, rspackDevtoolNotSourcemap, rspackNoBundlerAnalyzer];
