const mongoose = require("mongoose");

const userPhotoSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  imageData: { type: String, required: true }, // base64 image
  capturedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("UserPhoto", userPhotoSchema);
