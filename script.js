// Il tabellone dei numeri (come quelli delle partenze in aeroporto) e le dissolvenze delle schede.
// Senza JavaScript, o con «riduci movimento», si vede tutto subito com'è.

const muovi = 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const CIFRE = '0123456789';
const VUOTO = ' ';
const SCATTO = 110; // millisecondi per ogni giro di tessera

// I mesi di lavoro: da gennaio 2026 a oggi, ricalcolati a ogni visita.
document.querySelectorAll('.board[data-dal]').forEach((board) => {
  const [anno, mese] = board.dataset.dal.split('-').map(Number);
  const oggi = new Date();
  const mesi = Math.max(1, (oggi.getFullYear() - anno) * 12 + (oggi.getMonth() + 1 - mese));
  board.dataset.valore = String(mesi);
  board.textContent = mesi;
  const kpi = board.closest('.kpi');
  kpi.querySelector('.sr').textContent = mesi;
  if (mesi === 1) kpi.querySelector('.kpi__label').textContent = 'mese di lavoro';
});

// Una tessera ha quattro metà: sopra e sotto fisse, più le due «alette» che girano.
function creaTessera(carattere) {
  const tessera = document.createElement('span');
  tessera.className = 'flap';
  ['t', 'b', 't lt', 'b lb'].forEach((classe) => {
    const meta = document.createElement('span');
    meta.className = classe;
    meta.appendChild(document.createElement('i'));
    tessera.appendChild(meta);
  });
  scrivi(tessera, carattere);
  return tessera;
}

function scrivi(tessera, carattere) {
  const [sopra, sotto, alettaSopra, alettaSotto] = tessera.children;
  tessera.dataset.c = carattere;
  sopra.firstChild.textContent = carattere;
  sotto.firstChild.textContent = carattere;
  alettaSopra.style.visibility = 'hidden';
  alettaSotto.style.visibility = 'hidden';
}

// Un giro: la metà di sopra cade e scopre il carattere nuovo, poi la metà di sotto si chiude su di esso.
async function gira(tessera, nuovo, board) {
  const [sopra, sotto, alettaSopra, alettaSotto] = tessera.children;
  const vecchio = tessera.dataset.c;
  sopra.firstChild.textContent = nuovo;
  sotto.firstChild.textContent = vecchio;
  alettaSopra.firstChild.textContent = vecchio;
  alettaSotto.firstChild.textContent = nuovo;
  alettaSopra.style.visibility = 'visible';

  const cade = alettaSopra.animate(
    [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-90deg)' }],
    { duration: SCATTO / 2, easing: 'ease-in', fill: 'forwards' });
  await cade.finished;
  alettaSopra.style.visibility = 'hidden';
  cade.cancel();
  if (board.dataset.finito) return;

  alettaSotto.style.visibility = 'visible';
  const chiude = alettaSotto.animate(
    [{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0deg)' }],
    { duration: SCATTO / 2, easing: 'ease-out', fill: 'forwards' });
  await chiude.finished;
  alettaSotto.style.visibility = 'hidden';
  chiude.cancel();
  if (board.dataset.finito) return;

  sotto.firstChild.textContent = nuovo;
  tessera.dataset.c = nuovo;
}

// Ogni tessera gira su cifre a caso e poi si ferma sul suo carattere; quelle a destra si fermano dopo.
function anima(board) {
  const finale = board.dataset.valore;
  const tessere = [...board.children];
  const giri = (i) => 6 + i * 3;

  tessere.forEach(async (tessera, i) => {
    for (let k = 0; k < giri(i); k++) {
      if (board.dataset.finito) return;
      await gira(tessera, CIFRE[Math.floor(Math.random() * 10)], board);
    }
    if (!board.dataset.finito) await gira(tessera, finale[i], board);
  });

  // Garanzia: anche se il browser rallenta le animazioni, alla fine il numero è quello giusto.
  const durataMassima = (giri(tessere.length - 1) + 1) * SCATTO;
  setTimeout(() => {
    board.dataset.finito = '1';
    tessere.forEach((tessera, i) => scrivi(tessera, finale[i]));
  }, durataMassima + 1500);
}

// Costruisce le tessere: vuote se poi girano, già col numero se non c'è animazione.
document.querySelectorAll('.board').forEach((board) => {
  const valore = board.dataset.valore;
  board.textContent = '';
  [...valore].forEach((c) => board.appendChild(creaTessera(muovi ? VUOTO : c)));
  board.classList.add('board--tessere');
});

if (muovi) {
  document.documentElement.classList.add('anim');
  const io = new IntersectionObserver((voci) => {
    voci.forEach((v) => {
      if (!v.isIntersecting) return;
      if (v.target.classList.contains('board')) anima(v.target);
      else v.target.classList.add('in');
      io.unobserve(v.target);
    });
  }, { threshold: 0.3 });
  document.querySelectorAll('.reveal, .board').forEach((el) => io.observe(el));
}
