F.page((d, el, q) => {
  const rods = d.rods.filter(r => d.builds.some(b => b.rodId === r.id));
  const opt = a => a.map(x => `<option value="${x.id}">${F.esc(x.name)}</option>`).join('');
  el.innerHTML = `<h1>Build Comparison</h1><p>Membandingkan build pada rod yang sama.</p><div class="toolbar"><select class="input" id="rod" aria-label="Rod">${opt(rods)}</select><select class="input" id="a" aria-label="Build A"></select><select class="input" id="b" aria-label="Build B"></select></div><div id="out"></div>`;
  const $ = id => el.querySelector('#' + id);
  const fill = () => {
    const list = d.builds.filter(b => b.rodId === $('rod').value);
    $('a').innerHTML = $('b').innerHTML = opt(list);
    if (list[1]) $('b').value = list[1].id;
    draw();
  };
  const draw = () => {
    const bs = [d.build[$('a').value], d.build[$('b').value]], calc = bs.map(b => F.calculate(F.partsOf(b, d)));
    const name = id => id ? d.ench[id].name : 'N/A';
    const val = (c, k) => !c[k] ? 'N/A' : c[k].total === null ? 'Lihat rincian: ' + c[k].formula.replace('Calculation unavailable: ', '') : F.signed(c[k].total, c[k].unit);
    const rows = [['Rod', ...bs.map(b => d.rod[b.rodId].name)], ['Role', ...bs.map(b => F.ROLE[b.role])], ['Status', ...bs.map(b => F.STATUS[b.status])],
      ['Primary', ...bs.map(b => name(b.primaryEnchantmentId))], ['Secondary', ...bs.map(b => name(b.secondaryEnchantmentId))], ['Sovereign', ...bs.map(b => name(b.sovereignEnchantmentId))], ['Affixes', ...bs.map(b => b.affixIds.map(name).join(', ') || 'N/A')],
      ...['luck','lureSpeed','progressSpeed','trueProgressSpeed','forcedProgressSpeed','fishWeight','resilience','control','mutationChance','duplicateChance','disturbance'].map(k => [F.STAT[k] + ' (bonus)', ...calc.map(c => val(c, k))]),
      ['Efek khusus / conditional', ...bs.map(b => F.partsOf(b, d).flatMap(p => p.extraEffects.map(x => `${p.name}: ${x}`)).join('; ') || 'N/A')]];
    const best = k => {
      const v = calc.map(c => c[k] ? c[k].total : 0);
      if (v.includes(null)) return 'Tidak dapat dibandingkan';
      if (v[0] === v[1]) return v[0] ? 'Seimbang' : 'N/A';
      return bs[v[0] > v[1] ? 0 : 1].name;
    };
    $('out').innerHTML = `<div class="table-wrap"><table><thead><tr><th>Attribute</th><th>${F.esc(bs[0].name)}</th><th>${F.esc(bs[1].name)}</th></tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${F.esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <h2>Highlights</h2><div class="stats">${[['Highest Progress Speed', best('progressSpeed')], ['Highest Luck', best('luck')], ['Highest Fish Weight', best('fishWeight')], ['Best Mutation Potential', 'Bergantung mekanik mutasi, tidak dinilai'], ['Best Rod Passive Synergy', 'N/A (belum diuji)']].map(([t, v]) => `<div class="stat"><small>${t}</small>${F.esc(v)}</div>`).join('')}</div>
      <div class="note">Angka adalah bonus dari enchant dan affix saja; passive rod tidak ditambahkan agar tidak terhitung ganda. Tidak ada label "Best Build": pilih sesuai tujuan.</div>`;
  };
  $('rod').addEventListener('change', fill);
  $('a').addEventListener('change', draw);
  $('b').addEventListener('change', draw);
  if (q.get('rod') && rods.some(r => r.id === q.get('rod'))) $('rod').value = q.get('rod');
  fill();
});
