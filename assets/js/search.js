(() => {
  const index = d => [
    ...d.rods.map(x => ['Rod', x.name, x.description, F.href('rod-detail', x.id)]),
    ...d.relics.map(x => ['Relic', x.name, x.description, F.href('relic-detail', x.id)]),
    ...d.enchantments.map(x => ['Enchantment', x.name + (x.type === 'affix' ? ' (Affix)' : ''), F.summary(x), F.href('enchantment-detail', x.id)]),
    ...d.builds.map(x => ['Build', x.name, x.explanation, F.href('rod-detail', x.rodId) + '#' + x.id]),
    ...d.guides.map(x => ['Guide', x.title, x.body.join(' '), F.href('guide') + '#' + x.id])
  ];
  const attach = (input, box, d) => {
    const all = index(d);
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      if (!q) { box.innerHTML = ''; return; }
      const hits = all.filter(r => r[1].toLowerCase().includes(q)).concat(all.filter(r => !r[1].toLowerCase().includes(q) && r[2].toLowerCase().includes(q))).slice(0, 10);
      box.innerHTML = hits.length ? hits.map(r => `<a href="${r[3]}"><span>${F.esc(r[1])}</span>${F.badge(r[0], 'blue')}</a>`).join('') : F.empty('Tidak ada hasil.');
    });
  };
  window.Search = { attach };
})();
