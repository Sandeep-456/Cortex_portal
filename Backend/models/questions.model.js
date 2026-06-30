const mongoose = require("mongoose");

const QuestionSchema = new mongoose.Schema({
  subject: { type: String, required: true, index: true }, // e.g., "math-1"
  text: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctAnswer: { type: String, required: true }, // Store the correct option text
});

// Mongoose automatically pluralizes 'Question' to 'questions'
module.exports = mongoose.model("Question", QuestionSchema);
