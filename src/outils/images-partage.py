"""Images de partage LinkedIn (1200 x 627) des cas clients et des publications.
Lancement : python3 src/outils/images-partage.py  (demande playwright et chromium)
Sans image, la page utilise images/og-image.jpg."""
import json, pathlib, html, sys, glob
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parents[1]; S = R / 'statique'; D = S / 'images' / 'partage'; D.mkdir(exist_ok=True)
lire = lambda n: json.loads((R / 'contenus' / f'{n}.json').read_text())
nom = {m['id']: m['nom'] for m in lire('equipe')}
t = lambda s: html.escape(s.replace("'", '’')).replace(' :', '\u00a0:').replace(' ?', '\u00a0?').replace(' %', '\u00a0%').replace(' M€', '\u00a0M€').replace(' M$', '\u00a0M$')
CSS = """@font-face{font-family:M;src:url(polices/manrope.woff2);font-weight:200 800}*{box-sizing:border-box;margin:0}
body{width:1200px;height:627px;background:#1C2C45;color:#fff;font-family:M;padding:64px 72px;display:flex;flex-direction:column;position:relative;overflow:hidden}
.rose{position:absolute;right:-230px;top:-90px;width:800px;opacity:.13}h1{font-size:62px;line-height:1.1;letter-spacing:-.02em;font-weight:300;max-width:1000px}h1 b{font-weight:800;display:block}
.genre{font-size:26px;color:#F28A3C;font-weight:700;margin-bottom:22px}.r{font-size:31px;line-height:1.4;font-weight:500;color:#D6DCE5;max-width:960px;margin-top:30px}
.bas{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;font-size:24px;color:#D6DCE5}.bas img{height:56px}
.photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.voile{position:absolute;inset:0;background:linear-gradient(90deg,rgba(20,31,51,.94) 30%,rgba(20,31,51,.45))}body>*:not(.rose):not(.photo):not(.voile){position:relative}"""
def page(genre, h1, texte, qui, photo=''):
    fond = f'<img class="photo" src="{photo}"><div class="voile"></div>' if photo else '<img class="rose" src="images/rose-des-vents.webp">'
    return f'<!doctype html><meta charset="utf-8"><style>{CSS}</style><body>{fond}<p class="genre">{genre}</p><h1>{h1}</h1><p class="r">{texte}</p><div class="bas"><img src="images/logo-opvalue-sombre.webp"><span>{qui}</span></div>'
L = [(m['adresse'], page('Cas client', f"{t(m['titre'][0])} <b>{t(m['titre'][1])}</b>", t(m['resultat']), t(nom[m['membre']]))) for m in lire('missions')['missions']]
L += [(p['adresse'], page('Article', f"<b>{t(p['seo'])}</b>", '', t(nom[p['auteur']]), f"images/publications/{p['image']}" if p['image'] else '')) for p in lire('publications')]
exe = next(iter(glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome')), None)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=exe); g = b.new_page(viewport={'width': 1200, 'height': 627}); f = S / '_partage.html'
    try:
        for a, h in L:
            f.write_text(h); g.goto(f.as_uri()); g.evaluate('document.fonts.ready')
            if g.evaluate("document.querySelector('.bas').getBoundingClientRect().top < document.querySelector('.r').getBoundingClientRect().bottom + 10"): print('à vérifier :', a)
            g.screenshot(path=str(D / f'{a}.jpg'), type='jpeg', quality=82)
    finally: f.unlink(missing_ok=True); b.close()
print(len(L), 'images')
