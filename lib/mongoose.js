import mongoose from "mongoose";

let cached = global.mongoose;

if (!cached) {
  // Reuse the same connection state across hot reloads in development.
  cached = global.mongoose = { conn: null, promise: null };
}

export default async function dbConnect() {
  if (cached.conn) {
    return cached.conn;
  }

  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("MONGO_URI is not set");
  }

  if (!cached.promise) {
    // Keep a single in-flight connection promise so concurrent requests share it.
    cached.promise = mongoose.connect(mongoUri, {
      bufferCommands: false,
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
