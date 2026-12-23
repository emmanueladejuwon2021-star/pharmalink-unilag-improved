const { createClient } = require('@libsql/client');
const path = require('path');

let client = null;

function getDefaultUrl() {
  if (process.env.TURSO_DATABASE_URL) {
    return process.env.TURSO_DATABASE_URL;
  }
  if (process.env.NODE_ENV === 'test') {
    return ':memory:';
  }
  return `file:${path.resolve(process.cwd(), 'pharmalink_local.db')}`;
}

function getTursoClient(overrideUrl) {
  if (client && !overrideUrl) {
    return client;
  }

  const url = overrideUrl || getDefaultUrl();
  const authToken = process.env.TURSO_AUTH_TOKEN || undefined;

  const instance = createClient(
    authToken && !url.startsWith('file:') && url !== ':memory:'
      ? { url, authToken }
      : { url }
  );

  if (!overrideUrl) {
    client = instance;
  }
  return instance;
}

async function closeTursoClient() {
  if (client) {
    if (typeof client.close === 'function') {
      client.close();
    }
    client = null;
  }
}

module.exports = {
  getTursoClient,
  closeTursoClient,
  getDefaultUrl
};
