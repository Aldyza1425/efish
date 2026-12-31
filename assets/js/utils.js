(() => {
  const root = document.body.dataset.root || '';
  const STAT = { luck:'Luck', lureSpeed:'Lure Speed', progressSpeed:'Progress Speed', trueProgressSpeed:'True Progress Speed', forcedProgressSpeed:'Forced Progress Speed', fishWeight:'Fish Weight', resilience:'Resilience', control:'Control', maxKg:'Max Kg', mutationChance:'Mutation Chance', duplicateChance:'Duplicate Chance', disturbance:'Disturbance' };
  const ROLE = { hunting:'Hunting', money:'Money Making', progress:'Progress Speed', mutation:'Mutation Hunting', afk:'AFK / Passive', 'all-rounder':'All-Rounder' };
  const STATUS = { verified:'Verified', community:'Community Recommended', experimental:'Experimental' };
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const na = v => (v === null || v === undefined || v === '') ? 'N/A' : v;
  const num = v => Math.round(v * 1000) / 1000;
  const signed = (v, unit) => (v > 0 ? '+' : '') + num(v).toLocaleString('id-ID') + (unit === 'percent' ? '%' : '');
  const effectText = e => `${signed(e.value, e.unit)} ${STAT[e.stat]}` + (e.condition ? ` (${({windy:'saat berangin','!windy':'tanpa angin',rain:'saat hujan','!rain':'tanpa hujan'})[e.condition]})` : '');
  const summary = x => [...x.effects.map(effectText), ...x.extraEffects].join(', ') || 'Efek belum tercatat';
  const href = (page, id) => `${root}${page === 'index' ? 'index.html' : 'pages/' + page + '.html'}${id ? '?id=' + encodeURIComponent(id) : ''}`;
  const badge = (text, cls = '') => `<span class="badge ${cls}">${esc(text)}</span>`;
  const statusBadge = s => badge(STATUS[s] || 'Pending Verification', s);
  const empty = msg => `<div class="state">${esc(msg)}</div>`;
  const placeholder = label => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 110"><path d="M55 55q35-35 75 0q-40 35-75 0zm75 0l22-18v36z" fill="none" stroke="#54C8F5" stroke-width="3"/><circle cx="76" cy="50" r="4" fill="#52E0C4"/><text x="100" y="101" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#9BAFC0">${esc(label)}</text></svg>`);
  // Gambar asli dipakai jika ada di assets/images; kalau tidak, tampil fallback.
  const img = (path, name) => `<img class="thumb" loading="lazy" src="${esc(root + path)}" alt="${esc(name)}" data-fallback="${esc(name)}">`;
  document.addEventListener('error', ev => {
    const t = ev.target;
    if (t.dataset && t.dataset.fallback) { t.src = placeholder(t.dataset.fallback); delete t.dataset.fallback; }
  }, true);
  const sources = list => list && list.length ? `<ul class="src">${list.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></li>`).join('')}</ul>` : '<p>Belum ada sumber.</p>';

  let cache;
  const load = () => cache ||= Promise.all(['rods','relics','enchantments','builds','guides','changelog'].map(n =>
    fetch(`${root}data/${n}.json`).then(r => { if (!r.ok) throw new Error(`${n}.json: ${r.status}`); return r.json(); })
  )).then(([rods, relics, enchantments, builds, guides, changelog]) => {
    const map = a => Object.fromEntries(a.map(x => [x.id, x]));
    return { rods, relics, enchantments, builds, guides, changelog, rod: map(rods), relic: map(relics), ench: map(enchantments), build: map(builds) };
  });

  // Jalankan halaman dengan loading dan error state.
  const page = async render => {
    const el = document.getElementById('app');
    el.innerHTML = empty('Memuat data...');
    try { await render(await load(), el, new URLSearchParams(location.search)); }
    catch (err) {
      console.error(err);
      el.innerHTML = `<div class="state error">Gagal memuat data. Jalankan lewat server lokal (python -m http.server) atau GitHub Pages, jangan buka file langsung.<br><small>${esc(err.message)}</small></div>`;
    }
  };

  const partsOf = (b, d) => [b.sovereignEnchantmentId || b.primaryEnchantmentId, b.sovereignEnchantmentId ? null : b.secondaryEnchantmentId, ...(b.sovereignEnchantmentId ? b.affixIds : [])].filter(Boolean).map(id => d.ench[id]).filter(Boolean);

  // Penjumlahan aditif hanya untuk stat yang sama. Peluang mutasi/duplikat tidak pernah dijumlahkan.
  const NO_SUM = ['mutationChance', 'duplicateChance'];
  const calculate = (parts, conditions = {}) => {
    const out = {};
    parts.forEach(p => p.effects.forEach(e => {
      if (e.condition) {
        const neg = e.condition.startsWith('!');
        if (!!conditions[e.condition.replace('!', '')] === neg) return;
      }
      (out[e.stat] ||= { terms: [], unit: e.unit }).terms.push({ value: e.value, from: p.name });
    }));
    Object.entries(out).forEach(([stat, r]) => {
      const blocked = NO_SUM.includes(stat) && r.terms.length > 1;
      r.total = blocked ? null : num(r.terms.reduce((a, t) => a + t.value, 0));
      r.formula = blocked ? 'Calculation unavailable: ' + r.terms.map(t => `${t.from} ${signed(t.value, r.unit)}`).join(' | ')
        : r.terms.map(t => `${signed(t.value, r.unit)} (${t.from})`).join(' ');
    });
    return out;
  };

  window.F = { root, STAT, ROLE, STATUS, esc, na, num, signed, effectText, summary, href, badge, statusBadge, empty, img, sources, load, page, partsOf, calculate };
})();
