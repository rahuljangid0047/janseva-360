import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDatabaseStatus } from '../config/db.js';
import { getSupabaseClient } from '../config/supabase.js';
import { UserModel } from '../models/User.js';
import { ComplaintModel } from '../models/Complaint.js';
import { buildSeedData } from './seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultDataPath = path.resolve(__dirname, '../../data/db.json');

let storeFilePath = process.env.LOCAL_DB_PATH || defaultDataPath;
let memoryCache = null;

export function setStoreFilePath(customPath) {
  storeFilePath = customPath;
  memoryCache = null;
}

function normalizeUser(doc) {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  return {
    id: String(obj._id || obj.id),
    name: obj.name,
    email: obj.email,
    phone: obj.phone || '',
    passwordHash: obj.passwordHash || obj.password_hash,
    role: obj.role,
    ward: obj.ward || 'Connaught Place Ward 12',
    department: obj.department || '',
    createdAt: obj.createdAt || obj.created_at
  };
}

function normalizeComplaint(doc) {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  return {
    id: String(obj._id || obj.id),
    trackingId: obj.trackingId || obj.tracking_id,
    citizenId: obj.citizenId || obj.citizen_id ? String(obj.citizenId || obj.citizen_id) : null,
    citizenName: obj.citizenName || obj.citizen_name,
    citizenEmail: obj.citizenEmail || obj.citizen_email,
    citizenPhone: obj.citizenPhone || obj.citizen_phone,
    title: obj.title,
    description: obj.description,
    category: obj.category,
    priority: obj.priority,
    status: obj.status,
    assignedDepartment: obj.assignedDepartment || obj.assigned_department || 'Pending Assignment',
    location: obj.location || {
      address: '',
      ward: 'Central Ward',
      lat: 28.6315,
      lng: 77.2167
    },
    imageUrl: obj.imageUrl ?? obj.image_url ?? '',
    adminRemarks: obj.adminRemarks ?? obj.admin_remarks ?? '',
    upvotes: typeof obj.upvotes === 'number' ? obj.upvotes : 1,
    aiInsights: obj.aiInsights || obj.ai_insights || {},
    timeline: Array.isArray(obj.timeline) ? obj.timeline : [],
    createdAt: obj.createdAt || obj.created_at,
    updatedAt: obj.updatedAt || obj.updated_at
  };
}

function toSupabaseUserInsert(userInput) {
  return {
    name: userInput.name,
    email: userInput.email.toLowerCase().trim(),
    phone: userInput.phone || '',
    password_hash: userInput.passwordHash,
    role: userInput.role || 'citizen',
    ward: userInput.ward || 'Connaught Place Ward 12',
    department: userInput.department || ''
  };
}

function toSupabaseComplaintInsert(c) {
  return {
    tracking_id: c.trackingId,
    citizen_id: c.citizenId || null,
    citizen_name: c.citizenName,
    citizen_email: c.citizenEmail.toLowerCase().trim(),
    citizen_phone: c.citizenPhone,
    title: c.title,
    description: c.description,
    category: c.category,
    priority: c.priority || 'Medium',
    status: c.status || 'Submitted',
    assigned_department: c.assignedDepartment || 'Pending Assignment',
    location: c.location || {},
    image_url: c.imageUrl || '',
    admin_remarks: c.adminRemarks || '',
    upvotes: typeof c.upvotes === 'number' ? c.upvotes : 1,
    ai_insights: c.aiInsights || {},
    timeline: Array.isArray(c.timeline) ? c.timeline : []
  };
}

async function readLocalDb() {
  if (memoryCache) return memoryCache;

  try {
    const raw = await fs.readFile(storeFilePath, 'utf8');
    memoryCache = JSON.parse(raw);
    if (!Array.isArray(memoryCache.users) || !Array.isArray(memoryCache.complaints)) {
      throw new Error('Invalid local DB shape');
    }
    return memoryCache;
  } catch {
    const seeded = await buildSeedData();
    memoryCache = seeded;
    await writeLocalDb(memoryCache);
    return memoryCache;
  }
}

async function writeLocalDb(data) {
  memoryCache = data;
  await fs.mkdir(path.dirname(storeFilePath), { recursive: true });
  await fs.writeFile(storeFilePath, JSON.stringify(data, null, 2), 'utf8');
}

function isSupabaseStore() {
  return getDatabaseStatus().connectedToSupabase;
}

function isMongoActive() {
  return getDatabaseStatus().connectedToMongo;
}

export async function initializeStore() {
  if (isSupabaseStore()) {
    const supabase = getSupabaseClient();
    const { count: userCount, error: uErr } = await supabase
      .from('users')
      .select('id', { count: 'exact', head: true });
    if (uErr) throw new Error(`Supabase user count error: ${uErr.message}`);

    const { count: cmpCount, error: cErr } = await supabase
      .from('complaints')
      .select('id', { count: 'exact', head: true });
    if (cErr) throw new Error(`Supabase complaint count error: ${cErr.message}`);

    if ((userCount || 0) === 0 && (cmpCount || 0) === 0) {
      const seeded = await buildSeedData();
      const { data: insertedUsers, error: insertUErr } = await supabase
        .from('users')
        .insert(seeded.users.map((u) => toSupabaseUserInsert(u)))
        .select('*');
      if (insertUErr) throw new Error(`Supabase seed users error: ${insertUErr.message}`);

      const userIdByEmail = new Map(
        (insertedUsers || []).map((u) => [u.email.toLowerCase(), u.id])
      );

      const complaintRows = seeded.complaints.map((c) => ({
        ...toSupabaseComplaintInsert({
          ...c,
          citizenId: c.citizenEmail ? userIdByEmail.get(c.citizenEmail.toLowerCase()) || null : null
        }),
        created_at: c.createdAt,
        updated_at: c.updatedAt
      }));

      const { error: insertCErr } = await supabase.from('complaints').insert(complaintRows);
      if (insertCErr) throw new Error(`Supabase seed complaints error: ${insertCErr.message}`);
    }
    return;
  }

  if (isMongoActive()) {
    const userCount = await UserModel.countDocuments();
    const complaintCount = await ComplaintModel.countDocuments();
    if (userCount === 0 && complaintCount === 0) {
      const seeded = await buildSeedData();
      const createdUsers = await UserModel.insertMany(
        seeded.users.map(({ id, ...rest }) => rest)
      );
      const userIdBySeedId = {};
      seeded.users.forEach((u, idx) => {
        userIdBySeedId[u.id] = String(createdUsers[idx]._id);
      });

      await ComplaintModel.insertMany(
        seeded.complaints.map(({ id, citizenId, ...rest }) => ({
          ...rest,
          citizenId: citizenId ? userIdBySeedId[citizenId] || null : null
        }))
      );
    }
    return;
  }

  await readLocalDb();
}

export async function resetLocalStoreWithSeed() {
  const seeded = await buildSeedData();
  await writeLocalDb(seeded);
}

export async function findUserByEmail(email) {
  const normalized = email.toLowerCase().trim();
  if (isSupabaseStore()) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .ilike('email', normalized)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return normalizeUser(data);
  }
  if (isMongoActive()) {
    const user = await UserModel.findOne({ email: normalized });
    return normalizeUser(user);
  }
  const db = await readLocalDb();
  return normalizeUser(db.users.find((u) => u.email.toLowerCase() === normalized));
}

export async function findUserById(id) {
  if (isSupabaseStore()) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return normalizeUser(data);
  }
  if (isMongoActive()) {
    const user = await UserModel.findById(id);
    return normalizeUser(user);
  }
  const db = await readLocalDb();
  return normalizeUser(db.users.find((u) => String(u.id) === String(id)));
}

export async function createUser(userInput) {
  if (isSupabaseStore()) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('users')
      .insert(toSupabaseUserInsert(userInput))
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return normalizeUser(data);
  }
  if (isMongoActive()) {
    const created = await UserModel.create(userInput);
    return normalizeUser(created);
  }
  const db = await readLocalDb();
  const newUser = {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ...userInput,
    email: userInput.email.toLowerCase().trim(),
    createdAt: new Date().toISOString()
  };
  db.users.push(newUser);
  await writeLocalDb(db);
  return normalizeUser(newUser);
}

export async function listAllComplaints() {
  if (isSupabaseStore()) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []).map(normalizeComplaint);
  }
  if (isMongoActive()) {
    const docs = await ComplaintModel.find({}).sort({ createdAt: -1 });
    return docs.map(normalizeComplaint);
  }
  const db = await readLocalDb();
  return [...db.complaints]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(normalizeComplaint);
}

export async function findComplaintByTrackingId(trackingId) {
  const normalized = trackingId.trim().toUpperCase();
  if (isSupabaseStore()) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .ilike('tracking_id', normalized)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return normalizeComplaint(data);
  }
  if (isMongoActive()) {
    const doc = await ComplaintModel.findOne({ trackingId: normalized });
    return normalizeComplaint(doc);
  }
  const db = await readLocalDb();
  return normalizeComplaint(
    db.complaints.find((c) => c.trackingId.toUpperCase() === normalized)
  );
}

export async function findComplaintById(id) {
  if (isSupabaseStore()) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return normalizeComplaint(data);
  }
  if (isMongoActive()) {
    const doc = await ComplaintModel.findById(id);
    return normalizeComplaint(doc);
  }
  const db = await readLocalDb();
  return normalizeComplaint(db.complaints.find((c) => String(c.id) === String(id)));
}

export async function generateUniqueTrackingId() {
  const year = new Date().getFullYear();
  const existing = await listAllComplaints();
  const used = new Set(existing.map((c) => c.trackingId.toUpperCase()));

  let seq = 8001 + existing.length;
  let candidate = `JS360-${year}-${seq}`;
  while (used.has(candidate)) {
    seq += 1;
    candidate = `JS360-${year}-${seq}`;
  }
  return candidate;
}

export async function createComplaint(complaintInput) {
  if (isSupabaseStore()) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('complaints')
      .insert(toSupabaseComplaintInsert(complaintInput))
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return normalizeComplaint(data);
  }
  if (isMongoActive()) {
    const created = await ComplaintModel.create(complaintInput);
    return normalizeComplaint(created);
  }
  const db = await readLocalDb();
  const now = new Date().toISOString();
  const newComplaint = {
    id: `cmp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    upvotes: 1,
    ...complaintInput,
    createdAt: now,
    updatedAt: now
  };
  db.complaints.unshift(newComplaint);
  await writeLocalDb(db);
  return normalizeComplaint(newComplaint);
}

export async function updateComplaintById(id, updaterFn) {
  if (isSupabaseStore()) {
    const supabase = getSupabaseClient();
    const current = await findComplaintById(id);
    if (!current) return null;

    const updatedFields = updaterFn(current);
    const patch = {};
    if (updatedFields.status !== undefined) patch.status = updatedFields.status;
    if (updatedFields.assignedDepartment !== undefined) {
      patch.assigned_department = updatedFields.assignedDepartment;
    }
    if (updatedFields.priority !== undefined) patch.priority = updatedFields.priority;
    if (updatedFields.adminRemarks !== undefined) {
      patch.admin_remarks = updatedFields.adminRemarks;
    }
    if (updatedFields.timeline !== undefined) patch.timeline = updatedFields.timeline;
    if (updatedFields.upvotes !== undefined) patch.upvotes = updatedFields.upvotes;
    patch.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('complaints')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return normalizeComplaint(data);
  }

  if (isMongoActive()) {
    const doc = await ComplaintModel.findById(id);
    if (!doc) return null;
    const updatedFields = updaterFn(normalizeComplaint(doc));
    Object.assign(doc, updatedFields);
    await doc.save();
    return normalizeComplaint(doc);
  }

  const db = await readLocalDb();
  const idx = db.complaints.findIndex((c) => String(c.id) === String(id));
  if (idx === -1) return null;
  const current = normalizeComplaint(db.complaints[idx]);
  const updatedFields = updaterFn(current);
  db.complaints[idx] = {
    ...current,
    ...updatedFields,
    updatedAt: new Date().toISOString()
  };
  await writeLocalDb(db);
  return normalizeComplaint(db.complaints[idx]);
}
