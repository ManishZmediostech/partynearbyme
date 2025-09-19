const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const partnerSchema = new mongoose.Schema(
  {
    ownerName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true, unique: true },

    password: { type: String, required: true, minlength: 8 },

    // Verification
    otp: { type: String },
    otpExpires: { type: Date },
    resetOtp: { type: String }, // for password reset
    resetOtpExpires: { type: Date },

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

// 🔐 Pre-save hook: hash password
partnerSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// 🔑 Compare entered password with hashed one
partnerSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("Partner", partnerSchema);
