// Apply saved preferences on every page. The arcade and Accessibility page share the motion setting.
(() => {
  const root = document.documentElement;
  const settings = document.querySelector('.access-inner');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const checks = document.querySelectorAll('[data-pref]');
  const storageKey = 'psb.display.v1';
  let prefs = {};
  function apply() {
    for (const key of ['contrast', 'underline', 'motion']) {
      const system = key === 'motion' && motion.matches;
      const active = system || prefs[key] === true;
      root.classList.toggle(key === 'motion' ? 'reduce-motion' : 'more-' + key, active);
      const box = document.querySelector('[data-pref="' + key + '"]');
      if (box) {
        box.disabled = system;
        box.checked = active;
      }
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
  window.addEventListener('storage', e => { if (e.key === null || e.key === storageKey) restore(); });
  motion.addEventListener('change', apply);
  for (const box of checks) {
    box.addEventListener('change', () => {
      prefs[box.dataset.pref] = box.checked;
      try { localStorage.setItem(storageKey, JSON.stringify(prefs)); } catch {}
      apply();
    });
  }

  if (settings) settings.hidden = false;
})();
