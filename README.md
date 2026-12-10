# tlorenzo24.github.io

Il mio sito personale: chi sono e i progetti che ho costruito.

Online su **https://tlorenzo24.github.io**.

Sito statico, solo HTML e CSS (più poche righe di JavaScript per i numeri e le dissolvenze). Si apre `index.html` nel browser e si vede già com'è.

- `index.html`: i testi della pagina
- `style.css`: lo stile, minimale, con il font Inter
- `script.js`: i numeri che salgono e le dissolvenze
- `editor.js`: l'editor dei testi
- `assets/`: immagini, icona e CV in PDF

## Cambiare i testi dal sito

Apri **https://tlorenzo24.github.io/?modifica**, clicca su un testo e riscrivilo, poi premi **Salva**. Dopo circa un minuto il sito è aggiornato.

- **Invio** chiude il testo, **Esc** lo rimette com'era.
- La prima volta l'editor chiede una chiave GitHub che può toccare solo questo repository (permesso *Contents: Read and write*). La chiave resta nel browser e si può cancellare dal pulsante 🔑.
- Ogni testo modificabile ha un'etichetta `data-t="tN"`. Se aggiungi testi nuovi alla pagina, dai l'etichetta anche a loro con `python _strumenti/numera-testi.py index.html`.
