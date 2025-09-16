const express = require("express");
const { registerPartner, verifyPartnerOtp, loginPartner } = require("../controllers/partnerController");
const router = express.Router();

// @route   POST /api/partners/register
router.post("/register", registerPartner);

// @route   POST /api/partners/login
router.post("/login", loginPartner);

// @route   POST /api/partners/verify-otp
router.post("/verify-otp", verifyPartnerOtp);

module.exports = router;
