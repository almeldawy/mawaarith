"""Recopie le Livre des héritages depuis le site Al-Moulakhkhas-Al-Fiqhi vers assets/livre.js.
Usage : python3 outils/importer-livre.py /chemin/vers/Al-Moulakhkhas-Al-Fiqhi"""
import html, json, pathlib, re, sys
src = pathlib.Path(sys.argv[1]) / 'kitab-13'
livre = []
for n in range(2, 27):
    s = (src / f'sub-13-{n}.html').read_text(encoding='utf8')
    titre = html.unescape(re.search(r'<title>(.*?) — Al-Moulakhkhas', s)[1])
    corps = re.search(r'(?s)<template id="chapter-content">(.*?)</template>', s)[1].strip()
    assert '<script' not in corps
    livre.append({'n': n, 'titre': titre, 'html': corps})
out = pathlib.Path(__file__).resolve().parent.parent / 'assets' / 'livre.js'
out.write_text('/* Généré par outils/importer-livre.py : ne pas modifier à la main. */\nwindow.LIVRE=' + json.dumps(livre, ensure_ascii=False) + ';\n', encoding='utf8')
print(len(livre), 'chapitres')
