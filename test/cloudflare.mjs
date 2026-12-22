import { test } from 'node:test';
import { playerFlow } from './player-flow.mjs';
import { startLocalWorker } from '../db/local-worker.mjs';

test('Cloudflare Worker with a clean PostgreSQL database', (t) =>
  playerFlow(t, (vars) => startLocalWorker(vars, { test: true })));
