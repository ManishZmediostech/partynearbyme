// models/Event.js
const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    partner: { type: mongoose.Schema.Types.ObjectId, ref: "Partner", required: true },

    eventName: { type: String, required: true, maxlength: 100 },
    dateTime: { type: Date, required: true },
    artistName: { type: String },
    eventType: {
      type: String,
      enum: ["Ladies Night", "DJ Night", "Festival Party", "Private"],
      required: true,
    },

    withoutTable: {
      pricePerPerson: { type: Number },
      numberOfPersons: { type: Number },
    },

    withTable: [
      {
        pricePerTable: { type: Number },
        numberOfTables: { type: Number },
        maxPersonsPerTable: { type: Number },
      },
    ],

    description: { type: String, maxlength: 500 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
