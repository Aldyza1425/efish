F.page((d, el) => {
  const page = document.body.dataset.page;
  if (page === 'index') {
    const feat = d.rods.filter(r => r.featured);
    el.innerHTML = `<section class="hero"><h1>Find Your Perfect Enchantment.</h1><p>Explore rod builds, discover relics, and optimize your Fisch fishing experience.</p>
      <div class="searchbox"><input class="input" id="q" type="search" placeholder="Cari rod, relic, enchantment, build, guide..." aria-label="Pencarian global"></div><div class="results" id="res"></div>
      <div class="actions"><a class="btn primary" href="${F.href('rods')}">Explore Rods</a><a class="btn" href="${F.href('relics')}">Browse Relics</a></div></section>
      <h2>Featured Rods</h2><div class="grid">${feat.map(r => Rod.card(r, d)).join('')}</div>
      <h2>Popular Builds</h2><div class="grid">${d.builds.slice(0, 3).map(b => `<a class="card hover" href="${F.href('rod-detail', b.rodId)}#${b.id}"><h3>${F.esc(b.name)}</h3><div class="badges">${F.badge(F.ROLE[b.role], 'aqua')}${F.statusBadge(b.status)}</div><p>${F.esc(d.rod[b.rodId].name)}: ${F.partsOf(b, d).map(p => F.esc(p.name)).join(' + ')}</p></a>`).join('')}</div>
      <h2>Featured Relics</h2><div class="grid">${['sovereign-relic','exalted-relic','cosmic-relic'].map(i => d.relic[i]).filter(Boolean).map(Relic.card).join('')}</div>
      <h2>Latest Database Updates</h2><div class="card"><h3>Versi ${F.esc(d.changelog[0].version)} · ${F.esc(d.changelog[0].date)}</h3><p>${d.changelog[0].added.map(F.esc).join(' · ')}</p><a href="${F.href('changelog')}">Lihat changelog</a></div>`;
    Search.attach(el.querySelector('#q'), el.querySelector('#res'), d);
  } else if (page === 'guide') {
    el.innerHTML = `<h1>Enchanting Guide</h1><nav class="tabs">${d.guides.map((g, i) => `<a class="btn" href="#${g.id}">${i + 1}. ${F.esc(g.title)}</a>`).join('')}</nav>${d.guides.map(g => `<section id="${g.id}"><h2>${F.esc(g.title)}</h2>${g.body.map(p => `<p>${F.esc(p)}</p>`).join('')}${g.table ? `<div class="table-wrap"><table><thead><tr>${g.table[0].map(c => `<th>${F.esc(c)}</th>`).join('')}</tr></thead><tbody>${g.table.slice(1).map(r => `<tr>${r.map(c => `<td>${F.esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}${g.example ? `<div class="note"><b>Contoh:</b> ${F.esc(g.example)}</div>` : ''}</section>`).join('')}`;
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } else if (page === 'changelog') {
    const list = (t, a) => a.length ? `<p><b>${t}</b></p><ul class="src">${a.map(x => `<li>${F.esc(x)}</li>`).join('')}</ul>` : '';
    el.innerHTML = `<h1>Changelog</h1>${d.changelog.map(c => `<article class="card"><h3>Version ${F.esc(c.version)}</h3><p>${F.esc(c.date)}</p>${list('Added', c.added)}${list('Updated', c.updated)}${list('Fixed', c.fixed)}</article>`).join('')}`;
  } else if (page === 'favorites') {
    const draw = () => {
      const f = Fav.read(), rods = f.rods.map(i => d.rod[i]).filter(Boolean), builds = f.builds.map(i => d.build[i]).filter(Boolean);
      el.innerHTML = `<h1>Favorit</h1><p>Disimpan hanya di browser ini.</p><h2>Rod</h2><div class="grid">${rods.map(r => Rod.card(r, d)).join('') || F.empty('Belum ada rod favorit.')}</div><h2>Build</h2>${builds.map(b => Rod.buildCard(b, d, true)).join('') || F.empty('Belum ada build favorit.')}`;
    };
    draw();
    document.addEventListener('favorites-changed', draw);
  }
});
