// Numérote chaque règle (chapitre.numéro) ; un clic sur le numéro copie le lien direct.
const sections = [...document.querySelectorAll('main section:not(.static)')];
sections.forEach(section => {
  section.querySelectorAll('.rules li').forEach((li, i) => {
    const num = `${section.dataset.num}.${i + 1}`;
    li.id = `r-${num}`;
    const b = document.createElement('button');
    b.className = 'num';
    b.textContent = num;
    b.title = 'Copier le lien de cette règle';
    b.onclick = () => {
      history.replaceState(null, '', `#r-${num}`);
      navigator.clipboard?.writeText(location.href);
    };
    li.prepend(b);
  });
});
if (location.hash.startsWith('#r-')) document.getElementById(location.hash.slice(1))?.scrollIntoView();

// Recherche (sans tenir compte des accents) et filtre des nouveautés.
const norm = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const search = document.getElementById('search');
const onlyNew = document.getElementById('only-new');

function filter() {
  const q = norm(search.value.trim());
  const active = q !== '' || onlyNew.checked;
  let total = 0;
  sections.forEach(section => {
    const titleHit = norm(section.querySelector('h2').textContent).includes(q);
    let inSection = 0;
    section.querySelectorAll('article').forEach(article => {
      const head = titleHit || norm(article.querySelector('h3').textContent).includes(q);
      let shown = 0;
      article.querySelectorAll('.rules li, tr, .note, .ladder li').forEach(el => {
        const ok = (head || norm(el.textContent).includes(q)) &&
                   (!onlyNew.checked || el.classList.contains('new'));
        el.hidden = active && !ok;
        if (ok) shown++;
      });
      article.querySelectorAll('.intro, .label').forEach(el => el.hidden = active);
      article.hidden = active && !shown;
      if (!article.hidden) inSection++;
    });
    section.querySelectorAll(':scope > .intro').forEach(el => el.hidden = active);
    section.hidden = active && !inSection;
    total += inSection;
  });
  document.getElementById('empty').hidden = !active || total > 0;
}
search.addEventListener('input', filter);
onlyNew.addEventListener('change', filter);

// Bouton IP
const ipBtn = document.getElementById('copy-ip');
ipBtn.onclick = async () => {
  const label = ipBtn.textContent;
  try { await navigator.clipboard.writeText(ipBtn.dataset.ip); ipBtn.textContent = 'IP copiée ✓'; }
  catch { ipBtn.textContent = ipBtn.dataset.ip; }
  setTimeout(() => ipBtn.textContent = label, 2500);
};

// Chapitre courant dans le sommaire
const links = [...document.querySelectorAll('.sommaire a')];
const spy = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.hash === `#${e.target.id}`));
}), { rootMargin: '-20% 0px -70% 0px' });
document.querySelectorAll('main section').forEach(s => spy.observe(s));
