(() => {
  const current = document.body.dataset.page;
  const links = [['index','Home'],['rods','Rods'],['relics','Relics'],['enchantments','Enchantments'],['comparison','Compare'],['calculator','Calculator'],['guide','Guide'],['favorites','Favorit']];
  document.body.insertAdjacentHTML('afterbegin', `<header class="navbar"><div class="container"><a class="brand" href="${F.href('index')}">Fisch <span>Enchanting</span></a><button class="btn menu-btn" aria-expanded="false">Menu</button><nav class="nav-links" aria-label="Utama">${links.map(([p, t]) => `<a href="${F.href(p)}" ${p === current ? 'class="active" aria-current="page"' : ''}>${t}</a>`).join('')}</nav></div></header>`);
  document.body.insertAdjacentHTML('beforeend', `<footer><div class="container">Proyek penggemar, tidak berafiliasi dengan Roblox atau pengembang Fisch. Data dari sumber komunitas dan belum diuji di game. <a href="${F.href('changelog')}">Changelog</a></div></footer>`);
  const btn = document.querySelector('.menu-btn');
  btn.addEventListener('click', () => btn.setAttribute('aria-expanded', document.querySelector('.nav-links').classList.toggle('open')));
})();
