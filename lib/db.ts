import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

global.mongooseCache = cached;

async function connectDB(): Promise<typeof mongoose> {
  const mongodbUri = process.env.MONGODB_URI?.trim();

  if (!mongodbUri) {
    throw new Error("Please add MONGODB_URI in your .env or .env.local file");
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(mongodbUri);
  }

  try {
    cached.conn = await cached.promise;
    console.log("MongoDB Connected Successfully!");
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    console.error("MongoDB Connection Failed:", error);
    throw error;
  }
}

export default connectDB;
