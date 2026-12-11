import 'dotenv/config';
import { connectDatabase } from './config/db.js';
import { initializeStore } from './utils/store.js';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT || 5000);

async function bootstrap() {
  const dbStatus = await connectDatabase();
  await initializeStore();

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`[JanSeva 360 API] Listening on http://localhost:${PORT}`);
    console.log(`[JanSeva 360 DB] ${dbStatus.message}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start JanSeva 360 server:', err);
  process.exit(1);
});
