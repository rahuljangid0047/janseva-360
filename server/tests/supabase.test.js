import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { setDatabaseMode } from '../src/config/db.js';
import { setSupabaseClient } from '../src/config/supabase.js';
import {
  createComplaint,
  createUser,
  findComplaintByTrackingId,
  findUserByEmail,
  listAllComplaints,
  updateComplaintById
} from '../src/utils/store.js';

function createInMemorySupabaseStub() {
  const tables = { users: [], complaints: [] };

  function makeBuilder(tableName) {
    const state = {
      op: 'select',
      filters: [],
      orderBy: null,
      payload: null,
      limitOne: false
    };

    const builder = {
      select() {
        return builder;
      },
      insert(rows) {
        state.op = 'insert';
        state.payload = Array.isArray(rows) ? rows : [rows];
        return builder;
      },
      update(patch) {
        state.op = 'update';
        state.payload = patch;
        return builder;
      },
      eq(col, val) {
        state.filters.push((r) => String(r[col]) === String(val));
        return builder;
      },
      ilike(col, val) {
        state.filters.push((r) => String(r[col] || '').toLowerCase() === String(val).toLowerCase());
        return builder;
      },
      order(col, { ascending = true } = {}) {
        state.orderBy = { col, ascending };
        return builder;
      },
      single() {
        state.limitOne = true;
        return builder.then((res) => ({
          data: Array.isArray(res.data) ? res.data[0] ?? null : res.data,
          error: res.error
        }));
      },
      maybeSingle() {
        state.limitOne = true;
        return builder.then((res) => ({
          data: Array.isArray(res.data) ? res.data[0] ?? null : res.data,
          error: res.error
        }));
      },
      then(resolve, reject) {
        try {
          const rows = tables[tableName];
          if (state.op === 'insert') {
            const now = new Date().toISOString();
            const inserted = state.payload.map((item, idx) => ({
              id: item.id || `uuid-${tableName}-${rows.length + idx + 1}`,
              created_at: item.created_at || now,
              updated_at: item.updated_at || now,
              ...item
            }));
            rows.push(...inserted);
            return Promise.resolve({ data: inserted, error: null }).then(resolve, reject);
          }
          if (state.op === 'update') {
            const updated = [];
            for (let i = 0; i < rows.length; i += 1) {
              if (state.filters.every((fn) => fn(rows[i]))) {
                rows[i] = { ...rows[i], ...state.payload };
                updated.push(rows[i]);
              }
            }
            return Promise.resolve({ data: updated, error: null }).then(resolve, reject);
          }

          let result = rows.filter((r) => state.filters.every((fn) => fn(r)));
          if (state.orderBy) {
            const { col, ascending } = state.orderBy;
            result = [...result].sort((a, b) =>
              ascending
                ? String(a[col]).localeCompare(String(b[col]))
                : String(b[col]).localeCompare(String(a[col]))
            );
          }
          return Promise.resolve({ data: result, error: null }).then(resolve, reject);
        } catch (err) {
          return Promise.resolve({ data: null, error: err }).then(resolve, reject);
        }
      }
    };
    return builder;
  }

  return {
    from: (tableName) => makeBuilder(tableName)
  };
}

describe('Supabase Store Adapter (PostgreSQL Snake/Camel Mapping)', () => {
  it('performs user & complaint CRUD cleanly via Supabase client adapter', async () => {
    const stub = createInMemorySupabaseStub();
    setSupabaseClient(stub, { ready: true, storage: false });
    setDatabaseMode('supabase', 'Test Supabase stub');

    try {
      const user = await createUser({
        name: 'Kiran Patel',
        email: 'kiran@janseva.demo',
        phone: '+91 98111 22334',
        passwordHash: 'hashed-pw',
        role: 'citizen',
        ward: 'Ward 5'
      });
      assert.equal(user.email, 'kiran@janseva.demo');
      assert.equal(user.passwordHash, 'hashed-pw');

      const fetchedUser = await findUserByEmail('KIRAN@JANSEVA.DEMO');
      assert.equal(fetchedUser.id, user.id);

      const complaint = await createComplaint({
        trackingId: 'JS360-2026-9901',
        citizenId: user.id,
        citizenName: user.name,
        citizenEmail: user.email,
        citizenPhone: user.phone,
        title: 'Broken streetlight near Gate 2',
        description: 'Pole number 14 is unlit since 4 days.',
        category: 'Broken Streetlights',
        priority: 'High',
        status: 'Submitted',
        assignedDepartment: 'Pending Assignment',
        location: { address: 'Gate 2 Road', ward: 'Ward 5', lat: 28.63, lng: 77.21 },
        imageUrl: 'https://example.supabase.co/storage/v1/object/public/complaint-images/test.png',
        adminRemarks: 'Registered',
        aiInsights: { engine: 'rule-based', suggestedCategory: 'Broken Streetlights' },
        timeline: [{ status: 'Submitted', note: 'Submitted', updatedBy: user.name, timestamp: new Date().toISOString() }]
      });

      assert.equal(complaint.trackingId, 'JS360-2026-9901');
      assert.equal(complaint.assignedDepartment, 'Pending Assignment');

      const found = await findComplaintByTrackingId('js360-2026-9901');
      assert.equal(found.id, complaint.id);

      const updated = await updateComplaintById(complaint.id, (cur) => ({
        status: 'Resolved',
        assignedDepartment: 'Streetlight & Electrical Wing',
        adminRemarks: 'LED driver replaced',
        timeline: [...cur.timeline, { status: 'Resolved', note: 'Fixed', updatedBy: 'Admin', timestamp: new Date().toISOString() }]
      }));

      assert.equal(updated.status, 'Resolved');
      assert.equal(updated.assignedDepartment, 'Streetlight & Electrical Wing');
      assert.equal(updated.timeline.length, 2);

      const all = await listAllComplaints();
      assert.equal(all.length, 1);
    } finally {
      setSupabaseClient(null, { ready: false, storage: false });
      setDatabaseMode('local-persistent-store', 'Restored local mode');
    }
  });
});
