okrequire("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/user.model");
const Result = require("./models/results.model");
const Warning = require("./models/warning.model");
const Test = require("./models/tests.model");

const resetStudent = async () => {
  try {
    await connectDB();

    const targetEmail = process.argv[2];

    if (!targetEmail) {
      console.log("\n❌ Please provide the email of the student to reset as an argument.");
      console.log("Usage: node reset_student.js <student_email>");

      console.log("\n--- List of current registered students ---");
      const users = await User.find({}, "name email username");
      if (users.length === 0) {
        console.log("No students registered yet in the database.");
      } else {
        users.forEach((user, idx) => {
          console.log(`${idx + 1}. Name: ${user.name} | Email: ${user.email} | Username: ${user.username}`);
        });
      }
      process.exit(0);
    }

    // Find the user
    const user = await User.findOne({ email: targetEmail.trim() });
    if (!user) {
      console.error(`❌ Student with email "${targetEmail}" not found.`);
      process.exit(1);
    }

    console.log(`\nFound student: ${user.name} (${user.email})`);
    console.log(`Resetting data...`);

    // 1. Delete test results
    const resultDelete = await Result.deleteMany({ userId: user._id });
    console.log(`- Removed ${resultDelete.deletedCount} exam result records.`);

    // 2. Delete warnings
    const warningDelete = await Warning.deleteMany({ userId: user._id });
    console.log(`- Removed ${warningDelete.deletedCount} proctoring warning records.`);

    // 3. Reset testProgress status
    const allTests = await Test.find({});
    const resetProgress = allTests.map((test, index) => ({
      test: test._id,
      testId: test.testId,
      status: index === 0 ? "notComplete" : "locked",
    }));

    user.testProgress = resetProgress;
    user.isPhotoCaptured = false; // Allow recapturing profile photo

    await user.save();
    console.log(`- Reset user profile photo capture state and test progress tracker.`);

    console.log(`\n🎉 Success! Student "${user.name}" has been reset to a completely fresh state.`);
    process.exit(0);
  } catch (error) {
    console.error("Error resetting student:", error);
    process.exit(1);
  }
};

resetStudent();
