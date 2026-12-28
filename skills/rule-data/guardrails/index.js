/** The rules rule-data owns, in canonical order. */
import { connectionPool } from "./_connection-pool.js";
import { migrationSafety } from "./_migration-safety.js";
import { parameterizedQueries } from "./_parameterized-queries.js";
import { transactionSafety } from "./_transaction-safety.js";
import { dataRouterDeadLink } from "./_router-dead-link.js";
import { dataRouterToolName } from "./_router-tool-name.js";
import { dataRouterChildListed } from "./_router-child-listed.js";
import { dataRouterQuickSelection } from "./_router-quick-selection.js";
import { dataRouterNoStaleName } from "./_router-no-stale-name.js";
import { dataRouterTagSingleOwner } from "./_router-tag-single-owner.js";
import { dataNoSelectStar } from "./_no-select-star.js";
import { dataQueryLimit } from "./_query-limit.js";
import { dataQueryTimeout } from "./_query-timeout.js";
import { dataDbLeastPrivilege } from "./_db-least-privilege.js";
import { dataMigrationDown } from "./_migration-down.js";

export const GUARDRAILS = [
  connectionPool,
  migrationSafety,
  parameterizedQueries,
  transactionSafety,
  dataRouterDeadLink,
  dataRouterToolName,
  dataRouterChildListed,
  dataRouterQuickSelection,
  dataRouterNoStaleName,
  dataRouterTagSingleOwner,
  dataNoSelectStar,
  dataQueryLimit,
  dataQueryTimeout,
  dataDbLeastPrivilege,
  dataMigrationDown,
];
