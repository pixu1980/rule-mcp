# MongoDB Mongoose and Driver Patterns

### Mongoose Schema

```javascript
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: [
      {
        product_id: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        quantity: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true, min: 0 },
      },
    ],
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    shipping_address: {
      street: String,
      city: String,
      country: String,
    },
    metadata: { type: mongoose.Schema.Types.Mixed },
  },
  {
    timestamps: true, // createdAt + updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Compound index
orderSchema.index({ status: 1, created_at: -1 });

// Virtual (computed field)
orderSchema.virtual("item_count").get(function () {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

// Pre-save hook
orderSchema.pre("save", function (next) {
  this.total = this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  next();
});

// Instance method
orderSchema.methods.canCancel = function () {
  return ["pending", "confirmed"].includes(this.status);
};

// Static method
orderSchema.statics.findPending = function () {
  return this.find({ status: "pending" }).sort({ created_at: -1 });
};

export const Order = mongoose.model("Order", orderSchema);
```

### Native Driver (mongodb)

```javascript
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URI, {
  maxPoolSize: 100,
  minPoolSize: 10,
  maxIdleTimeMS: 60000,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 30000,
});

await client.connect();
const db = client.db("myapp");
const orders = db.collection("orders");

// Using aggregation
const result = await orders
  .aggregate([
    { $match: { user_id: new ObjectId(userId) } },
    { $sort: { created_at: -1 } },
    { $limit: 20 },
    { $lookup: { from: "products", localField: "items.product_id", foreignField: "_id", as: "products" } },
  ])
  .toArray();
```
