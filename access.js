// The header link and the text menu also work without script or storage.
(() => {
  const root = document.documentElement;
  const link = document.querySelector('.access-link');
  const panel = document.querySelector('#access-panel');
  if (!link || !panel || !panel.showModal) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const checks = [...panel.querySelectorAll('[data-pref]')];
  const storageKey = 'psb.display.v1';
  let prefs = {};
  function apply() {
    for (const box of checks) {
      const key = box.dataset.pref;
      const system = key === 'motion' && motion.matches;
      box.disabled = system;
      box.checked = system || prefs[key] === true;
      root.classList.toggle(key === 'motion' ? 'reduce-motion' : 'more-' + key, box.checked);
    }
    document.dispatchEvent(new Event('psb-motion'));
  }
  function restore() {
    try { prefs = JSON.parse(localStorage.getItem(storageKey)) || {}; }
    catch { /* In private browsing, settings still work for this page. */ }
    apply();
  }
  restore();
  window.addEventListener('pageshow', e => { if (e.persisted) restore(); });
  window.addEventListener('storage', e => { if (e.key === storageKey) restore(); });
  motion.addEventListener('change', apply);
  for (const box of checks) {
    box.addEventListener('change', () => {
      prefs[box.dataset.pref] = box.checked;
      try { localStorage.setItem(storageKey, JSON.stringify(prefs)); } catch {}
      apply();
    });
  }

  const open = () => {
    panel.showModal();
    panel.scrollTop = 0;
  };
  for (const trigger of document.querySelectorAll('.access-link, [data-open-access]')) {
    trigger.hidden = false;
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.setAttribute('aria-controls', panel.id);
    trigger.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open();
    });
  }
  panel.querySelector('.close').addEventListener('click', () => panel.close());
  panel.addEventListener('click', e => {
    if (e.target.closest('a')) panel.close();
    if (e.target !== panel) return;
    const r = panel.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) panel.close();
  });
})();
