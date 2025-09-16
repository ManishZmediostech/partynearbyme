const Partner = require("../models/Partner");
const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");


exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(400).json({ message: "Admin not found" });

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = generateToken(admin._id, admin.role);

    res.json({
      message: "Admin login successful",
      token,
      admin: { id: admin._id, email: admin.email, role: admin.role },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// Get all partners
exports.getAllPartners = async (req, res) => {
  try {
    const partners = await Partner.find();
    res.json(partners);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Approve partner
exports.approvePartner = async (req, res) => {
  try {
    const partner = await Partner.findById(req.params.id);
    if (!partner) return res.status(404).json({ message: "Partner not found" });

    partner.status = "Approved";
    await partner.save();

    res.json({ message: "Partner approved successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Reject partner
exports.rejectPartner = async (req, res) => {
  try {
    const partner = await Partner.findById(req.params.id);
    if (!partner) return res.status(404).json({ message: "Partner not found" });

    partner.status = "Rejected";
    await partner.save();

    res.json({ message: "Partner rejected successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
