require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Test = require("./models/tests.model");
const Question = require("./models/questions.model");
const Result = require("./models/results.model");

// --- Your Data ---
const TEST_DATA = [
  {
    testId: "math-1",
    title: "Mathematics",
    description: "Evaluate your skills in algebra, calculus, and geometry.",
    applicableTo: ["B.tech"],
    questionCount: 30,
    durationMinutes: 60,
  },
  {
    testId: "phy-1",
    title: "Physics",
    description:
      "Test your knowledge of mechanics, electricity, and thermodynamics.",
    applicableTo: ["B.tech"],
    questionCount: 30,
    durationMinutes: 60,
  },
  {
    testId: "chem-1",
    title: "Chemistry",
    description:
      "Covering organic, inorganic, and physical chemistry concepts.",
    applicableTo: ["B.tech"],
    questionCount: 30,
    durationMinutes: 60,
  },
];

// --- Start: MATH_QUESTIONS ---
const MATH_QUESTIONS = [
  // Algebra
  {
    subject: "math-1",
    text: "What is the solution for x in the equation 2x + 5 = 15?",
    options: ["x = 5", "x = 10", "x = 7.5", "x = 2.5"],
    correctAnswer: "x = 5",
  },
  {
    subject: "math-1",
    text: "Factor the quadratic expression: x² + 5x + 6",
    options: ["(x+2)(x+3)", "(x+1)(x+6)", "(x-2)(x-3)", "(x+5)(x+1)"],
    correctAnswer: "(x+2)(x+3)",
  },
  {
    subject: "math-1",
    text: "What is the value of 5! (5 factorial)?",
    options: ["25", "120", "60", "15"],
    correctAnswer: "120",
  },
  {
    subject: "math-1",
    text: "Simplify the expression: (3x²y)(2xy³)",
    options: ["6x³y⁴", "5x³y⁴", "6x²y³", "5x²y³"],
    correctAnswer: "6x³y⁴",
  },
  {
    subject: "math-1",
    text: "What is the slope of the line y = 3x - 2?",
    options: ["3", "-2", "2", "1/3"],
    correctAnswer: "3",
  },
  {
    subject: "math-1",
    text: "What is the area of a circle with a radius of 5 units?",
    options: ["10π sq. units", "25 sq. units", "25π sq. units", "5π sq. units"],
    correctAnswer: "25π sq. units",
  },
  {
    subject: "math-1",
    text: "What is the sum of the interior angles of a triangle?",
    options: ["90°", "180°", "360°", "270°"],
    correctAnswer: "180°",
  },
  {
    subject: "math-1",
    text: "What is the Pythagorean theorem for a right-angled triangle?",
    options: ["a² + b² = c²", "a + b = c", "a² - b² = c²", "a + b + c = 180"],
    correctAnswer: "a² + b² = c²",
  },
  {
    subject: "math-1",
    text: "What is the perimeter of a rectangle with length 8 and width 4?",
    options: ["12", "32", "16", "24"],
    correctAnswer: "24",
  },
  {
    subject: "math-1",
    text: "What is the volume of a cube with a side length of 3 units?",
    options: [
      "9 cubic units",
      "18 cubic units",
      "27 cubic units",
      "12 cubic units",
    ],
    correctAnswer: "27 cubic units",
  },
  {
    subject: "math-1",
    text: "What is the derivative of x² with respect to x?",
    options: ["2x", "x³/3", "x", "2"],
    correctAnswer: "2x",
  },
  {
    subject: "math-1",
    text: "What is the integral of 1/x dx?",
    options: ["ln|x| + C", "1 + C", "-1/x² + C", "x + C"],
    correctAnswer: "ln|x| + C",
  },
  {
    subject: "math-1",
    text: "What is the limit of (x² - 1) / (x - 1) as x approaches 1?",
    options: ["0", "1", "2", "Undefined"],
    correctAnswer: "2",
  },
  {
    subject: "math-1",
    text: "What is the derivative of sin(x)?",
    options: ["cos(x)", "-sin(x)", "-cos(x)", "tan(x)"],
    correctAnswer: "cos(x)",
  },
  {
    subject: "math-1",
    text: "What is the chain rule used for?",
    options: [
      "Integrating products",
      "Finding limits",
      "Differentiating composite functions",
      "Finding area",
    ],
    correctAnswer: "Differentiating composite functions",
  },
  {
    subject: "math-1",
    text: "What is the value of sin(90°)?",
    options: ["0", "1", "0.5", "-1"],
    correctAnswer: "1",
  },
  {
    subject: "math-1",
    text: "What is the identity: sin²(θ) + cos²(θ)?",
    options: ["1", "0", "tan²(θ)", "2"],
    correctAnswer: "1",
  },
  {
    subject: "math-1",
    text: "What is tan(45°)?",
    options: ["0", "0.5", "1", "√2"],
    correctAnswer: "1",
  },
  {
    subject: "math-1",
    text: "What is the reciprocal of cosine?",
    options: ["Sine", "Cosecant", "Tangent", "Secant"],
    correctAnswer: "Secant",
  },
  {
    subject: "math-1",
    text: "In a right triangle, what is the 'opposite' side divided by the 'hypotenuse'?",
    options: ["Sine", "Cosine", "Tangent", "Cotangent"],
    correctAnswer: "Sine",
  },
  {
    subject: "math-1",
    text: "What is the probability of flipping a coin and getting heads?",
    options: ["0", "1", "0.5", "0.25"],
    correctAnswer: "0.5",
  },
  {
    subject: "math-1",
    text: "What is the 'mean' of a data set?",
    options: [
      "The middle value",
      "The most frequent value",
      "The average value",
      "The range",
    ],
    correctAnswer: "The average value",
  },
  {
    subject: "math-1",
    text: "What is the 'mode' of the set {1, 2, 2, 3, 4}?",
    options: ["1", "2", "3", "2.4"],
    correctAnswer: "2",
  },
  {
    subject: "math-1",
    text: "What is the probability of rolling a 6 on a standard six-sided die?",
    options: ["1/6", "1/3", "1/2", "1"],
    correctAnswer: "1/6",
  },
  {
    subject: "math-1",
    text: "What is 5C2 (combinations of 5 items taken 2 at a time)?",
    options: ["10", "20", "2.5", "15"],
    correctAnswer: "10",
  },
  {
    subject: "math-1",
    text: "What is the value of π (pi) approximately?",
    options: ["3.14159", "2.71828", "1.61803", "4.14159"],
    correctAnswer: "3.14159",
  },
  {
    subject: "math-1",
    text: "What is 'i' (the imaginary unit)?",
    options: ["√-1", "√1", "-1", "√2"],
    correctAnswer: "√-1",
  },
  {
    subject: "math-1",
    text: "What is the value of 0⁰?",
    options: ["0", "1", "Undefined", "Infinity"],
    correctAnswer: "1",
  },
  {
    subject: "math-1",
    text: "What is the 10th term of the arithmetic sequence 2, 5, 8, ...?",
    options: ["29", "31", "27", "33"],
    correctAnswer: "29",
  },
  {
    subject: "math-1",
    text: "What is log₁₀(100)?",
    options: ["1", "2", "10", "100"],
    correctAnswer: "2",
  },
];
// --- End: MATH_QUESTIONS ---

// --- Start: PHYSICS_QUESTIONS ---
const PHYSICS_QUESTIONS = [
  {
    subject: "phy-1",
    text: "What is Newton's First Law of Motion also known as?",
    options: [
      "Law of Inertia",
      "Law of Acceleration",
      "Law of Action-Reaction",
      "Law of Gravity",
    ],
    correctAnswer: "Law of Inertia",
  },
  {
    subject: "phy-1",
    text: "What is the formula for kinetic energy?",
    options: ["KE = mv", "KE = 1/2 mv²", "KE = mgh", "KE = Fd"],
    correctAnswer: "KE = 1/2 mv²",
  },
  {
    subject: "phy-1",
    text: "What is the unit of force?",
    options: ["Joule", "Watt", "Newton", "Pascal"],
    correctAnswer: "Newton",
  },
  {
    subject: "phy-1",
    text: "What is the formula for momentum?",
    options: ["p = mv", "p = F/t", "p = 1/2 mv²", "p = ma"],
    correctAnswer: "p = mv",
  },
  {
    subject: "phy-1",
    text: "What is the acceleration due to gravity on Earth (approx.)?",
    options: ["9.8 m/s²", "5.5 m/s²", "1.6 m/s²", "12 m/s²"],
    correctAnswer: "9.8 m/s²",
  },
  {
    subject: "phy-1",
    text: "What does Ohm's Law state?",
    options: ["V = IR", "P = IV", "F = qE", "V = kQ/r"],
    correctAnswer: "V = IR",
  },
  {
    subject: "phy-1",
    text: "What is the unit of electric current?",
    options: ["Volt", "Ohm", "Watt", "Ampere"],
    correctAnswer: "Ampere",
  },
  {
    subject: "phy-1",
    text: "Like charges _______ and opposite charges _______.",
    options: [
      "attract, repel",
      "repel, attract",
      "repel, repel",
      "attract, attract",
    ],
    correctAnswer: "repel, attract",
  },
  {
    subject: "phy-1",
    text: "What is the unit of electrical resistance?",
    options: ["Ohm", "Farad", "Henry", "Tesla"],
    correctAnswer: "Ohm",
  },
  {
    subject: "phy-1",
    text: "What particle carries a negative electric charge?",
    options: ["Proton", "Neutron", "Electron", "Positron"],
    correctAnswer: "Electron",
  },
  {
    subject: "phy-1",
    text: "What is the phenomenon where light bends as it passes from one medium to another?",
    options: ["Reflection", "Refraction", "Diffraction", "Interference"],
    correctAnswer: "Refraction",
  },
  {
    subject: "phy-1",
    text: "What type of lens corrects nearsightedness (myopia)?",
    options: [
      "Concave lens",
      "Convex lens",
      "Plano-convex lens",
      "Bifocal lens",
    ],
    correctAnswer: "Concave lens",
  },
  {
    subject: "phy-1",
    text: "What is the unit of frequency?",
    options: ["Hertz (Hz)", "Decibel (dB)", "Meter (m)", "Second (s)"],
    correctAnswer: "Hertz (Hz)",
  },
  {
    subject: "phy-1",
    text: "Sound waves are an example of what type of wave?",
    options: [
      "Transverse wave",
      "Longitudinal wave",
      "Electromagnetic wave",
      "Surface wave",
    ],
    correctAnswer: "Longitudinal wave",
  },
  {
    subject: "phy-1",
    text: "What is the speed of light in a vacuum (approx.)?",
    options: ["300,000 km/s", "150,000 km/s", "3,000 km/s", "30,000 km/s"],
    correctAnswer: "300,000 km/s",
  },
  {
    subject: "phy-1",
    text: "What is the First Law of Thermodynamics related to?",
    options: [
      "Conservation of Energy",
      "Entropy",
      "Absolute Zero",
      "Heat Transfer",
    ],
    correctAnswer: "Conservation of Energy",
  },
  {
    subject: "phy-1",
    text: "What is the process of heat transfer through direct contact?",
    options: ["Conduction", "Convection", "Radiation", "Evaporation"],
    correctAnswer: "Conduction",
  },
  {
    subject: "phy-1",
    text: "What is 'Absolute Zero' on the Kelvin scale?",
    options: ["0 K", "100 K", "273 K", "-273 K"],
    correctAnswer: "0 K",
  },
  {
    subject: "phy-1",
    text: "What is entropy a measure of?",
    options: [
      "Disorder or randomness",
      "Temperature",
      "Pressure",
      "Heat energy",
    ],
    correctAnswer: "Disorder or randomness",
  },
  {
    subject: "phy-1",
    text: "What is the phase transition from a solid directly to a gas?",
    options: ["Sublimation", "Evaporation", "Deposition", "Melting"],
    correctAnswer: "Sublimation",
  },
  {
    subject: "phy-1",
    text: "Who proposed the theory of relativity?",
    options: [
      "Isaac Newton",
      "Albert Einstein",
      "Galileo Galilei",
      "Niels Bohr",
    ],
    correctAnswer: "Albert Einstein",
  },
  {
    subject: "phy-1",
    text: "What does E=mc² represent?",
    options: [
      "Mass-energy equivalence",
      "Kinetic energy",
      "Potential energy",
      "Ohm's Law",
    ],
    correctAnswer: "Mass-energy equivalence",
  },
  {
    subject: "phy-1",
    text: "What is the smallest packet of light called?",
    options: ["Electron", "Proton", "Photon", "Quark"],
    correctAnswer: "Photon",
  },
  {
    subject: "phy-1",
    text: "What type of radiation is composed of 2 protons and 2 neutrons?",
    options: [
      "Alpha radiation",
      "Beta radiation",
      "Gamma radiation",
      "X-radiation",
    ],
    correctAnswer: "Alpha radiation",
  },
  {
    subject: "phy-1",
    text: "What does 'quantum' mean in quantum mechanics?",
    options: [
      "A continuous amount",
      "A discrete quantity",
      "A wave",
      "A particle",
    ],
    correctAnswer: "A discrete quantity",
  },
  {
    subject: "phy-1",
    text: "What is the unit of power?",
    options: ["Joule", "Watt", "Newton", "Volt"],
    correctAnswer: "Watt",
  },
  {
    subject: "phy-1",
    text: "What force keeps planets in orbit around the sun?",
    options: ["Gravity", "Electromagnetism", "Strong nuclear force", "Tension"],
    correctAnswer: "Gravity",
  },
  {
    subject: "phy-1",
    text: "What is the formula for density?",
    options: [
      "Density = Mass / Volume",
      "Density = Volume / Mass",
      "Density = Mass * Volume",
      "Density = Force / Area",
    ],
    correctAnswer: "Density = Mass / Volume",
  },
  {
    subject: "phy-1",
    text: "What is the SI unit of time?",
    options: ["Minute", "Hour", "Second", "Millisecond"],
    correctAnswer: "Second",
  },
  {
    subject: "phy-1",
    text: "What is the unit of pressure?",
    options: ["Pascal", "Newton", "Joule", "Ohm"],
    correctAnswer: "Pascal",
  },
];
// --- End: PHYSICS_QUESTIONS ---

// --- Start: CHEMISTRY_QUESTIONS ---
const CHEMISTRY_QUESTIONS = [
  {
    subject: "chem-1",
    text: "What is the chemical symbol for Potassium?",
    options: ["P", "Po", "Pu", "K"],
    correctAnswer: "K",
  },
  {
    subject: "chem-1",
    text: "What is the atomic number of an element equal to?",
    options: [
      "Number of neutrons",
      "Number of protons",
      "Number of protons + neutrons",
      "Number of electrons",
    ],
    correctAnswer: "Number of protons",
  },
  {
    subject: "chem-1",
    text: "What is the particle with no charge in an atom's nucleus?",
    options: ["Proton", "Electron", "Neutron", "Photon"],
    correctAnswer: "Neutron",
  },
  {
    subject: "chem-1",
    text: "What is an isotope?",
    options: [
      "Atoms with same protons, different neutrons",
      "Atoms with same neutrons, different protons",
      "Atoms with different protons and neutrons",
      "A charged atom",
    ],
    correctAnswer: "Atoms with same protons, different neutrons",
  },
  {
    subject: "chem-1",
    text: "What is the mass number of an atom?",
    options: [
      "Protons + Neutrons",
      "Protons + Electrons",
      "Only Protons",
      "Only Neutrons",
    ],
    correctAnswer: "Protons + Neutrons",
  },
  {
    subject: "chem-1",
    text: "The elements in Group 18 are known as what?",
    options: [
      "Alkali Metals",
      "Halogens",
      "Noble Gases",
      "Alkaline Earth Metals",
    ],
    correctAnswer: "Noble Gases",
  },
  {
    subject: "chem-1",
    text: "What type of bond is formed when electrons are transferred?",
    options: ["Ionic bond", "Covalent bond", "Metallic bond", "Hydrogen bond"],
    correctAnswer: "Ionic bond",
  },
  {
    subject: "chem-1",
    text: "What type of bond is formed when electrons are shared?",
    options: ["Ionic bond", "Covalent bond", "Metallic bond", "James Bond"],
    correctAnswer: "Covalent bond",
  },
  {
    subject: "chem-1",
    text: "What is the chemical formula for table salt?",
    options: ["H₂O", "CO₂", "NaCl", "C₆H₁₂O₆"],
    correctAnswer: "NaCl",
  },
  {
    subject: "chem-1",
    text: "What is electronegativity?",
    options: [
      "The measure of an atom's ability to attract electrons",
      "The charge of the nucleus",
      "The size of an atom",
      "The energy required to remove an electron",
    ],
    correctAnswer: "The measure of an atom's ability to attract electrons",
  },
  {
    subject: "chem-1",
    text: "What is the chemical formula for water?",
    options: ["H₂O₂", "CO₂", "H₂O", "HO₂"],
    correctAnswer: "H₂O",
  },
  {
    subject: "chem-1",
    text: "What is a substance with a pH of 3 considered?",
    options: ["Acidic", "Basic (Alkaline)", "Neutral", "A salt"],
    correctAnswer: "Acidic",
  },
  {
    subject: "chem-1",
    text: "What is a substance with a pH of 10 considered?",
    options: ["Acidic", "Basic (Alkaline)", "Neutral", "A buffer"],
    correctAnswer: "Basic (Alkaline)",
  },
  {
    subject: "chem-1",
    text: "What is the pH of a neutral substance?",
    options: ["0", "7", "14", "1"],
    correctAnswer: "7",
  },
  {
    subject: "chem-1",
    text: "What is a 'catalyst'?",
    options: [
      "A product of a reaction",
      "A reactant that is used up",
      "A substance that speeds up a reaction",
      "A substance that stops a reaction",
    ],
    correctAnswer: "A substance that speeds up a reaction",
  },
  {
    subject: "chem-1",
    text: "Organic chemistry is the study of compounds containing which element?",
    options: ["Carbon", "Oxygen", "Nitrogen", "Silicon"],
    correctAnswer: "Carbon",
  },
  {
    subject: "chem-1",
    text: "What is the simplest alkane?",
    options: ["Ethane", "Propane", "Methane", "Butane"],
    correctAnswer: "Methane",
  },
  {
    subject: "chem-1",
    text: "What is the chemical formula for glucose?",
    options: ["C₆H₁₂O₆", "C₂H₅OH", "CH₄", "CO₂"],
    correctAnswer: "C₆H₁₂O₆",
  },
  {
    subject: "chem-1",
    text: "What functional group defines an alcohol?",
    options: [
      "-COOH (Carboxyl)",
      "-OH (Hydroxyl)",
      "-NH₂ (Amino)",
      "-C=O (Carbonyl)",
    ],
    correctAnswer: "-OH (Hydroxyl)",
  },
  {
    subject: "chem-1",
    text: "What are polymers?",
    options: [
      "Small, simple molecules",
      "Large molecules made of repeating subunits",
      "Gases at room temperature",
      "Metal alloys",
    ],
    correctAnswer: "Large molecules made of repeating subunits",
  },
  {
    subject: "chem-1",
    text: "What is Avogadro's number (approx.)?",
    options: ["6.022 x 10²³", "3.14 x 10¹⁰", "9.8 x 10⁶", "1.602 x 10⁻¹⁹"],
    correctAnswer: "6.022 x 10²³",
  },
  {
    subject: "chem-1",
    text: "What is a 'mole' in chemistry?",
    options: [
      "A small, furry animal",
      "A unit of mass",
      "A specific number of particles (Avogadro's number)",
      "A measure of concentration",
    ],
    correctAnswer: "A specific number of particles (Avogadro's number)",
  },
  {
    subject: "chem-1",
    text: "What does 'exothermic' mean?",
    options: [
      "A reaction that absorbs heat",
      "A reaction that releases heat",
      "A reaction that requires light",
      "A reaction that forms a solid",
    ],
    correctAnswer: "A reaction that releases heat",
  },
  {
    subject: "chem-1",
    text: "What does 'endothermic' mean?",
    options: [
      "A reaction that absorbs heat",
      "A reaction that releases heat",
      "A reaction that is spontaneous",
      "A reaction that produces a gas",
    ],
    correctAnswer: "A reaction that absorbs heat",
  },
  {
    subject: "chem-1",
    text: "What is the law of conservation of mass?",
    options: [
      "Mass is created in a reaction",
      "Mass is destroyed in a reaction",
      "Mass is neither created nor destroyed",
      "Mass is converted to energy",
    ],
    correctAnswer: "Mass is neither created nor destroyed",
  },
  {
    subject: "chem-1",
    text: "What is the universal solvent?",
    options: ["Alcohol", "Water", "Acid", "Oil"],
    correctAnswer: "Water",
  },
  {
    subject: "chem-1",
    text: "What is the process of a liquid turning into a gas?",
    options: [
      "Evaporation / Boiling",
      "Condensation",
      "Freezing",
      "Sublimation",
    ],
    correctAnswer: "Evaporation / Boiling",
  },
  {
    subject: "chem-1",
    text: "What is the process of a gas turning into a liquid?",
    options: ["Evaporation", "Condensation", "Melting", "Deposition"],
    correctAnswer: "Condensation",
  },
  {
    subject: "chem-1",
    text: "What is an 'ion'?",
    options: [
      "A neutral atom",
      "A charged atom or molecule",
      "An isotope",
      "A noble gas",
    ],
    correctAnswer: "A charged atom or molecule",
  },
  {
    subject: "chem-1",
    text: "What is a 'cation'?",
    options: [
      "A negatively charged ion",
      "A positively charged ion",
      "A neutral ion",
      "A type of chemical bond",
    ],
    correctAnswer: "A positively charged ion",
  },
];
// --- End: CHEMISTRY_QUESTIONS ---

// --- Seeder Function ---
const importData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Test.deleteMany();
    await Question.deleteMany();
    await Result.deleteMany();

    // Insert new data
    await Test.insertMany(TEST_DATA);
    await Question.insertMany(MATH_QUESTIONS);
    await Question.insertMany(PHYSICS_QUESTIONS);
    await Question.insertMany(CHEMISTRY_QUESTIONS);

    console.log("Data Imported Successfully!");
    process.exit();
  } catch (error) {
    console.error(`Error with data import: ${error}`);
    process.exit(1);
  }
};

// Run the seeder
importData();
