const mongoose = require("mongoose");

module.exports = mongoose.model(
  "Product",
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true },
      description: { type: String, default: "" },
      price: { type: Number, required: true, min: 0 },
      imageUrl: { type: String, default: "" },
      available: { type: Boolean, default: true },
    },
    { timestamps: true }
  )
);
