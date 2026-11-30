// Numérote chaque règle (chapitre.numéro) ; un clic sur le numéro copie le lien direct.
const all = [...document.querySelectorAll('main section')];
const sections = all.filter(s => !s.classList.contains('static'));
sections.forEach(section => {
  section.querySelectorAll('.rules li').forEach((li, i) => {
    const num = `${section.dataset.num}.${i + 1}`;
    li.id = `r-${num}`;
    const b = document.createElement('button');
    b.className = 'num';
    b.textContent = `Règle ${num}`;
    b.title = 'Copier le lien de cette règle';
    b.onclick = () => {
      history.replaceState(null, '', `#r-${num}`);
      navigator.clipboard?.writeText(location.href);
    };
    li.prepend(b);
  });
});

// Un seul chapitre affiché à la fois
const tabs = [...document.querySelectorAll('.tabs a')];
const toolbar = document.querySelector('.toolbar');
const search = document.getElementById('search');
let current = all[0];

function showCurrent() {
  all.forEach(s => s.hidden = s !== current);
  tabs.forEach(a => a.classList.toggle('active', a.hash === `#${current.id}`));
}

function route() {
  const target = document.getElementById(location.hash.slice(1));
  const section = target?.closest('main section');
  if (search.value) { search.value = ''; filter(); }
  current = section || all[0];
  showCurrent();
  if (!section) return;
  if (target === section) window.scrollTo({ top: toolbar.offsetTop });
  else target.scrollIntoView({ block: 'center' });
}

// Recherche dans tous les chapitres, sans tenir compte des accents.
const norm = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

function filter() {
  const q = norm(search.value.trim());
  const active = q !== '';
  let total = 0;
  sections.forEach(section => {
    const titleHit = norm(section.querySelector('h2').textContent).includes(q);
    let inSection = 0;
    section.querySelectorAll('article').forEach(article => {
      const head = titleHit || norm(article.querySelector('h3').textContent).includes(q);
      let shown = 0;
      article.querySelectorAll('.rules li, tr, .note, .ladder li').forEach(el => {
        const ok = head || norm(el.textContent).includes(q);
        el.hidden = active && !ok;
        if (ok) shown++;
      });
      article.querySelectorAll('.intro, .label').forEach(el => el.hidden = active);
      article.hidden = active && !shown;
      if (!article.hidden) inSection++;
    });
    section.querySelectorAll(':scope > .intro').forEach(el => el.hidden = active);
    section.hidden = !inSection;
    total += inSection;
  });
  document.getElementById('empty').hidden = !active || total > 0;
  document.querySelector('.static').hidden = active;
  if (active) tabs.forEach(a => a.classList.remove('active'));
  else showCurrent();
}
search.addEventListener('input', () => { filter(); window.scrollTo({ top: toolbar.offsetTop, behavior: 'instant' }); });

// Re-cliquer sur le même lien doit aussi fonctionner (le hash ne change pas).
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (a && a.hash && a.hash === location.hash) { e.preventDefault(); route(); }
});
window.addEventListener('hashchange', route);
route();

// Bouton IP
const ipBtn = document.getElementById('copy-ip');
ipBtn.onclick = async () => {
  const label = ipBtn.textContent;
  try { await navigator.clipboard.writeText(ipBtn.dataset.ip); ipBtn.textContent = 'IP copiée ✓'; }
  catch { ipBtn.textContent = ipBtn.dataset.ip; }
  setTimeout(() => ipBtn.textContent = label, 2500);
};
