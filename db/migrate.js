// File: db/migrate.js
// db/migrate.js — applies schema.sql to the database
require('dotenv').config();
if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL to the PostgreSQL migration URL first.');
const fs = require('fs');
const path = require('path');
const pool = require('./pool');

(async () => {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query('CREATE EXTENSION IF NOT EXISTS pgcrypto;'); // for gen_random_uuid()
  await pool.query(sql);
  console.log('Migration complete.');
  await pool.end();
})().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
