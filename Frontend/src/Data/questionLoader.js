import { MATH_QUESTIONS } from "./mathQuestions";
import { PHYSICS_QUESTIONS } from "./physicsQuestions";
import { CHEMISTRY_QUESTIONS } from "./chemistryQuestions";
// Import your other question sets (Aptitude, Coding, etc.) here
// import { APTITUDE_QUESTIONS } from './aptitudeQuestions';

// Map test IDs (from tests.js) to the question data
const questionSets = {
  "math-1": MATH_QUESTIONS,
  "phy-1": PHYSICS_QUESTIONS,
  "chem-1": CHEMISTRY_QUESTIONS,
  "apt-r": [], // Add aptitude questions here
  "code-1": [], // Add coding questions here
  "verb-1": [], // Add verbal questions here
};

/**
 * Loads the correct question set based on the test ID.
 * @param {string} testId - The ID of the test (e.g., "math-1")
 * @returns {Array|null} - An array of question objects or null if not found.
 */
export const loadQuestions = (testId) => {
  return questionSets[testId] || null;
};
