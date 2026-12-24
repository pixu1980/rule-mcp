/** The rules rule-toolchain-pnpm owns, in canonical order. */
import { pkgExactVersions } from "./_exact-versions.js";
import { pkgAllowBuilds } from "./_allow-builds.js";
import { pkgCatalogRange } from "./_catalog-range.js";
import { pkgMinimumReleaseAge } from "./_minimum-release-age.js";
import { pkgNoCorepack } from "./_no-corepack.js";
import { pkgNoEngines } from "./_no-engines.js";
import { verifiedDependenciesOnly } from "./_verified-dependencies-only.js";

export const GUARDRAILS = [pkgExactVersions, pkgNoCorepack, pkgNoEngines, verifiedDependenciesOnly, pkgAllowBuilds, pkgMinimumReleaseAge, pkgCatalogRange];
