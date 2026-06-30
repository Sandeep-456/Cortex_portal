// Middleware to protect routes based on user status
const User = require("../models/user.model");
const jwt = require("jsonwebtoken");

const authenticate = async (req, res, next) => {
  const token = req.cookies.token; // Retrieve token from cookies
  if (!token) return res.status(401).json({ message: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) return res.status(404).json({ message: "User not found" });

    req.user = user; // Attach user info to request
    next();
  } catch (error) {
    console.error(error);
    res.status(401).json({ message: "Unauthorized" });
  }
};

// Middleware to check photo capture status
const checkPhotoCaptured = (req, res, next) => {
  if (!req.user.isPhotoCaptured) {
    return res.status(403).json({ message: "Photo not captured" });
  }
  next();
};

module.exports = {
  authenticate,
  checkPhotoCaptured,
};
