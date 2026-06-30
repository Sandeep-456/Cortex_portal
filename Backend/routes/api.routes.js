const express = require("express");
const router = express.Router();

// Import models using your specified file paths
const Test = require("../models/tests.model");
const Question = require("../models/questions.model");
const Result = require("../models/results.model");
const User = require("../models/user.model"); // Import User model
const { authenticate } = require("../middleware/auth.middleware");

// @route   GET /api/tests
// @desc    Get all available tests for the dashboard
router.get("/tests", authenticate, async (req, res) => {
  try {
    const userLevel = req.user.graduationLevel; // e.g. "B.tech"

    const tests = await Test.find({
      applicableTo: userLevel, // MongoDB matches array containing the value
    });

    res.json(tests);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

// @route   GET /api/questions/:testId
// @desc    Get all questions for a specific test
router.get("/questions/:testId", authenticate, async (req, res) => {
  try {
    const questions = await Question.find({ subject: req.params.testId });
    if (!questions || questions.length === 0) {
      return res.status(404).json({ msg: "Questions not found for this test" });
    }
    // We don't send the correctAnswer to the client
    const questionsForStudent = questions.map((q) => {
      return {
        id: q._id,
        text: q.text,
        options: q.options,
      };
    });
    res.json(questionsForStudent);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

// @route   POST /api/submit
// @desc    Submit a test and save the result
router.post("/submit", authenticate, async (req, res) => {
  const { testId, answers } = req.body;
  const userId = req.user.id;

  try {
    // 1. Get the correct questions *and* test info from the DB
    const correctQuestions = await Question.find({ subject: testId });
    const testInfo = await Test.findOne({ testId: testId });

    if (!correctQuestions || correctQuestions.length === 0 || !testInfo) {
      return res.status(404).json({ msg: "Test not found" });
    }

    // Create a Map for efficient lookup of correct answers
    const questionMap = new Map(
      correctQuestions.map((q) => [q._id.toString(), q])
    );

    let score = 0;
    let detailedAnswers = [];

    // 2. Compare user's answers with correct answers using the questionId
    for (const userAnswer of answers) {
      const question = questionMap.get(userAnswer.questionId);

      if (question) {
        const isCorrect = userAnswer.answer === question.correctAnswer;
        if (isCorrect) {
          score++;
        }
        detailedAnswers.push({
          questionText: question.text,
          selectedAnswer: userAnswer.answer || "Not Answered",
          correctAnswer: question.correctAnswer,
          isCorrect: isCorrect,
        });
      }
    }

    // 3. Create and save the result
    const newResult = new Result({
      userId,
      testId,
      testTitle: testInfo.title,
      score: score,
      totalQuestions: correctQuestions.length,
      answers: detailedAnswers,
    });

    await newResult.save();

    // 4. Update user's test progress
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    const testIndex = user.testProgress.findIndex(
      (progress) => progress.testId === testId
    );

    if (testIndex !== -1) {
      // Mark current test as completed
      user.testProgress[testIndex].status = "completed";

      // Unlock the next test if it exists and is locked
      if (
        testIndex + 1 < user.testProgress.length &&
        user.testProgress[testIndex + 1].status === "locked"
      ) {
        user.testProgress[testIndex + 1].status = "notComplete";
      }
      await user.save();
    }

    // 5. Send back the result
    res.json(newResult);
  } catch (err) {
    console.error(err.message);
    // Send back a more specific error message if it's a validation error
    if (err.name === "ValidationError") {
      return res
        .status(400)
        .json({ message: "Validation Error", error: err.message });
    }
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

router.get("/results", authenticate, async (req, res) => {
  try {
    // For now, it fetches all results.
    // Once you have users, you'll filter this.
    const results = await Result.find({ userId: req.user.id }); // e.g., await Result.find({ userId: req.user.id });
    res.json(results);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

module.exports = router;
