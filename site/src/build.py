"""python3 src/build.py : writes the pages of the site from src/content.py and src/*.html"""
import re,os,sys,hashlib,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import content as C
R=os.environ.get('SITE_OUT') or os.path.dirname(C.D)
def guard(s,own=None):   # only the scripts of our own template are allowed, never one that came in with the data
    h=' '.join("'sha256-"+base64.b64encode(hashlib.sha256(x.encode()).digest()).decode()+"'" for x in re.findall(r'<script>(.*?)</script>',own or s,re.S))
    p=f"default-src 'none'; script-src 'self' {h}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' https://api.open-meteo.com; manifest-src 'self'; base-uri 'none'; form-action 'none'"
    return s.replace('<meta charset="utf-8">',f'<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="{p}"><meta name="referrer" content="strict-origin-when-cross-origin">',1)
def fill(f):t=open(f'{C.D}/{f}').read();return re.sub(r'\{\{(.+?)\}\}',lambda m:str(eval(m[1],vars(C))),t),t
def put(n,s,own=None):
    if n.endswith('.html'):s=guard(s,own)
    os.makedirs(os.path.dirname(f'{R}/{n}') or '.',exist_ok=True);open(f'{R}/{n}','w').write(s);print(n,len(s)//1024,'KB')
for n in('index.html','Publications.html'):put(n,*fill(n))
put('text/index.html',*fill('text.html'))
put('legal/index.html',*fill('legal.html'))
put('publications.bib','\n\n'.join(map(C.bib,C.PUBS))+'\n')
# earlier addresses of the site lead to the rooms of the tower
def turn(n,up,to):put(n,f'''<!DOCTYPE html>
<html lang="en"><meta charset="utf-8"><title>Ammar Mian</title><script>location.replace("{up}{to}")</script><meta http-equiv="refresh" content="0;url={up}{to}"><link rel="canonical" href="https://ammarmian.fr/"><p><a href="{up}{to}">Ammar Mian</a></p></html>
''')
for n in('CV','Students','Contact'):turn(n+'.html','./','#'+n.lower())
for n,to in dict(about='#cv',publications='#publications',projects='#projects',contact='#contact',now='#students',students='#students',cv='#cv',publication='#publications',student='#students',project='#projects',elsewhere='',settings='#settings',colophon='#colophon').items():turn(n+'/index.html','../',to)
# the CV as a PDF, from the same words; without Typst on this machine the rest of the site is still built
import cv
if cv.make(f'{R}/ammar-mian-cv.pdf'):print('ammar-mian-cv.pdf',os.path.getsize(f'{R}/ammar-mian-cv.pdf')//1024,'KB')
elif os.environ.get('CI'):sys.exit('no Typst: the CV could not be made')
else:print('ammar-mian-cv.pdf left out: Typst is not installed (brew install typst)')
turn('console/index.html','../','old/console')
