const express = require("express");
const { approvePartner, rejectPartner, getAllPartners,loginAdmin } = require("../controllers/adminController");
const router = express.Router();


router.post("/login", loginAdmin);
// @route   GET /api/admin/partners
router.get("/partners", getAllPartners);

// @route   PUT /api/admin/partners/:id/approve
router.put("/partners/:id/approve", approvePartner);

// @route   PUT /api/admin/partners/:id/reject
router.put("/partners/:id/reject", rejectPartner);

module.exports = router;
