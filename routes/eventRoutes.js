// routes/eventRoutes.js
const express = require("express");
const router = express.Router();
const {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getMyEvents,
} = require("../controllers/eventController");
const { protect, authorizeRoles } = require("../middlewares/authMiddleware");

// Public
router.get("/", getAllEvents);
router.get("/:id", getEventById);

// Partner only
router.post("/", protect, authorizeRoles("partner"), createEvent);
router.get("/partner/my-events", protect, authorizeRoles("partner"), getMyEvents);
router.put("/:id", protect, authorizeRoles("partner"), updateEvent);
router.delete("/:id", protect, authorizeRoles("partner"), deleteEvent);

module.exports = router;
