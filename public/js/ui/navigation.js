// Match the order on the navigation bar, then the tabs within each page.
const order = ['game', 'deck', 'upgrade', 'upgradeskills', 'equip', 'GACHA', 'GACHAE',
  'shop', 'codex', 'friends', 'guild', 'pvp'];
const modes = ['normal', 'boss', 'inf', 'guildboss'];
let active;

function slide(scope, delta, render) {
  active?.skipTransition();
  active = null;
  const root = document.documentElement;
  delete root.dataset.slide;
  root.style.removeProperty('--slide-from');
  if (!delta || matchMedia('(prefers-reduced-motion: reduce)').matches) return render();

  // Older WebViews can still animate the incoming content without cloning controls.
  if (!document.startViewTransition) {
    render();
    const target = document.querySelector(scope === 'roster' ? '.vault > .line' : '#app');
    GameUpdates.slideIn(target, delta);
    return;
  }
  root.dataset.slide = scope;
  root.style.setProperty('--slide-from', delta > 0 ? '100%' : '-100%');
  const transition = document.startViewTransition(() => {
    // Callbacks can still run after a second tap has superseded the first.
    if (active === transition) render();
  });
  // Skipping before the first frame rejects ready even if render succeeds.
  transition.ready.catch(error => {
    if (error.name !== 'AbortError') console.error(error);
  });
  active = transition;
  transition.finished.finally(() => {
    if (active !== transition) return;
    active = null;
    delete root.dataset.slide;
    root.style.removeProperty('--slide-from');
  });
}

export function navigate(state, page, mode, render) {
  const current = state.page;
  if (!state.initialized) return render();
  if (current === 'game' && page === 'game')
    return slide('mode', modes.indexOf(mode) - modes.indexOf(state.mode), render);
  const scope = document.querySelector('#app .vault') && ['deck', 'upgrade', 'upgradeskills', 'equip'].includes(page)
    ? 'roster' : current.startsWith('GACHA') && page.startsWith('GACHA') ? 'summon' : 'page';
  slide(scope, order.indexOf(page) - order.indexOf(current), render);
}
