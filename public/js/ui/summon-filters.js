import { state, logged, toast } from './shared.js';

// Keep a local selection for each kind of summon. A response from an earlier
// close may update the saved list, but must never overwrite a newer edit.
function createFilter(field, save) {
  let draft;
  let saved = Promise.resolve(true);

  function items() {
    return draft ?? state[field];
  }

  function toggle(name, excluded) {
    const names = new Set(items());
    if (excluded) names.add(name);
    else names.delete(name);
    draft = [...names];
  }

  function onClose() {
    if (!draft || !logged()) return;
    const selection = draft;
    // Serialize writes per category and compare membership, ignoring order.
    saved = saved.then(async (previousOK) => {
      const current = new Set(state[field]);
      const unchanged = current.size === selection.length && selection.every(name => current.has(name));
      if (!previousOK || !unchanged) {
        const result = await save(selection);
        if (!result?.ok) throw new Error('Filter save failed');
        state[field] = selection;
      }
      if (draft === selection) draft = undefined;
      return true;
    }).catch(() => {
      toast('บันทึกตัวกรองไม่สำเร็จ เปิดแล้วปิดตัวกรองเพื่อลองอีกครั้ง');
      return false;
    });
  }

  return { items, toggle, onClose, whenSaved: () => saved };
}

export const summonFilters = {
  GACHA: createFilter('gacha_blacklist', names => GameAPI.saveGachaBlacklist(names)),
  GACHAE: createFilter('equip_blacklist', names => GameAPI.saveEquipBlacklist(names)),
};
