/** Shared CSS text extraction for the CSS rules: real stylesheets only, comments and strings masked. */

export function cssOf(code, context) {
  const css = context?.helpers?.extractRealCSS?.(code, context) ?? "";

  if (!css) {
    return "";
  }

  return context.helpers.maskLiterals(css.replaceAll(/\/\*[\s\S]*?\*\//gu, " "));
}
