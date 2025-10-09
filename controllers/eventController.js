// controllers/eventController.js
const Event = require("../models/Events");
const Table = require("../models/Table");
const Partner = require("../models/Partner");

// ✅ Create Event
exports.createEvent = async (req, res) => {
  try {
    const partnerId = req.user.id;
    const partner = await Partner.findById(partnerId);

    if (!partner) {
      return res
        .status(403)
        .json({ message: "Only partners can create events  " });
    }

    const {
      eventName,
      dateTime,
      artistName,
      eventType,
      withoutTable,
      withTable,
      description,
      tables,
    } = req.body;

    // Validation
    if (!eventName || eventName.length > 100) {
      return res
        .status(400)
        .json({ message: "Event name is required and max 100 chars" });
    }
    if (!dateTime || new Date(dateTime) <= new Date()) {
      return res
        .status(400)
        .json({ message: "Date & Time must be in the future" });
    }

    // Save Event
    const event = await Event.create({
      partner: partnerId,
      eventName,
      dateTime,
      artistName,
      eventType,
      withoutTable,
      withTable,
      description,
    });

    // Save Tables if provided
    if (tables && tables.length > 0) {
      const tableDocs = tables.map((t) => ({
        event: event._id,
        name: t.name,
        seatCapacity: t.seatCapacity,
        price: t.price,
        availability: t.availability ?? true,
      }));
      await Table.insertMany(tableDocs);
    }

    res.status(201).json({ message: "Event created successfully", event });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Get All Events (Public)
exports.getAllEvents = async (req, res) => {
  try {
    const events = await Event.find().populate("partner", "clubName ownerName");
    res.json({
      data:events,
      total: events.length,
      success:true

    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Get Single Event
exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate(
      "partner",
      "clubName ownerName"
    );
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({data:event ,success:true,message:"Event fetched successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Update Event (Only owner partner)
exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (event.partner.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "You can only update your own events" });
    }

    Object.assign(event, req.body); // update only provided fields
    await event.save();

    res.json({ message: "Event updated successfully", event });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Delete Event (Only owner partner)
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (event.partner.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "You can only delete your own events" });
    }

    await Table.deleteMany({ event: event._id });
    await event.deleteOne(); // ✅ modern replacement

    res.json({ message: "Event deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ✅ Get Events by Partner (Dashboard)
exports.getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ partner: req.user.id });
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
