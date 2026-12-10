// I mesi di lavoro e le dissolvenze delle schede.
// Senza JavaScript, o con «riduci movimento», si vede tutto subito com'è.

// I mesi di lavoro: da gennaio 2026 a oggi, ricalcolati a ogni visita.
document.querySelectorAll('.kpi__num[data-dal]').forEach((num) => {
  const [anno, mese] = num.dataset.dal.split('-').map(Number);
  const oggi = new Date();
  const mesi = Math.max(1, (oggi.getFullYear() - anno) * 12 + (oggi.getMonth() + 1 - mese));
  num.textContent = mesi;
  if (mesi === 1) num.closest('.kpi').querySelector('.kpi__label').textContent = 'mese di lavoro';
});

// Le schede compaiono con una dissolvenza quando entrano nello schermo.
const muovi = 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches;
if (muovi) {
  document.documentElement.classList.add('anim');
  const io = new IntersectionObserver((voci) => {
    voci.forEach((v) => {
      if (!v.isIntersecting) return;
      v.target.classList.add('in');
      io.unobserve(v.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
}
