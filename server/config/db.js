const mongoose = require('mongoose');

/**
 * Connect to MongoDB using the URI stored in the environment.
 * The app exits with a non-zero code if the initial connection fails,
 * because the API is unusable without a database.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
