const Club = require("../models/Club");

// Create Club
exports.createClub = async (req, res) => {
  try {
    const partnerId = req.user.id;
    console.log(partnerId, "partner");
    const { clubName, clubAddress, location, gstNumber, clubType, facilities } =
      req.body;

    const media =
      req.files?.map((file) => ({
        url: `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${file.key}`,
        type: file.mimetype.startsWith("video") ? "video" : "image",
      })) || [];

    const club = await Club.create({
      partnerId,
      clubName,
      clubAddress,
      location,
      gstNumber,
      clubType,
      facilities,

      media,
    });

    res.status(201).json({
      message: "Club created successfully",
      data: club,
      success: true,
    });
  } catch (err) {
    console.error("Controller error:", err);
    res.status(500).json({ message: err.message, success: false });
  }
};

// Get all clubs (public)
exports.getAllClubs = async (req, res) => {
  try {
    const clubs = await Club.find(); // fetch all clubs

    res.status(200).json({
      message: "All clubs fetched successfully",
      data: clubs,
      success: true,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message, success: false });
  }
};

// Get partner clubs
exports.getPartnerClubs = async (req, res) => {
  try {
    const partnerId = req.user.id;
    const clubs = await Club.find({ partnerId });

    res.status(200).json({
      message: "Clubs fetched successfully",
      data: clubs,
      success: true,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message, success: false });
  }
};

// Update Club (only owner)
exports.updateClub = async (req, res) => {
  try {
    const { id } = req.params;
    const partnerId = req.user.id;

    const club = await Club.findById(id);
    if (!club) {
      return res
        .status(404)
        .json({ message: "Club not found", success: false });
    }

    if (club.partnerId.toString() !== partnerId) {
      return res
        .status(403)
        .json({ message: "Not authorized", success: false });
    }

    // Extract fields from req.body (all will be strings when using FormData)
    let { clubName, gstNumber, clubType, facilities, clubAddress, location } =
      req.body;

    // ✅ Update simple fields
    if (clubName) club.clubName = clubName;
    if (gstNumber) club.gstNumber = gstNumber;
    if (clubType) club.clubType = clubType;

    // ✅ Handle array (facilities)
    if (facilities) {
      try {
        club.facilities = Array.isArray(facilities)
          ? facilities
          : JSON.parse(facilities);
      } catch {
        club.facilities = [facilities]; // fallback if single string
      }
    }

    // ✅ Handle nested objects
    if (clubAddress) {
      club.clubAddress =
        typeof clubAddress === "string" ? JSON.parse(clubAddress) : clubAddress;
    }

    if (location) {
      club.location =
        typeof location === "string" ? JSON.parse(location) : location;
    }

    // ❌ Do not update media in this API
    // req.files will exist but ignored

    await club.save();

    res.json({
      message: "Club updated successfully",
      data: club,
      success: true,
    });
  } catch (err) {
    console.error("Update club error:", err);
    res.status(500).json({ message: err.message, success: false });
  }
};

// Delete Club (only owner)
exports.deleteClub = async (req, res) => {
  try {
    const { id } = req.params;
    const partnerId = req.user.id;

    const club = await Club.findById(id);
    if (!club)
      return res
        .status(404)
        .json({ message: "Club not found", success: false });
    if (club.partnerId.toString() !== partnerId)
      return res
        .status(403)
        .json({
          message: "Not authorized to delete this club",
          success: false,
        });

    await club.deleteOne();
    res.json({ message: "Club deleted successfully", success: true });
  } catch (err) {
    res.status(500).json({ message: err.message, success: false });
  }
};

// Add new media (only owner)
exports.addClubMedia = async (req, res) => {
  try {
    const { id } = req.params;
    const partnerId = req.user.id;

    const club = await Club.findById(id);
    if (!club)
      return res
        .status(404)
        .json({ message: "Club not found", success: false });
    if (club.partnerId.toString() !== partnerId)
      return res
        .status(403)
        .json({ message: "Not authorized to update media", success: false });

    const newMedia = req.files.map((file) => ({
      url: file.location,
      type: file.mimetype.startsWith("video") ? "video" : "image",
    }));

    club.media.push(...newMedia);
    await club.save();

    res.json({
      message: "Media added successfully",
      data: club,
      success: true,
    });
  } catch (err) {
    res.status(500).json({ message: err.message, success: false });
  }
};

// Delete specific media (only owner)
exports.deleteClubMedia = async (req, res) => {
  try {
    const { id, mediaId } = req.params;
    const partnerId = req.user.id;

    const club = await Club.findById(id);
    if (!club)
      return res
        .status(404)
        .json({ message: "Club not found", success: false });
    if (club.partnerId.toString() !== partnerId)
      return res
        .status(403)
        .json({ message: "Not authorized to delete media", success: false });

    club.media = club.media.filter((m) => m._id.toString() !== mediaId);
    await club.save();

    res.json({
      message: "Media deleted successfully",
      data: club,
      success: true,
    });
  } catch (err) {
    res.status(500).json({ message: err.message, success: false });
  }
};
