const mongoose = require("mongoose");

async function connectDB(uri) {
  if (!uri) {
    throw new Error("MONGODB_URI is required to connect to MongoDB.");
  }

  try {
    await mongoose.connect(uri);
  } catch {
    throw new Error("Unable to connect to MongoDB. Check MONGODB_URI and network access.");
  }
  console.log("Connected to MongoDB.");
}

module.exports = connectDB;
