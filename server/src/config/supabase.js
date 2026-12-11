import { createClient } from '@supabase/supabase-js';
import path from 'node:path';

let supabaseClient = null;
let supabaseReady = false;
let storageReady = false;

export function getSupabaseStorageBucket() {
  return process.env.SUPABASE_STORAGE_BUCKET?.trim() || 'complaint-images';
}

export function getSupabaseClient() {
  return supabaseClient;
}

export function isSupabaseActive() {
  return Boolean(supabaseClient && supabaseReady);
}

export function isSupabaseStorageActive() {
  return Boolean(supabaseClient && supabaseReady && storageReady);
}

export function setSupabaseClient(client, { ready = true, storage = false } = {}) {
  supabaseClient = client;
  supabaseReady = ready;
  storageReady = storage;
}

export async function initSupabase() {
  if (process.env.FORCE_LOCAL_STORE === 'true') {
    supabaseClient = null;
    supabaseReady = false;
    storageReady = false;
    return { connected: false, message: 'Forced local persistent store mode' };
  }

  const url = process.env.SUPABASE_URL?.trim();
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim();

  if (!url || !key) {
    supabaseClient = null;
    supabaseReady = false;
    storageReady = false;
    return {
      connected: false,
      message: url
        ? 'SUPABASE_SERVICE_ROLE_KEY missing in server/.env (get it from Supabase Dashboard -> Project Settings -> API Keys)'
        : 'Supabase credentials not configured (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)'
    };
  }

  try {
    const client = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    });

    const [usersCheck, complaintsCheck] = await Promise.all([
      client.from('users').select('id', { count: 'exact', head: true }),
      client.from('complaints').select('id', { count: 'exact', head: true })
    ]);

    if (usersCheck.error) {
      throw new Error(
        `Supabase "users" table check failed (${usersCheck.error.message}). Run server/supabase/schema.sql in your Supabase SQL Editor.`
      );
    }
    if (complaintsCheck.error) {
      throw new Error(
        `Supabase "complaints" table check failed (${complaintsCheck.error.message}). Run server/supabase/schema.sql in your Supabase SQL Editor.`
      );
    }

    supabaseClient = client;
    supabaseReady = true;

    // Ensure public storage bucket exists for complaint image uploads
    const bucket = getSupabaseStorageBucket();
    try {
      const { data: buckets, error: listErr } = await client.storage.listBuckets();
      if (!listErr) {
        const exists = buckets?.some((b) => b.name === bucket);
        if (!exists) {
          const { error: createErr } = await client.storage.createBucket(bucket, {
            public: true,
            fileSizeLimit: 5 * 1024 * 1024
          });
          storageReady = !createErr;
        } else {
          storageReady = true;
        }
      }
    } catch {
      storageReady = false;
    }

    return {
      connected: true,
      storageReady,
      message: `Connected to Supabase PostgreSQL${storageReady ? ' & Storage' : ''}`
    };
  } catch (err) {
    supabaseClient = null;
    supabaseReady = false;
    storageReady = false;
    return {
      connected: false,
      message: `Supabase unavailable (${err.message})`
    };
  }
}

export async function uploadImageToSupabase(file) {
  if (!isSupabaseStorageActive() || !file?.buffer) return null;

  const bucket = getSupabaseStorageBucket();
  const ext = path.extname(file.originalname || '.png').toLowerCase();
  const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'].includes(ext)
    ? ext
    : '.png';
  const objectPath = `complaints/${Date.now()}-${Math.round(Math.random() * 1e6)}${safeExt}`;

  const { error: uploadErr } = await supabaseClient.storage
    .from(bucket)
    .upload(objectPath, file.buffer, {
      contentType: file.mimetype || 'image/png',
      upsert: false
    });

  if (uploadErr) {
    throw new Error(`Supabase Storage upload failed: ${uploadErr.message}`);
  }

  const { data: pub } = supabaseClient.storage.from(bucket).getPublicUrl(objectPath);
  return pub?.publicUrl || null;
}
