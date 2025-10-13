const User = require("../models/User");
const otpService = require("../services/otpService");
const generateToken = require("../utils/generateToken");
const bcrypt = require("bcryptjs");

// -------------------- UTILITY --------------------
const isAdult = (dob) => {
  const today = new Date();
  const birthDate = new Date(dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
  return age >= 18;
};

// -------------------- REGISTER --------------------
exports.registerUser = async (req, res) => {
  try {
    const { name, email, phone, password, dob, gender, city } = req.body;

    // Basic validations
    if (!name || !email || !phone || !password || !dob || !gender || !city) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (!/^[A-Za-z ]+$/.test(name))
      return res
        .status(400)
        .json({ message: "Name must contain alphabets only" });
    if (!/^\S+@\S+\.\S+$/.test(email))
      return res.status(400).json({ message: "Invalid email format" });
    if (!/^\d{10}$/.test(phone))
      return res.status(400).json({ message: "Phone must be 10 digits" });
    if (
      password.length < 8 ||
      !/\d/.test(password) ||
      !/[!@#$%^&*]/.test(password)
    )
      return res.status(400).json({
        message:
          "Password must be at least 8 chars and include number & special char",
      });
    if (!isAdult(dob))
      return res
        .status(400)
        .json({ message: "User must be at least 18 years old" });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate OTP
    const otp = otpService.generateOtp();
    const otpExpires = Date.now() + 5 * 60 * 1000;

    // Check if user already exists
    let user = await User.findOne({ $or: [{ email }, { phone }] });

    if (user) {
      if (user.isVerified) {
        // ✅ Already registered & verified
        return res
          .status(400)
          .json({ message: "User already exists and verified" });
      } else {
        // ✅ Exists but not verified → update details & resend OTP
        user = await User.findOneAndUpdate(
          { _id: user._id },
          {
            name,
            email,
            phone,
            password: hashedPassword,
            dob,
            gender,
            city,
            otp,
            otpExpires,
          },
          { new: true }
        );

        await otpService.sendOtp(phone, otp);
        return res.json({
          message: "OTP resent. Please verify to complete registration.",
        });
      }
    }

    // ✅ New user → create fresh record
    user = new User({
      name,
      email,
      phone,
      password: hashedPassword,
      dob,
      gender,
      city,
      isVerified: false,
      otp,
      otpExpires,
    });

    await user.save();
    await otpService.sendOtp(phone, otp);

    res.status(201).json({
      user,
      token: generateToken(user._id, "user"),
      message: "User registered. Please verify OTP.",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// -------------------- VERIFY OTP --------------------
exports.verifyUserOtp = async (req, res) => {
  try {
    const { phone, otp } = req.body;
    const user = await User.findOne({ phone });
    if (!user) return res.status(400).json({ message: "User not found" });
    if (user.isVerified)
      return res.status(400).json({ message: "User already verified" });

    if (user.otp !== otp || Date.now() > user.otpExpires) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    // Generate JWT token
    const token = generateToken(user._id, "user");

    res.json({ message: "OTP verified successfully", token, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// -------------------- LOGIN --------------------
exports.loginUser = async (req, res) => {
  try {
    const { phone, password } = req.body;
    const user = await User.findOne({ phone });
    if (!user) return res.status(400).json({ message: "User not found" });
    if (!user.isVerified)
      return res.status(401).json({ message: "Please verify your OTP first" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    // const token = generateToken(user._id, "user");

    res.json({
      message: "Login successful",
      token: generateToken(user._id, "user"),
      user,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// -------------------- FORGOT PASSWORD --------------------
exports.forgotPassword = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) return res.status(400).json({ message: "Phone is required" });

    const user = await User.findOne({ phone });
    if (!user) return res.status(400).json({ message: "User not found" });

    // Generate OTP for reset
    const otp = otpService.generateOtp();
    user.resetOtp = otp;
    user.resetOtpExpires = Date.now() + 5 * 60 * 1000; // valid for 5 min
    await user.save();

    // Send OTP to phone
    await otpService.sendOtp(phone, otp);

    res.json({ message: "Password reset OTP sent to your phone" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// -------------------- RESET PASSWORD --------------------
exports.resetPassword = async (req, res) => {
  try {
    const { phone, otp, newPassword } = req.body;

    if (!phone || !otp || !newPassword) {
      return res
        .status(400)
        .json({ message: "Phone, OTP, and new password are required" });
    }

    const user = await User.findOne({ phone });
    if (!user) return res.status(400).json({ message: "User not found" });

    if (user.resetOtp !== otp || Date.now() > user.resetOtpExpires) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    if (
      newPassword.length < 8 ||
      !/\d/.test(newPassword) ||
      !/[!@#$%^&*]/.test(newPassword)
    ) {
      return res.status(400).json({
        message:
          "Password must be at least 8 chars and include number & special char",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;

    // Clear reset OTP fields
    user.resetOtp = undefined;
    user.resetOtpExpires = undefined;
    await user.save();

    res.json({ message: "Password reset successful. You can now log in." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// -------------------- RESEND OTP --------------------

exports.resendUserOtp = async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ message: "Phone is required" });

    const user = await User.findOne({ phone });
    if (!user) return res.status(400).json({ message: "User not found" });
    if (user.isVerified)
      return res.status(400).json({ message: "User already verified" });

    // Generate new OTP
    const otp = otpService.generateOtp();
    user.otp = otp;
    user.otpExpires = Date.now() + 5 * 60 * 1000;
    await user.save();

    // Send OTP
    await otpService.sendOtp(phone, otp);

    res.json({ message: "OTP resent successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
