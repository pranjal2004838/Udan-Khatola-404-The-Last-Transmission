export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Needs <div id="live" aria-live="polite" class="sr-only"></div> in the page.
export function announce(msg) {
  const el = document.getElementById('live');
  if (!el) return;
  el.textContent = '';
  setTimeout(() => { el.textContent = msg; }, 50);
}

// map: { h: fn, b: fn, '/': fn, m: fn, Escape: fn }. Ignored while typing in form fields.
export function bindShortcuts(map) {
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (['input', 'textarea', 'select'].includes(tag) || e.target.isContentEditable) return;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (map[key]) { e.preventDefault(); map[key](e); }
  });
}
