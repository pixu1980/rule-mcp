# MongoDB CRUD Scripts

### Create

```javascript
// Insert one
db.users.insertOne({
  name: "John Doe",
  email: "john@example.com",
  roles: ["user"],
  created_at: new Date()
});

// Insert many (batch)
db.orders.insertMany([
  { user_id: ObjectId(), total: 100, status: "pending", items: [], created_at: new Date() },
  { user_id: ObjectId(), total: 250, status: "completed", items: [], created_at: new Date() }
]);

// Insert with ordered:false (continue on error)
db.orders.insertMany([...], { ordered: false });
```

### Read

```javascript
// Find with projection
db.users.find({ email: "john@example.com" }, { name: 1, email: 1, _id: 0 });

// Find with operators
db.orders
  .find({
    status: { $in: ["pending", "processing"] },
    total: { $gte: 100, $lte: 500 },
    created_at: { $gte: ISODate("2024-01-01") },
  })
  .sort({ created_at: -1 })
  .limit(20);

// Text search (requires text index)
db.articles
  .find({ $text: { $search: "database optimization tips" } }, { score: { $meta: "textScore" } })
  .sort({ score: { $meta: "textScore" } })
  .limit(10);

// Cursor-based pagination
const page = await db.orders
  .find({ _id: { $gt: ObjectId("...") }, user_id: ObjectId("...") })
  .sort({ _id: 1 })
  .limit(20)
  .toArray();

// Count (use estimatedDocumentCount for large collections)
db.orders.estimatedDocumentCount(); // fast, approximate
db.orders.countDocuments({ status: "pending" }); // slow, exact
```

### Update

```javascript
// Update one (atomic)
db.users.updateOne({ email: "john@example.com" }, { $set: { name: "John Updated", updated_at: new Date() } });

// Upsert (insert if not exist)
db.users.updateOne({ email: "new@example.com" }, { $set: { name: "New User", created_at: new Date() } }, { upsert: true });

// Array operations
db.orders.updateOne(
  { _id: ObjectId("...") },
  {
    $push: { items: { product_id: ObjectId("..."), quantity: 1, price: 50 } },
    $inc: { total: 50 },
    $set: { updated_at: new Date() },
  },
);

// Remove from array
db.orders.updateOne({ _id: ObjectId("...") }, { $pull: { items: { product_id: ObjectId("...") } } });

// Bulk write
db.users.bulkWrite([
  { updateOne: { filter: { email: "user1@example.com" }, update: { $set: { active: true } } } },
  { updateOne: { filter: { email: "user2@example.com" }, update: { $set: { active: false } } } },
]);
```

### Delete

```javascript
// Delete one
db.orders.deleteOne({ _id: ObjectId("..."), user_id: ObjectId("...") });

// Delete many
db.orders.deleteMany({ status: "cancelled", created_at: { $lt: ISODate("2023-01-01") } });

// Drop collection
db.old_logs.drop();

// TTL index for automatic expiry (MongoDB handles deletion)
db.sessions.createIndex({ created_at: 1 }, { expireAfterSeconds: 86400 }); // 24h
```
