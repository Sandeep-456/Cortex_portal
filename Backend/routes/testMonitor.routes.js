const express = require("express");
const router = express.Router();
const Warning = require("../models/warning.model");
const UserPhoto = require("../models/userPhoto.model");
const { authenticate } = require("../middleware/auth.middleware");

// POST /api/test/warning - store warning
router.post("/warning", authenticate, async (req, res) => {
  const { type, userId, testId } = req.body;

  try {
    // Save warning
    const warning = new Warning({
      userId,
      testId,
      type,
    });
    await warning.save();

    // Count warnings
    const warningCount = await Warning.countDocuments({ userId, testId });

    // If >=5, auto-submit
    let autoSubmit = false;
    if (warningCount >= 5) {
      autoSubmit = true;
      // Here you can implement test auto-submit logic
      // e.g., mark test as submitted in DB
    }

    res.json({ message: "Warning saved", warningCount, autoSubmit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/test/voice-warning - store voice warning
router.post("/voice-warning", authenticate, async (req, res) => {
  const { type, userId, testId } = req.body;

  try {
    const warning = new VoiceWarning({
      userId,
      testId,
      type,
    });
    await warning.save();

    const voiceWarningCount = await VoiceWarning.countDocuments({
      userId,
      testId,
    });

    let autoSubmit = false;
    if (voiceWarningCount >= 20) {
      autoSubmit = true;
      // You can handle auto submission logic here
    }

    res.json({
      message: "Voice warning saved",
      voiceWarningCount,
      autoSubmit,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/test/reference-photo - get reference photo of user
router.get("/reference-photo", authenticate, async (req, res) => {
  try {
    const photo = await UserPhoto.findOne({
      userId: req.user._id,
    }).sort({
      capturedAt: -1,
    });
    if (!photo)
      return res.status(404).json({ message: "Reference photo not found" });
    res.json({ photo: photo.imageData });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
