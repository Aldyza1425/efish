(() => {
  const card = r => `<article class="card hover">${F.img(r.image, r.name)}<h3>${F.esc(r.name)}</h3><div class="badges">${F.badge(r.category, 'purple')}${F.badge('Rarity: ' + F.na(r.rarity))}</div><p>${F.esc(r.description)}</p><div class="actions"><a class="btn primary" href="${F.href('relic-detail', r.id)}">View Details</a></div></article>`;
  window.Relic = { card };
  const page = document.body.dataset.page;
  if (page === 'relics') F.page((d, el) => {
    const sel = (id, label, vals) => `<select class="input" id="${id}" aria-label="${label}"><option value="">${label}: semua</option>${vals.map(v => `<option>${F.esc(v)}</option>`).join('')}</select>`;
    el.innerHTML = `<h1>Relic Database</h1><div class="toolbar"><input class="input" id="q" type="search" placeholder="Cari relic..." aria-label="Cari relic">${sel('cat', 'Kategori', [...new Set(d.relics.map(r => r.category))])}${sel('av', 'Ketersediaan', [...new Set(d.relics.map(r => r.availability))])}${sel('ev', 'Status event', ['Limited', 'Bukan limited'])}${sel('type', 'Jenis enchant', ['primary', 'secondary', 'sovereign', 'affix'])}</div><div class="grid" id="list"></div>`;
    const v = id => el.querySelector('#' + id).value;
    const draw = () => {
      const out = d.relics.filter(r => r.name.toLowerCase().includes(v('q').toLowerCase()) && (!v('cat') || r.category === v('cat')) && (!v('av') || r.availability === v('av'))
        && (!v('ev') || r.limited === (v('ev') === 'Limited')) && (!v('type') || r.enchantments.some(i => d.ench[i].type === v('type'))));
      el.querySelector('#list').innerHTML = out.map(card).join('') || F.empty('Tidak ada relic yang cocok.');
    };
    el.querySelector('.toolbar').addEventListener('input', draw);
    draw();
  });
  if (page === 'relic-detail') F.page((d, el, q) => {
    const r = d.relic[q.get('id')];
    if (!r) { el.innerHTML = F.empty('Relic tidak ditemukan.'); return; }
    document.title = r.name + ' · Fisch Enchanting';
    const labels = { minWeight:'Minimum Weight (kg)', averageWeight:'Average Weight (kg)', maxWeight:'Maximum Weight (kg)', valuePerKg:'Value per Kg (C$)', averageValue:'Average Value (C$)', baseXp:'Base XP' };
    const info = [['Cara mendapat', r.obtainMethod], ['Lokasi', r.location], ['Ketersediaan', r.availability], ['Limited', r.limited ? 'Ya' : 'Tidak'], ['Drop chance', r.dropChance], ['Event', r.eventInfo], ['Last Updated', r.lastUpdated]];
    el.innerHTML = `<h1>${F.esc(r.name)}</h1><div class="badges">${F.badge(r.category, 'purple')}${F.badge('Rarity: ' + F.na(r.rarity))}${F.statusBadge(r.verified ? 'verified' : null)}</div><p style="margin:.8rem 0">${F.esc(r.description)}</p>
      <div class="two"><div>${F.img(r.image, r.name)}</div><div class="table-wrap"><table>${info.map(([k, v]) => `<tr><td>${k}</td><td>${F.esc(F.na(v))}</td></tr>`).join('')}</table></div></div>${r.notes ? `<div class="note">${F.esc(r.notes)}</div>` : ''}
      <h2>Statistik</h2><div class="stats">${Object.entries(labels).map(([k, t]) => `<div class="stat"><small>${t}</small><b>${r.stats[k] == null ? 'N/A' : r.stats[k].toLocaleString('id-ID')}</b></div>`).join('')}</div>
      <h2>Enchantments</h2>${r.enchantments.length ? `<div class="table-wrap"><table><thead><tr><th>Nama</th><th>Efek</th><th>Tipe</th><th>Slot</th><th>Syarat</th></tr></thead><tbody>${r.enchantments.map(i => d.ench[i]).map(e => `<tr><td><a href="${F.href('enchantment-detail', e.id)}">${F.esc(e.name)}</a></td><td>${F.esc(F.summary(e))}</td><td>${F.esc(e.group)}</td><td>${e.slotType}</td><td>${e.requiredRelicIds ? e.requiredRelicIds.map(x => F.esc(d.relic[x].name)).join(' + ') : e.type === 'affix' ? 'Ritual Sovereign' : 'N/A'}</td></tr>`).join('')}</tbody></table></div>` : F.empty('Belum ada data enchantment.')}
      <h2>Sumber</h2>${F.sources(r.source)}`;
  });
})();
