const express = require("express");
const { protect, authorizeRoles } = require("../middlewares/authMiddleware");
const adminController = require("../controllers/adminController");

const router = express.Router();

// Admin login
router.post("/login", adminController.loginAdmin);

// Protected admin routes
router.get( "/partners",protect,authorizeRoles("admin"),adminController.getAllPartners);
router.get(
  "/clubs",
  protect,
  authorizeRoles("admin"),
  adminController.getAllClubs
);

// Approve or Reject clubs
router.put(
  "/clubs/:id/approve",
  protect,
  authorizeRoles("admin"),
  adminController.approveClub
);
router.put(
  "/clubs/:id/reject",
  protect,
  authorizeRoles("admin"),
  adminController.rejectClub
);

// Dashboard summary
router.get(
  "/dashboard/summary",
  protect,
  authorizeRoles("admin"),
  adminController.getDashboardSummary
);

module.exports = router;
