/** The rules rule-data-duckdb owns, in canonical order. */
import { duckdbAnalyticalOnly } from "./_analytical-only.js";
import { duckdbOwnerNamed } from "./_owner-named.js";
import { duckdbPragmaAtConnect } from "./_pragma-at-connect.js";
import { duckdbVersionSingleSource } from "./_version-single-source.js";

export const GUARDRAILS = [duckdbAnalyticalOnly, duckdbPragmaAtConnect, duckdbVersionSingleSource, duckdbOwnerNamed];
