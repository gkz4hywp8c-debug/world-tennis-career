"""Fabrique le fichier à envoyer sur itch.io, à partir du dossier app/. Usage : python3 itch/construire.py <dossier de sortie>"""
import re, shutil, sys, zipfile
from pathlib import Path
R = Path(__file__).resolve().parent; A = R.parent / 'app'; D = Path(sys.argv[1]).resolve() / 'itch-jeu'
if D.exists(): shutil.rmtree(D)
D.mkdir(parents=True)
for d in ('src', 'icons', 'fonts'): shutil.copytree(A / d, D / d)
for f in ('styles.css', 'cartoon.css', 'manifest.webmanifest'): shutil.copy(A / f, D / f)
for f in ('cadre.js', 'cadre.css'): shutil.copy(R / f, D / f)
h = (A / 'index.html').read_text()
h, n = re.subn(r"<script>if\('serviceWorker'in navigator.*?</script>\n?", '', h); assert n == 1  # pas de copie hors ligne chez itch.io
h, n = re.subn(r'(<link rel="stylesheet" href="cartoon\.css[^>]*>)', r'\1\n<link rel="stylesheet" href="cadre.css">', h); assert n == 1
h = h.replace('</body>', '<script type="module" src="cadre.js"></script>\n</body>'); assert 'cadre.js' in h and 'wtc-essai' not in h
(D / 'index.html').write_text(h)
v = re.search(r'application-version" content="([^"]+)', h)[1]; z = D.parent / f'world-tennis-career-itch-V{v}.zip'
with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as o:
    for p in sorted(D.rglob('*')):
        if p.is_file(): o.write(p, p.relative_to(D))
print(z.name, z.stat().st_size // 1024, 'Ko', len(zipfile.ZipFile(z).namelist()), 'fichiers')
