(() => {
  const rolesOf = (r, d) => [...new Set(d.builds.filter(b => b.rodId === r.id).map(b => b.role))];
  const card = (r, d) => `<article class="card hover">${F.img(r.image, r.name)}<h3>${F.esc(r.name)}</h3><div class="badges">${F.badge(r.category, 'purple')}${F.badge('Rarity: ' + F.na(r.rarity))}</div><p>${F.esc(r.description)}</p><div class="badges">${rolesOf(r, d).map(x => F.badge(F.ROLE[x], 'aqua')).join('') || F.badge('Belum ada build')}</div><div class="actions"><a class="btn primary" href="${F.href('rod-detail', r.id)}">View Details</a>${Fav.button('rods', r.id)}</div></article>`;

  const buildText = (b, d) => `${b.name} (${d.rod[b.rodId].name}): ${F.partsOf(b, d).map(p => p.name + (p.type === 'affix' ? ' affix' : '')).join(' + ')}`;
  const list = (t, a) => `<h4>${t}</h4>${a.length ? `<ul>${a.map(x => `<li>${F.esc(x)}</li>`).join('')}</ul>` : '<p>N/A</p>'}`;
  const link = (d, id) => id ? `<a href="${F.href('enchantment-detail', id)}">${F.esc(d.ench[id].name)}</a>` : 'N/A';
  const buildCard = (b, d, showRod) => {
    const rod = d.rod[b.rodId], parts = F.partsOf(b, d);
    return `<article class="card build" id="${b.id}"><h3>${F.esc(b.name)}</h3><div class="badges">${F.badge(F.ROLE[b.role], 'aqua')}${F.statusBadge(b.status)}</div>${showRod ? `<p>Rod: <a href="${F.href('rod-detail', rod.id)}">${F.esc(rod.name)}</a></p>` : ''}
    <div class="stats"><div class="stat"><small>Primary</small>${link(d, b.primaryEnchantmentId)}</div><div class="stat"><small>Secondary</small>${link(d, b.secondaryEnchantmentId)}</div><div class="stat"><small>Sovereign</small>${link(d, b.sovereignEnchantmentId)}</div><div class="stat"><small>Affixes</small>${b.affixIds.map(i => link(d, i)).join(', ') || 'N/A'}</div></div>
    <h4>Mengapa dipilih</h4><p>${F.esc(b.explanation)}</p><h4>Statistik yang ditingkatkan / diubah</h4><ul>${parts.map(p => `<li>${F.esc(p.name)}: ${F.esc(F.summary(p))}</li>`).join('')}</ul>
    <h4>Passive rod</h4><p>${F.esc(F.na(rod.passive))}</p><h4>Kapan dipakai</h4><p>Saat tujuanmu ${F.esc(F.ROLE[b.role])}.</p>
    ${list('Kelebihan', b.strengths)}${list('Kekurangan', b.weaknesses)}${list('Alternatif', b.alternatives)}
    <h4>Required Relics</h4><p>${b.requiredRelicIds.map(i => `<a href="${F.href('relic-detail', i)}">${F.esc(d.relic[i].name)}</a>`).join(', ') || 'N/A'}</p>
    <p>Bait: ${F.esc(F.na(b.bait))} · Lokasi: ${F.esc(F.na(b.location))} · Versi game: ${F.esc(F.na(b.gameVersion))} · Diperbarui: ${F.esc(b.lastUpdated)}</p>${F.sources(b.source)}
    <div class="actions">${Fav.button('builds', b.id)}<button class="btn" data-copy="${F.esc(buildText(b, d))}">Copy Build</button><a class="btn" href="${F.href('calculator')}?build=${b.id}">Hitung</a></div></article>`;
  };
  document.addEventListener('click', async ev => {
    const b = ev.target.closest('[data-copy]');
    if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Tersalin'; }
    catch { prompt('Salin build ini:', b.dataset.copy); }
  });
  window.Rod = { card, buildCard };

  const page = document.body.dataset.page;
  if (page === 'rods') F.page((d, el) => {
    const opts = (label, id, pairs) => `<select class="input" id="${id}" aria-label="${label}"><option value="">${label}: semua</option>${pairs.map(([v, t]) => `<option value="${F.esc(v)}">${F.esc(t)}</option>`).join('')}</select>`;
    const uniq = k => [...new Set(d.rods.map(r => F.na(r[k])))].map(v => [v, v]);
    el.innerHTML = `<h1>Rod Enchantments</h1><p>Rod featured ditampilkan lebih dulu.</p><div class="toolbar"><input class="input" id="q" type="search" placeholder="Cari nama rod..." aria-label="Cari rod">${opts('Rarity', 'rarity', uniq('rarity'))}${opts('Kategori', 'cat', uniq('category'))}${opts('Role / Build', 'role', Object.entries(F.ROLE))}${opts('Enchant', 'type', [['primary','Primary'],['secondary','Secondary'],['sovereign','Sovereign'],['affix','Affix']])}</div><div class="grid" id="list"></div>`;
    const v = id => el.querySelector('#' + id).value;
    const draw = () => {
      const q = v('q').toLowerCase();
      const out = d.rods.filter(r => {
        const bs = d.builds.filter(b => b.rodId === r.id);
        return r.name.toLowerCase().includes(q) && (!v('rarity') || F.na(r.rarity) === v('rarity')) && (!v('cat') || r.category === v('cat'))
          && (!v('role') || bs.some(b => b.role === v('role'))) && (!v('type') || bs.some(b => F.partsOf(b, d).some(p => p.type === v('type'))));
      }).sort((a, b) => b.featured - a.featured);
      el.querySelector('#list').innerHTML = out.map(r => card(r, d)).join('') || F.empty('Tidak ada rod yang cocok.');
    };
    el.querySelector('.toolbar').addEventListener('input', draw);
    draw();
  });

  if (page === 'rod-detail') F.page((d, el, q) => {
    const r = d.rod[q.get('id')];
    if (!r) { el.innerHTML = F.empty('Rod tidak ditemukan.'); return; }
    document.title = r.name + ' · Fisch Enchanting';
    const builds = d.builds.filter(b => b.rodId === r.id), s = r.stats;
    const stat = (t, v, u = '') => `<div class="stat"><small>${t}</small><b>${typeof v === 'number' ? v.toLocaleString('id-ID') + u : F.esc(F.na(v))}</b></div>`;
    el.innerHTML = `<h1>${F.esc(r.name)}</h1><div class="badges">${F.badge(r.category, 'purple')}${F.statusBadge(r.verified ? 'verified' : null)}</div>
      <div class="two" style="margin-top:1rem"><div>${F.img(r.image, r.name)}</div><div class="card"><p>${F.esc(r.description)}</p><p><b>Rarity:</b> ${F.esc(F.na(r.rarity))}</p><p><b>Cara mendapat:</b> ${F.esc(F.na(r.obtainMethod))}</p><p><b>Passive:</b> ${F.esc(F.na(r.passive))}</p>${Fav.button('rods', r.id)}</div></div>
      ${r.notes ? `<div class="note">${F.esc(r.notes)}</div>` : ''}
      <h2>Statistik</h2><div class="stats">${stat('Lure Speed', s.lureSpeed, '%')}${stat('Luck', s.luck, '%')}${stat('Control', s.control)}${stat('Resilience', s.resilience, '%')}${stat('Max Kg', s.maxKg)}${s.progressSpeed != null ? stat('Progress Speed bawaan', s.progressSpeed, '%') : ''}</div>
      <h2>Recommended Builds</h2><div class="tabs" id="tabs">${[['', 'Semua'], ...[...new Set(builds.map(b => b.role))].map(x => [x, F.ROLE[x]])].map(([v, t], i) => `<button class="btn ${i ? '' : 'primary'}" data-role="${v}">${t}</button>`).join('')}</div><div id="builds"></div>
      <h2>Sumber rod</h2>${F.sources(r.source)}<p>Diperbarui: ${F.esc(r.lastUpdated)}</p>`;
    const draw = role => el.querySelector('#builds').innerHTML = builds.filter(b => !role || b.role === role).map(b => buildCard(b, d)).join('') || F.empty('Belum ada build bersumber untuk rod ini.');
    el.querySelector('#tabs').addEventListener('click', ev => {
      const t = ev.target.closest('[data-role]');
      if (!t) return;
      el.querySelectorAll('[data-role]').forEach(x => x.classList.toggle('primary', x === t));
      draw(t.dataset.role);
    });
    draw('');
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  });
})();
