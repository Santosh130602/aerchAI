import { config } from "dotenv";
import mongoose from "mongoose";

config();

export const connectDatabase = async () => {
  try {
    const uri = process.env.mongoURI;

    if (!uri) {
      throw new Error("❌ MONGO_URI is missing in .env file");
    }

    await mongoose.connect(uri);

    console.log(" MongoDB connected successfully");
  } catch (error) {
    console.error(" MongoDB connection error:", error);
    process.exit(1);
  }
};

mongoose.connection.on("disconnected", () => {
  console.log(" MongoDB disconnected");
});

mongoose.connection.on("error", (error) => {
  console.error(" MongoDB error:", error);
});
