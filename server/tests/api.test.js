import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createApp } from '../src/app.js';
import { setStoreFilePath, resetLocalStoreWithSeed } from '../src/utils/store.js';

let server;
let baseUrl;
let tempDbPath;

before(async () => {
  process.env.FORCE_LOCAL_STORE = 'true';
  tempDbPath = path.join(os.tmpdir(), `janseva360-test-${Date.now()}.json`);
  setStoreFilePath(tempDbPath);
  await resetLocalStoreWithSeed();

  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (tempDbPath) {
    await fs.rm(tempDbPath, { force: true });
  }
});

async function api(pathname, options = {}) {
  const res = await fetch(`${baseUrl}${pathname}`, options);
  const data = await res.json();
  return { status: res.status, data };
}

describe('JanSeva 360 End-to-End Civic API', () => {
  let citizenToken;
  let adminToken;
  let createdComplaintId;
  let createdTrackingId;

  it('returns health & public seeded statistics', async () => {
    const health = await api('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.ok, true);

    const stats = await api('/api/complaints/stats');
    assert.equal(stats.status, 200);
    assert.ok(stats.data.total >= 12);

    const pub = await api('/api/complaints/public');
    assert.equal(pub.status, 200);
    assert.ok(pub.data.complaints.length >= 12);
    // Ensure private fields (citizenEmail/citizenPhone) are NOT leaked in public feed
    assert.equal(pub.data.complaints[0].citizenEmail, undefined);
    assert.equal(pub.data.complaints[0].citizenPhone, undefined);
  });

  it('analyzes complaint description with Smart AI fallback and detects duplicates', async () => {
    const analysis = await api('/api/ai/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Deep pothole near Rajiv Chowk Gate 4',
        description: 'Large asphalt pothole causing traffic slowdown near pedestrian crossing',
        lat: 28.6329,
        lng: 77.2198
      })
    });
    assert.equal(analysis.status, 200);
    assert.equal(analysis.data.engine, 'rule-based');
    assert.equal(analysis.data.suggestedCategory, 'Road Damage & Potholes');
    assert.equal(analysis.data.suggestedDepartment, 'Roads & Highways Department');
    assert.ok(analysis.data.duplicates.length >= 1);
  });

  it('authenticates citizen and enforces role separation from admin routes', async () => {
    const login = await api('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'aarav@janseva.demo',
        password: 'Citizen@123',
        expectedRole: 'citizen'
      })
    });
    assert.equal(login.status, 200);
    assert.equal(login.data.user.role, 'citizen');
    citizenToken = login.data.token;

    // Citizen must be blocked from admin endpoints
    const forbidden = await api('/api/admin/complaints', {
      headers: { Authorization: `Bearer ${citizenToken}` }
    });
    assert.equal(forbidden.status, 403);

    // Citizen can only view their own private complaints
    const my = await api('/api/complaints/mine', {
      headers: { Authorization: `Bearer ${citizenToken}` }
    });
    assert.equal(my.status, 200);
    assert.ok(my.data.complaints.length >= 1);
    assert.ok(my.data.complaints.every((c) => c.citizenEmail === 'aarav@janseva.demo'));
  });

  it('runs the full hackathon demo flow: submit -> admin assign -> in progress -> resolve -> citizen tracks', async () => {
    // 1. Citizen submits a garbage complaint
    const submitRes = await api('/api/complaints', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${citizenToken}`
      },
      body: JSON.stringify({
        citizenName: 'Aarav Sharma',
        citizenEmail: 'aarav@janseva.demo',
        citizenPhone: '+91 98765 43210',
        title: 'Overflowing garbage dump near Metro Pillar 45',
        description:
          'Large pile of household waste and plastic garbage overflowing onto the main footpath causing foul smell.',
        category: 'Garbage & Sanitation',
        address: 'Metro Pillar 45, Patel Nagar, New Delhi',
        ward: 'Patel Nagar Ward 7',
        lat: 28.6512,
        lng: 77.1688,
        sampleImage: '/uploads/samples/garbage.svg'
      })
    });
    assert.equal(submitRes.status, 201);
    assert.match(submitRes.data.trackingId, /^JS360-\d{4}-\d+$/);
    createdTrackingId = submitRes.data.trackingId;
    createdComplaintId = submitRes.data.complaint.id;

    // 2. Admin logs in
    const adminLogin = await api('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@janseva.gov.in',
        password: 'Admin@360',
        expectedRole: 'admin'
      })
    });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.data.user.role, 'admin');
    adminToken = adminLogin.data.token;

    // 3. Admin views complaint in Admin Dashboard list + analytics
    const adminList = await api(
      `/api/admin/complaints?search=${encodeURIComponent(createdTrackingId)}`,
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    assert.equal(adminList.status, 200);
    assert.equal(adminList.data.complaints.length, 1);

    const analytics = await api('/api/admin/analytics', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(analytics.status, 200);
    assert.ok(analytics.data.trends.length === 14);

    // 4. Admin assigns Sanitation dept & moves to In Progress
    const assignRes = await api(`/api/admin/complaints/${createdComplaintId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        assignedDepartment: 'Sanitation & Waste Management',
        status: 'In Progress',
        adminRemarks: 'Sanitation collection truck dispatched to Metro Pillar 45.'
      })
    });
    assert.equal(assignRes.status, 200);
    assert.equal(assignRes.data.complaint.status, 'In Progress');
    assert.equal(assignRes.data.complaint.assignedDepartment, 'Sanitation & Waste Management');

    // 5. Admin marks complaint Resolved
    const resolveRes = await api(`/api/admin/complaints/${createdComplaintId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        status: 'Resolved',
        adminRemarks: 'Garbage cleared and area sanitized by Zone-3 squad.'
      })
    });
    assert.equal(resolveRes.status, 200);
    assert.equal(resolveRes.data.complaint.status, 'Resolved');

    // 6. Citizen tracks complaint using Tracking ID and verifies updated progress timeline
    const trackRes = await api(`/api/complaints/track/${createdTrackingId}`);
    assert.equal(trackRes.status, 200);
    assert.equal(trackRes.data.complaint.status, 'Resolved');
    assert.equal(trackRes.data.complaint.assignedDepartment, 'Sanitation & Waste Management');
    assert.ok(trackRes.data.complaint.timeline.some((t) => t.status === 'In Progress'));
    assert.ok(trackRes.data.complaint.timeline.some((t) => t.status === 'Resolved'));
  });
});
