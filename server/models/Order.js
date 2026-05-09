const mongoose = require("mongoose");

const OrderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    priceAtPurchase: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

module.exports = mongoose.model(
  "Order",
  new mongoose.Schema(
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
      items: { type: [OrderItemSchema], required: true },
      total: { type: Number, required: true, min: 0 },
      status: {
        type: String,
        enum: ["placed", "preparing", "delivered", "cancelled"],
        default: "placed",
      },
    },
    { timestamps: true }
  )
);
