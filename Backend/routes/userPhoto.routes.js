const express = require("express");
const router = express.Router();
const User = require("../models/user.model");
const UserPhoto = require("../models/userPhoto.model");
const {
  authenticate,
} = require("../middleware/auth.middleware");
// const jwt = require("jsonwebtoken");

// POST /api/user/photo
router.post("/photo", authenticate, async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) return res.status(400).json({ message: "Image is required" });

    await UserPhoto.findOneAndUpdate(
      { userId: req.user._id },
      { imageData: image, capturedAt: new Date() },
      { upsert: true, new: true }
    );

    await User.findOneAndUpdate(
      { _id: req.user._id },
      { isPhotoCaptured: true }
    );

    res.json({ message: "Photo saved successfully and user status updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/admin/photos - fetch all user photos
router.get("/photos", async (req, res) => {
  try {
    // Optional: check if user is admin
    // if (!req.user.isAdmin) {
    //   return res.status(403).json({ message: "Access denied" });
    // }

    const photos = await UserPhoto.find()
      .populate("userId", "name email") // include user info
      .sort({ capturedAt: -1 });

    res.json({ photos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
