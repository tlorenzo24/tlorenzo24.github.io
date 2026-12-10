"""Dà un'etichetta data-t="tN" a ogni testo della pagina, così l'editor (editor.js) sa dove scrivere.

Uso:  python _strumenti/numera-testi.py index.html

Un "testo" è l'elemento più esterno del <body> che contiene parole sue (non solo dentro i figli).
Le etichette che ci sono già restano come sono: le nuove prendono i numeri liberi successivi.
Salta i numeri calcolati dallo script (data-dal). La cartella comincia con «_», quindi
GitHub Pages non la pubblica.
"""
import re
import sys
from html.parser import HTMLParser

VUOTI = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
SALTA = {'script', 'style', 'head', 'title', 'svg', 'noscript', 'template'}


class Nodo:
    def __init__(self, tag, attrs, inizio, fine_apertura, padre):
        self.tag, self.attrs, self.padre = tag, dict(attrs), padre
        self.inizio, self.fine_apertura = inizio, fine_apertura
        self.ha_testo = False


class Lettore(HTMLParser):
    def __init__(self, testo):
        super().__init__(convert_charrefs=True)
        self.righe = [0]
        for m in re.finditer('\n', testo):
            self.righe.append(m.end())
        self.pila, self.nodi = [], []

    def handle_starttag(self, tag, attrs):
        if tag in VUOTI:
            return
        riga, col = self.getpos()
        inizio = self.righe[riga - 1] + col
        nodo = Nodo(tag, attrs, inizio, inizio + len(self.get_starttag_text()), self.pila[-1] if self.pila else None)
        self.nodi.append(nodo)
        self.pila.append(nodo)

    def handle_startendtag(self, tag, attrs):
        pass  # <x/>: niente testo dentro

    def handle_endtag(self, tag):
        for i in range(len(self.pila) - 1, -1, -1):
            if self.pila[i].tag == tag:
                del self.pila[i:]
                return

    def handle_data(self, data):
        if self.pila and data.strip():
            self.pila[-1].ha_testo = True


def antenati(nodo):
    p = nodo.padre
    while p:
        yield p
        p = p.padre


def main(percorso):
    testo = open(percorso, encoding='utf-8').read()
    lettore = Lettore(testo)
    lettore.feed(testo)

    def ammesso(n):
        tags = [a.tag for a in antenati(n)]
        return 'body' in tags and n.tag not in SALTA and not SALTA.intersection(tags) and 'data-dal' not in n.attrs

    scelti = [n for n in lettore.nodi if ammesso(n) and (n.ha_testo or 'data-t' in n.attrs)]
    scelti_set = set(map(id, scelti))
    esterni = [n for n in scelti if not any(id(a) in scelti_set for a in antenati(n))]

    usati = [int(m) for m in re.findall(r'data-t="t(\d+)"', testo)]
    prossimo = max(usati, default=0) + 1
    nuovi = []
    for n in esterni:
        if 'data-t' not in n.attrs:
            nuovi.append((n, f't{prossimo}'))
            prossimo += 1

    for n, etichetta in sorted(nuovi, key=lambda x: x[0].fine_apertura, reverse=True):
        chiusura = n.fine_apertura - (2 if testo[n.fine_apertura - 2:n.fine_apertura] == '/>' else 1)
        testo = testo[:chiusura] + f' data-t="{etichetta}"' + testo[chiusura:]

    open(percorso, 'w', encoding='utf-8', newline='').write(testo)
    print(f'{len(esterni)} testi in tutto, {len(nuovi)} etichette nuove.')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'index.html')
