"""python3 tools/cv/art.py : the pictures of the CV (site/cv/art) from the painted tower and the sprites of the site; needs Pillow and numpy"""
import math,json,os,re
import numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));D=R+'/site/engine/tower/'
load=lambda f:json.loads(re.search(r'=\s*(\{.*\})',open(D+f).read(),re.S)[1]);J=dict(M=load('tower.json.js'),T=load('atlas.js'));M=J['M'];P=np.array(J['T']['pal'],np.uint8)
def tower(i,day=True):
    a=np.array(Image.open(D+f'spin/{i%96:02d}.webp').convert('RGB')).astype(int);r=a[...,0];k=np.where(day&(r<128),a[...,1],r)
    h,w=r.shape;yy,xx=np.mgrid[:h,:w];n=((xx*7+yy*13+(xx*yy)%5)%9)/9;q=r&127
    fall=np.where(n>.66,18,np.where(n>.36,60,59));st=np.where(n>.9,18,np.where(n>.7,54,np.where(n>.36,53,52)))
    k=np.where(r>127,np.where(q>63,fall,st),k);o=np.zeros((h,w,4),np.uint8);o[...,:3]=P[np.clip(k-1,0,len(P)-1)];o[...,3]=np.where((r>0)&(k>0),255,0)
    return Image.fromarray(o)
def proj(n,yaw,s=1):
    x,y,z=M['A'][n];c,d=math.cos(yaw*s),math.sin(yaw*s);X=x*c+y*d;Y=y*c-x*d;p=math.radians(M['pitch'])
    return M['cx']+X*M['sc'],M['cy']-(z-M['cz'])*math.cos(p)*M['sc']-Y*math.sin(p)*M['sc']
s=np.array(Image.open(D+'sprites.png').convert('RGB'))[...,0].astype(int);S=J['T']['s']
def spr(n,i):
    q=S[n];x,y=q['f'][i];a=s[y:y+q['h'],x:x+q['w']];o=np.zeros((*a.shape,4),np.uint8);o[...,:3]=P[np.clip(a-1,0,83)];o[...,3]=np.where(a>0,255,0);return Image.fromarray(o)
t=tower(4)
f=spr('fox_s_sit',0);x,y=proj('fox4',math.radians(15));t.alpha_composite(f,(int(x)-6,int(y)-20))
a=np.array(t);h,w=a.shape[:2];yy,xx=np.mgrid[:h,:w];B=np.array([0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]).reshape(4,4)[yy%4,xx%4]/16
a[(abs(xx-440)>265)&(yy>880)&((yy-880)/170>B)]=0   # the falls thin out into the paper
a[yy>1080]=0;ys,xs=np.where(a[...,3]>0);bx=(xs.min(),ys.min(),xs.max()+1,ys.max()+1);t=Image.fromarray(a).crop(bx);print(bx,t.size)
O=R+'/site/cv/art/'
def save(i,n,k):
    a=np.array(i.resize((i.width*k,i.height*k),0));m=a[...,3]>0;c,inv=np.unique(a[m][:,:3],axis=0,return_inverse=True);z=np.zeros(m.shape,np.uint8);z[m]=inv.ravel()+1
    o=Image.fromarray(z,'P');o.putpalette([255]*3+c.flatten().tolist());o.save(O+n,optimize=True,transparency=0)
save(t,'tower.png',2);save(f,'fox.png',6);save(spr('fox_s_walk',1),'fox-walk.png',6)
