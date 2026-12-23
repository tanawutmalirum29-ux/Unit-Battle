import assert from 'node:assert/strict';

export async function progressFlow(t, request, cardIds) {
  const state = () => request('economy/state');
  await t.test('A stale second device cannot replace a saved team or select an unowned card', async () => {
    const teams = Array.from({ length: 5 }, (_, i) => ({ name: 'ชุด ' + (i + 1), indexes: i ? [] : cardIds }));
    const setup = { teams, slots: { normal: 0, boss: 2, guildboss: 3, inf: 4 }, version: 0 };
    const save = data => request('economy/teams', data, [200, 409]);
    const replies = await Promise.all([save(setup), save(setup)]);
    assert.equal(replies.filter(r => r.ok).length, 1);
    assert.deepEqual(replies.find(r => r.error).team_setup, { ...setup, version: 1 });
    for (const indexes of [['missing'], [cardIds[0], cardIds[0]], [...cardIds, 'extra']]) {
      await request('economy/teams', { ...setup, version: 1, teams: [{ name: 'x', indexes }, ...teams.slice(1)] }, 400);
    }
    assert.deepEqual((await state()).team_setup, { ...setup, version: 1 });
  });

  await t.test('Lost turn and final responses resume without double progression or payout', async () => {
    const start = await request('battle/start', { mode: 'normal', stage: 1, cardIds });
    const resume = async () => (await request('battle/resume?battleId=' + start.battleId)).battle;
    const path = 'battle/' + start.battleId + '/turn';
    assert.equal((await request('battle/resume')).battle.battleId, start.battleId);
    assert.deepEqual((await resume()).cardIds, cardIds);
    const first = await request(path, { expectedRound: 0 });
    await request(path, { expectedRound: 0 }, 409);
    const loaded = await resume();
    assert.equal(loaded.round, 1);
    assert.deepEqual(loaded.enemyTeam, first.enemyTeam);
    let turn = first;
    while (!turn.finished && turn.round < 60) turn = await request(path, { expectedRound: turn.round });
    const balance = (await state()).money;
    await request(path, { expectedRound: turn.round - 1 }, 409);
    assert.equal((await request('battle/resume')).battle, null);
    const result = await resume();
    assert.equal(result.finished, true);
    assert.equal(result.win, turn.win);
    assert.equal(result.receipt?.moneyGain, turn.rewards?.moneyGain);
    assert.equal(result.receipt?.money, undefined);
    assert.equal((await state()).money, balance);
  });
}
