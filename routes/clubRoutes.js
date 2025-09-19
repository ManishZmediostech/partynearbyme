const express = require("express");
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../services/s3Service");
const clubController = require("../controllers/clubController");

const router = express.Router();

// Partner-only routes
router.post("/", protect, authorize("partner"), upload.array("media", 10), clubController.createClub);
router.put("/:id", protect, authorize("partner"), clubController.updateClub);
router.delete("/:id", protect, authorize("partner"), clubController.deleteClub);

router.post("/:id/media", protect, authorize("partner"), upload.array("media", 10), clubController.addClubMedia);
router.delete("/:id/media/:mediaId", protect, authorize("partner"), clubController.deleteClubMedia);

module.exports = router;
