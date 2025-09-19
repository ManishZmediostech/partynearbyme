const express = require("express");
const {
  registerPartner,
  verifyPartnerOtp,
  loginPartner,
  forgotPartnerPassword,
  resetPartnerPassword,
  resendPartnerOtp,
} = require("../controllers/partnerController");
const router = express.Router();

// @route   POST /api/partners/register
router.post("/register", registerPartner);

// @route   POST /api/partners/login
router.post("/login", loginPartner);

// @route   POST /api/partners/verify-otp
router.post("/verify-otp", verifyPartnerOtp);

// Forgot & Reset Password
router.post("/forgot-password", forgotPartnerPassword);
router.post("/reset-password", resetPartnerPassword);

router.post("/resend-otp", resendPartnerOtp);

module.exports = router;
