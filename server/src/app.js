import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import authRoutes from './routes/auth.js';
import complaintRoutes from './routes/complaints.js';
import adminRoutes from './routes/admin.js';
import { getDatabaseStatus } from './config/db.js';
import { uploadsDir } from './middleware/upload.js';
import { analyzeComplaint } from './utils/smartAi.js';
import { listAllComplaints } from './utils/store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: process.env.CLIENT_URL || true,
      credentials: true
    })
  );
  app.use(express.json({ limit: '4mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use('/uploads', express.static(uploadsDir));

  app.get('/api/health', (_req, res) => {
    const db = getDatabaseStatus();
    res.json({
      ok: true,
      status: 'ok',
      service: 'JanSeva 360 API',
      dbMode: db.mode,
      database: db,
      timestamp: new Date().toISOString()
    });
  });

  app.post('/api/ai/analyze', async (req, res, next) => {
    try {
      const { title = '', description = '', category = '', lat = null, lng = null } =
        req.body || {};
      const all = await listAllComplaints();
      const analysis = analyzeComplaint({ title, description, category, lat, lng }, all);
      res.json(analysis);
    } catch (err) {
      next(err);
    }
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/complaints', complaintRoutes);
  app.use('/api/admin', adminRoutes);

  // Serve built client in production if present
  const clientDist = path.resolve(__dirname, '../../client/dist');
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    return res.sendFile(path.join(clientDist, 'index.html'), (err) => {
      if (err) next();
    });
  });

  app.use((err, _req, res, _next) => {
    const status = err.status || (err.name === 'MulterError' ? 400 : 500);
    res.status(status).json({
      error: err.message || 'An unexpected server error occurred.'
    });
  });

  return app;
}
