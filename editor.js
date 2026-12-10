// L'editor dei testi. Si accende aprendo il sito con «?modifica» nell'indirizzo
// (https://tlorenzo24.github.io/?modifica): clicchi su un testo, lo riscrivi e premi «Salva».
// La pagina aggiornata va su GitHub e il sito si rinnova da solo in circa un minuto.
// Per salvare serve una chiave GitHub che può toccare solo questo sito: resta in questo browser.
// Ogni testo modificabile ha un'etichetta data-t="tN" (le mette _strumenti/numera-testi.py).
(() => {
  const REPO = 'tlorenzo24/tlorenzo24.github.io';
  const API = `https://api.github.com/repos/${REPO}/contents/index.html`;
  const FIRMA = { name: 'tlorenzo24', email: '281885028+tlorenzo24@users.noreply.github.com' };
  const CHIAVE = 'editor-chiave';

  const testi = [...document.querySelectorAll('[data-t]')];
  const originale = new Map(testi.map((el) => [el.dataset.t, el.innerHTML]));

  // --- Aspetto: contorni sui testi, barra in basso, finestra per la chiave ---
  const stile = document.createElement('style');
  stile.textContent = `
    .in-modifica body { padding-bottom: 96px; }
    .in-modifica [data-t] { outline: 1px dashed rgba(0,113,227,.35); outline-offset: 4px; border-radius: 2px; cursor: text; }
    .in-modifica [data-t]:hover { outline-color: rgba(0,113,227,.85); }
    .in-modifica [data-t]:focus { outline: 2px solid #0071e3; }
    .in-modifica [data-t].ed-cambiato { background: rgba(255,204,0,.3); }
    .ed-barra { position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%); z-index: 1000; display: flex; align-items: center; gap: 6px;
      width: max-content; max-width: calc(100vw - 24px); padding: 7px 7px 7px 16px; border-radius: 999px; background: rgba(29,29,31,.92); color: #fff;
      box-shadow: 0 10px 30px rgba(0,0,0,.25); font: 500 14px/1.2 Inter, system-ui, sans-serif; -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); }
    .ed-stato { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-right: 6px; }
    .ed-barra button { flex: none; border: 0; border-radius: 999px; padding: 9px 14px; font: inherit; color: #fff; background: rgba(255,255,255,.15); cursor: pointer; }
    .ed-barra .ed-salva { background: #0071e3; }
    .ed-barra button:disabled { opacity: .5; cursor: default; }
    .ed-dialogo { max-width: 460px; width: calc(100vw - 32px); border: 0; border-radius: 18px; padding: 24px; color: #1d1d1f; font: 400 15px/1.45 Inter, system-ui, sans-serif; box-shadow: 0 20px 60px rgba(0,0,0,.3); }
    .ed-dialogo::backdrop { background: rgba(0,0,0,.4); }
    .ed-dialogo h3 { margin: 0 0 8px; font-size: 20px; }
    .ed-dialogo p { margin: 0 0 12px; color: #6e6e73; }
    .ed-dialogo ol { margin: 0 0 16px; padding-left: 20px; }
    .ed-dialogo li { margin-bottom: 4px; }
    .ed-dialogo a { color: #0071e3; }
    .ed-dialogo input { box-sizing: border-box; width: 100%; padding: 11px 12px; border: 1px solid #d2d2d7; border-radius: 10px; font: inherit; }
    .ed-bottoni { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; margin-top: 16px; }
    .ed-bottoni button { border: 0; border-radius: 999px; padding: 9px 16px; font: 500 14px Inter, system-ui, sans-serif; cursor: pointer; background: #0071e3; color: #fff; }
    .ed-bottoni .ed-sec { background: #f0f0f2; color: #1d1d1f; }
    .ed-bottoni .ed-dimentica { margin-right: auto; background: none; color: #6e6e73; padding-left: 0; }
  `;
  document.head.append(stile);
  document.documentElement.classList.add('in-modifica');
  testi.forEach((el) => { el.contentEditable = 'true'; });

  const barra = document.createElement('div');
  barra.className = 'ed-barra';
  barra.innerHTML = `
    <span class="ed-stato" role="status">✏️ Clicca su un testo per cambiarlo</span>
    <button type="button" class="ed-chiave" title="La chiave GitHub" aria-label="La chiave GitHub">🔑</button>
    <button type="button" class="ed-esci">Esci</button>
    <button type="button" class="ed-salva">Salva</button>`;
  document.body.append(barra);
  const statoEl = barra.querySelector('.ed-stato');
  const salvaEl = barra.querySelector('.ed-salva');
  const stato = (testo) => { statoEl.textContent = testo; };

  const dialogo = document.createElement('dialog');
  dialogo.className = 'ed-dialogo';
  dialogo.innerHTML = `
    <form method="dialog">
      <h3>La tua chiave GitHub</h3>
      <p>Serve per salvare. La chiedo solo la prima volta: resta in questo browser.</p>
      <ol>
        <li>Apri <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">github.com → nuova chiave</a>.</li>
        <li>Nome: «Editor del sito». Scadenza: quella che vuoi, per esempio un anno.</li>
        <li>Repository access: <b>Only select repositories</b> e scegli <b>tlorenzo24.github.io</b>.</li>
        <li>Permessi: <b>Contents</b>, con <b>Read and write</b>.</li>
        <li>Premi <b>Generate token</b>, copia la chiave e incollala qui sotto.</li>
      </ol>
      <input type="password" name="chiave" placeholder="github_pat_…" autocomplete="off" spellcheck="false">
      <div class="ed-bottoni">
        <button value="dimentica" class="ed-dimentica">Dimentica la chiave</button>
        <button value="annulla" class="ed-sec">Annulla</button>
        <button value="ok">Usa questa chiave</button>
      </div>
    </form>`;
  document.body.append(dialogo);
  const campoChiave = dialogo.querySelector('input');

  function chiediChiave() {
    campoChiave.value = '';
    dialogo.showModal();
    return new Promise((fatto) => {
      dialogo.addEventListener('close', () => {
        if (dialogo.returnValue === 'dimentica') { localStorage.removeItem(CHIAVE); stato('Chiave dimenticata'); fatto(null); return; }
        const chiave = campoChiave.value.trim();
        if (dialogo.returnValue === 'ok' && chiave) { localStorage.setItem(CHIAVE, chiave); fatto(chiave); return; }
        fatto(null);
      }, { once: true });
    });
  }

  // --- Pulizia: quello che il browser aggiunge mentre scrivi non deve finire nella pagina ---
  function pulisci(el) {
    const t = document.createElement('template');
    t.innerHTML = el.innerHTML;
    t.content.querySelectorAll('font').forEach((f) => f.replaceWith(...f.childNodes));
    t.content.querySelectorAll('[style]').forEach((x) => {
      if (x.tagName === 'SPAN' && x.attributes.length === 1) x.replaceWith(...x.childNodes);
      else x.removeAttribute('style');
    });
    let html = t.innerHTML.replace(/&nbsp;/g, ' ');
    if (!/<br>\s*$/.test(originale.get(el.dataset.t))) html = html.replace(/(<br>\s*)+$/, '');
    return html;
  }
  const uguali = (a, b) => {
    const norma = (html) => { const t = document.createElement('template'); t.innerHTML = html; return t.innerHTML.replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); };
    return norma(a) === norma(b);
  };
  const cambiati = () => testi.filter((el) => !uguali(pulisci(el), originale.get(el.dataset.t)));

  function aggiorna() {
    const lista = cambiati();
    testi.forEach((el) => el.classList.toggle('ed-cambiato', lista.includes(el)));
    stato(lista.length ? `✏️ ${lista.length} ${lista.length === 1 ? 'testo cambiato' : 'testi cambiati'}` : '✏️ Clicca su un testo per cambiarlo');
  }

  // --- Mentre scrivi: Invio chiude, Esc annulla, si incolla solo testo semplice ---
  document.addEventListener('input', (e) => { if (e.target.closest('[data-t]')) aggiorna(); });
  document.addEventListener('keydown', (e) => {
    const el = e.target.closest && e.target.closest('[data-t]');
    if (!el) return;
    if (e.key === 'Enter') { e.preventDefault(); el.blur(); }
    if (e.key === 'Escape') { el.innerHTML = originale.get(el.dataset.t); el.blur(); aggiorna(); }
    if ((e.ctrlKey || e.metaKey) && ['b', 'i', 'u'].includes(e.key.toLowerCase())) e.preventDefault();
  });
  document.addEventListener('paste', (e) => {
    if (!e.target.closest || !e.target.closest('[data-t]')) return;
    e.preventDefault();
    document.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\s+/g, ' '));
  });
  document.addEventListener('drop', (e) => { if (e.target.closest && e.target.closest('[data-t]')) e.preventDefault(); });
  // I link non portano altrove: si scrive dentro.
  document.addEventListener('click', (e) => { const a = e.target.closest('a'); if (a && a.closest('[data-t]')) e.preventDefault(); }, true);

  // --- Salvataggio su GitHub ---
  const daBase64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), (c) => c.charCodeAt(0)));
  function aBase64(testo) {
    const byte = new TextEncoder().encode(testo);
    let s = '';
    for (let i = 0; i < byte.length; i += 0x8000) s += String.fromCharCode(...byte.subarray(i, i + 0x8000));
    return btoa(s);
  }
  const intestazioni = (chiave) => ({ Authorization: `Bearer ${chiave}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' });

  // Dove sta il contenuto dell'elemento data-t="id" nel file: subito dopo il tag di apertura, fino al suo tag di chiusura.
  function trovaInterno(sorgente, id) {
    const apertura = new RegExp(`<([a-zA-Z][\\w-]*)\\b[^>]*\\sdata-t="${id}"[^>]*>`).exec(sorgente);
    if (!apertura) return null;
    const inizio = apertura.index + apertura[0].length;
    const tag = new RegExp(`<(/?)${apertura[1]}\\b[^>]*>`, 'gi');
    tag.lastIndex = inizio;
    let livello = 1;
    for (let m = tag.exec(sorgente); m; m = tag.exec(sorgente)) {
      if (m[1]) { if (--livello === 0) return { inizio, fine: m.index }; } else if (!m[0].endsWith('/>')) livello++;
    }
    return null;
  }

  async function salva() {
    const lista = cambiati();
    if (!lista.length) { stato('Nessun testo cambiato'); return; }
    let chiave = localStorage.getItem(CHIAVE) || await chiediChiave();
    if (!chiave) return;
    salvaEl.disabled = true;
    stato('Salvo…');
    try {
      for (let tentativo = 1; ; tentativo++) {
        const letto = await fetch(`${API}?ref=main`, { headers: intestazioni(chiave), cache: 'no-store' });
        if (!letto.ok) throw new Error(`lettura ${letto.status}`);
        const file = await letto.json();
        const sorgente = daBase64(file.content);

        // Ogni testo si scrive solo se nel file c'è ancora quello che vedevi: se nel frattempo è cambiato, non lo copro.
        const pezzi = [];
        const saltati = [];
        for (const el of lista) {
          const pos = trovaInterno(sorgente, el.dataset.t);
          if (pos && uguali(sorgente.slice(pos.inizio, pos.fine), originale.get(el.dataset.t))) pezzi.push({ ...pos, el, nuovo: pulisci(el) });
          else saltati.push(el);
        }
        if (!pezzi.length) throw new Error('vecchia');
        let testo = sorgente;
        [...pezzi].sort((a, b) => b.inizio - a.inizio).forEach((p) => { testo = testo.slice(0, p.inizio) + p.nuovo + testo.slice(p.fine); });

        const n = pezzi.length;
        const scritto = await fetch(API, {
          method: 'PUT',
          headers: intestazioni(chiave),
          body: JSON.stringify({ message: `Testi: ${n} ${n === 1 ? 'modifica' : 'modifiche'} dall'editor del sito`, content: aBase64(testo), sha: file.sha, branch: 'main', committer: FIRMA, author: FIRMA }),
        });
        if (scritto.status === 409 && tentativo < 3) continue; // qualcun altro ha appena salvato: riprovo sul file nuovo
        if (scritto.status === 401 || scritto.status === 403 || scritto.status === 404) throw new Error('chiave');
        if (!scritto.ok) throw new Error(`scrittura ${scritto.status}`);

        pezzi.forEach((p) => originale.set(p.el.dataset.t, p.nuovo));
        aggiorna();
        stato(saltati.length
          ? `⚠️ Salvati ${n}, ${saltati.length} no: la pagina è vecchia. Ricarica e riprova.`
          : '✅ Salvato. Fra circa un minuto è online.');
        return;
      }
    } catch (err) {
      if (err.message === 'chiave' || /lettura 40[13]/.test(err.message)) { localStorage.removeItem(CHIAVE); stato('⚠️ La chiave non va: controlla i permessi e reinseriscila'); }
      else if (err.message === 'vecchia') stato('⚠️ La pagina è vecchia: ricaricala e rifai la modifica');
      else stato(`⚠️ Non salvato (${err.message}). Riprova fra poco`);
    } finally {
      salvaEl.disabled = false;
    }
  }

  salvaEl.addEventListener('click', salva);
  barra.querySelector('.ed-chiave').addEventListener('click', () => chiediChiave());
  barra.querySelector('.ed-esci').addEventListener('click', () => {
    if (cambiati().length && !confirm('Ci sono testi cambiati non salvati. Esci lo stesso?')) return;
    window.removeEventListener('beforeunload', avvisa);
    location.href = location.pathname;
  });
  function avvisa(e) { if (cambiati().length) { e.preventDefault(); e.returnValue = ''; } }
  window.addEventListener('beforeunload', avvisa);
})();
