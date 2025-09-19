const mongoose = require("mongoose");

const clubSchema = new mongoose.Schema({
  partnerId: { type: mongoose.Schema.Types.ObjectId, ref: "Partner", required: true },
  clubName: { type: String, required: true, minlength: 3, maxlength: 100 },
  clubAddress: {
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
  },
  location: {
    lat: { type: Number },
    lng: { type: Number },
  },
  gstNumber: { type: String, required: true, unique: true },
  clubType: { type: String, enum: ["Pub", "Lounge", "Nightclub", "Bar", "Café"], required: true },
  facilities: [{ type: String }],
  media: [
    {
      url: { type: String, required: true },
      type: { type: String, enum: ["image", "video"], required: true },
    },
  ],
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
}, { timestamps: true });

module.exports = mongoose.model("Club", clubSchema);
