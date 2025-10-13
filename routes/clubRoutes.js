const express = require("express");
const { protect, authorizeRoles } = require("../middlewares/authMiddleware");
const upload = require("../services/s3Service");
const clubController = require("../controllers/clubController");

const router = express.Router();

// Partner-only routes
// router.post("/", protect, upload.array("media", 10), clubController.createClub);
router.post(
  "/",
  protect,
  authorizeRoles("partner"),
  (req, res, next) => {
    upload.array("media", 10)(req, res, function (err) {
      if (err) {
        console.error("Multer error:", err);
        return res.status(400).json({ message: err.message });
      }
      next();
    });
  },
  clubController.createClub
);

// router.put(
//   "/:id",
//   protect,
//   authorizeRoles("partner"),
//   clubController.updateClub

// );

router.put(
  "/:id",
  protect,
  authorizeRoles("partner"),
  upload.array("media"),
  clubController.updateClub
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("partner"),
  clubController.deleteClub
);

router.post(
  "/:id/media",
  protect,
  authorizeRoles("partner"),
  upload.array("media", 10),
  clubController.addClubMedia
);
router.delete(
  "/:id/media/:mediaId",
  protect,
  authorizeRoles("partner"),
  clubController.deleteClubMedia
);

// Get all clubs for the logged-in partner
router.get(
  "/",
  protect,
  authorizeRoles("partner"),
  clubController.getPartnerClubs
);

// Public route: Get all clubs
router.get("/all", clubController.getAllClubs);

module.exports = router;
