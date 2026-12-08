const mongoose = require('mongoose');
const { readDB } = require('../utils/jsonDb');

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;
  const isLocalUri = !mongoUri || mongoUri.includes('localhost') || mongoUri.includes('127.0.0.1');

  if (process.env.VERCEL && isLocalUri) {
    console.log('No remote MONGO_URI configured on Vercel. Using ephemeral JSON fallback.');
    global.dbMode = 'json';
    readDB();
    return;
  }

  try {
    // Set a timeout so we don't wait forever if MongoDB isn't running
    const conn = await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2000 });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    global.dbMode = 'mongo';
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.log('Falling back to local JSON file for data.');
    global.dbMode = 'json';
    readDB(); // Initialize file if not exists
  }
};

module.exports = connectDB;
