// Keep the local layout usable offline and serialize edits from this tab.
// Each saved version covers all five teams and the four selected slots.
const modes = ['normal', 'inf', 'boss', 'guildboss'];
const snapshot = teams => ({
  teams,
  slots: Object.fromEntries(modes.map(m => [m, getActiveDeckSlot(m)])),
});
const key = () => savedTeamKey() + ':pending';
let version = 0, sending = false, saved, retry;

function apply(layout, state) {
  const ids = new Set(state.deck.map(card => card.id));
  state.teamSets = layout.teams.map(t => ({ name: t.name, indexes: t.indexes.filter(id => ids.has(id)) }));
  saveTeamDecks(state.teamSets);
  for (const m of modes) setActiveDeckSlot(m, layout.slots[m]);
  state.slot = layout.slots[state.mode];
}
export function restoreTeams(remote, state, toast) {
  if (sending || !GameAPI.isLoggedIn() || (remote?.version || 0) < version) return;
  let pending;
  try { pending = JSON.parse(localStorage.getItem(key())); } catch { localStorage.removeItem(key()); }
  version = remote?.version || 0;
  saved = remote && JSON.stringify({ teams: remote.teams, slots: snapshotFrom(remote) });
  if (pending && pending.version === version && Array.isArray(pending.teams) && pending.slots) {
    apply(pending, state);
    saved = null;
  } else if (remote) {
    apply(remote, state);
    if (pending) {
      localStorage.removeItem(key());
      toast('โหลดทีมล่าสุดจากบัญชีแล้ว ตรวจสอบทีมก่อนเริ่มต่อสู้');
    }
  }
}
function snapshotFrom(layout) {
  return Object.fromEntries(modes.map(m => [m, layout.slots[m]]));
}
export const needsTeamSave = teams => !sending && saved !== JSON.stringify(snapshot(teams));

export async function persistTeams(state, toast) {
  const id = key();
  saveTeamDecks(state.teamSets);
  const queue = () => localStorage.setItem(id, JSON.stringify({ ...snapshot(state.teamSets), version }));
  queue();
  if (sending) return;
  sending = true;
  clearTimeout(retry);
  try {
    while (key() === id && GameAPI.isLoggedIn()) {
      const data = snapshot(state.teamSets);
      const value = JSON.stringify(data);
      const result = await GameAPI.saveTeams({ ...data, version });
      if (id !== key()) return;
      if (result?.status === 409 && result.team_setup) {
        apply(result.team_setup, state);
        version = result.team_setup.version;
        saved = JSON.stringify(snapshot(state.teamSets));
        localStorage.removeItem(id);
        if (saved !== value) toast('อีกเครื่องแก้ทีมไว้แล้ว โหลดทีมล่าสุดจากบัญชีแล้ว');
        window.dispatchEvent(new Event('paint'));
        return;
      }
      if (!result?.ok) {
        toast('บันทึกทีมในเครื่องแล้ว รอซิงก์กับบัญชี');
        if (!result || result?.error === 'network' || result?.status >= 500 || result?.status === 429) {
          retry = setTimeout(() => {
            if (key() === id && localStorage.getItem(id)) persistTeams(state, toast);
          }, 15000);
        }
        return;
      }
      version = result.team_setup.version;
      saved = value;
      if (saved === JSON.stringify(snapshot(state.teamSets))) {
        localStorage.removeItem(id);
        return;
      }
      queue();
    }
  } finally {
    sending = false;
  }
}
