const mongoose = require("mongoose");

const warningSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  testId: { type: String, required: true },
  type: { type: String, required: true }, // "No Face", "Multiple Faces", "Face Mismatch", "Forbidden Object - cellphone,book"
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Warning", warningSchema);
