"""python3 tools/tower/extras.py PACK : adds to the tower's sheet the hummingbird, the fox at the old computer, and soft glows.
PACK is the folder of the Paper & Pixel sprites. Can be run again: what it added before is replaced."""
import sys,os,json
import numpy as np
from PIL import Image
P=sys.argv[1];R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../site/engine/tower/')
s=open(R+'atlas.js').read();J=json.loads(s[s.index('{'):].strip().rstrip(';'));I=np.array(Image.open(R+'sprites.png').convert('L'))
H0=J.setdefault('h1',I.shape[0]);I=I[:H0];pal=np.array(J['pal'],int);OUT=18
near=lambda c:int((((pal-c)**2)*[2,4,3]).sum(1).argmin())
def outline(m):
    m=np.pad(m,1,constant_values=-1);h=m>=0;n=np.zeros_like(h);n[1:]|=h[:-1];n[:-1]|=h[1:];n[:,1:]|=h[:,:-1];n[:,:-1]|=h[:,1:];m[n&~h]=OUT;return m
# the bird, looking to the right. g green, G light green, d dark green, r throat, w belly, k eye, b beak, t tail, v wing
K=dict(g=38,G=40,d=37,r=26,R=27,w=16,k=0,b=30,t=44,v=53,V=52)
BODY='''
.................
.................
.........GGg.....
........GGkGg....
........gGGGgbbbb
.......dgrrR.....
......dggRrw.....
.....dgggww......
....ddggww.......
...tdgw..........
..tt.d...........
.tt..............'''
UP=['.....vv..........','.....vVv.........','......vVv........','......vVVv.......','.......vVV.......','........vV.......']
MID=['','','','vvvvv............','.VVVVVvv.........','...vVVVVV........']
DOWN=['','','','','','.......V.........','......VVv........','.....vVVv........','.....vVv.........','.....vv..........','.....v...........']
def bird(w):
    b=[list(r) for r in BODY.strip('\n').split('\n')]
    for y,r in enumerate(w):
        for x,c in enumerate(r):
            if c!='.':b[y][x]=c
    return outline(np.array([[K.get(c,-1) for c in r] for r in b]))
def glow(w,h,f):
    B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+.03;y,x=np.mgrid[0:h,0:w];d=np.hypot((x-(w-1)/2)/(w/2),(y-(h-1)/2)/(h/2));a=np.clip(1-d,0,1)**1.5*f;m=np.where(a>B[y%4,x%4],np.where(a>.62,35,np.where(a>.34,34,33)),-1);return m
# a ring of light round something painted, and a small star that opens and closes
def halo(w,h):
    B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+.03;y,x=np.mgrid[0:h,0:w];d=np.hypot((x-(w-1)/2)/(w/2),(y-(h-1)/2)/(h/2));a=np.clip(1-abs(d-.66)/.34,0,1)*.8;return np.where(a>B[y%4,x%4],np.where(a>.6,35,np.where(a>.35,34,33)),-1)
def star(r):
    m=np.full((9,9),-1);c=4
    for i in range(r+1):
        for y,x in((c+i,c),(c-i,c),(c,c+i),(c,c-i)):m[y,x]=35 if i<r or r<2 else 34
    if r==4:
        for y,x in((3,3),(3,5),(5,3),(5,5)):m[y,x]=34
    return outline(m)*(outline(m)!=OUT)+near(np.array((150,78,30)))*(outline(m)==OUT)
def disc(w,h,c):
    y,x=np.mgrid[0:h,0:w];return np.where(np.hypot((x-(w-1)/2)/(w/2),(y-(h-1)/2)/(h/2))<1,c,-1)
def half(im):
    a=np.array(im.convert('RGBA')).astype(int);h,w=a.shape[:2];a=np.pad(a,((h%2,0),(0,w%2),(0,0)));h,w=a.shape[0]//2,a.shape[1]//2;m=np.full((h,w),-1)
    for y in range(h):
        for x in range(w):
            q=a[y*2:y*2+2,x*2:x*2+2].reshape(4,4);q=q[q[:,3]>127][:,:3]
            if len(q)<2:continue
            c=q.mean(0);u,n=np.unique(q,axis=0,return_counts=True);k=n==n.max();u=u[k];dark=u.sum(1).argmin() if u.sum(1).min()<150 else ((u-c)**2).sum(1).argmin();m[y,x]=near(u[dark])
    return m
F=Image.open(P+'/creatures/fox_code.png');W,H=84,75;fr=[half(F.crop((k*W,0,k*W+W,H))) for k in range(16)]
# the computer without him: what stands to the right of his nose, and the screen he otherwise covers
def alone(m):
    m=m.copy();k=np.zeros(m.shape,bool);k[20:36,28:]=1;k[33:36,24:28]=1;k[20:22,28]=0;m[21,29]=80;m[28:31,28]=48;m[29,28]=48;m[~k]=-1;return m
# lines of code go up the screen; shrinking the picture lost them
def code(m,k):
    m=m.copy()
    for j,y in enumerate((23,25,27,29)):
        q=j+k;a=29+(q*5)%3;n=2+(q*7)%4;c=(53,40,34,64,53,41)[q*11%6]
        for x in range(a,min(34,a+n)):
            if m[y+(x>32),x]==48:m[y+(x>32),x]=c
    return m
# the fox who codes is the small fox who walks the island, seated: same head, same size. Only his arm is new, and it types
SIT=Image.open(P+'/world/fox_s_sit.png').convert('RGBA');DX,DY=6,13
def coder(k):
    m=alone(fr[0]);a=np.array(SIT.crop(((3+(k//6)%3)*23,0,(4+(k//6)%3)*23,25))).astype(int);up=k%2
    for y in range(25):
        for x in range(23):
            if a[y,x,3]>127 and y+DY<38:m[y+DY,x+DX]=near(a[y,x,:3])
    w=[near(np.array(c)) for c in((133,37,49),(232,101,24),(84,42,42),(48,25,40))]
    for y,x,c in((17,17,1),(18,17,1),(18,18,1),(19,18,1),(19,19,2),(20-up,20,2),(20-up,21,3),(16,17,0),(17,18,0),(20,18,0),(18,19,0)):m[y+DY,x+DX]=w[c]
    return m
add={'colibri':(24,[bird(w) for w in(UP,MID,DOWN,MID)]),'glow_s1':(1,[glow(39,39,.5)]),'glow_s2':(1,[glow(47,47,1.15)]),'glow_b1':(1,[glow(95,53,.45)]),'glow_b2':(1,[glow(103,59,1.1)]),'glow_h':(1,[halo(57,49)]),'glow_d':(1,[disc(43,39,35)]),'glow_e':(1,[disc(27,25,35)]),'glow_k':(7,[star(r) for r in(0,1,2,4,2,1)]),'fox_code':(8,[code(coder(k),k//2) for k in range(18)]),'desk':(4,[code(alone(fr[0]),k) for k in range(8)])}
Z=np.zeros((400,1024),np.uint8);x=y=rh=0
for n,(fps,ms) in add.items():
    f=[]
    for m in ms:
        h,w=m.shape
        if x+w>1024:x=0;y+=rh+1;rh=0
        Z[y:y+h,x:x+w][m>=0]=m[m>=0]+1;f.append([x,H0+y]);x+=w+1;rh=max(rh,h)
    J['s'][n]=dict(w=w,h=h,b=h if n[:4]!='glow' else h//2+1,fps=fps,f=f)
Z=Z[:y+rh+1];I=np.vstack([I,Z]);J['h']=I.shape[0];Image.fromarray(np.dstack([I]*3)).save(R+'sprites.png',optimize=True);open(R+'atlas.js','w').write('window.TW='+json.dumps(J,separators=(',',':'))+'\n')
if len(sys.argv)>2:v=Z.astype(int)-1;q=np.vstack([pal,[[96,104,150]]]);v[v<0]=len(pal);Image.fromarray(q[v].astype(np.uint8)).resize((Z.shape[1]*2,Z.shape[0]*2),0).save(sys.argv[2])
print(I.shape,os.path.getsize(R+'sprites.png'))
