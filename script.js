// I numeri che salgono, i mesi di lavoro e le dissolvenze delle schede.
// Senza JavaScript, o con «riduci movimento», si vede tutto subito com'è.

// Con «?modifica» nell'indirizzo si apre l'editor dei testi (editor.js): niente animazioni, tutto fermo e visibile.
const modifica = new URLSearchParams(location.search).has('modifica');
const muovi = !modifica && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const DURATA = 1600; // millisecondi per arrivare al numero finale

// I mesi di lavoro: da gennaio 2026 a oggi, ricalcolati a ogni visita.
document.querySelectorAll('.kpi__num[data-dal]').forEach((num) => {
  const [anno, mese] = num.dataset.dal.split('-').map(Number);
  const oggi = new Date();
  const mesi = Math.max(1, (oggi.getFullYear() - anno) * 12 + (oggi.getMonth() + 1 - mese));
  num.textContent = mesi;
  if (mesi === 1) num.closest('.kpi').querySelector('.kpi__label').textContent = 'mese di lavoro';
});

// Ogni numero si divide in cifra e coda (es. «300» e «+»): sale la cifra, la coda resta.
const numeri = [...document.querySelectorAll('.kpi__num')].map((num) => {
  const [, cifra, coda] = num.textContent.match(/^(\d+)(.*)$/);
  return { num, fine: Number(cifra), coda };
});

// Sale da 0 al numero finale, rallentando alla fine.
function contaSu({ num, fine, coda }, ritardo) {
  let inizio = null;
  let finito = false;
  const passo = () => {
    if (finito) return;
    const ora = performance.now(); // l'orologio vero: quello che passa il browser a volte è in ritardo
    if (inizio === null) inizio = ora;
    const t = Math.min(1, Math.max(0, (ora - inizio) / DURATA));
    num.textContent = Math.round(fine * (1 - Math.pow(1 - t, 3))) + coda;
    if (t < 1) requestAnimationFrame(passo);
  };
  setTimeout(() => requestAnimationFrame(passo), ritardo);
  // Garanzia: anche se il browser rallenta le animazioni, alla fine il numero è quello giusto.
  setTimeout(() => { finito = true; num.textContent = fine + coda; }, ritardo + DURATA + 1000);
}

if (muovi) {
  document.documentElement.classList.add('anim');
  numeri.forEach(({ num, coda }) => { num.textContent = '0' + coda; });

  const io = new IntersectionObserver((voci) => {
    voci.forEach((v) => {
      if (!v.isIntersecting) return;
      v.target.classList.add('in');
      const i = numeri.findIndex((n) => v.target.contains(n.num));
      if (i >= 0) contaSu(numeri[i], i * 100);
      io.unobserve(v.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
}

if (modifica) {
  const editor = document.createElement('script');
  editor.src = 'editor.js?v=1';
  document.body.append(editor);
}

// I loghi accanto alle tecnologie e all'università: si aggiungono qui, al caricamento, così nella pagina resta solo
// il testo e l'editor non li tocca (con «?modifica» non si aggiungono). Un nome nuovo prende il logo se è in LOGHI.
const LOGHI = [
  ['Claude Agent SDK', 'claude'], ['Claude API', 'claude'], ['Claude', 'claude'],
  ['FastAPI', 'fastapi'], ['WordPress', 'wordpress'], ['AWS', 'amazonaws'], ['HubSpot', 'hubspot'],
  ['Django', 'django'], ['React', 'react'], ['PostgreSQL', 'postgresql'], ['Stripe', 'stripe'],
  ['n8n', 'n8n-v2'], ['Python', 'python'], ['Metabase', 'metabase'], ['R', 'r'], ['Roma Tre', 'romatre'],
];
function conLoghi(el) {
  const nomi = LOGHI.map(([n]) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const cerca = new RegExp('(^|[^\\w])(' + nomi + ')(?![\\w])', 'g');
  const testi = [];
  const giro = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (giro.nextNode()) testi.push(giro.currentNode);
  testi.forEach((nodo) => {
    const s = nodo.textContent;
    if (!cerca.test(s)) return;
    cerca.lastIndex = 0;
    const pezzi = document.createDocumentFragment();
    let da = 0, m;
    while ((m = cerca.exec(s))) {
      const inizio = m.index + m[1].length;
      pezzi.append(s.slice(da, inizio));
      const file = LOGHI.find(([n]) => n === m[2])[1];
      const t = document.createElement('span');
      t.className = 'tech' + (file === 'romatre' ? ' tech--ateneo' : '');
      const img = document.createElement('img');
      img.src = 'assets/loghi/' + file + '.svg';
      // Il logo dell'università ha già il nome scritto: al posto della parola, col nome come testo alternativo.
      if (file === 'romatre') { img.alt = m[2]; t.append(img); }
      else { img.alt = ''; img.setAttribute('aria-hidden', 'true'); t.append(img, m[2]); }
      pezzi.append(t);
      da = inizio + m[2].length;
    }
    pezzi.append(s.slice(da));
    nodo.replaceWith(pezzi);
  });
}
if (!modifica) document.querySelectorAll('.stack, #chi .list').forEach(conLoghi);
