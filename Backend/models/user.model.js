const mongoose = require("mongoose");

const testProgressSchema = new mongoose.Schema({
  test: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Test",
  },
  testId: {
    type: String,
  },
  status: {
    type: String,
    enum: ["locked", "notComplete", "completed"],
    default: "locked",
  },
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, sparse: true },
  username: { type: String, sparse: true },
  provider: { type: String, enum: ["google", "phone"], default: "google" },
  firebaseUid: { type: String },
  phoneNumber: { type: String },
  password: { type: String },
  isPhotoCaptured: { type: Boolean, default: false },
  graduationLevel: { type: String, default: "B.tech" },
  testProgress: [testProgressSchema],
});

module.exports = mongoose.model("User", userSchema);
