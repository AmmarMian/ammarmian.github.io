"""Packs the pictures and tables of the boat game (site/ostrelle).

    python3 tools/ostrelle/pack.py DIR_WITH_THE_FIRST_VERSION site/ostrelle

The first version (commit 3e98318, site/ostrelle) kept everything as base64 PNG inside data.js and map0-3.js. This writes
  sea/<row><col>.webp  the map in 16 lossless tiles: colour index, height, flags
  atlas.webp           every sprite sheet on one sheet, index + 1, 0 is empty
  mosaic.webp, finds.webp
  data.json            weeds, lamps, finds..., where each sheet lies, and the height grid the boat and the fish steer by
"""
import sys,re,json,io,base64,math,os
import numpy as np
from PIL import Image
src,dst=sys.argv[1:3]
rd=lambda f:open(f'{src}/{f}.js').read()
s=rd('data');D,n=json.JSONDecoder().raw_decode(s[s.index('{'):]);r=s[s.index('{')+n:];IM=json.JSONDecoder().raw_decode(r[r.index('{'):])[0]
im=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])))
save=lambda a,f:(Image.fromarray(a).save(f'{dst}/{f}','WEBP',lossless=True,quality=100,method=6,exact=True),print(f,os.path.getsize(f'{dst}/{f}')//1024,'KB'))[0]
M=np.vstack([np.array(im(re.search(r'"(data:[^"]+)"',rd(f'map{i}'))[1]).convert('RGB')) for i in range(4)]);H,W,_=M.shape;assert (W,H)==(D['W'],D['H'])
os.makedirs(dst+'/sea',exist_ok=True);TW,TH=600,440
for j in range(H//TH if not os.path.exists(dst+'/sea/33.webp') else 0):   # remove site/ostrelle/sea to make them again
    for i in range(W//TW):save(M[j*TH:(j+1)*TH,i*TW:(i+1)*TW],f'sea/{j}{i}.webp')
# the sheets, tallest first, on shelves
NH=dict(boat=32,swim=16,surf=16,leap=16,duck=16,duckling=16,gull=16);S={}
for k,v in D['spr'].items():S[k]=dict(v,nh=NH.get(k,1),im=np.array(im(IM['m_'+k]).convert('L')))
for k,v in D['fish'].items():S[k]=dict(w=v['cell'],h=v['cell'],n=v['n'],nh=16,im=np.array(im(IM['f_'+k]).convert('L')))
AW=2048;A=np.zeros((4096,AW),np.uint8);free=[(0,0,AW,4096)]   # guillotine
for k in sorted(S,key=lambda k:-S[k]['im'].size):
    h,w=S[k]['im'].shape;c=[q for q in free if q[2]>=w and q[3]>=h];x,y,fw,fh=min(c,key=lambda q:(q[1]+h,q[2]-w));free.remove((x,y,fw,fh))
    free+=[(x+w,y,fw-w,fh),(x,y+h,w,fh-h)] if fw-w>fh-h else [(x+w,y,fw-w,h),(x,y+h,fw,fh-h)]
    A[y:y+h,x:x+w]=S[k].pop('im');S[k].update(ax=x,ay=y)
A=A[:max(v['ay']+v['h']*v['nh'] for v in S.values())]
save(np.dstack([A]*3),'atlas.webp');save(np.array(im(IM['mos']).convert('RGB')),'mosaic.webp');f=im(IM['finds32']);f.save(dst+'/finds.webp','WEBP',lossless=True,quality=100,method=6)
# the highest point over each quarter of a world unit, as seen from above (row by row, one character a cell)
SC,SIN,COS,GX,GY,GR=13,.8988,.4384,93,80,4;gw,gh=GX*2*GR,GY*2*GR
y,x=np.mgrid[0:H,0:W];z=M[...,1].astype(float);a=np.floor(((x-W/2)/SC+GX)*GR).astype(int);b=np.floor(((-(y-H/2)/SC-(z/8-12)*COS)/SIN+GY)*GR).astype(int)
ok=(a>=0)&(b>=0)&(a<gw)&(b<gh);top=np.zeros(gw*gh,int);np.maximum.at(top,b[ok]*gw+a[ok],M[...,1][ok].astype(int)+1)
D['spr']=S;D.pop('fish');D['tile']=[TW,TH];D['blank']=[45,0];D['grid']=''.join(chr(v+40) for v in top)
open(dst+'/data.json','w').write(json.dumps(D,separators=(',',':'),ensure_ascii=False));print('data.json',os.path.getsize(dst+'/data.json')//1024,'KB',A.shape)
