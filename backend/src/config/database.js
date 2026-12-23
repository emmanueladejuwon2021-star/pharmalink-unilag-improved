const { getTursoClient, closeTursoClient, getDefaultUrl } = require('./turso');
const { initializeTursoSchema } = require('./schema');

let connected = false;
let currentUrl = null;

/**
 * Connect to Turso (libSQL) database and ensure schema exists.
 * Falls back to local SQLite file (or :memory: in tests) when TURSO_DATABASE_URL is not set.
 */
async function connectDatabase(uri) {
  try {
    const db = getTursoClient(uri);
    await initializeTursoSchema(db);
    await db.execute('SELECT 1');
    connected = true;
    currentUrl = uri || getDefaultUrl();
    return db;
  } catch (err) {
    connected = false;
    console.error('Database connection failed:', err.message);
    throw err;
  }
}

/**
 * Disconnect Turso database client gracefully.
 */
async function disconnectDatabase() {
  await closeTursoClient();
  connected = false;
  currentUrl = null;
}

/**
 * Get current database connection status.
 */
function getDatabaseStatus() {
  return {
    connected,
    state: connected ? 'connected' : 'disconnected',
    engine: 'turso/libsql',
    url: currentUrl
      ? currentUrl.startsWith('libsql://')
        ? currentUrl.split('?')[0]
        : currentUrl
      : null
  };
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
  getDatabaseStatus,
  getTursoClient
};
