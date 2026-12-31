F.page((d, el, q) => {
  const opt = (a, none) => (none ? `<option value="">${none}</option>` : '') + a.map(x => `<option value="${x.id}">${F.esc(x.name)}</option>`).join('');
  const of = t => d.enchantments.filter(e => e.type === t);
  const field = (label, id, html) => `<label class="field">${label}<select class="input" id="${id}">${html}</select></label>`;
  const pillars = { twisted:'Affix pilar Twisted', quest:'Affix pilar Quest', limited:'Affix pilar Limited' };
  el.innerHTML = `<h1>Enchant Calculator</h1><div class="tabs"><button class="btn primary" data-mode="manual">Manual Mode</button><button class="btn" data-mode="build">Build Mode</button></div>
    <div class="two"><form class="card" id="form">
    <div id="buildbox" hidden>${field('Build', 'build', opt(d.builds, 'Pilih build'))}</div>
    ${field('Fishing Rod', 'rod', opt(d.rods))}${field('Primary', 'primary', opt(of('primary'), 'Tidak ada'))}${field('Secondary', 'secondary', opt(of('secondary'), 'Tidak ada'))}${field('Sovereign', 'sovereign', opt(of('sovereign'), 'Tidak ada'))}
    ${Object.entries(pillars).map(([p, l]) => field(l, 'aff-' + p, opt(of('affix').filter(a => a.pillar === p), 'Tidak ada'))).join('')}
    <label class="field">Bonus Luck dari bait % (opsional, isi sendiri)<input class="input" id="bait" type="number" step="1" placeholder="0"></label>
    <label class="check"><input type="checkbox" id="rain"> Sedang hujan</label><label class="check"><input type="checkbox" id="windy"> Sedang berangin</label></form><div id="out" aria-live="polite"></div></div>`;
  const $ = id => el.querySelector('#' + id);
  const draw = () => {
    const sov = $('sovereign').value;
    ['primary','secondary'].forEach(i => { $(i).disabled = !!sov; if (sov) $(i).value = ''; });
    Object.keys(pillars).forEach(p => { $('aff-' + p).disabled = !sov; if (!sov) $('aff-' + p).value = ''; });
    const rod = d.rod[$('rod').value];
    const parts = ['sovereign','primary','secondary','aff-twisted','aff-quest','aff-limited'].map(i => d.ench[$(i).value]).filter(Boolean);
    const c = F.calculate(parts, { rain: $('rain').checked, windy: $('windy').checked });
    const bait = Number($('bait').value) || 0;
    if (bait) { const r = c.luck ||= { terms: [], unit:'percent', total: 0, formula:'' }; r.total = F.num(r.total + bait); r.formula += ` ${F.signed(bait, 'percent')} (Bait)`; }
    const keys = ['luck','lureSpeed','progressSpeed','trueProgressSpeed','forcedProgressSpeed','fishWeight','resilience','control','mutationChance','duplicateChance','disturbance','maxKg'];
    const outputs = keys.map(k => {
      const r = c[k];
      return `<div class="stat"><small>${F.STAT[k]}</small><b>${!r ? 'N/A' : r.total === null ? 'Calculation unavailable' : F.signed(r.total, r.unit)}</b><em>${r ? 'Rumus: ' + F.esc(r.formula) : 'Tidak ada sumber bonus'}</em></div>`;
    }).join('');
    const totals = [['luck','Luck','%'], ['lureSpeed','Lure Speed','%'], ['resilience','Resilience','%'], ['control','Control','']].map(([k, t, u]) => {
      const base = rod.stats[k], add = c[k]?.total || 0;
      return `<div class="stat"><small>${t} (rod + bonus)</small><b>${base == null ? 'N/A' : F.num(base + add).toLocaleString('id-ID') + u}</b><em>${base == null ? 'Stat dasar belum diketahui' : `rod ${base}${u}, bonus ${F.signed(add, u ? 'percent' : 'flat')}`}</em></div>`;
    }).join('');
    const extra = parts.flatMap(p => p.extraEffects.map(x => `${p.name}: ${x}`));
    $('out').innerHTML = `<h3>Bonus enchantment</h3><div class="stats">${outputs}</div><h3 style="margin-top:1rem">Perkiraan stat rod</h3><div class="stats">${totals}</div>
      <h3 style="margin-top:1rem">Efek khusus (tidak dijumlahkan)</h3>${extra.length ? `<ul class="src">${extra.map(x => `<li>${F.esc(x)}</li>`).join('')}</ul>` : '<p>N/A</p>'}<h3>Passive rod</h3><p>${F.esc(F.na(rod.passive))}</p>
      <div class="note">Penjumlahan bersifat aditif mengikuti contoh PRD 8.3 dan belum diuji di game. Progress, True Progress, dan Forced Progress dihitung terpisah.</div>`;
  };
  const applyBuild = () => {
    const b = d.build[$('build').value];
    if (!b) return;
    $('rod').value = b.rodId;
    $('sovereign').value = b.sovereignEnchantmentId || '';
    $('primary').disabled = $('secondary').disabled = false;
    $('primary').value = b.primaryEnchantmentId || '';
    $('secondary').value = b.secondaryEnchantmentId || '';
    Object.keys(pillars).forEach(p => $('aff-' + p).value = b.affixIds.find(i => d.ench[i].pillar === p) || '');
    draw();
  };
  const mode = m => {
    $('buildbox').hidden = m !== 'build';
    el.querySelectorAll('[data-mode]').forEach(x => x.classList.toggle('primary', x.dataset.mode === m));
    if (m === 'build') applyBuild();
  };
  el.querySelector('.tabs').addEventListener('click', ev => ev.target.dataset.mode && mode(ev.target.dataset.mode));
  $('form').addEventListener('submit', ev => ev.preventDefault());
  $('form').addEventListener('input', ev => {
    if (ev.target.id === 'build') applyBuild();
    else { if (!$('buildbox').hidden && !['bait','rain','windy'].includes(ev.target.id)) mode('manual'); draw(); }
  });
  draw();
  if (d.build[q.get('build')]) { $('build').value = q.get('build'); mode('build'); }
});
