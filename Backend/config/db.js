const mongoose = require("mongoose");
// dotenv config should ideally be in server.js or the entry file for serverless
// require("dotenv").config(); // Removed from here, better placed in server.js or vercel.json config

let cachedDb = null; // Variable to hold the cached connection

const connectDB = async () => {
  if (cachedDb && cachedDb.connections[0].readyState === 1) {
    // Check if connection is ready
    // If a connection is already established and ready, reuse it
    console.log("=> Using existing database connection");
    return Promise.resolve(cachedDb);
  }

  // Optional: Ensure URI is defined
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI not found in environment variables");
  }

  // If no connection, establish a new one
  console.log("=> Creating new database connection");
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    cachedDb = conn; // Cache the new connection
    console.log(`MongoDB Connected: ${conn.connections[0].host}`);
    return conn;
  } catch (err) {
    console.error(`MongoDB Connection Error: ${err.message}`);
    // For serverless, it's often better to just rethrow the error
    // rather than calling process.exit(1), as that might prevent the function
    // from trying again on a subsequent invocation.
    throw err;
  }
};

module.exports = connectDB;
