// models/Partner.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const contactPersonSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },
});

const mediaSchema = new mongoose.Schema({
  type: { type: String, enum: ["image", "video"], required: true },
  url: { type: String, required: true },
});

const partnerSchema = new mongoose.Schema(
  {
    clubName: { type: String, required: true },
    ownerName: { type: String, required: true },
    contactPersons: [contactPersonSchema],

    userId: { type: String, required: true, unique: true },
    password: { type: String, required: true, minlength: 8 },

    clubAddress: { type: String, required: true },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },

    gstNumber: { type: String, required: true, unique: true },
    clubType: { type: String, required: true },
    facilities: [{ type: String }],

    media: [mediaSchema],

    // Verification & Status
    otp: { type: String },
    otpExpires: { type: Date },
    isVerified: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
    role: { type: String, enum: ["partner"], default: "partner" },
  },
  { timestamps: true }
);

// 🔐 Pre-save hook: hash password before saving
partnerSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next(); // only hash if changed
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// 🔑 Method: compare entered password with hashed one
partnerSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("Partner", partnerSchema);
