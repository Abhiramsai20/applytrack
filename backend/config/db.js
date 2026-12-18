const mongoose = require('mongoose');

/**
 * Connects the backend to MongoDB using Mongoose.
 * Expects MONGODB_URI to be defined in backend/.env.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error(
      'MONGODB_URI is missing. Copy backend/.env.example to backend/.env and add your MongoDB Atlas connection string.'
    );
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    // Log only the host name, never the full URI (which contains username/password).
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;
