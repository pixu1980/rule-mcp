/** Decide the dependency audit outcome against the reviewed allowlist. */

function matches(entry, advisory) {
  if (entry.module !== advisory.module_name) {
    return false;
  }

  if (entry.vulnerableRange && entry.vulnerableRange === advisory.vulnerable_versions) {
    return true;
  }

  return (advisory.findings ?? []).some((finding) => finding.version === entry.version);
}

/**
 * Classify one pnpm audit report.
 *
 * @param {unknown} report parsed JSON report, or anything unparseable
 * @param {Array<object>} allowlist reviewed entries
 * @returns {{ status: "unavailable"|"clean"|"accepted"|"fail", accepted: Array<{advisory: object, entry: object}>, unlisted: object[] }}
 */
export function decideAudit(report, allowlist = []) {
  const advisories = report?.advisories;

  if (!advisories || typeof advisories !== "object") {
    return { status: "unavailable", accepted: [], unlisted: [] };
  }

  const accepted = [];
  const unlisted = [];

  for (const advisory of Object.values(advisories)) {
    const entry = allowlist.find((candidate) => matches(candidate, advisory));

    if (entry) {
      accepted.push({ advisory, entry });
    } else {
      unlisted.push(advisory);
    }
  }

  if (unlisted.length > 0) {
    return { status: "fail", accepted, unlisted };
  }

  return { status: accepted.length > 0 ? "accepted" : "clean", accepted, unlisted };
}
