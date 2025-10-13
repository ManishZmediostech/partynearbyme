const Partner = require("../models/Partner");
const otpService = require("../services/otpService");
const generateToken = require("../utils/generateToken");
const bcrypt = require("bcryptjs");

// -------------------- REGISTER PARTNER --------------------
exports.registerPartner = async (req, res) => {
  try {
    const { ownerName, email, phone, password } = req.body;

    // 🔹 Basic validations
    if (!ownerName || !/^[A-Za-z ]+$/.test(ownerName)) {
      return res
        .status(400)
        .json({ message: "Owner name is required (alphabets only)" });
    }
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: "Valid email is required" });
    }
    if (!phone || !/^\d{10}$/.test(phone)) {
      return res.status(400).json({ message: "Phone must be 10 digits" });
    }
    if (
      !password ||
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/\d/.test(password)
    ) {
      return res.status(400).json({
        message: "Password must include upper, lower case letters and a number",
      });
    }

    // 🔹 Check existing partner
    let partner = await Partner.findOne({ $or: [{ email }, { phone }] });

    if (partner) {
      if (partner.isVerified) {
        // ✅ Already verified → block duplicate registration
        return res.status(400).json({ message: "Partner already registered" });
      } else {
        // 🔄 Not verified → update fields & resend OTP
        const otp = otpService.generateOtp();

        partner.ownerName = ownerName;
        partner.email = email;
        partner.phone = phone;
        partner.password = password;
        partner.otp = otp;
        partner.otpExpires = Date.now() + 5 * 60 * 1000;
        await partner.save();

        await otpService.sendOtp(phone, otp);
        return res.json({
          message: "OTP resent. Please verify to complete registration.",
        });
      }
    }

    // 🆕 New Partner → save with isVerified false
    const otp = otpService.generateOtp();

    partner = new Partner({
      ownerName,
      email,
      phone,
      password,
      isVerified: false,
      // status: "Pending",
      otp,
      otpExpires: Date.now() + 5 * 60 * 1000,
    });

    await partner.save();
    await otpService.sendOtp(phone, otp);

    res.status(201).json({
      token: generateToken(partner._id, "partner"),
      partner,
      message: "Partner registered. Please verify OTP.",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Verify OTP
exports.verifyPartnerOtp = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    const partner = await Partner.findOne({ phone });
    if (!partner) return res.status(400).json({ message: "Partner not found" });
    if (partner.isVerified)
      return res.status(400).json({ message: "Already verified" });

    if (partner.otp !== otp || Date.now() > partner.otpExpires) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    // ✅ Mark as verified
    partner.isVerified = true;
    partner.otp = undefined;
    partner.otpExpires = undefined;
    await partner.save();

    res.json({
      token: generateToken(partner._id, "partner"),
      partner:partner,
      message: "OTP verified successfully. Partner registered .",
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Partner login
exports.loginPartner = async (req, res) => {
  try {
    const { phone, password } = req.body;

    // Check if partner exists by phone
    const partner = await Partner.findOne({ phone });
    if (!partner) {
      return res.status(400).json({ message: "Partner not found" });
    }

    // Compare entered password with hashed password
    const isMatch = await partner.matchPassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // OTP must be verified first
    if (!partner.isVerified) {
      return res.status(401).json({ message: "Please verify your OTP" });
    }

    // Must be approved by Admin
    // if (partner.status !== "Approved") {
    //   return res.status(403).json({ message: "Pending admin approval" });
    // }

    // ✅ Successful login
    res.json({
      message: "Login successful",
      token: generateToken(partner._id, "partner"),
      partner,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// -------------------- FORGOT PASSWORD --------------------
exports.forgotPartnerPassword = async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone)
      return res
        .status(400)
        .json({ message: "phone (phone or unique ID) is required" });

    const partner = await Partner.findOne({ phone });
    if (!partner) return res.status(400).json({ message: "Partner not found" });

    // Generate OTP
    const otp = otpService.generateOtp();
    partner.resetOtp = otp;
    partner.resetOtpExpires = Date.now() + 5 * 60 * 1000; // valid for 5 min
    await partner.save();

    // Send OTP to first contact person phone
    await otpService.sendOtp(partner.phone, otp);

    res.json({ message: "Password reset OTP sent to your registered phone" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// -------------------- RESET PASSWORD --------------------
exports.resetPartnerPassword = async (req, res) => {
  try {
    const { phone, otp, newPassword } = req.body;

    if (!phone || !otp || !newPassword) {
      return res
        .status(400)
        .json({ message: "UserId, OTP, and new password are required" });
    }

    const partner = await Partner.findOne({ phone });
    if (!partner) return res.status(400).json({ message: "Partner not found" });

    if (partner.resetOtp !== otp || Date.now() > partner.resetOtpExpires) {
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
    partner.password = newPassword; // don't hash here

    // Clear reset OTP
    partner.resetOtp = undefined;
    partner.resetOtpExpires = undefined;
    await partner.save();

    res.json({ message: "Password reset successful. You can now log in." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// -------------------- RESEND OTP --------------------

exports.resendPartnerOtp = async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ message: "phone is required" });

    const partner = await Partner.findOne({ phone });
    if (!partner) return res.status(400).json({ message: "Partner not found" });
    if (partner.isVerified)
      return res.status(400).json({ message: "Partner already verified" });

    // Generate new OTP
    const otp = otpService.generateOtp();
    partner.otp = otp;
    partner.otpExpires = Date.now() + 5 * 60 * 1000;
    await partner.save();

    // Send OTP to first contact person phone
    await otpService.sendOtp(partner.phone, otp);

    res.json({ message: "OTP resent successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
