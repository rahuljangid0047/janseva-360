import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { isMongoConnected } from '../config/db.js';
import UserModel from '../models/User.js';
import ComplaintModel from '../models/Complaint.js';
import { buildSeedData } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

function ensureJsonDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const seed = buildSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.users) || !Array.isArray(parsed.complaints)) {
      throw new Error('Invalid db.json shape');
    }
    return parsed;
  } catch {
    const seed = buildSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
}

function readJsonDb() {
  return ensureJsonDb();
}

function writeJsonDb(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function normalizeDoc(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  obj.id = String(obj._id || obj.id);
  return obj;
}

export async function initializeDataStore() {
  const seed = buildSeedData();
  if (isMongoConnected()) {
    const userCount = await UserModel.countDocuments();
    if (userCount === 0) {
      await UserModel.insertMany(
        seed.users.map(({ id: _id, ...rest }) => rest)
      );
      console.log('[Seed] Seeded initial users into MongoDB.');
    }
    const complaintCount = await ComplaintModel.countDocuments();
    if (complaintCount === 0) {
      await ComplaintModel.insertMany(
        seed.complaints.map(({ id: _id, ...rest }) => rest)
      );
      console.log('[Seed] Seeded initial complaints into MongoDB.');
    }
  } else {
    ensureJsonDb();
    console.log('[Seed] Local JSON database ready at server/data/db.json');
  }
}

export async function findUserByEmail(email) {
  const normalized = String(email || '').toLowerCase().trim();
  if (isMongoConnected()) {
    const doc = await UserModel.findOne({ email: normalized });
    return normalizeDoc(doc);
  }
  const db = readJsonDb();
  return db.users.find((u) => u.email.toLowerCase() === normalized) || null;
}

export async function findUserById(id) {
  if (isMongoConnected()) {
    const doc = await UserModel.findById(id).catch(() => null);
    return normalizeDoc(doc);
  }
  const db = readJsonDb();
  return db.users.find((u) => u.id === id) || null;
}

export async function createUser(userInput) {
  if (isMongoConnected()) {
    const created = await UserModel.create(userInput);
    return normalizeDoc(created);
  }
  const db = readJsonDb();
  const newUser = {
    id: `usr-${crypto.randomBytes(6).toString('hex')}`,
    ...userInput,
    createdAt: new Date().toISOString(),
  };
  db.users.push(newUser);
  writeJsonDb(db);
  return newUser;
}

export async function listAllComplaints() {
  if (isMongoConnected()) {
    const docs = await ComplaintModel.find({}).sort({ createdAt: -1 });
    return docs.map(normalizeDoc);
  }
  const db = readJsonDb();
  return [...db.complaints].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function listComplaintsByCitizen(user) {
  const all = await listAllComplaints();
  const uid = String(user.id || '');
  const email = String(user.email || '').toLowerCase();
  return all.filter(
    (c) => c.citizenId === uid || c.citizenEmail?.toLowerCase() === email
  );
}

export async function findComplaintByTrackingId(trackingId) {
  const code = String(trackingId || '').trim().toUpperCase();
  if (isMongoConnected()) {
    const doc = await ComplaintModel.findOne({ trackingId: code });
    return normalizeDoc(doc);
  }
  const db = readJsonDb();
  return (
    db.complaints.find((c) => c.trackingId.toUpperCase() === code) || null
  );
}

export async function findComplaintById(id) {
  if (isMongoConnected()) {
    const doc = await ComplaintModel.findById(id).catch(() => null);
    return normalizeDoc(doc);
  }
  const db = readJsonDb();
  return db.complaints.find((c) => c.id === id) || null;
}

export async function generateUniqueTrackingId() {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 15; attempt++) {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const candidate = `JS360-${year}-${suffix}`;
    const exists = await findComplaintByTrackingId(candidate);
    if (!exists) return candidate;
  }
  return `JS360-${year}-${Date.now().toString().slice(-6)}`;
}

export async function createComplaint(complaintInput) {
  if (isMongoConnected()) {
    const created = await ComplaintModel.create(complaintInput);
    return normalizeDoc(created);
  }
  const db = readJsonDb();
  const now = new Date().toISOString();
  const newComplaint = {
    id: `cmp-${crypto.randomBytes(6).toString('hex')}`,
    ...complaintInput,
    createdAt: now,
    updatedAt: now,
  };
  db.complaints.unshift(newComplaint);
  writeJsonDb(db);
  return newComplaint;
}

export async function updateComplaintById(id, updates) {
  if (isMongoConnected()) {
    const doc = await ComplaintModel.findByIdAndUpdate(id, updates, {
      new: true,
    }).catch(() => null);
    return normalizeDoc(doc);
  }
  const db = readJsonDb();
  const idx = db.complaints.findIndex((c) => c.id === id || c.trackingId === id);
  if (idx === -1) return null;
  db.complaints[idx] = {
    ...db.complaints[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  writeJsonDb(db);
  return db.complaints[idx];
}
