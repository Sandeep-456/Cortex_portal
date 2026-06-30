const mongoose = require("mongoose");

const AnswerSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  selectedAnswer: { type: String, required: true },
  correctAnswer: { type: String, required: true },
  isCorrect: { type: Boolean, required: true },
});

const ResultSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  testId: { type: String, required: true },
  testTitle: { type: String, required: true },
  score: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  answers: [AnswerSchema], // An array of the user's answers
  submittedAt: { type: Date, default: Date.now },
});

// Mongoose automatically pluralizes 'Result' to 'results'
module.exports = mongoose.model("Result", ResultSchema);
