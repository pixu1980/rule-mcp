/** Entry point trust policy: allowlist first, then a conservative specifier check. */

const SAFE_ENTRYPOINT = /^[a-z0-9@][a-z0-9@._:/~-]*$/i;

/**
 * Resolve a provider entry point from an explicit allowlist. No path is imported here.
 * @param {unknown} entrypoint
 * @param {string[]} allowlist
 * @returns {{ok: boolean, entrypoint?: string, code?: string, message?: string}}
 */
export function resolveEntrypoint(entrypoint, allowlist) {
  const allowed = Array.isArray(allowlist) ? allowlist : [];
  const denied = { ok: false, code: "CAPABILITY_UNAVAILABLE", message: "Provider entry point is not allowlisted." };

  if (typeof entrypoint !== "string" || entrypoint.length === 0) {
    return denied;
  }

  if (entrypoint.includes("..") || entrypoint.startsWith("/") || entrypoint.startsWith("\\") || entrypoint.includes("\\")) {
    return denied;
  }

  if (!SAFE_ENTRYPOINT.test(entrypoint) || entrypoint.startsWith("file:")) {
    return denied;
  }

  if (!allowed.includes(entrypoint)) {
    return denied;
  }

  return { ok: true, entrypoint };
}
