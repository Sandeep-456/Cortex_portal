const express = require("express");
const connectDB = require("./config/db");
const cors = require("cors");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");

// Load environment variables early for serverless context
dotenv.config();

// Initialize Express app
const app = express();

// Database connection (outside handler for reuse in warm invocations)
// The connectDB function itself handles caching
connectDB();

// Init Middleware
const allowedOrigins = [
  "http://localhost:5173",
  "https://aspire-assmt-portal-frontend.vercel.app",
  "https://assessment.aspirenext.in",
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg =
        "The CORS policy for this site does not allow access from the specified Origin.";
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
  credentials: true,
};
app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ limit: "5mb", extended: true }));

// Define Routes
app.use("/api", require("./routes/api.routes"));

// Test route - remove or adapt for serverless
app.get("/", (req, res) => res.send("API Running"));

// Auth Routes
const authRoutes = require("./routes/auth.routes");
app.use("/api/auth", authRoutes);

// Photo Storage Routes
const photoRoutes = require("./routes/userPhoto.routes");
app.use("/api/user", photoRoutes);
app.use("/api/admin", photoRoutes); // Assuming admin also uses userPhoto routes

// Test Monitor Routes
const monitorRoutes = require("./routes/testMonitor.routes");
app.use("/api/test", monitorRoutes);

// Export the Express app as a Vercel serverless function handler
// This replaces app.listen()
// For local development, we manually start the server.
// This block will not run on Vercel, as Vercel manages the server lifecycle.
if (!process.env.VERCEL_ENV) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () =>
    console.log(`✅ Server is running on http://localhost:${PORT}`)
  );
}

// Export the app for Vercel
module.exports = app;
