"""Construit dist/index.html (fichier unique à coller dans Report Builder / tableau de bord DHIS2).
Usage : python3 build.py   (depuis la racine du dépôt)"""
import os, shutil, subprocess, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
os.makedirs('build', exist_ok=True); os.makedirs('dist', exist_ok=True)
for s in ('patch_ppt.py',):
    subprocess.run([sys.executable, '-I', 'scripts/' + s], check=True)
shutil.copy('build/template_v3.html', 'build/template.html')
for s in ('patch_live.py', 'patch_dhisf.py'):
    subprocess.run([sys.executable, '-I', 'scripts/' + s], check=True)
html = open('build/template.html', encoding='utf-8').read().replace('/*__DATA__*/', 'null')
open('dist/index.html', 'w', encoding='utf-8').write(html)
print('dist/index.html', len(html), 'octets')
