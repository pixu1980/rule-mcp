/** Labeled pairs for the six rule-data-indexed-db guardrails. */

const SKILL = "rule-data-indexed-db";
const DB = "src/storage/db.js";
const QUERIES = "src/storage/queries.js";
const BODY = "skills/rule-data-indexed-db/SKILL.md";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, fileList?: string[], why: string, code: string}>} */
export const DATA_INDEXED_DB_CORPUS = [
  {
    rule: "idb-versioned-schema",
    skill: SKILL,
    label: "bad",
    fileName: DB,
    why: "the object store is created outside onupgradeneeded",
    code: 'const db = await openDB("app");\ndb.createObjectStore("items", { keyPath: "id" });\n',
  },
  {
    rule: "idb-versioned-schema",
    skill: SKILL,
    label: "good",
    fileName: DB,
    why: "the store and index are created inside onupgradeneeded",
    code: 'const req = indexedDB.open("app", 2);\nreq.onupgradeneeded = (ev) => {\n  const db = ev.target.result;\n  const store = db.createObjectStore("items", { keyPath: "id" });\n  store.createIndex("by_status", "status");\n};\n',
  },
  {
    rule: "idb-no-await-in-transaction",
    skill: SKILL,
    label: "bad",
    fileName: DB,
    why: "an awaited fetch runs inside the open write transaction",
    code: 'const tx = db.transaction("items", "readwrite");\nawait fetch("/api/sync");\ntx.objectStore("items").put(item);\nawait tx.done;\n',
  },
  {
    rule: "idb-no-await-in-transaction",
    skill: SKILL,
    label: "good",
    fileName: DB,
    why: "only the transaction completion is awaited",
    code: 'const tx = db.transaction("items", "readwrite");\ntx.objectStore("items").put(item);\nawait tx.done;\n',
  },
  {
    rule: "idb-quota-handled",
    skill: SKILL,
    label: "bad",
    fileName: DB,
    why: "the write path has no QuotaExceededError branch",
    code: 'async function save(item) {\n  const tx = db.transaction("items", "readwrite");\n  tx.objectStore("items").put(item);\n  await tx.done;\n}\n',
  },
  {
    rule: "idb-quota-handled",
    skill: SKILL,
    label: "good",
    fileName: DB,
    why: "the write path handles QuotaExceededError",
    code: 'async function save(item) {\n  try {\n    const tx = db.transaction("items", "readwrite");\n    tx.objectStore("items").put(item);\n    await tx.done;\n  } catch (error) {\n    if (error.name === "QuotaExceededError") renderQuotaWarning();\n  }\n}\n',
  },
  {
    rule: "idb-compound-index",
    skill: SKILL,
    label: "bad",
    fileName: QUERIES,
    why: "a multi-key range query has no compound index behind it",
    code: 'const range = IDBKeyRange.bound(["active", from], ["active", to]);\nconst req = store.openCursor(range);\n',
  },
  {
    rule: "idb-compound-index",
    skill: SKILL,
    label: "good",
    fileName: QUERIES,
    why: "the compound index exists for the multi-key query",
    code: 'store.createIndex("by_type_status", ["type", "status"]);\nconst range = IDBKeyRange.bound(["active", from], ["active", to]);\nconst req = store.openCursor(range);\n',
  },
  {
    rule: "idb-owner-named",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    why: "the offline sync section delegates persistence policy without an owner",
    code: "## Offline Sync Patterns\n\nQueue writes and retry when the browser comes online.\n",
  },
  {
    rule: "idb-owner-named",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    why: "the section names the inherited safety rule and worker owner",
    code: "## Offline Sync Patterns\n\nQueue writes under the inherited `transaction-safety` rule; worker offload is owned by rule-frontend-workers.\n",
  },
  {
    rule: "idb-no-stale-skill-id",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    fileList: [BODY],
    why: "a skill id names no skill directory",
    code: "Use rule-data-missing for storage.\n",
  },
  {
    rule: "idb-no-stale-skill-id",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    fileList: [BODY, "skills/rule-data-duckdb/SKILL.md"],
    why: "the skill id names an existing directory",
    code: "Use rule-data-duckdb for analytics.\n",
  },
];
