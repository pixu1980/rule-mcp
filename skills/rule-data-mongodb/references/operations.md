# MongoDB Operations Runbook

## 5. Replica Sets

### Initialize Replica Set

```javascript
// On each member, start mongod with --replSet rs0

// Connect to primary and initiate
rs.initiate({
  _id: "rs0",
  members: [
    { _id: 0, host: "mongo1:27017", priority: 2 },
    { _id: 1, host: "mongo2:27017", priority: 1 },
    { _id: 2, host: "mongo3:27017", arbiterOnly: true }, // arbiter (no data)
  ],
});

// Check status
rs.status();
rs.conf();
rs.printReplicationInfo();
```

### Read/Write Concerns

```javascript
// Write concern (acknowledgment level)
db.orders.insertOne(
  { user_id: ObjectId("..."), total: 100 },
  { writeConcern: { w: "majority", j: true, wtimeout: 5000 } },
  // w: "majority" - acknowledged by majority of replicas
  // j: true - written to journal
  // wtimeout: 5000ms - fail after 5 seconds
);

// Read preference
db.getMongo().setReadPref("secondary"); // Read from secondary (analytics)
db.getMongo().setReadPref("primaryPreferred"); // Primary if available
db.getMongo().setReadPref("nearest"); // Lowest latency
```

### Monitoring Replication

```javascript
// Replication lag
rs.printSecondaryReplicationInfo();

// Oplog window
rs.printReplicationInfo();

// Member health
rs.status().members.forEach((m) => {
  print(m.name + ": " + m.stateStr + " (health: " + m.health + ")");
});
```

---

## 6. Sharding

### Enable Sharding

```javascript
// Connect to mongos
sh.enableSharding("myapp");
sh.shardCollection("myapp.orders", { user_id: "hashed" }); // Hashed sharding
// OR
sh.shardCollection("myapp.organizations", { name: 1 }); // Ranged sharding

// Create index to support shard key
db.orders.createIndex({ user_id: 1 });

// Add shard
sh.addShard("shard1.example.com:27017");
sh.addShard("shard2.example.com:27017");

// Check sharding status
sh.status();
db.orders.getShardDistribution();
```

### Shard Key Selection

```
✅ GOOD shard keys:
  - Hashed _id (best distribution)
  - High-cardinality fields (user_id, email)
  - Compound keys with high-cardinality prefix
  - Monotonically increasing keys -> use HASHED

❌ BAD shard keys:
  - Boolean / low-cardinality fields
  - Monotonically increasing keys without HASHED (all writes to last shard)
  - Fields that don't appear in most queries

Rule: shard key should match your most common query pattern
```

---

## 8. Performance Optimization

### WiredTiger Configuration

```javascript
// mongod.conf
storage:
  dbPath: /data/db
  wiredTiger:
    engineConfig:
      cacheSizeGB: 10           # 60% of RAM minus 1GB
      statisticsLogDelaySecs: 0
    collectionConfig:
      blockCompressor: snappy   # snappy (balance), zstd (better ratio), none (fastest)
    indexConfig:
      prefixCompression: true
```

### Performance Monitoring

```javascript
// Slow query profiler
db.setProfilingLevel(1, { slowms: 100 }); // Log queries > 100ms
db.system.profile
  .find({ millis: { $gt: 1000 } })
  .sort({ ts: -1 })
  .limit(20);

// Current operations
db.currentOp({
  $ownOps: false,
  $all: false,
  active: true,
  secs_running: { $gt: 5 },
});

// Kill slow operation
db.killOp(opid);

// Server status (key metrics)
db.serverStatus().connections; // Connection pool
db.serverStatus().network; // Network throughput
db.serverStatus().opcounters; // Operations per second
db.serverStatus().wiredTiger; // Cache hit ratio, IO
db.serverStatus().mem; // Memory usage

// Collection stats
db.orders.stats();
```

### Common Performance Issues

```javascript
// ❌ BAD: Unindexed query
db.orders.find({ status: "pending" }).sort({ created_at: -1 });
// ✅ FIX: Add compound index
db.orders.createIndex({ status: 1, created_at: -1 });

// ❌ BAD: Massive $in array
db.orders.find({ user_id: { $in: thousandsOfIds } });
// ✅ FIX: Process in batches of 100

// ❌ BAD: Returning too many fields
db.orders.find({ user_id: userId }).toArray();
// ✅ FIX: Add projection
db.orders.find({ user_id: userId }, { _id: 1, total: 1, status: 1 }).toArray();

// ❌ BAD: Negative skip (cursor-based is better)
db.orders.find().sort({ _id: 1 }).skip(10000).limit(20);
// ✅ FIX: Use range query
db.orders
  .find({ _id: { $gt: lastSeenId } })
  .sort({ _id: 1 })
  .limit(20);
```

---

## 9. Backup & Recovery

```bash
# mongodump (logical backup)
# Use MONGO_URI from the environment for authenticated clusters
mongodump --uri="mongodb://localhost:27017/myapp" \
  --out=/backup/mongo/$(date +%Y%m%d)

# With gzip compression
mongodump --uri="mongodb://localhost:27017/myapp" \
  --archive=/backup/mongo/$(date +%Y%m%d).gz --gzip

# mongorestore
mongorestore --uri="mongodb://localhost:27017/myapp" \
  /backup/mongo/20240115/dump

# From archive
mongorestore --archive=/backup/mongo/20240115.gz --gzip \
  --nsInclude="myapp.*"

# mongodump specific collection
mongodump --uri="mongodb://localhost:27017/myapp" \
  --collection=orders --out=/backup/mongo/orders_backup

# Atlas backup (automated)
# https://cloud.mongodb.com -> Backup -> Schedule
```

---

## 10. Security

```javascript
// Create application user
use myapp;
db.createUser({
  user: "app_user",
  pwd: process.env.MONGO_APP_PASSWORD,
  roles: [{ role: "readWrite", db: "myapp" }]
});

// Create read-only user for analytics
db.createUser({
  user: "readonly",
  pwd: process.env.MONGO_READONLY_PASSWORD,
  roles: [{ role: "read", db: "myapp" }]
});

// Enable authentication in mongod.conf
// security:
//   authorization: enabled

// TLS/SSL
// net:
//   tls:
//     mode: requireTLS
//     certificateKeyFile: /etc/ssl/mongodb.pem
//     CAFile: /etc/ssl/ca.pem

// Field level encryption (MongoDB 4.2+)
// Use mongosh or drivers with automatic encryption enabled

// Connection string with TLS
// mongodb://host:27017/myapp?tls=true&tlsCAFile=/etc/ssl/ca.pem (credentials from env)
```
