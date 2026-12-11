import 'dotenv/config';
import { buildSeedData } from './seedData.js';
import { connectDatabase } from '../config/db.js';
import { initializeStore } from './store.js';

function esc(val) {
  return `'${String(val ?? '').replace(/'/g, "''")}'`;
}

async function run() {
  if (process.argv.includes('--sql')) {
    const { users, complaints } = await buildSeedData();
    const lines = [];
    for (const u of users) {
      lines.push(
        `INSERT INTO public.users (name, email, phone, password_hash, role, ward, department, created_at) VALUES (${[
          esc(u.name),
          esc(u.email),
          esc(u.phone),
          esc(u.passwordHash),
          esc(u.role),
          esc(u.ward),
          esc(u.department),
          esc(u.createdAt)
        ].join(', ')}) ON CONFLICT (email) DO NOTHING;`
      );
    }
    for (const c of complaints) {
      const cid = c.citizenEmail
        ? `(SELECT id FROM public.users WHERE lower(email) = ${esc(c.citizenEmail.toLowerCase())} LIMIT 1)`
        : 'NULL';
      lines.push(
        `INSERT INTO public.complaints (tracking_id, citizen_id, citizen_name, citizen_email, citizen_phone, title, description, category, priority, status, assigned_department, location, image_url, admin_remarks, upvotes, ai_insights, timeline, created_at, updated_at) VALUES (${[
          esc(c.trackingId),
          cid,
          esc(c.citizenName),
          esc(c.citizenEmail),
          esc(c.citizenPhone),
          esc(c.title),
          esc(c.description),
          esc(c.category),
          esc(c.priority),
          esc(c.status),
          esc(c.assignedDepartment),
          `${esc(JSON.stringify(c.location))}::jsonb`,
          esc(c.imageUrl),
          esc(c.adminRemarks),
          '1',
          `${esc(JSON.stringify(c.aiInsights))}::jsonb`,
          `${esc(JSON.stringify(c.timeline))}::jsonb`,
          esc(c.createdAt),
          esc(c.updatedAt)
        ].join(', ')}) ON CONFLICT (tracking_id) DO NOTHING;`
      );
    }
    console.log(lines.join('\n'));
    return;
  }

  const status = await connectDatabase();
  await initializeStore();
  console.log(`[JanSeva 360 Seed] ${status.message}`);
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
