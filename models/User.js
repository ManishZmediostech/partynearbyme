const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    match: [/^[A-Za-z ]+$/, "Name must contain alphabets only"],
  },
  email: {
    type: String,
    required: true,
    unique: true,
    match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
  },
  phone: {
    type: String,
    required: true,
    unique: true,
    match: [/^\d{10}$/, "Phone number must be 10 digits"],
  },
  password: { type: String, required: true, minlength: 8 },
  dob: { type: Date, required: true },
  gender: { type: String, enum: ["Male", "Female", "Other"], required: true },
  city: { type: String, required: true },
  isVerified: { type: Boolean, default: false },
  otp: { type: String }, // store OTP temporarily
  otpExpires: { type: Date }, // OTP expiry (e.g., 5 min)
  role: { type: String, enum: ["user"], default: "user" }, // 👈 added

  resetOtp: { type: String },
  resetOtpExpires: { type: Date },
});

module.exports = mongoose.models.Users || mongoose.model("Users", userSchema);
