const express = require("express");
const { approvePartner, rejectPartner, getAllPartners, loginAdmin } = require("../controllers/adminController");
const { protect, } = require("../middlewares/authMiddleware");

const router = express.Router();

// -------------------- Public --------------------
router.post("/login", loginAdmin);

// -------------------- Protected (Admin Only) --------------------
router.get("/partners", protect, getAllPartners);
router.put("/partners/:id/approve", protect, approvePartner);
router.put("/partners/:id/reject", protect, rejectPartner);

module.exports = router;
