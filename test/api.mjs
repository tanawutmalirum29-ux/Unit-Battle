import { test } from 'node:test';
import { once } from 'node:events';
import { playerFlow } from './player-flow.mjs';

test('Node server with a clean PostgreSQL database', (t) =>
  playerFlow(t, async () => {
    const { default: app } = await import('../server.js');
    const server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    return {
      root: 'http://127.0.0.1:' + server.address().port,
      stop: () => new Promise((resolve) => server.close(resolve)),
    };
  }));
