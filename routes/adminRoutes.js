const express = require("express");
const { approvePartner, rejectPartner, getAllPartners, loginAdmin } = require("../controllers/adminController");
const { protect, authorize,authorizeRoles } = require("../middlewares/authMiddleware");

const router = express.Router();

// -------------------- Public --------------------
router.post("/login", loginAdmin);

// -------------------- Protected (Admin Only) --------------------
router.get("/partners", protect, authorizeRoles("admin"), getAllPartners);
router.put("/partners/:id/approve", protect, authorizeRoles("admin"), approvePartner);
router.put("/partners/:id/reject", protect, authorizeRoles("admin"), rejectPartner);

module.exports = router;
