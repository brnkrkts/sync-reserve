import mongoose from "mongoose";

// Reuses an existing connection if available to avoid redundant connections in serverless environments.
export default async function dbConnect() {
  if (mongoose.connection.readyState >= 1) {
    return;
  }

  // Connection string is sourced from Nuxt runtime config, never hardcoded.
  const config = useRuntimeConfig();

  if (!config.mongoUri) {
    console.error("[Database] CRITICAL: MONGO_URI is not defined in runtime config.");
    throw new Error("Missing database connection URI (MONGO_URI).");
  }

  try {
    await mongoose.connect(config.mongoUri as string);
    console.log("[Database] Connected to MongoDB.");
  } catch (error) {
    console.error("[Database] Connection failed:", error);
    throw error; // Fail fast — do not allow the app to run without a database connection.
  }
}