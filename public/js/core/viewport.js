// Runs synchronously in <head>, before the app, its styles or images load.
// Do not depend on document.body or any game module here.
(() => {
  const trap = { capture: true, passive: false };
  const inScrollArea = event => event.target.closest?.('.codex-list, .daily-fab-body, .popup-scroll, #app .shelf');
  const prevent = (event) => {
    if (event.cancelable) event.preventDefault();
  };
  window.addEventListener('wheel', (event) => {
    if (event.ctrlKey || event.metaKey || !inScrollArea(event)) prevent(event);
  }, trap);
  window.addEventListener('touchmove', (event) => {
    if (event.touches.length !== 1 || !inScrollArea(event)) prevent(event);
  }, trap);
  for (const type of [
    'gesturestart', 'gesturechange', 'gestureend', 'dblclick',
    'contextmenu', 'selectstart', 'dragstart', 'copy', 'cut',
  ]) {
    window.addEventListener(type, prevent, trap);
  }
  window.addEventListener('touchstart', (event) => {
    if (event.touches.length > 1) prevent(event);
  }, trap);
  window.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey) {
      if (['+', '=', '-', '0', '_'].includes(event.key) ||
          ['NumpadAdd', 'NumpadSubtract', 'Numpad0'].includes(event.code)) prevent(event);
      return;
    }
    if (inScrollArea(event) || event.target.closest?.('input, textarea, select, [contenteditable]')) return;
    if (['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key) ||
        (event.key === ' ' && !event.target.closest?.('button, [role="button"]'))) prevent(event);
  }, trap);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  // iOS moves the visual viewport when its keyboard opens. Anchor dialogs
  // to the remaining space without moving or zooming the board underneath.
  const view = window.visualViewport;
  const html = document.documentElement;
  function measure() {
    const h = Math.round(Math.min(innerHeight, view?.height || innerHeight));
    html.style.setProperty('--visible-height', h + 'px');
    html.style.setProperty('--visible-top', Math.round(view?.offsetTop || 0) + 'px');
    html.toggleAttribute('data-low', h < 585);
    html.toggleAttribute('data-short', h < 385);
    html.toggleAttribute('data-keyboard', h < 255);
  }
  view?.addEventListener('resize', measure);
  view?.addEventListener('scroll', measure);
  window.addEventListener('resize', measure);
  window.addEventListener('pageshow', measure);
  measure();
})();
