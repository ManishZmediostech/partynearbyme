// models/Table.js
const mongoose = require("mongoose");

const tableSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    name: { type: String, required: true }, 
    seatCapacity: { type: Number, required: true },
    price: { type: Number, required: true },
    availability: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Table", tableSchema);
