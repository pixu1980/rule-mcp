---
name: rule-data-mongodb
description: >-
  Use when working with MongoDB 7+. Covers schema design, CRUD operations, aggregation pipeline, indexing, sharding, replication, and Mongoose patterns.
tags:
  - "mongodb"
  - "mongo"
  - "data"
  - "document-db"
  - "nosql"
  - "aggregation"
  - "replica-set"
  - "sharding"
  - "mongoose"
  - "performance"
frameworks: [all]
inherits: [rule-data]
guardrails:
  - mongodb-no-unbounded-array
  - mongodb-index-matches-query
  - mongodb-embed-vs-reference
  - mongodb-operator-injection
  - mongodb-owner-named
  - mongodb-no-stale-skill-id
  - mongo-projection
  - mongo-esr-index
---

# rule-data-mongodb - MongoDB 7+ Best Practices & Scripts

## Table of Contents

1. [Schema Design Patterns](#1-schema-design-patterns)
2. [CRUD Scripts](#2-crud-scripts)
3. [Indexing Strategy](#3-indexing-strategy)
4. [Aggregation Pipeline](#4-aggregation-pipeline)
5. [Replica Sets](#5-replica-sets)
6. [Sharding](#6-sharding)
7. [Mongoose/Driver Patterns](#7-mongoosedriver-patterns)
8. [Performance Optimization](#8-performance-optimization)
9. [Backup & Recovery](#9-backup--recovery)
10. [Security](#10-security)

---

---

## 1. Schema Design Patterns

### Embedding vs Referencing

```javascript
// ✅ EMBED: Data that's ALWAYS accessed together
// One-to-one, One-to-few (<= 100 embedded docs)
const user = {
  _id: ObjectId(),
  name: "John Doe",
  email: "john@example.com",
  profile: {
    avatar: "https://...",
    bio: "Software engineer",
    preferences: { theme: "dark", notifications: true },
  },
  address: {
    // One-to-one: embed
    street: "123 Main St",
    city: "Rome",
    country: "IT",
  },
  recent_orders: [
    // One-to-few: embed (max 5)
    { id: 1, total: 100, date: ISODate() },
    { id: 2, total: 250, date: ISODate() },
  ],
  created_at: ISODate(),
};

// ✅ REFERENCE: Data accessed independently or unbounded arrays
// One-to-many, Many-to-many
const order = {
  _id: ObjectId(),
  user_id: ObjectId("..."), // Reference to user
  items: [
    // References to products
    { product_id: ObjectId("..."), quantity: 2, price: 50 },
    { product_id: ObjectId("..."), quantity: 1, price: 100 },
  ],
  total: 200,
  status: "pending",
  created_at: ISODate(),
};
```

### Schema Design Decision Matrix

| Relationship | Strategy | Why |
|---|---|---|---|
| One-to-one (profile, settings) | **Embed** | Always read together, single document |
| One-to-few (addresses, recent orders) | **Embed** (array) | Accessed together, bounded (<100) |
| One-to-many (orders, posts) | **Reference** array on "one" side | Unbounded growth, independent access |
| One-to-many (thousands of items) | **Reference** array on "many" side | Document size limit (16MB) |
| Many-to-many (products, tags) | **Reference** arrays on both sides | Flexible, normalized |

### Polymorphic Schema

```javascript
// Single collection with discriminator field
const event = {
  _id: ObjectId(),
  type: "click", // discriminator: "click" | "pageview" | "purchase"
  user_id: ObjectId(),
  timestamp: ISODate(),
  // Click-specific
  element: "#submit-btn",
  // Pageview-specific
  page: "/checkout",
  // Purchase-specific
  total: 150,
  currency: "EUR",
};
// Index with partialFilterExpression for each type
```

### Time-Series Schema (MongoDB 5+)

```javascript
// MongoDB time-series collection
db.createCollection("sensor_readings", {
  timeseries: {
    timeField: "timestamp",
    metaField: "metadata",
    granularity: "seconds",
  },
});

db.sensor_readings.insertOne({
  timestamp: ISODate(),
  metadata: { sensor_id: "sensor_01", type: "temperature" },
  value: 22.5,
});

// Query
db.sensor_readings
  .find({
    timestamp: { $gte: ISODate("2024-01-01"), $lt: ISODate("2024-02-01") },
    "metadata.sensor_id": "sensor_01",
  })
  .sort({ timestamp: 1 });
```

---

## 2. CRUD Scripts

Full create, read, update, delete, batch-write and delete examples live in
[references/crud.md](references/crud.md). Keep writes typed and project reads
(rule `mongo-projection`); inherited `transaction-safety` covers multi-document
atomicity.

### Write Safety

- Use `insertMany([...], { ordered: false })` for batch ingestion when partial
  success is acceptable; inspect `writeErrors` and retry only failures.
- Update with `$set`, `$inc` and `$pull` instead of replacing whole documents
  so concurrent writers do not clobber each other.
- Bound every `$push` with `$slice` (`mongodb-no-unbounded-array`) and keep
  updates to a single document atomic without an explicit transaction.
- Use cursor-based pagination on `_id` or the sort key; skip-based offsets scan
  every preceding document.
- Delete with the full filter (`_id` plus owning tenant) and keep TTL indexes
  for automatic expiry of ephemeral collections.

---

## 3. Indexing Strategy

### Index Types

```javascript
// Single field
db.users.createIndex({ email: 1 });

// Compound (equality first, sort last)
db.orders.createIndex({ user_id: 1, status: 1, created_at: -1 });

// Multikey (array fields)
db.articles.createIndex({ tags: 1 });

// Text index (for $text search)
db.articles.createIndex({ title: "text", body: "text" }, { weights: { title: 10, body: 5 } });

// Hashed (for hash-based sharding)
db.users.createIndex({ email: 1 }, { unique: true });

// Partial (index only matching docs)
db.orders.createIndex({ status: 1, created_at: -1 }, { partialFilterExpression: { status: "pending" } });

// TTL (automatic document expiry)
db.sessions.createIndex({ created_at: 1 }, { expireAfterSeconds: 86400 });

// Wildcard (index unknown fields)
db.users.createIndex({ "metadata.$**": 1 });

// Unique + Partial (conditional uniqueness)
db.organizations.createIndex({ name: 1 }, { unique: true, partialFilterExpression: { status: { $ne: "deleted" } } });
```

### Index Selection Rules

```
1. Equality fields first in compound index: { user_id: 1, status: 1 }
2. Sort field last in compound index: { status: 1, created_at: -1 }
3. High-selectivity fields first (more unique values)
4. Covered queries: all returned fields in the index
5. Partial indexes are smaller and faster for filtered queries
```

### Index Performance Analysis

```javascript
// Explain query
db.orders
  .find({ user_id: ObjectId("..."), status: "completed" })
  .sort({ created_at: -1 })
  .limit(20)
  .explain("executionStats");
/*
Look for:
- winningPlan.stage: "IXSCAN" (index scan) - good
- winningPlan.stage: "COLLSCAN" (collection scan) - bad, need index
- totalDocsExamined should equal nReturned
- executionTimeMillis - should be < 100ms for OLTP
*/

// List all indexes with sizes
db.orders.getIndexes();
db.orders.aggregate([{ $indexStats: {} }]).forEach((i) => printjson(i));

// Drop unused indexes
db.orders.dropIndex("unused_index_name");
```

---

## 4. Aggregation Pipeline

Common stages, `$lookup`, window functions and pipeline recipes live in
[references/aggregation.md](references/aggregation.md); query shape stays with
[rule-data-sql](../rule-data-sql/SKILL.md) and the inherited
`parameterized-queries` rule.

### Core Pipeline Stages

- `$match` and `$sort` first so the planner can use an index before any
  document transform or `$lookup`.
- `$lookup` for bounded joins; model high-volume joins as references or
  denormalized fields instead of joining unbounded collections per request.
- `$group` with `$sum`/`$avg` for aggregation summaries and `$unwind` only on
  arrays that are bounded by the design rules.
- `$project` early to shrink the document to the fields the next stage needs;
  keep `_id: 0` on foreign collections.
- `$facet` for paginated counts and windows `$setWindowFields` (MongoDB 5+)
  for running totals and rankings.

---

## 5. Replica Sets

Initialize with `rs.initiate`, prefer majority write concern for durable writes,
and read from secondaries only when staleness is acceptable. Connection pooling
and retry/at-least-once behavior follow the inherited `connection-pool` and
`transaction-safety` rules. Full commands:
[references/operations.md](references/operations.md).

---

## 6. Sharding

Choose a high-cardinality shard key that avoids monotonic hot spots and matches
the dominant query pattern; hashed sharding spreads writes but loses range
locality. Runbook in [references/operations.md](references/operations.md).

---

## 7. Mongoose/Driver Patterns

Mongoose schemas mirror the embed-vs-reference matrix above; validation belongs
to `rule-data-validation`, and driver connection pools follow the inherited
`connection-pool` rule. Full schema and native-driver examples:
[references/mongoose.md](references/mongoose.md).

---

## 8. Performance Optimization

Generic query optimization and indexing theory stay with
[rule-data-sql](../rule-data-sql/SKILL.md) and the inherited `connection-pool`
rule; connection-pool sizing and monitoring follow `connection-pool`.
MongoDB-specific tuning — WiredTiger cache, profiler, slow-op checks, index
stats, projection and cursor pagination — lives in
[references/operations.md](references/operations.md). Reads use a projection
(`mongo-projection`) and compound indexes follow equality-sort-range order
(`mongo-esr-index`).

---

## 9. Backup & Recovery

Use `mongodump`/`mongorestore` archives (gzip) or Atlas scheduled backups, and
keep restore drills in the operations runbook:
[references/operations.md](references/operations.md).

---

## 10. Security

Input and schema validation belongs to `rule-data-validation`, and injection
defense follows the inherited `parameterized-queries` rule plus
`mongodb-operator-injection`. Enable authorization, TLS, least-privilege users
and field-level encryption; commands and config live in
[references/operations.md](references/operations.md).

---

## See also

- [rule-data-sql](../rule-data-sql/SKILL.md) - SQL fundamentals (for comparison)
- [rule-data-postgresql](../rule-data-postgresql/SKILL.md) - PostgreSQL
- [rule-data-mysql](../rule-data-mysql/SKILL.md) - MySQL/MariaDB
- [rule-mcp](../rule/SKILL.md) - Central skill index

## References

- [references/crud.md](references/crud.md) - full CRUD, batch and delete scripts
- [references/aggregation.md](references/aggregation.md) - aggregation tour and recipes
- [references/mongoose.md](references/mongoose.md) - Mongoose schema and native driver examples
- [references/operations.md](references/operations.md) - replicas, sharding, performance, backup and security
