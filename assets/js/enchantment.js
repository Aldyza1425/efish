(() => {
  const CLS = { primary:'Primary', secondary:'Secondary', sovereign:'Sovereign', affix:'Sovereign Affix' };
  const rolesOf = e => {
    const s = e.effects.filter(x => x.value > 0).map(x => x.stat), has = (...k) => k.some(x => s.includes(x));
    return [has('progressSpeed','trueProgressSpeed','forcedProgressSpeed') && 'progress', has('fishWeight','duplicateChance') && 'money', has('mutationChance') && 'mutation', has('resilience','control','disturbance') && 'hunting'].filter(Boolean);
  };
  const relicName = (e, d) => e.relicId ? d.relic[e.relicId].name : 'N/A';
  const card = (e, d) => `<a class="card hover" href="${F.href('enchantment-detail', e.id)}"><h3>${e.type === 'sovereign' ? '♛' : e.type === 'affix' ? '✦' : '◆'} ${F.esc(e.name)}</h3><div class="badges">${F.badge(CLS[e.type], 'purple')}${F.badge(e.group)}${F.badge('Slot: ' + e.slotType, 'blue')}</div><p>${F.esc(F.summary(e))}</p><p>Sumber relic: ${F.esc(relicName(e, d))}</p></a>`;
  const page = document.body.dataset.page;
  if (page === 'enchantments') F.page((d, el) => {
    const sel = (id, label, pairs) => `<select class="input" id="${id}" aria-label="${label}"><option value="">${label}: semua</option>${pairs.map(([v, t]) => `<option value="${F.esc(v)}">${F.esc(t)}</option>`).join('')}</select>`;
    el.innerHTML = `<h1>Enchantment Database</h1><div class="note">Primary, Secondary, Sovereign, dan Sovereign Affix berbeda. Sovereign mengisi dua slot; affix adalah efek tambahan per pilar.</div><div class="toolbar"><input class="input" id="q" type="search" placeholder="Cari nama..." aria-label="Cari nama">${sel('eff', 'Efek', Object.entries(F.STAT))}${sel('rel', 'Relic', d.relics.map(r => [r.id, r.name]))}${sel('slot', 'Klasifikasi', Object.entries(CLS))}${sel('role', 'Role', Object.entries(F.ROLE).filter(([k]) => !['afk','all-rounder'].includes(k)))}</div><p id="count"></p><div class="grid" id="list"></div>`;
    const v = id => el.querySelector('#' + id).value;
    const draw = () => {
      const out = d.enchantments.filter(e => e.name.toLowerCase().includes(v('q').toLowerCase()) && (!v('eff') || e.effects.some(x => x.stat === v('eff'))) && (!v('rel') || e.relicId === v('rel')) && (!v('slot') || e.type === v('slot')) && (!v('role') || rolesOf(e).includes(v('role'))));
      el.querySelector('#count').textContent = out.length + ' hasil';
      el.querySelector('#list').innerHTML = out.map(e => card(e, d)).join('') || F.empty('Tidak ada enchantment yang cocok.');
    };
    el.querySelector('.toolbar').addEventListener('input', draw);
    draw();
  });
  if (page === 'enchantment-detail') F.page((d, el, q) => {
    const e = d.ench[q.get('id')];
    if (!e) { el.innerHTML = F.empty('Enchantment tidak ditemukan.'); return; }
    document.title = e.name + ' · Fisch Enchanting';
    const used = d.builds.filter(b => F.partsOf(b, d).includes(e));
    const effects = e.effects.map(F.effectText).concat(e.extraEffects);
    const ul = a => a.length ? `<ul class="src">${a.map(x => `<li>${F.esc(x)}</li>`).join('')}</ul>` : '<p>N/A</p>';
    const compat = { primary:'Bisa dipasang bersama satu Secondary. Tidak aktif saat Sovereign terpasang.', secondary:'Menumpuk dengan Primary. Tidak aktif saat Sovereign terpasang.', sovereign:'Mengisi Primary dan Secondary. Masih bisa memakai affix.', affix:`Hanya bersama Sovereign. Pilar ${e.pillar}, maksimal satu per pilar.` }[e.type];
    el.innerHTML = `<h1>${F.esc(e.name)}</h1><div class="badges">${F.badge(CLS[e.type], 'purple')}${F.badge(e.group)}${F.statusBadge(e.status)}</div>${e.note ? `<div class="note">${F.esc(e.note)}</div>` : ''}
      <h2>Semua efek</h2>${ul(effects)}<h2>Required Relic</h2><p>${(e.requiredRelicIds || [e.relicId]).filter(Boolean).map(i => `<a href="${F.href('relic-detail', i)}">${F.esc(d.relic[i].name)}</a>`).join(' + ') || 'N/A'}</p>
      <h2>Compatibility</h2><p>${F.esc(compat)}</p><h2>Recommended Roles</h2><div class="badges">${rolesOf(e).map(r => F.badge(F.ROLE[r], 'aqua')).join('') || 'N/A'}</div><p><small>Diturunkan otomatis dari efek.</small></p>
      <h2>Recommended Rods</h2><p>${[...new Set(used.map(b => b.rodId))].map(i => `<a href="${F.href('rod-detail', i)}">${F.esc(d.rod[i].name)}</a>`).join(', ') || 'N/A'}</p>
      <div class="two"><div><h2>Strengths</h2>${ul(e.effects.filter(x => x.value > 0).map(F.effectText))}</div><div><h2>Weaknesses</h2>${ul(e.effects.filter(x => x.value < 0).map(F.effectText))}</div></div>
      <h2>Sumber</h2>${F.sources(e.source)}<p>Diperbarui: ${F.esc(e.lastUpdated)}</p>`;
  });
})();
