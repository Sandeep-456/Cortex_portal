const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const admin = require("../config/firebaseAdmin");
const Test = require("../models/tests.model");
const router = express.Router();

const { authenticate } = require("../middleware/auth.middleware");

// Unified validation function (now for login only)
const validateUser = (data) => {
  const errors = {};
  const { phoneNumber, password } = data;

  // Phone number validation
  if (!phoneNumber || !/^\d{10}$/.test(phoneNumber)) {
    errors.phoneNumber = "Phone number must be exactly 10 digits.";
  }

  // Password required check
  if (!password || password.trim() === "") {
    errors.password = "Password is required.";
  }

  return errors;
};

// Google Auth Route
router.post("/google", async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({ message: "No token provided" });
    }

    // Verify token with Firebase
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const { email, name, uid } = decodedToken;

    if (!email) {
      return res.status(400).json({ message: "Email required for Google Sign-In" });
    }

    let user = await User.findOne({ email });
    if (!user) {
      // Find all available tests to initialize test progress
      const allTests = await Test.find({});
      const testProgress = allTests.map((test, index) => ({
        test: test._id,
        testId: test.testId,
        status: index === 0 ? "notComplete" : "locked",
      }));

      user = await User.create({
        name: name || email.split("@")[0],
        email,
        username: email.split("@")[0],
        provider: "google",
        firebaseUid: uid,
        graduationLevel: "B.tech",
        isPhotoCaptured: false,
        testProgress,
      });
    }

    // JWT token with 1-day expiry
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: false, // process.env.NODE_ENV === 'production'
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    res.json({ message: "Login successful" });
  } catch (err) {
    console.error("Google Sign-In Error:", err);
    res.status(401).json({ message: "Invalid or expired token" });
  }
});

// Login Route
router.post("/login", async (req, res) => {
  try {
    const { phoneNumber, password } = req.body;

    const errors = validateUser(req.body); // No type needed for login only
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    const user = await User.findOne({ phoneNumber });
    if (!user)
      return res
        .status(400)
        .json({ message: "User not found, please Sign Up" }); // Keep message for now, but signup is removed

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid password" });

    // JWT token with 1-day expiry
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: false, //process.env.NODE_ENV === 'production',
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    res.json({ message: "Login successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Logout Route
router.post("/logout", authenticate, async (req, res) => {
  try {
    // Reset isPhotoCaptured status
    await User.findOneAndUpdate(
      { _id: req.user.id },
      { isPhotoCaptured: false }
    );

    res.cookie("token", "", {
      httpOnly: true,
      expires: new Date(0), // Expire the cookie immediately
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
    res
      .status(200)
      .json({ message: "Logged out successfully and photo status reset" });
  } catch (error) {
    console.error("Error during logout:", error);
    res
      .status(500)
      .json({ message: "Failed to logout or reset photo status", error });
  }
});

// Get user status
router.get("/status", authenticate, (req, res) => {
  res.json({
    userId: req.user._id,
    userName: req.user.name,
    email: req.user.email,
    phoneNumber: req.user.phoneNumber,
    isPhotoCaptured: req.user.isPhotoCaptured,
    graduationLevel: req.user.graduationLevel,
    testProgress: req.user.testProgress,
  });
});

module.exports = router;
