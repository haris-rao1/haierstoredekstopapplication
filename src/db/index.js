import mongoose from 'mongoose';

// Define the async function for connecting to the database
const connectDB = async () => {
  try {
    console.log("running the mongodb");
    await mongoose.connect();
    console.log("MongoDB Connected");
  } catch (error) {
    console.log("MongoDB Connection error", error);
    process.exit(1);
  }
};

export default connectDB;