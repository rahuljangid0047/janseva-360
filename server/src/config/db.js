import mongoose from 'mongoose';
import { initSupabase, isSupabaseActive, isSupabaseStorageActive } from './supabase.js';

let dbMode = 'local-persistent-store';
let dbMessage = 'Running with persistent local JSON datastore';

export function setDatabaseMode(mode, message) {
  dbMode = mode;
  dbMessage = message;
}

export async function connectDatabase() {
  if (process.env.FORCE_LOCAL_STORE === 'true') {
    dbMode = 'local-persistent-store';
    dbMessage = 'Running in Local Demo Persistence mode (FORCE_LOCAL_STORE=true)';
    return { mode: dbMode, message: dbMessage };
  }

  // 1. Prefer Supabase PostgreSQL when configured
  const supaResult = await initSupabase();
  if (supaResult.connected) {
    dbMode = 'supabase';
    dbMessage = supaResult.message;
    return { mode: dbMode, message: dbMessage };
  }

  // 2. Otherwise try MongoDB if MONGO_URI is set
  const uri = process.env.MONGO_URI?.trim();
  if (uri) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 2500 });
      dbMode = 'mongodb';
      dbMessage = 'Connected to MongoDB database';
      return { mode: dbMode, message: dbMessage };
    } catch (err) {
      dbMode = 'local-persistent-store';
      dbMessage = `${supaResult.message}; MongoDB unavailable (${err.message}); using local JSON datastore`;
      return { mode: dbMode, message: dbMessage };
    }
  }

  dbMode = 'local-persistent-store';
  dbMessage = `${supaResult.message}; running in Local Demo Persistence mode`;
  return { mode: dbMode, message: dbMessage };
}

export function getDatabaseStatus() {
  const supabaseConnected = dbMode === 'supabase' && isSupabaseActive();
  const mongoConnected = dbMode === 'mongodb' && mongoose.connection.readyState === 1;
  return {
    mode: dbMode,
    connectedToSupabase: supabaseConnected,
    connectedToMongo: mongoConnected,
    storageMode: isSupabaseStorageActive() ? 'supabase-storage' : 'local-disk',
    message: dbMessage
  };
}
