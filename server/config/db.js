import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not defined");
  }
  try {
    await mongoose.connect(process.env.MONGO_URI);
    return;
  } catch (error) {
    if (process.env.NODE_ENV === "production") {
      throw error;
    }
    const mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
  }
};

export default connectDB;
