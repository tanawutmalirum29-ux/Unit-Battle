// Shared game dialogs, including pickers that never invoke a system menu.
(() => {
  if (window.uiConfirm) return;
  let queue = Promise.resolve();

  function node(tag, className, text) {
    const el = document.createElement(tag);
    el.className = className;
    if (text != null) el.textContent = typeof GameArt === 'undefined' ? text : GameArt.text(text);
    if (tag === 'button') el.type = 'button';
    return el;
  }
  function focus(el) { el?.focus({ preventScroll: true }); }

  // One topmost dialog owns focus, even if opened from a card or account sheet.
  function dialog(kind, title, art, build) {
    const open = () => new Promise((resolve) => {
      const previous = document.activeElement;
      const shade = node('div', 'ui-popup-overlay open');
      const box = node('section', 'ui-popup-box ui-popup-' + kind);
      box.setAttribute('role', kind === 'alert' ? 'alertdialog' : 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'popupHeading');
      const header = node('header', 'popup-heading');
      const emblem = node('img', 'popup-emblem');
      emblem.src = '/img/ui/' + art + '.webp';
      emblem.alt = '';
      emblem.width = emblem.height = 32;
      const heading = node('strong', '', title);
      heading.id = 'popupHeading';
      const close = node('button', 'popup-close', '×');
      close.setAttribute('aria-label', 'ปิด');
      header.append(emblem, heading);
      if (kind === 'choice') header.append(close);
      box.append(header);
      shade.append(box);
      document.documentElement.append(shade);
      const controller = new AbortController();
      const { signal } = controller;
      function finish(value) {
        if (signal.aborted) return;
        controller.abort();
        shade.remove();
        if (previous?.isConnected) focus(previous);
        resolve(value);
      }
      const cancel = () => finish(kind === 'confirm' ? false : kind === 'alert' ? undefined : null);
      close.onclick = cancel;
      shade.onclick = e => { if (e.target === shade && kind !== 'alert') cancel(); };
      document.addEventListener('keydown', e => {
        if (e.isComposing) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopImmediatePropagation();
          cancel();
        } else if (e.key === 'Tab') {
          e.stopImmediatePropagation();
          const all = [...box.querySelectorAll('input,button:enabled')].filter(el => el.offsetWidth);
          if (!box.contains(document.activeElement) ||
              document.activeElement === (e.shiftKey ? all[0] : all.at(-1))) {
            e.preventDefault();
            focus(e.shiftKey ? all.at(-1) : all[0]);
          }
        }
      }, { capture: true, signal });
      build(box, finish, cancel, signal);
    });
    queue = queue.then(open, open);
    return queue;
  }

  function message(kind, text, opts = {}) {
    const alertOnly = kind === 'alert';
    const prompt = kind === 'prompt';
    const title = opts.title || (alertOnly ? 'แจ้งเตือน' : prompt ? 'กรอกข้อมูล' : 'ยืนยันรายการ');
    return dialog(kind, title, opts.art || (alertOnly ? 'quest' : prompt ? 'book' : 'shield'), (box, finish, cancel) => {
      const msg = node('div', 'ui-popup-message', text);
      msg.id = 'popupMessage';
      box.setAttribute('aria-describedby', msg.id);
      box.append(msg);
      let input;
      if (prompt) {
        input = node('input', 'ui-popup-input');
        input.setAttribute('aria-labelledby', msg.id);
        input.type = opts.secret ? 'password' : 'text';
        input.inputMode = opts.secret ? 'numeric' : 'text';
        input.autocomplete = opts.secret ? 'new-password' : 'off';
        input.value = opts.value ?? '';
        input.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) finish(input.value); };
        box.append(input);
      }
      const row = node('div', 'ui-popup-buttons');
      const back = node('button', 'ui-popup-btn ui-popup-btn-cancel', opts.cancelText || 'ยกเลิก');
      back.onclick = cancel;
      if (!alertOnly) row.append(back);
      const ok = node('button', 'ui-popup-btn ui-popup-btn-primary', opts.okText || (alertOnly ? 'ตกลง' : 'ยืนยัน'));
      ok.onclick = () => finish(prompt ? input.value : alertOnly ? undefined : true);
      row.append(ok);
      box.append(row);
      focus(input || (alertOnly ? ok : back));
      input?.select();
    });
  }
  window.uiAlert = (text, opts) => message('alert', text, opts);
  window.uiConfirm = (text, opts) => message('confirm', text, opts);
  window.uiPrompt = (text, value, secret = false) => message('prompt', text, { value, secret });
  window.alert = text => { window.uiAlert(text); };

  // Store labels as data, never HTML. A selection emits the same change event
  // as the old form field, so filters and saved team slots keep their handlers.
  window.gameChoice = (id, title, entries, selected, member) => {
    const el = node('button', 'game-choice');
    if (id) el.id = id;
    if (member) el.dataset.member = member;
    el.dataset.title = title;
    el.dataset.choices = JSON.stringify(entries);
    el.value = String(selected);
    el.setAttribute('aria-haspopup', 'dialog');
    el.setAttribute('aria-expanded', 'false');
    const label = entries.find(([key]) => String(key) === el.value)?.[1] || title;
    el.setAttribute('aria-label', title + ' · ' + label);
    el.append(node('span', '', label));
    return el.outerHTML;
  };

  const art = { teams: 'shield', checkpoint: 'tower', role: 'helmet', rarity: 'star', sort: 'book' };
  document.addEventListener('click', async e => {
    const trigger = e.target.closest('.game-choice');
    if (!trigger || trigger.disabled || trigger.getAttribute('aria-expanded') === 'true') return;
    trigger.setAttribute('aria-expanded', 'true');
    const choices = JSON.parse(trigger.dataset.choices);
    const title = trigger.dataset.title;
    const index = await dialog('choice', title, art[trigger.id] || 'crown', (box, finish, cancel, signal) => {
      const list = node('div', 'choice-list');
      const nav = node('nav', 'pager');
      const prev = node('button', '', '‹'), next = node('button', '', '›'), label = node('span', '');
      prev.setAttribute('aria-label', 'หน้าก่อนหน้า');
      next.setAttribute('aria-label', 'หน้าถัดไป');
      label.setAttribute('aria-live', 'polite');
      nav.append(prev, label, next);
      box.append(list, nav);
      let current = 0;
      const items = choices.map(([value, name, hint], i) => {
        const option = node('button', 'choice-option');
        const selected = String(value) === trigger.value;
        if (selected) current = i;
        option.setAttribute('aria-pressed', String(selected));
        const badge = node('span', 'choice-index', String(i + 1).padStart(2, '0'));
        if (trigger.id === 'rarity' && value) {
          badge.classList.add('tier-mark', value);
          badge.textContent = '◆';
        }
        option.append(badge, node('span', 'choice-name', name));
        if (hint) option.append(node('small', '', hint));
        if (selected) option.append(node('span', 'choice-check', '✓'));
        option.onclick = () => finish(i);
        list.append(option);
        return option;
      });
      let cols, size;
      function show(i) {
        current = Math.max(0, Math.min(i, items.length - 1));
        const page = Math.floor(current / size);
        items.forEach((el, n) => { el.hidden = Math.floor(n / size) !== page; });
        nav.hidden = items.length <= size;
        prev.disabled = !page;
        next.disabled = page + 1 >= Math.ceil(items.length / size);
        label.textContent = page + 1 + ' / ' + Math.ceil(items.length / size);
        focus(items[current]);
      }
      function fit() {
        const height = Math.min(innerHeight, window.visualViewport?.height || innerHeight);
        const rows = Math.max(1, Math.floor((height - 132) / 52));
        cols = items.length > rows && innerWidth >= 340 ? 2 : 1;
        size = Math.min(rows, 7) * cols;
        list.style.setProperty('--columns', cols);
        list.style.setProperty('--rows', Math.ceil(Math.min(items.length, size) / cols));
        box.classList.toggle('double', cols === 2);
        show(current);
      }
      prev.onclick = () => show((Math.floor(current / size) - 1) * size);
      next.onclick = () => show((Math.floor(current / size) + 1) * size);
      list.onkeydown = e => {
        const active = items.indexOf(e.target);
        const delta = {ArrowUp: -cols, ArrowDown: cols, ArrowLeft: -1, ArrowRight: 1,
          PageUp: -size, PageDown: size, Home: -items.length, End: items.length}[e.key];
        if (delta != null) { e.preventDefault(); show(active + delta); }
      };
      window.addEventListener('resize', fit, { signal });
      window.visualViewport?.addEventListener('resize', fit, { signal });
      fit();
    });
    trigger.setAttribute('aria-expanded', 'false');
    if (!trigger.isConnected) return;
    focus(trigger);
    if (index == null) return;
    const [value, name] = choices[index];
    if (String(value) === trigger.value) return;
    trigger.value = value;
    trigger.firstElementChild.textContent = name;
    trigger.setAttribute('aria-label', title + ' · ' + name);
    trigger.dispatchEvent(new Event('change', { bubbles: true }));
  });
})();
