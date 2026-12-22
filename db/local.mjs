// A local development database with the same SQL and queries as the hosted game.
import EmbeddedPostgres from 'embedded-postgres';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = resolve('.local');
const port = Number(process.env.LOCAL_PG_PORT || 55432);
mkdirSync(root, { recursive: true, mode: 0o700 });
const passFile = resolve(root, 'password');
if (!existsSync(passFile)) writeFileSync(passFile, randomBytes(32).toString('hex'), { mode: 0o600 });
const password = readFileSync(passFile, 'utf8');
const databaseDir = resolve(root, 'postgres');
const db = new EmbeddedPostgres({
  databaseDir,
  port,
  user: 'postgres',
  password,
  authMethod: 'scram-sha-256',
  persistent: true,
  postgresFlags: ['-h', '127.0.0.1'],
  onLog: (line) => {
    if (/FATAL|PANIC|ERROR/.test(line)) console.error(line.trim());
  },
});
if (!existsSync(resolve(databaseDir, 'PG_VERSION'))) await db.initialise();
await db.start();
process.env.DATABASE_URL = `postgresql://postgres:${password}@127.0.0.1:${port}/postgres`;
try {
  execFileSync(process.execPath, ['db/migrate.js'], { stdio: 'inherit' });
  if (process.argv.includes('--worker')) {
    const { startLocalWorker } = await import('./local-worker.mjs');
    const worker = await startLocalWorker({
      DATABASE_URL: process.env.DATABASE_URL,
      ADMIN_CODE: process.env.ADMIN_CODE || '',
      GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '',
    });
    console.log(`Unit Battle ready at ${worker.root} (Cloudflare Workers)`);
  } else {
    const { default: app } = await import('../server.js');
    const httpPort = process.env.PORT || 3000;
    app.listen(httpPort, () => console.log(`Unit Battle ready at http://localhost:${httpPort}`));
  }
} catch (error) {
  await db.stop();
  throw error;
}
