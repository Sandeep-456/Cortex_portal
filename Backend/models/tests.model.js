const mongoose = require("mongoose");

const TestSchema = new mongoose.Schema({
  testId: { type: String, required: true, unique: true }, // e.g., "math-1"
  title: { type: String, required: true },
  description: { type: String },
  applicableTo: [{ type: String, required: true }],
  questionCount: { type: Number, required: true },
  durationMinutes: { type: Number, required: true },
});

// Mongoose automatically pluralizes 'Test' to 'tests' for the collection name
module.exports = mongoose.model("Test", TestSchema);
