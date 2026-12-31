/** The rules rule-data-sqlite owns, in canonical order. */
import { sqliteBusyTimeout } from "./_busy-timeout.js";
import { sqliteForeignKeysOn } from "./_foreign-keys-on.js";
import { sqliteOwnerNamed } from "./_owner-named.js";
import { sqliteVersionSingleSource } from "./_version-single-source.js";
import { sqliteWalMode } from "./_wal-mode.js";
import { sqliteWal } from "./_wal.js";

export const GUARDRAILS = [sqliteForeignKeysOn, sqliteBusyTimeout, sqliteWalMode, sqliteVersionSingleSource, sqliteOwnerNamed, sqliteWal];
