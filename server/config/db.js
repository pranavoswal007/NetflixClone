const mongoose = require('mongoose');
const { readDB } = require('../utils/jsonDb');

const connectDB = async () => {
  try {
    // Set a timeout so we don't wait forever if MongoDB isn't running
    const conn = await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 2000 });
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
