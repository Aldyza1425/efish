(() => {
  const KEY = 'fisch-favorites';
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return { rods: v?.rods || [], builds: v?.builds || [] }; } catch { return { rods: [], builds: [] }; } };
  const has = (type, id) => read()[type].includes(id);
  const toggle = (type, id) => {
    const v = read();
    v[type] = v[type].includes(id) ? v[type].filter(x => x !== id) : [...v[type], id];
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { alert('Browser memblokir penyimpanan favorit.'); }
  };
  const button = (type, id) => `<button class="btn ${has(type, id) ? 'on' : ''}" data-fav="${type}" data-id="${F.esc(id)}" aria-pressed="${has(type, id)}">${has(type, id) ? '★ Tersimpan' : '☆ Favorit'}</button>`;
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-fav]');
    if (!b) return;
    toggle(b.dataset.fav, b.dataset.id);
    b.outerHTML = button(b.dataset.fav, b.dataset.id);
    document.dispatchEvent(new CustomEvent('favorites-changed'));
  });
  window.Fav = { read, has, toggle, button };
})();
