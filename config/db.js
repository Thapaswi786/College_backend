const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.error("\n💡 FIXES TO TRY:");
    console.error("   1. Go to MongoDB Atlas → Network Access → Add IP Address → Allow Access from Anywhere (0.0.0.0/0)");
    console.error("   2. Check your MONGO_URI in the .env file is correct");
    console.error("   3. Make sure your Atlas cluster is not paused");
    process.exit(1);
  }
};

module.exports = connectDB;
