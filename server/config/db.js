import mongoose from 'mongoose';

let dbConnected = false;
let dbMode = 'local-json';

/**
 * Attempts to connect to MongoDB when MONGODB_URI is provided.
 * Falls back cleanly to local JSON persistence if MongoDB is unavailable.
 */
export async function connectDatabase() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    dbConnected = false;
    dbMode = 'local-json';
    console.log('[DB] MONGODB_URI not set. Using Local JSON Persistence Mode (server/data/db.json).');
    return { connected: false, mode: dbMode };
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    dbConnected = true;
    dbMode = 'mongodb';
    console.log(`[DB] Connected to MongoDB: ${uri}`);
    return { connected: true, mode: dbMode };
  } catch (err) {
    dbConnected = false;
    dbMode = 'local-json';
    console.warn(`[DB] MongoDB unavailable (${err.message}). Falling back to Local JSON Persistence Mode.`);
    return { connected: false, mode: dbMode };
  }
}

export function isMongoConnected() {
  return dbConnected && mongoose.connection.readyState === 1;
}

export function getDbMode() {
  return isMongoConnected() ? 'mongodb' : 'local-json';
}
