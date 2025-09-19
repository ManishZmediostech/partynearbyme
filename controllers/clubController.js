const Club = require("../models/Club");

// Create Club
exports.createClub = async (req, res) => {
  try {
    const partnerId = req.user.id; // From JWT middleware
    const { clubName, clubAddress, location, gstNumber, clubType, facilities } = req.body;

    const media = req.files?.map(file => ({
      url: file.location,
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

    res.status(201).json(club);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update Club (only owner)
exports.updateClub = async (req, res) => {
  try {
    const { id } = req.params;
    const partnerId = req.user.id;

    const club = await Club.findById(id);
    if (!club) return res.status(404).json({ message: "Club not found" });
    if (club.partnerId.toString() !== partnerId)
      return res.status(403).json({ message: "Not authorized to update this club" });

    Object.assign(club, req.body); // merge updates
    await club.save();

    res.json(club);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete Club (only owner)
exports.deleteClub = async (req, res) => {
  try {
    const { id } = req.params;
    const partnerId = req.user.id;

    const club = await Club.findById(id);
    if (!club) return res.status(404).json({ message: "Club not found" });
    if (club.partnerId.toString() !== partnerId)
      return res.status(403).json({ message: "Not authorized to delete this club" });

    await club.deleteOne();
    res.json({ message: "Club deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Add new media (only owner)
exports.addClubMedia = async (req, res) => {
  try {
    const { id } = req.params;
    const partnerId = req.user.id;

    const club = await Club.findById(id);
    if (!club) return res.status(404).json({ message: "Club not found" });
    if (club.partnerId.toString() !== partnerId)
      return res.status(403).json({ message: "Not authorized to update media" });

    const newMedia = req.files.map(file => ({
      url: file.location,
      type: file.mimetype.startsWith("video") ? "video" : "image",
    }));

    club.media.push(...newMedia);
    await club.save();

    res.json({ message: "Media added successfully", club });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete specific media (only owner)
exports.deleteClubMedia = async (req, res) => {
  try {
    const { id, mediaId } = req.params;
    const partnerId = req.user.id;

    const club = await Club.findById(id);
    if (!club) return res.status(404).json({ message: "Club not found" });
    if (club.partnerId.toString() !== partnerId)
      return res.status(403).json({ message: "Not authorized to delete media" });

    club.media = club.media.filter(m => m._id.toString() !== mediaId);
    await club.save();

    res.json({ message: "Media deleted successfully", club });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
