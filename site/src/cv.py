"""python3 site/src/cv.py OUT.pdf : the CV as a PDF, typeset by Typst (site/cv/cv.typ) from the same words as the site (content.py)"""
import json,os,re,shutil,subprocess,sys,tempfile,datetime
from html.parser import HTMLParser
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import content as C
CV=os.path.join(os.path.dirname(C.D),'cv')
class Runs(HTMLParser):
    """a piece of the site's HTML as a list of runs: text, bold, italic, link, language"""
    def __init__(s,h):super().__init__();s.st=[];s.o=[];s.feed(h);s.close()
    def handle_starttag(s,t,a):
        if t!='br':s.st.append((t,dict(a)))
    def handle_endtag(s,t):
        while s.st and s.st.pop()[0]!=t:pass
    def handle_data(s,d):
        g=lambda k:next((a[k] for _,a in reversed(s.st) if a.get(k)),'');T=[t for t,_ in s.st]
        s.o.append(dict(t=re.sub(r'(\d) (January|February|March|April|May|June|July|August|September|October|November|December)','\\1\u00a0\\2',d.replace('\u2010','-')),b='b' in T,i='i' in T,u=g('href'),l=g('lang'),p=T[0] if T else '',c=g('class')))
runs=lambda h:Runs(h).o
def parts(h,tag):
    """what stands in each <tag>…</tag>"""
    return [x.split('</'+tag+'>')[0].split('>',1)[1] for x in h.split('<'+tag)[1:]]
def entry(h):
    """<b>Title</b> words: the title apart from the words"""
    a,b=h.split('</b>',1);r=runs(a+'</b>')[0];return dict(title=r['t'],url=r['u'],text=runs(b.strip()))
KINDS=[('Journal articles',('Journal',)),('Conference papers',('Conference',)),('Chapters and thesis',('Chapter','Book','Thesis','HDR')),('Preprints and reports',('Preprint','Report')),('Archived software',('Software',))]
known={k for _,K in KINDS for k in K}
def paper(p):
    v=(f'<i>{C.e(p["v"])}</i>'+C.e(C.tail(p))) if p['v'] else ''
    return dict(year=str(p['y']),title=p['t'].replace('\u2010','-'),lang=p['l'],url=p['u'],doi=p['d'].get('doi') or '',authors=runs(C.authors(p)),venue=runs(v),kind=p['k'])
def data():
    home=parts(C.HOME,'p');ppl=lambda R:[dict(name=n,when=w,title=s,lang=l,w=x) for n,w,l,s,x in R]
    sv=[entry(x) for x in parts(C.SERVICE,'p')]
    pj=[dict(title=(r:=runs(parts(x,'h3')[0])[0])['t'],url=r['u'],text=runs(parts(x,'p')[0])) for x in C.PROJECTS.split('<div class="pj">')[1:]]
    G=[dict(name=n,items=[paper(p) for p in C.PUBS if p['k'] in K]) for n,K in KINDS];rest=[paper(p) for p in C.PUBS if p['k'] not in known]
    if rest:G.append(dict(name='Other',items=rest))
    ct=[runs(x) for x in parts(C.CONTACT,'p')]
    return dict(about=runs(home[0]),now=runs(home[1]) if len(home)>1 else [],contact=ct,positions=[dict(when=a,title=b,text=c) for a,b,c in C.CVROWS],service=sv,projects=pj,
        students=[dict(name=n,items=ppl(R)) for n,R in (('PhD, now',C.PHD_NOW),('PhD, defended',C.PHD_PAST),('Master’s',C.MSC))],papers=[g for g in G if g['items']],date=datetime.date.today().strftime('%B %Y'))
def make(out,typst=None):
    typst=typst or os.environ.get('TYPST') or shutil.which('typst')
    if not typst:return False
    os.makedirs(os.path.dirname(os.path.abspath(out)),exist_ok=True);f=tempfile.NamedTemporaryFile('w',suffix='.json',dir=CV,prefix='.words-',delete=False)
    try:
        json.dump(data(),f,ensure_ascii=False);f.close()
        subprocess.run([typst,'compile','--root',CV,'--font-path',CV+'/fonts','--ignore-system-fonts','--input','words='+os.path.basename(f.name),CV+'/cv.typ',out],check=True)
    finally:os.unlink(f.name)
    return True
if __name__=='__main__':
    o=sys.argv[1] if len(sys.argv)>1 else 'cv.pdf'
    if not make(o):sys.exit('Typst is not installed: brew install typst')
    print(o,os.path.getsize(o)//1024,'KB')
