/** Host contract negotiation and capability intersection. */

/** Host contract major supported by this registry. */
export const HOST_MAJOR = 1;

/**
 * Check the injected host contract version.
 * @param {any} host
 * @returns {{compatible: boolean, hostMajor?: number, contractVersion?: string, code?: string, message?: string}}
 */
export function negotiateHost(host) {
  const version = host && typeof host.contractVersion === "string" ? host.contractVersion : null;
  const major = version === null ? Number.NaN : Number(version.split(".")[0]);

  if (!Number.isInteger(major) || major !== HOST_MAJOR) {
    return { compatible: false, code: "UNSUPPORTED_VERSION", message: `Host contract major must be ${HOST_MAJOR}.` };
  }

  return { compatible: true, hostMajor: major, contractVersion: version };
}

/**
 * Intersect provider capabilities with host capabilities, preserving provider order.
 * @param {string[]} providerCapabilities
 * @param {string[]} hostCapabilities
 * @returns {{supported: string[], unavailable: string[]}}
 */
export function negotiateCapabilities(providerCapabilities, hostCapabilities) {
  const host = new Set(Array.isArray(hostCapabilities) ? hostCapabilities : []);
  const provider = [...new Set(Array.isArray(providerCapabilities) ? providerCapabilities : [])];

  return {
    supported: provider.filter((capability) => host.has(capability)),
    unavailable: provider.filter((capability) => !host.has(capability)),
  };
}
