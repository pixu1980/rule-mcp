# MongoDB Aggregation Pipeline

### Common Patterns

```javascript
// Pattern 1: Group by + count
db.orders.aggregate([
  { $match: { created_at: { $gte: ISODate("2024-01-01") } } },
  { $group: { _id: "$status", count: { $sum: 1 }, total_revenue: { $sum: "$total" } } },
  { $sort: { count: -1 } },
]);

// Pattern 2: Lookup (JOIN)
db.orders.aggregate([
  { $match: { user_id: ObjectId("...") } },
  {
    $lookup: {
      from: "products",
      localField: "items.product_id",
      foreignField: "_id",
      as: "product_details",
      pipeline: [{ $project: { name: 1, price: 1 } }],
    },
  },
  { $unwind: "$product_details" },
  { $group: { _id: "$_id", items: { $push: "$product_details" }, total: { $first: "$total" } } },
]);

// Pattern 3: Pagination with total count (facet)
db.orders.aggregate([
  { $match: { user_id: ObjectId("...") } },
  {
    $facet: {
      metadata: [{ $count: "total" }],
      data: [{ $sort: { created_at: -1 } }, { $skip: 0 }, { $limit: 20 }, { $project: { _id: 1, total: 1, status: 1, created_at: 1 } }],
    },
  },
]);
```

### Aggregation Pipeline Stages

| Stage                     | Purpose                      | Performance Notes                 |
| ------------------------- | ---------------------------- | --------------------------------- |
| `$match`                  | Filter documents             | Use first, can use indexes        |
| `$sort`                   | Sort documents               | Use index if possible             |
| `$project`                | Select/transform fields      | Reduces pipeline data size        |
| `$group`                  | Group by key                 | Memory-bound (100MB default)      |
| `$limit` / `$skip`        | Pagination                   | Put $match before $skip           |
| `$lookup`                 | JOIN from another collection | Use indexes on foreign collection |
| `$unwind`                 | Deconstruct array            | Can increase document count       |
| `$facet`                  | Multi-pipeline (parallel)    | Multiple pipelines in one pass    |
| `$bucket` / `$bucketAuto` | Histogram                    | For reporting/analytics           |
| `$merge`                  | Output to collection         | Materialized views                |

### Window Functions (MongoDB 5+)

```javascript
// Running total
db.orders.aggregate([
  { $match: { user_id: ObjectId("...") } },
  { $sort: { created_at: 1 } },
  {
    $setWindowFields: {
      partitionBy: null,
      sortBy: { created_at: 1 },
      output: {
        running_total: { $sum: "$total", window: { documents: ["unbounded", "current"] } },
        order_rank: { $rank: {} },
      },
    },
  },
]);
```
