/** Guardrail `parcel-env-allowlist`: a Parcel manifest names the environment variables allowed into the bundle. */

/** Whether an inlineEnvironment value is a usable allowlist or the explicit false switch. */
function usable(value) {
  if (value === false) {
    return true;
  }

  return Array.isArray(value) && value.length > 0 && value.every((item) => typeof item === "string" && item.trim() !== "");
}

export const parcelEnvAllowlist = {
  id: "parcel-env-allowlist",
  label: "Parcel manifest carries an inlineEnvironment allowlist",
  description:
    "Parcel inlines every statically read process.env value into the browser bundle. A Parcel project without @parcel/transformer-js.inlineEnvironment has no control over which names enter the bundle, including names read by third-party code.",
  check: (code, context) => {
    const { manifestOf } = context.helpers;
    const manifest = manifestOf(code, context);

    if (!manifest) {
      return { pass: true, note: "Not a package.json, skipping" };
    }

    const dependencies = { ...manifest.dependencies, ...manifest.devDependencies };

    if (!Object.hasOwn(dependencies, "parcel")) {
      return { pass: true, note: "Not a Parcel project, skipping" };
    }

    const value = manifest["@parcel/transformer-js"]?.inlineEnvironment;

    if (usable(value)) {
      return { pass: true, failCount: 0, detail: [] };
    }

    return {
      pass: false,
      failCount: 1,
      detail: ["no usable @parcel/transformer-js.inlineEnvironment allowlist"],
      suggestion: 'Set "@parcel/transformer-js": { "inlineEnvironment": ["SENTRY_*"] } in package.json, or false to disable inlining.',
    };
  },
};
