const Partner = require("../models/Partner");
const Admin = require("../models/Admin");
const Club = require("../models/Club"); // <-- import Club model
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");

// ==========================
// Admin Login
// ==========================
exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res
        .status(400)
        .json({ message: "Admin not found", success: false });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ message: "Invalid credentials", success: false });
    }

    const token = generateToken(admin._id, "admin");

    res.status(200).json({
      message: "Login successful",
      token,
      admin,
      success: true,
    });
  } catch (err) {
    res.status(500).json({ error: err.message, success: false });
  }
};

// Get All Partners
exports.getAllPartners = async (req, res) => {
  try {
    const partners = await Partner.find();
    res.status(200).json({
      message: "All partners fetched successfully",
      data: partners,
      success: true,
    });
  } catch (err) {
    res.status(500).json({ error: err.message, success: false });
  }
};

// Get All Clubs (Admin)
exports.getAllClubs = async (req, res) => {
  try {
    const clubs = await Club.find().populate("partnerId", "name email"); // get partner details too

    res.status(200).json({
      message: "All clubs fetched successfully",
      data: clubs,
      success: true,
    });
  } catch (err) {
    res.status(500).json({ error: err.message, success: false });
  }
};

// Approve a Club
exports.approveClub = async (req, res) => {
  try {
    const { id } = req.params;

    const club = await Club.findById(id);
    if (!club) {
      return res
        .status(404)
        .json({ message: "Club not found", success: false });
    }

    club.status = "approved";
    await club.save();

    res.status(200).json({
      message: "Club approved successfully",
      data: club,
      success: true,
    });
  } catch (err) {
    res.status(500).json({ error: err.message, success: false });
  }
};

// Reject a Club
exports.rejectClub = async (req, res) => {
  try {
    const { id } = req.params;

    const club = await Club.findById(id);
    if (!club) {
      return res
        .status(404)
        .json({ message: "Club not found", success: false });
    }

    club.status = "rejected";
    await club.save();

    res.status(200).json({
      message: "Club rejected successfully",
      data: club,
      success: true,
    });
  } catch (err) {
    res.status(500).json({ error: err.message, success: false });
  }
};

// Admin Dashboard Summary
exports.getDashboardSummary = async (req, res) => {
  try {
    // Get counts for partners and clubs
    const totalPartners = await Partner.countDocuments();
    const totalClubs = await Club.countDocuments();
    const approvedClubs = await Club.countDocuments({ status: "approved" });
    const pendingClubs = await Club.countDocuments({ status: "pending" });
    const rejectedClubs = await Club.countDocuments({ status: "rejected" });

    res.status(200).json({
      message: "Dashboard summary fetched successfully",
      success: true,
      data: {
        totalPartners,
        totalClubs,
        approvedClubs,
        pendingClubs,
        rejectedClubs,
      },
    });
  } catch (err) {
    console.error("Dashboard summary error:", err);
    res.status(500).json({
      success: false,
      message: "Error fetching dashboard summary",
      error: err.message,
    });
  }
};
