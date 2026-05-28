const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/hotel_db');
    console.log(`MongoDB Connected (Hotel DB): ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to Hotel MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
