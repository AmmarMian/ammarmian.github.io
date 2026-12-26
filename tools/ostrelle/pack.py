"""Packs the pictures and tables of the boat game (site/ostrelle).

    python3 tools/ostrelle/pack.py FIRST LANDS.npz FOLK.npz ITEMS site/ostrelle

FIRST is the first version (site/ostrelle in commit 3e98318), which kept everything as base64 PNG inside data.js and map0-3.js;
LANDS.npz and FOLK.npz come from lands.py and folk.py; ITEMS is sprites/items of the Paper & Pixel pack. This writes
  sea/<row><col>.webp  the map in 64 lossless tiles: colour index, height, flags (and 1 for heights above 255, 2 for those below 0)
  chart.webp           the whole of it by daylight, small
  atlas.webp           every sprite sheet on one sheet, index + 1, 0 is empty
  mosaic.webp, finds.webp, faces.webp
  data.json            weeds, lamps, finds..., where each sheet lies, and the height grid the boat and the animals steer by
"""
import sys,json,io,base64,os
import numpy as np
from multiprocessing import Pool
from PIL import Image
first,east,folk,items,dst=sys.argv[1:6];SC,SIN,COS=13,.8988,.4384
rd=lambda f:open(f'{first}/{f}.js').read()
im=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])))
def save(a):
    a,f=a;Image.fromarray(a).save(f'{dst}/{f}','WEBP',lossless=True,quality=100,method=6,exact=True);return f,os.path.getsize(f'{dst}/{f}')//1024
def vn(x,y,s,seed=0):
    h=lambda i,j:(lambda q:q-np.floor(q))(np.sin(i*12.9898+j*78.233+seed)*43758.5453);x=x/s;y=y/s;i,j=np.floor(x),np.floor(y);u,v=x-i,y-j;return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v
def steer(g):
    """what the boat, the swimmer and the animals steer by. walls: runs of open and closed cells, a quarter unit each; low: the ground, by the half unit, in half units, each row less the one before"""
    f=g.copy();v=np.full(g.shape[1],1)
    for b in range(len(g)-1,-1,-1):v=np.where(g[b]>-200,g[b],v);f[b]=v       # behind tall things: the first open ground beyond
    w=f>196;c=np.flatnonzero(np.diff(np.r_[0,w.ravel(),0]));runs=np.diff(np.r_[0,c]);k=np.where(w,-999,f).reshape(len(g)//2,2,-1,2).max((1,3));k=np.where(k<-900,101,(k+200)//4+1);d=k.copy();d[1:]-=k[:-1];return dict(walls=runs.tolist(),low=''.join(chr(q+40 if q>=0 else 160-q) for q in d.ravel()))
def weeds(L):
    """by columns, neighbours together: small numbers"""
    L=sorted(L,key=lambda q:(q[0]//6,q[1]));c=lambda i,m:[round(q[i]*m) for q in L];d=lambda a:[b-e for b,e in zip(a,[0]+a)];return [d(c(0,10)),d(c(1,10)),d(c(2,10)),c(3,10),c(4,1),c(5,100)]
def main():
    s=rd('data');D,n=json.JSONDecoder().raw_decode(s[s.index('{'):]);r=s[s.index('{')+n:];IM=json.JSONDecoder().raw_decode(r[r.index('{'):])[0]
    q=np.load(east);M=q['map'].astype(int);X=json.loads(str(q['meta']));H,W,_=M.shape;jobs=[];TW,TH=600,440;os.makedirs(dst+'/sea',exist_ok=True);R=np.dstack([M[...,0],M[...,1]&255,M[...,2]<<5|(M[...,1]>255)|((M[...,1]<0)*2)]).astype(np.uint8)
    for j in range(H//TH):
        for i in range(W//TW):jobs.append((R[j*TH:(j+1)*TH,i*TW:(i+1)*TW].copy(),f'sea/{j}{i}.webp'))
    # three more steps of dark for the pit
    pal=np.array(D['pal'],float)
    for L in D['lut']:
        for f in(.84,.68,.52):L.append([int(np.argmin((((pal-(pal[c]*f+np.array([9,8,26])*(1-f)))**2)*[1,1.3,1]).sum(1))) for c in L[8]])
    # the highest point over each quarter of a world unit
    GX,GY,GR=186,156,4;gw,gh=GX*2*GR,GY*2*GR;y,x=np.mgrid[0:H,0:W];z=M[...,1].astype(float);a=np.floor(((x-W/2)/SC+GX)*GR).astype(int);b=np.floor(((-(y-H/2)/SC-(z/8-12)*COS)/SIN+GY)*GR).astype(int);ok=(a>=0)&(b>=0)&(a<gw)&(b<gh);top=np.full(gw*gh,-200);np.maximum.at(top,b[ok]*gw+a[ok],np.minimum(M[...,1][ok],300))
    floor=lambda x,y:round(float(top[int((y+GY)*GR)*gw+int((x+GX)*GR)])/8-12,2)
    # the chart
    d=13-(z/8-12);l=np.floor(np.where(d<=0,0,np.where(d<2,.9+d*.1,np.where(d>27,np.minimum(11.4,8.4+(d-27)*.25),np.minimum(8.4,1.1+np.maximum((d-2)/19,0)**1.3*7))))+.3).astype(int);C=pal[np.array(D['lut'][0])[l,M[...,0]]].reshape(H//4,4,W//4,4,3).mean((1,3)).round().astype(np.uint8);Image.fromarray(C).save(dst+'/chart.webp','WEBP',quality=82,method=6)
    # sheets
    F=np.load(folk);S={};old=dict(gull=16,duck=16,duckling=16,find=1,tes=1,leaf=1)
    for k,nh in old.items():v=D['spr'][k];S[k]=dict(v,nh=nh,im=np.array(im(IM['m_'+k]).convert('L')))
    for k,v in D['fish'].items():S[k]=dict(w=v['cell'],h=v['cell'],n=v['n'],nh=16,im=np.array(im(IM['f_'+k]).convert('L')))
    import importlib.util;NH=dict(boat=(32,4),oars=(32,9),fox=(16,32),swim=(16,44),surf=(16,4),leap=(16,5),frog=(8,8),heron=(8,12),otter=(16,6),swallow=(16,3),lily=(1,4),cat=(1,4),owl=(1,4),toad=(1,4),turt=(1,4),mole=(1,4),pie=(1,4),walk=(8,12),pier=(1,1),float=(1,4),net=(1,3))
    for k,(nh,nf) in NH.items():q=F[k];S[k]=dict(w=q.shape[1]//nf,h=q.shape[0]//nh,n=nf,nh=nh,im=q)
    # the eight new things
    NEW=[('playbook',138.5,-3.2,'scroll'),('star',134.6,8.5,'star'),('hymnal',-117,31,'book_open'),('moon',-139,-14.2,'coin'),('herbarium',-6,98.8,'leaf'),('tonic',-46.5,101.2,'potion_green'),('log',-3.5,-101.5,'quill'),('needle',27.6,-112.6,'sword')]
    pal=D['pal'];key={tuple(c):i+1 for i,c in enumerate(pal)};big=np.array(im(IM['finds32']).convert('RGBA'));fs=S['find']['im'];bigs=[big];small=[fs]
    for k,x,y,it in NEW:
        q=Image.open(f'{items}/{it}.png').convert('RGBA');fr=json.load(open(f'{items}/{it}.json'));q=q.crop((0,0,fr['w'],fr['h']));q=q.crop(q.getbbox());c=Image.new('RGBA',(32,32));m=min(1,32/max(q.size));q=q if m==1 else q.resize((int(q.width*m),int(q.height*m)),0);c.paste(q,((32-q.width)//2,(32-q.height)//2));bigs.append(np.array(c))
        g=c.crop(c.getbbox());m=min(1,14/max(g.size));g=g.resize((max(1,round(g.width*m)),max(1,round(g.height*m))),0);t=Image.new('RGBA',(16,16));t.paste(g,((16-g.width)//2,(16-g.height)//2));t=np.array(t);o=np.zeros((16,16),np.uint8)
        for a in range(16):
            for b in range(16):
                if t[a,b,3]>127:p=t[a,b,:3].astype(int);o[a,b]=1+min(range(84),key=lambda i:sum((int(pal[i][e])-p[e])**2 for e in range(3)))
        d=np.pad(o>0,1);o2=np.pad(o,1);ed=(np.roll(d,1,0)|np.roll(d,-1,0)|np.roll(d,1,1)|np.roll(d,-1,1))&~d;o2[ed]=1;small.append(o2[1:-1,1:-1]);D['finds'].append([k,x,y,floor(x,y)])
    S['find'].update(im=np.hstack(small),n=len(D['finds']));Image.fromarray(np.hstack(bigs)).save(dst+'/finds.webp','WEBP',lossless=True,quality=100,method=6)
    f=np.hstack([F['face_'+k] for k in('cat','owl','toad','turt','mole','pie')]);P=np.array(pal+[[0,0,0]],np.uint8);Image.fromarray(np.dstack([P[np.maximum(f,1).astype(int)-1],((f>0)*255).astype(np.uint8)])).save(dst+'/faces.webp','WEBP',lossless=True,quality=100,method=6)
    AW=4096;A=np.zeros((8192,AW),np.uint8);free=[(0,0,AW,8192)]
    for k in sorted(S,key=lambda k:-S[k]['im'].shape[0]):
        h,w=S[k]['im'].shape;c=[q for q in free if q[2]>=w and q[3]>=h];x,y,fw,fh=min(c,key=lambda q:(q[1],q[2]-w,q[0]));free.remove((x,y,fw,fh));free+=[(x+w,y,fw-w,fh),(x,y+h,w,fh-h)] if fw-w>fh-h else [(x+w,y,fw-w,h),(x,y+h,fw,fh-h)];A[y:y+h,x:x+w]=S[k].pop('im');S[k].update(ax=x,ay=y)
    A=A[:max(v['ay']+v['h']*v['nh'] for v in S.values())];assert A.shape[0]<=4096,A.shape;jobs+=[(np.dstack([A]*3),'atlas.webp'),(np.array(im(IM['mos']).convert('RGB')),'mosaic.webp')]
    D['lamps']+=X['lamps'];D['weeds']+=X['weeds'];D['vents']+=[[x,y,floor(x,y)] for x,y in((131.5,1.5),(148,6),(140,-3),(114,-42),(163,-48),(104,12),(134,41.5),(172,8),(-138,-17),(-125,60),(-150,-34),(33.5,96),(34,112),(12,-104),(44,-108),(28,-94),(90,-100),(-30,-104))]
    D['mos']=[D['mos'][0]+1200,D['mos'][1]+880]
    D.update(W=W,H=H,spr=S,tile=[TW,TH],blank=[45,0],song=X['song'],lilies=X['lilies'],perch=X['perch'],place=X['place'],**steer(top.reshape(gh,gw)),weeds=weeds(D['weeds']));D.pop('fish',None);json.dump(D,open(dst+'/data.json','w'),separators=(',',':'),ensure_ascii=False)
    with Pool(6) as P_:
        for f,k in P_.imap_unordered(save,jobs):print(f,k,end=' | ')
    print('\natlas',A.shape,'data',os.path.getsize(dst+'/data.json')//1024,'KB finds',D['finds'][-8:])
if __name__=='__main__':main()
