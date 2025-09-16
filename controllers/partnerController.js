const Partner = require("../models/Partner");
const otpService = require("../services/otpService");
const generateToken = require("../utils/generateToken");

// Register partner
exports.registerPartner = async (req, res) => {
  try {
    const { clubName, ownerName, contactPersons, userId, password, clubAddress, location, gstNumber, clubType, facilities, media } = req.body;

    const existingPartner = await Partner.findOne({ $or: [{ userId }, { gstNumber }] });
    if (existingPartner) return res.status(400).json({ message: "Partner already exists" });

    const partner = await Partner.create({
      clubName,
      ownerName,
      contactPersons,
      userId,
      password,
      clubAddress,
      location,
      gstNumber,
      clubType,
      facilities,
      media,
      status: "Pending",
      isVerified: false,
    });

    // Generate OTP
    const otp = otpService.generateOtp();
    partner.otp = otp;
    partner.otpExpires = Date.now() + 5 * 60 * 1000;
    await partner.save();

    await otpService.sendOtp(contactPersons[0].phone, otp);

    res.status(201).json({ message: "Partner registered. Please verify OTP." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Verify OTP
exports.verifyPartnerOtp = async (req, res) => {
  try {
    const { userId, otp } = req.body;
    const partner = await Partner.findOne({ userId });

    if (!partner) return res.status(400).json({ message: "Partner not found" });
    if (partner.otp !== otp || Date.now() > partner.otpExpires) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    partner.isVerified = true;
    partner.otp = undefined;
    partner.otpExpires = undefined;
    await partner.save();

    res.json({ message: "OTP verified successfully. Awaiting admin approval." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Partner login
exports.loginPartner = async (req, res) => {
  try {
    const { userId, password } = req.body;

    const partner = await Partner.findOne({ userId });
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
    if (partner.status !== "Approved") {
      return res.status(403).json({ message: "Pending admin approval" });
    }

    res.json({
      token: generateToken(partner._id, "partner"),
      partner,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
