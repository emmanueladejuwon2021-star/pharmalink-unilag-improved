const { connectDatabase, disconnectDatabase } = require('./config/database');
const app = require('./app');
const PORT = process.env.PORT || 5000;

async function start() {
  await connectDatabase();
  const server = app.listen(PORT, () => {
    console.log(`BD-Pharm API running on port ${PORT} (Turso/libSQL)`);
  });

  const shutdown = async () => {
    server.close();
    await disconnectDatabase();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
