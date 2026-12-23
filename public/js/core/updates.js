// Only reconcile markup produced by the game's escaped HTML renderers.
// Keep the original controls, focus, image elements and pagination state.
(() => {
  function update(node, next) {
    // A reused img can paint its previous source above the new preview.
    if (node.nodeName !== next.nodeName ||
        (node.nodeName === 'IMG' && node.getAttribute('src') !== next.getAttribute('src'))) {
      return node.replaceWith(next);
    }
    if (node.isEqualNode(next)) return;
    if (node.nodeType !== Node.ELEMENT_NODE) {
      if (node.nodeValue !== next.nodeValue) node.nodeValue = next.nodeValue;
      return;
    }
    for (const name of node.getAttributeNames()) {
      if (name !== 'data-off-page' && !next.hasAttribute(name)) node.removeAttribute(name);
    }
    for (const { name, value } of next.attributes) {
      if (node.getAttribute(name) !== value) node.setAttribute(name, value);
    }
    reconcile(node, next);
  }

  function reconcile(parent, fragment) {
    const keyed = new Map();
    for (const el of parent.children) {
      if (el.dataset.entry) keyed.set(el.dataset.entry, el);
    }
    let cursor = parent.firstChild;
    for (const next of [...fragment.childNodes]) {
      if (next.dataset?.entry || cursor?.dataset?.entry) {
        const match = keyed.get(next.dataset?.entry);
        if (!match) {
          parent.insertBefore(next, cursor);
          continue;
        }
        if (cursor !== match) cursor = parent.insertBefore(match, cursor);
      }
      if (!cursor) parent.append(next);
      else {
        const current = cursor;
        cursor = current.nextSibling;
        update(current, next);
      }
    }
    while (cursor) {
      const leftover = cursor;
      cursor = cursor.nextSibling;
      leftover.remove();
    }
  }
  function patch(element, html, includeRoot = false) {
    if (!element) return;
    const template = document.createElement('template');
    template.innerHTML = html;
    if (includeRoot) update(element, template.content.firstElementChild);
    else reconcile(element, template.content);
  }

  // A live, scrollable panel must accept swipes even during its entrance.
  const slides = new WeakMap();
  function slideIn(el, delta, distance = 32) {
    if (!el?.animate || !delta || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    slides.get(el)?.cancel();
    slides.set(el, el.animate([
      { transform: `translateX(${Math.sign(delta) * distance}px)` },
      { transform: 'none' },
    ], { duration: 190, easing: 'cubic-bezier(.2,.75,.2,1)' }));
  }

  // Keep the scrollport, its scrollbar and touch coordinates in place.
  function slideContents(panel, delta) {
    for (const child of panel.children) slideIn(child, delta, 8);
  }

  function pulse(el) {
    if (!el?.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.animate([
      { filter: 'brightness(1)', scale: '1' },
      { filter: 'brightness(1.55) saturate(1.2)', scale: '1.05', offset: 0.25 },
      { filter: 'brightness(1)', scale: '1' },
    ], { duration: 430, easing: 'ease-out' });
  }
  function balance(amount) {
    const el = document.getElementById('balance');
    if (!el || el.textContent === amount) return;
    el.textContent = amount;
    pulse(el.parentElement);
  }
  let hideReward;
  function reward(detail, item, target) {
    window.dispatchEvent(new CustomEvent('inventory-changed', { detail }));
    pulse(target);
    const flash = document.createElement('div');
    flash.className = 'reward-flash';
    flash.setAttribute('role', 'status');
    flash.innerHTML = '<span class="gicon-gift-open"></span><b>ได้รับแล้ว</b>';
    if (item?.money) {
      flash.insertAdjacentHTML('beforeend', '<span class="gicon-coin"></span>');
      flash.append('+' + Number(item.money).toLocaleString());
    }
    if (item?.bagKey) {
      const material = window.BAG_DISPLAY_ITEMS?.find(i => i.id === item.bagKey);
      if (material) flash.insertAdjacentHTML('beforeend', window.itemIconHTML(material.id));
      flash.append((material?.label || item.bagKey) + ' ×' + item.bagQty);
    }
    for (const prize of [item?.card, item?.equip]) if (prize) flash.append(' · ' + prize.name);
    document.querySelector('.reward-flash')?.remove();
    document.documentElement.append(flash);
    clearTimeout(hideReward);
    hideReward = setTimeout(() => flash.remove(), 2050);
  }
  window.GameUpdates = { patch, pulse, slideIn, slideContents, balance, reward };
})();
