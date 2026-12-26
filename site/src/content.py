"""The site's real content, written once. Every prototype is generated from this, so the words are plain HTML in the page."""
import json,html,os,re
D=os.path.dirname(os.path.abspath(__file__));e=html.escape
PUBS=json.load(open(D+'/pubs.json'))
# ---- the list as HAL gives it: the deploy refreshes it every Monday (HAL_JSON); src/pubs.json is what stands if it cannot
_id=lambda u:re.sub(r'v\d+$','',u.rstrip('/').rsplit('/',1)[-1])
HAL=json.load(open(os.environ.get('HAL_JSON') or D+'/hal-details.json'));_by={_id(d['uri']):d for d in HAL};_lang={_id(p['u']):p['l'] for p in PUBS}
if os.environ.get('HAL_JSON') and len(HAL)>=len(PUBS)*.9:
    OWN=PUBS
    PUBS=[dict(y=int(d['year']),t=d['title'],a=d['authorList'],v='' if d['venue']=='HAL' or d['venue'].startswith('doi:') else d['venue'],k={'SOFTWARE':'Software'}.get(d['kind'],d['kind']),u=d['uri'],l=_lang.get(_id(d['uri'])) or ('fr' if re.search(r'\b(des|les|une|pour|sur|par|du)\b',d['title'],re.I) else 'en')) for d in HAL if d['year']]
    _m={_id(p['u']):p for p in OWN}
    for p in PUBS:   # what was corrected by hand stands, unless HAL now knows more
        m=_m.get(_id(p['u']))
        if m and m['v'] and (not p['v'] or p['k']=='Preprint'!=m['k']):p.update(v=m['v'],k=m['k'],y=m['y'])
    _t=lambda t:re.sub(r'\W+','',t.lower());_h={_t(p['t']) for p in PUBS};PUBS=sorted(PUBS+[p for p in OWN if _id(p['u']) not in _by and _t(p['t']) not in _h],key=lambda p:-p['y'])
one=lambda v:str((v[0] if v else '') if isinstance(v,list) else v or '').strip()
web=lambda u:re.sub(r'^https?://hal\.univ-grenoble-alpes\.fr/','https://hal.science/',u) if re.match(r'https?://',u or '') else ''   # that portal's certificate is not trusted everywhere; the archive itself has the same papers
for p in PUBS:p['d']=dict(_by.get(_id(p['u']),{}));p['u']=web(p['u']) or 'https://hal.science/';p['d']['pdf']=web(p['d'].get('pdf'))
FIX={'EFFECTS OF CLASS DISTRIBUTION SHIFT IN MULTI-LABEL CLASSIFICATION SPLITS: A STUDY CASE ON BIGEARTHNET':'Effects of class distribution shift in multi-label classification splits: a study case on BigEarthNet',
'RENYI DIVERGENCES LEARNING FOR EXPLAINABLE CLASSIFICATION OF SAR IMAGE PAIRS':'Rényi divergences learning for explainable classification of SAR image pairs',
'Designing Sar Images Change-point Estimation Strategies Using an Mse Lower Bound':'Designing SAR images change-point estimation strategies using an MSE lower bound'}
VEN={'ICASSP 2024 - 2024 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP)':'ICASSP 2024','2018 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP)':'ICASSP 2018','2019 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP 2019)':'ICASSP 2019',
'GRETSI 2023 - XXIXème Colloque Francophone de Traitement du Signal et des Images':'GRETSI 2023','GRETSI, XXVIIIème Colloque Francophone de Traitement du Signal et des Images':'GRETSI 2022','International Geoscience and Remote Sensing Symposium (IGARSS)':'IGARSS 2024','International Geoscience and Remote Sensing Symposium':'IGARSS 2022','IGARSS':'IGARSS 2025','EUSIPCO':'EUSIPCO 2026','GRETSI':'GRETSI 2023',
'34th European Signal Processing Conference (EUSIPCO)':'EUSIPCO 2026','30th European Signal Processing Conference (EUSIPCO 2022)':'EUSIPCO 2022','The 29th European Signal Processing Conference (EUSIPCO 2021)':'EUSIPCO 2021','25th European Signal Processing Conference (EUSIPCO 2017)':'EUSIPCO 2017',
'Joint European Conference on Machine Learning and Knowledge Discovery in Databases (ECML PKDD 2023)':'ECML PKDD 2023','Forty-first International Conference on Machine Learning (ICML 2024)':'ICML 2024',
'IEEE Journal of Selected Topics in Applied Earth Observations and Remote Sensing':'IEEE J. Selected Topics in Applied Earth Observations and Remote Sensing'}
FR={'Détection de changements basée sur les covariances de séries d’images SAR'}
for p in PUBS:
    p['t']=FIX.get(p['t'],p['t']).replace("'",'’');p['v']=VEN.get(p['v'],p['v']).replace("'",'’')
    if p['l']=='fr' or p['t'] in FR:p['l']='fr'
    else:p['l']='en'
YEARS=sorted({p['y'] for p in PUBS},reverse=True)
def authors(p):
    A=p['a']
    if len(A)>8:
        n=len(A)-4;A=A[:3];s=', '.join(map(e,A))+', <b>Ammar Mian</b> and '+str(n)+' others';return s
    return ', '.join('<b>Ammar Mian</b>' if a=='Ammar Mian' else e(a) for a in A)
def key(p):
    """a paper's own address on the site: its HAL number, without the version"""
    return re.sub(r'v\d+$','',p['u'].rstrip('/').rsplit('/',1)[1])
def tail(p):
    d=p['d'];vo,i,pg=(one(d.get(k)) for k in('volume','issue','pages'));o=[]
    if vo:o.append(vo+(f'({i})' if i else ''))
    if pg:o.append('pp. '+re.sub(r'\s*-+\s*','–',pg) if re.search('[-–]',pg) else ('art. ' if re.fullmatch(r'\d{5,}',pg) else 'p. ')+pg)
    return ((' ' if vo else ', ')+', '.join(o)) if o else ''
BT=dict(Journal='article',Conference='inproceedings',Chapter='incollection',Book='book',Thesis='phdthesis',HDR='phdthesis',Report='techreport',Preprint='unpublished')
def bib(p):
    d=p['d'];ty=BT.get(p['k'],'misc');n=lambda a:(lambda w:w[-1]+', '+' '.join(w[:-1]) if len(w)>1 else a)(a.split());w=[x for x in re.sub(r'[^A-Za-z\s]',' ',p['t']).split() if len(x)>3]
    r=[('title',p['t']),('author',' and '.join(map(n,p['a']))),('booktitle' if ty in('inproceedings','incollection') else 'journal',d.get('venue') if d.get('venue') and d['venue']!='HAL' and not d['venue'].startswith('doi:') else p['v']),('year',str(p['y'])),('volume',one(d.get('volume'))),('number',one(d.get('issue'))),('pages',one(d.get('pages'))),('doi',d.get('doi','')),('url',p['u'])]
    k=re.sub('[^a-z0-9]','',(p['a'][0].split()[-1]+str(p['y'])+(w[0] if w else '')).lower());return '@'+ty+'{'+k+',\n'+',\n'.join(f'  {a} = {{{re.sub("[{}]","",b)}}}' for a,b in r if b)+'\n}'
def acts(p):
    d=p['d'];o=f'<a href="{e(d["pdf"])}" class="i i-file">PDF</a>' if d.get('pdf') else ''
    if d.get('doi'):o+=f'<a href="https://doi.org/{e(d["doi"])}">DOI</a>'
    return o+f'<button type="button" class="i i-copy" data-bib="{e(bib(p))}">BibTeX</button>'
def ld():
    g=[{'@type':'Person','@id':'https://ammarmian.fr/#me','name':'Ammar Mian','givenName':'Ammar','familyName':'Mian','jobTitle':'Associate professor','url':'https://ammarmian.fr/','knowsAbout':['Statistical signal processing','Riemannian geometry','Machine learning','Synthetic aperture radar','Remote sensing'],'affiliation':{'@type':'CollegeOrUniversity','name':'Université Savoie Mont Blanc','department':{'@type':'Organization','name':'LISTIC, Polytech Annecy-Chambéry'},'url':'https://www.univ-smb.fr/'},'sameAs':['https://github.com/ammarmian','https://scholar.google.com/citations?user=XDirnBMAAAAJ']},{'@type':'WebSite','name':'Ammar Mian','url':'https://ammarmian.fr/','inLanguage':'en'}]
    for p in PUBS:
        a={'@type':'ScholarlyArticle','headline':p['t'],'author':[{'@type':'Person','name':x} for x in p['a']],'datePublished':str(p['y']),'url':p['d'].get('pdf') or p['u'],'sameAs':p['u']}
        if p['v']:a['isPartOf']={'@type':'Periodical','name':p['v']}
        if p['d'].get('doi'):a['identifier']=p['d']['doi']
        g.append(a)
    return '<script type="application/ld+json">'+json.dumps({'@context':'https://schema.org','@graph':g},ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+'</script>'
PROJECTS='''<div class="pj"><h3 class="i i-code"><a href="https://yet-another-research-organisation.github.io/yetanotherspdnet/">Yet Another SPDNet</a></h3><p>Deep learning on symmetric positive definite matrices, in PyTorch: SPDNet layers, Riemannian batch normalisation in seven geometries, residual networks, and gradients written by hand that stay exact on ill-conditioned data. With Florent Bouchard, Guillaume Ginolhac and Matthieu Gallet.</p><p class="ac"><a class="i i-file" href="https://yet-another-research-organisation.github.io/yetanotherspdnet/">Documentation</a><a href="https://github.com/Yet-Another-Research-Organisation/yetanotherspdnet" class="i i-code">Code</a></p></div><div class="pj"><h3 class="i i-terminal"><a href="https://github.com/ammarmian/qanat">Qanat</a></h3><p>A command-line tool for managing and reproducing numerical experiments.</p><p class="ac"><a href="https://github.com/ammarmian/qanat" class="i i-code">Code</a></p></div>'''
def pub(p,tag='li'):
    v=(f'<i>{e(p["v"])}</i>'+e(tail(p))+', ') if p['v'] else ''
    return f'<{tag} class="pub" id="{e(key(p))}" data-k="{e(p["k"])}" data-y="{p["y"]}"><a href="{e(p["u"])}" lang="{p["l"]}">{e(p["t"])}</a><span class="au">{authors(p)}</span><span class="ve">{v}{e(p["k"].lower())}</span><span class="ac">{acts(p)}<a class="pl" href="#{e(key(p))}" aria-label="Link to {e(p["t"])}">link</a></span></{tag}>'
CVPDF='<p class="allbib"><a class="i i-download" href="ammar-mian-cv.pdf">The CV as a PDF, with all publications</a></p>'
ALLBIB='<p class="allbib"><a class="i i-download" href="publications.bib" download>All of them as one BibTeX file</a></p>'
def pubs(n=None): return '<ol class="pubs">'+''.join(pub(p) for p in PUBS[:n])+'</ol>'
def pubs_by_year(attr=lambda y:''):
    return ''.join(f'<section class="yr" id="y{y}"{attr(y)}><h3>{y}</h3><ol class="pubs">'+''.join(pub(p) for p in PUBS if p['y']==y)+'</ol></section>' for y in YEARS)
HOME='''<p>I am an associate professor at LISTIC, Université Savoie Mont Blanc, in Annecy. I work on statistics and machine learning for signals and images.</p><p class="yr-now">In 2026–2027 I am on a CNRS research delegation with the GAIA team at GIPSA-lab, Grenoble.</p>'''
def ppl(rows): return '<ul class="ppl">'+''.join(f'<li><span class="nm">{n}</span><span class="wn">{w}</span><span class="sj" lang="{l}">{s}</span>'+(f'<span class="wi">{x}</span>' if x else '')+'</li>' for n,w,l,s,x in rows)+'</ul>'
PHD_NOW=[('Matthieu Verlynde','since 2024','fr','Apprentissage frugal pour la télédétection','with Y. Yan'),
('Wenli Shi','since 2025','fr','Réseau de diffusions sparses sur des données non textuelles','with F. Pascal (L2S) and M. Jonckheere (LAAS)')]
PHD_PAST=[('Douba Jafuno','2022–2025','fr','Classification de signaux GPR','with G. Ginolhac and N. Stelzenmuller'),
('Olivier Lerda','2021–2024','fr','Détection robuste pour un sonar à croix de Mills','with G. Ginolhac and J.-P. Ovarlez')]
MSC=[('Thibault Pautrel','2025','en','SPDnet federated learning','with F. Bouchard and G. Ginolhac'),('Thomas Petellat','2025','fr','Détection de fissures volcaniques par apprentissage automatique','with C. Lin-Kwong-Chon and Y. Yan'),
('Mamour Ndiaye','2025','fr','Pansharpening avec la variation totale','with Y. Mhiri'),('Emma Molière','2024','en','Pansharpening and unrolling','with A. Bhanot'),('Matthieu Verlynde','2024','en','Efficient algorithms for remote sensing',''),('Matthieu Gallet','2020','fr','Inversion robuste de signaux GPR','with G. Ginolhac')]
STUDENTS=f'<h3>PhD, now</h3>{ppl(PHD_NOW)}<h3>PhD, defended</h3>{ppl(PHD_PAST)}<h3>Master’s</h3>{ppl(MSC)}'
CVROWS=[('2026–2027','CNRS delegation','GAIA team, GIPSA-lab, Grenoble. A year of research'),('2020–now','Associate professor','LISTIC, Polytech Annecy-Chambéry, Université Savoie Mont Blanc'),('2019–2020','Postdoctoral researcher','Aalto University, Finland. Riemannian geometry for statistical learning, with Esa Ollila'),
('2016–2019','PhD','SONDRA, Université Paris-Saclay. Contributions to SAR image time series analysis'),('2016','Engineering degree','Grenoble INP – Phelma, signal processing')]
def cv(rev=False): return '<dl class="cv">'+''.join(f'<div><dt>{a}</dt><dd><b>{b}</b> {c}</dd></div>' for a,b,c in (CVROWS[::-1] if rev else CVROWS))+'</dl>'
SERVICE='''<div class="sv"><h3>Service</h3><p><b><a href="https://gt-rr-iasis.github.io/">GT-RR-IASIS</a></b> Co-animator of the working group on reproducible research in signal and image processing, GdR IASIS, CNRS, 2026–2028, with Rémi Bardenet, Arnaud Breloy, Julien Flamant, Yassine Mhiri and Barbara Pascal</p><p><b><a href="https://ssp27.ieeesps.org/">SSP 2027, Annecy</a></b> Local chair of the IEEE Statistical Signal Processing Workshop, 28 June to 1 July 2027</p><p><b><a href="https://eusipco2027.de/">EUSIPCO 2027, Darmstadt</a></b> Communication team</p><p><b><a href="https://gretsi.fr/">GRETSI</a></b> Web infrastructure, from 2027, joining Dominique Ginhac, who is responsible for it</p><p><b>EUSIPCO 2023, Helsinki</b> Social media manager</p><p><b>Reviewer</b> IEEE Transactions on Signal Processing, IEEE Transactions on Geoscience and Remote Sensing, IEEE JSTSP, IEEE JSTARS, IEEE Signal Processing Letters, IEEE Geoscience and Remote Sensing Letters, Signal Processing, and EUSIPCO</p></div>'''
SANTOKA='''<blockquote id="poem" hidden><p lang="ja">山あれば山を観る<br>雨の日は雨を聴く<br>春夏秋冬<br>あしたもよろし<br>ゆふべもよろし</p><div><p>If there are mountains, I look at the mountains;<br>On rainy days I listen to the rain.<br>Spring, summer, autumn, winter.<br>Tomorrow too will be good.<br>Tonight too is good.</p><cite>Santōka Taneda <span lang="ja">種田山頭火</span></cite></div></blockquote>'''
POEM='''<blockquote class="poem"><p>If there are mountains, I look at the mountains;<br>On rainy days I listen to the rain.<br>Spring, summer, autumn, winter.<br>Tomorrow too will be good.<br>Tonight too is good.</p><cite>Santōka Taneda</cite></blockquote>'''
ELSE=POEM
PLACES=[('sea','The sea floor'),('moon','The moon'),('forest','The deep forest'),('beach','The beach'),('city','The abandoned city'),('space','Deep space'),('rain','The city in the rain')]
DOORS='<div class="doors"><h3>Through the tower door</h3><ul>'+''.join(f'<li><button data-world="{k}" aria-pressed="false">{n}</button></li>' for k,n in PLACES)+'</ul><button class="back" data-world="" hidden>Back to the tower</button></div>'
CONTACT='''<p class="mail i i-mail"><span>ammar.mian at univ-smb.fr</span></p><p class="i i-pin">LISTIC, Polytech Annecy-Chambéry<br>Office A131, 5 chemin de Bellevue<br>74940 Annecy-le-Vieux, France</p><p class="i i-link"><a href="https://github.com/ammarmian">GitHub</a>, <a href="https://hal.science/search/index/?q=*&amp;authIdHal_s=ammar-mian">HAL</a> and <a href="https://scholar.google.com/citations?user=XDirnBMAAAAJ">Google Scholar</a></p>'''
def face(fam,f,w): return f'@font-face{{font-family:"{fam}";src:url(../fonts/{f}-normal.woff2) format("woff2");font-weight:{w};font-display:swap}}@font-face{{font-family:"{fam}";src:url(../fonts/{f}-italic.woff2) format("woff2");font-weight:{w};font-style:italic;font-display:swap}}'
FACES=dict(garamond=face('EB Garamond','garamond','400 800'),alegreya=face('Alegreya','alegreya','400 900'),newsreader=face('Newsreader','newsreader','200 800'),hanken=face('Hanken Grotesk','hanken','100 900'),literata=face('Literata','literata','200 900'),cormorant=face('Cormorant','cormorant','300 700'))
# ---- prototype C: everything, by year
_pub={y:[p for p in PUBS if p['y']==y] for y in YEARS}
EV={2025:[('students','Wenli Shi starts a PhD','<span lang="fr">Réseau de diffusions sparses sur des données non textuelles</span>, with F. Pascal (L2S) and M. Jonckheere (LAAS)'),('students','Douba Jafuno defends','4 November. <span lang="fr">Classification de signaux GPR</span>, with G. Ginolhac and N. Stelzenmuller'),('students','Three master’s projects','Thibault Pautrel on SPDnet federated learning, with F. Bouchard and G. Ginolhac. Thomas Petellat on detecting volcanic cracks, with C. Lin-Kwong-Chon and Y. Yan. Mamour Ndiaye on pansharpening with total variation, with Y. Mhiri.')],
2024:[('students','Olivier Lerda defends','17 December. <span lang="fr">Détection robuste pour un sonar à croix de Mills</span>, with G. Ginolhac and J.-P. Ovarlez'),('students','Matthieu Verlynde starts a PhD','<span lang="fr">Apprentissage frugal pour la télédétection</span>, with Y. Yan'),('students','Two master’s projects','Emma Molière on pansharpening and unrolling, with A. Bhanot. Matthieu Verlynde on efficient algorithms for remote sensing.')],
2023:[('students','Olivier Lerda starts a PhD','')],2022:[('students','Douba Jafuno starts a PhD','')],
2020:[('cv','Associate professor','LISTIC, Polytech Annecy-Chambéry, Université Savoie Mont Blanc'),('students','A master’s project','Matthieu Gallet, <span lang="fr">Inversion robuste de signaux GPR</span>, with G. Ginolhac')],
2019:[('cv','Doctorate','<span lang="fr">Contributions à l’analyse de séries temporelles d’images SAR</span>, SONDRA, Université Paris-Saclay'),('cv','Postdoctoral researcher','Aalto University, Finland. Riemannian geometry for statistical learning, with Esa Ollila')],
2016:[('cv','Engineering degree','Grenoble INP – Phelma, signal processing'),('cv','PhD begins','SONDRA, Université Paris-Saclay, on time series of SAR images')]}
ALLY=sorted(set(YEARS)|set(EV)|{2026},reverse=True)
EV.setdefault(2026,[]).append(('elsewhere','Elsewhere','Seven places behind the tower door.<!--DOORS-->'))
def timeline():
    o=''
    for y in ALLY:
        o+=f'<section class="yr" id="y{y}" data-y="{y}"><h2>{y}</h2>'+''.join(f'<div class="ev" data-kind="{k}"><h3>{t}</h3>'+(f'<p>{x}</p>' if x else '')+'</div>' for k,t,x in EV.get(y,[]))
        P=_pub.get(y,[])
        if P:o+=f'<div class="ev" data-kind="publications"><p class="ct">{len(P)} publication{"s" if len(P)>1 else ""}</p><ol class="pubs">'+''.join(pub(p) for p in P)+'</ol></div>'
        o+='</section>'
    return o
timeline_=timeline
def timeline():return timeline_().replace('<!--DOORS--></p>','</p>'+DOORS)
def yearlinks(): return ''.join(f'<a href="#y{y}">{y}</a>' for y in ALLY)

# ---- the old computer: settings, and the colophon
def pick(n,t,l): return f'<fieldset><legend>{t}</legend>'+''.join(f'<label><input type="radio" name="{n}" value="{v}"><span>{x}</span></label>' for v,x in l)+'</fieldset>'
SETTINGS='<form id="set">'+pick('detail','Detail',[('auto','Automatic'),('full','Full'),('soft','Coarser land'),('still','Still land')])+pick('rate','Pictures a second',[('15','15'),('30','30'),('60','60')])+pick('px','Pixel size',[('1','As painted'),('2','Medium'),('3','Large'),('4','Huge')])+'<fieldset><legend><label for="blur">Blur behind the tower</label></legend><input id="blur" type="range" name="blur" min="0" max="9" step="1"></fieldset>'+pick('sky','Weather',[('annecy','As in Annecy'),('clear','Clear'),('cloud','Clouds'),('rain','Rain'),('storm','Storm'),('snow','Snow'),('wind','Wind'),('fog','Fog')])+pick('speed','The island travels',[('0','Stays here'),('0.5','Slowly'),('1','As usual'),('3','Fast')])+'<fieldset id="lands"><legend>Go and see</legend>'+''.join(f'<button type="button" data-tv="{v}">{x}</button>' for v,x in((600,'The sea'),(2600,'The plains'),(4500,'The forest'),(6200,'The mountains'),(8000,'The clouds')))+'</fieldset>'+pick('life','Animals',[('1','Out and about'),('0','Asleep')])+pick('flies','Fireflies, at night',[('0','None'),('64','Some'),('160','Many')])+'<p class="fine">Drag the tower to turn it, and drag with the right button to move it. On a phone, one finger turns it and two move it. A floor that is touched leads to its page.</p><p id="stats" aria-hidden="true"></p><button type="button" data-reset>Everything as it was</button><p class="note">These choices are kept in this browser only. No cookies.</p></form>'
COLOPHON='''<dl class="colo"><div><dt>Design</dt><dd>Ammar Mian</dd></div><div><dt>Drawn and coded</dt><dd>With Claude, in Claude Code</dd></div><div><dt>The tower</dt><dd>Modelled in code and painted in 96 views, one for every 3.75 degrees, in the 84 colours of the Paper &amp; Pixel set. Your graphics chip puts the views, the sky and the weather together.</dd></div><div><dt>Type</dt><dd>Newsreader, and Pirata One for the name. In the boat: Cormorant and EB Garamond.</dd></div><div><dt>Music</dt><dd>In the boat: RPG_Town_Ambience_1 by <a href="https://opengameart.org/content/rpgtownambience1">HitCtrl</a>, and under water calm bgm by <a href="https://opengameart.org/content/calm-bgm">syncopika</a>, both <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a></dd></div><div><dt>Made with</dt><dd>HTML, CSS and JavaScript without a framework, WebGL 2, and anime.js for the camera</dd></div><div><dt>Publications</dt><dd>From the <a href="https://hal.science/">HAL</a> open archive</dd></div><div><dt>Weather</dt><dd>Annecy’s, by <a href="https://open-meteo.com/">Open-Meteo</a></dd></div><div><dt>Printed by</dt><dd>GitHub Actions, on GitHub Pages. There is no server behind it. The <a href="https://github.com/AmmarMian/ammarmian.github.io">source</a> is open.</dd></div></dl>'''
