"""Draws the four lands around the drowned city: Frogmere and its church (west), the Low Quarter and the theatre dug into the
sea floor (east), the Glasshouse gardens (north), the Quiet One and its avenue (south).

    python3 tools/ostrelle/lands.py ENGINE_DIR OLD.npy OUT.npz [col,row,cols,rows]

ENGINE_DIR is the Paper & Pixel engine, compiled; OLD.npy the first map (1760x2400: colour index, height, flags). The camera is the
map's own: from the south, 64 degrees up, 13 pixels a unit, the origin in the middle. The ground is a height field, what stands on
it is modelled. Heights are written in eighths of a unit above -12; they may be below 0 (the pit) or above 255 (the church)."""
import sys,json,math,warnings;import numpy as np
from multiprocessing import Pool
warnings.filterwarnings('ignore');sys.path.insert(0,sys.argv[1])
from pxr import *;import flora
from palette import RAMPS
SC,SIN,COS=13,.8988,.4384;W,H=4800,3520;OX,OY=1200,880;TW,TH=600,440;NAMES=list(RAMPS);R6={n:i*6 for i,n in enumerate(NAMES)}
L=np.array([-.55,.312,.775]);L/=np.linalg.norm(L)
def h2(x,y):
    s=np.sin(x*12.9898+y*78.233)*43758.5453;return s-np.floor(s)
def vn(x,y,s,seed=0):
    x=x/s+seed*7.3;y=y/s+seed*3.1;i,j=np.floor(x),np.floor(y);u,v=x-i,y-j;u=u*u*(3-2*u);v=v*v*(3-2*v)
    return (h2(i,j)*(1-u)+h2(i+1,j)*u)*(1-v)+(h2(i,j+1)*(1-u)+h2(i+1,j+1)*u)*v
def fbm(x,y,s,seed=0,o=3):
    r=0;a=1;t=0
    for k in range(o):r=r+a*vn(x,y,s/2**k,seed+k);t+=a;a*=.5
    return r/t
ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
lerp=lambda a,b,t:a+(b-a)*t
CH=(-139,20);PIT=(140,4);BATH=(114,-40);GH=(-22,112);QO=(28,-113);HILL=(-65,53)
DEEP,MUD,TURF,COB,SEAT,PAVE,ROCK,STEP,SOIL,RING=range(10)
# ---- the ground. Everything is a function of the place, so any piece can be drawn alone
def ground(x,y):
    x,y=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float));far=lambda x0,x1,y0,y1:x.max()<x0 or x.min()>x1 or y.max()<y0 or y.min()>y1
    n1=fbm(x,y,11,3);n2=fbm(x,y,5,8);deep=-11.75+.5*fbm(x,y,9,1);h=deep.copy();m=np.full(x.shape,DEEP)
    # how far the shallow land reaches, in units inside its edge
    e=np.where(y>0,np.interp(y,[60,82,100,125,155],[52,56,50,34,20])-x,np.interp(-y,[60,80,98,115,155],[4,-2,-22,-52,-78])-x)+9*(n1-.5)+3*(n2-.5)
    town=np.interp(x,[-95,-15,-8,-4],[4.25,4.25,2.1,.1]);north=np.interp(x-13*ss(77,84,y)*(x<14),[-95,-15,-9,-2,27.5,28.3,36.6,37.4,52,56],[4.25,4.25,2.1,.1,.1,-7.,-7.,-2.6,-2.6,-4]);south=np.interp(x,[-95,-17,-14,5],[2.1,2.1,.1,.1]);west=np.where(y<-31,2.1,4.25)
    base=np.where(x<-91,west,np.where(y>0,north,south));q=np.clip(np.floor((ss(-7,5,e))*7+n2*.9)/7,0,1);land=lerp(deep,base,q);k=e>-7;h=np.where(k,land,h);m=np.where(k,np.where(q>.98,COB,ROCK),m)
    # the canal goes on to the north
    if not far(20,60,70,160):
        c=np.abs(x-(32.4+(y-76)*.235+2.2*np.sin((y-76)*.09)));k=(c<4.4+.8*n2)&(y>74);h=np.where(k,np.minimum(h,-7+.5*n2),h);m=np.where(k,DEEP,m)
    # the orchard hill's paved ring, cut by the old edge
    r=np.hypot(x-HILL[0],y-HILL[1]);k=(r<27.9)&(y>60);h=np.where(k,np.where(r<19.6,10.5,np.where(r<24,8.4,6.25)),h);m=np.where(k,COB,m)
    # ---- Frogmere: mud flats and islands, and the winding water between them
    if x.min()<-90:
        a=ss(-92.6,-99,x+5*(n2-.5))*ss(-140,-112,y+14*(n1-.5));n=fbm(x+6*(n1-.5),y,17,5);cut=np.abs(y-(-39+9*np.sin((x+92)*.055)+.35*(-92-x)*ss(-92,-130,x)))
        fen=np.interp(n,[.2,.40,.475,.515,.56,.8],[4.6,6.2,9.6,12.9,13.6,14.9])+.7*(n2-.5);fen=lerp(np.minimum(fen,4.2+1.6*n2),fen,ss(5.5,9,cut));fen=np.where(cut<5,np.minimum(fen,lerp(lerp(-7.5,1.2,ss(-91,-118,x)),4,ss(2.4,5,cut))+1.2*n2),fen)
        for c in(np.where(y>38,np.abs(x+146-11*np.sin(y*.07)),99),np.where(x>-150,np.abs(y-99-6*np.sin(x*.09)),99),np.where(y<-34,np.abs(x+127-10*np.sin(y*.075)),99),np.where(x<-120,np.abs(y+79-5*np.sin(x*.11)),99)):
            c=c+3*(n2-.5);fen=lerp(np.minimum(fen,5.6+1.4*n2),fen,ss(4.6,7.6,c))   # the ways a boat can take
        rc=(np.abs(x-CH[0])**3.2+(np.abs(y-CH[1]+1)/1.35)**3.2)**(1/3.2);ro=rc+3.5*(n2-.5);fen=lerp(fen,5.4+1.2*n2,ss(33,28,ro)*ss(15,19,ro));fen=np.where(ro<19,lerp(5.6,13.7+.5*n2,ss(18.4,15.6,ro)),fen)   # a moat, and the church's island in it
        for px,py,pr in POOLS:
            p=np.hypot(x-px,y-py);fen=lerp(np.minimum(fen,6),fen,ss(pr-2,pr+1.5,p+2*(n2-.5)))
        h=lerp(h,fen,a);m=np.where((a>.12)&(m!=ROCK),np.where(h>12.75,TURF,MUD),m)
        t=np.maximum(np.abs(x-CH[0])/11.4,(np.abs(y-CH[1])/17.4));i=np.clip(np.floor((1.16-t)/.045),0,4);k=t<1.16;h=np.where(k,13.1+i*.42,h);m=np.where(k,STEP,m)
        a=(np.abs(x-CH[0])<3.6)&(y<CH[1]-17)&(y>CH[1]-28);t=14.6-np.floor((CH[1]-18.5-y)/.62)*.62;k=a&(t>5.);h=np.where(k,t,h);m=np.where(k,STEP,m)   # nothing of the island may come up through them
    # ---- the Low Quarter: streets on the sea floor, and the theatre dug out of it
    if not far(44,190,-120,66):
        s2=np.abs(y-np.interp(x,[44,60,95,140],[-112,-112,-92,-84])-1.5*np.sin(x*.1))<2.9;road=(s2&(x>50)&(x<142))|(np.abs(y-3+1.2*np.sin(x*.05))<3.3)&(x>84)&(x<113)|(np.abs(x-PIT[0])<3.6)&(y<-14)&(y>-86)|(np.abs(y+27)<2.6)&(x>104)&(x<178)
        dx,dy=x-PIT[0],y-PIT[1];r=np.hypot(dx,dy);ap=np.where(dy>0,r,np.maximum(np.abs(dx)*1.02,np.where(dy<-10,-dy+7,0)))+4*(n2-.5)
        slab=(ap<33)|road|(np.abs(x-BATH[0])<17)&(np.abs(y-BATH[1])<11.5)|(np.abs(x-163)<15)&(np.abs(y+48)<13);keep=fbm(x,y,2.6,14)>.36;h=np.where(slab&keep,np.maximum(h,-11.2),h);m=np.where(slab&keep,PAVE,m)
        ti=np.floor((r-5.4)/.74);sh_=np.clip(ti,-1,25);sh_=sh_-np.clip(sh_-12,0,1.);seat=-26.+(sh_+1)*.58;an=np.degrees(np.arctan2(dy,dx));ais=(np.abs((an+7.5)%22.5-7.5)*np.pi/180*r<.55)&(r>5.4);seat=np.where(ais,seat-.29+.29*np.floor(((r-5.4)/.74%1)*2),seat)
        fall=(fbm(x,y,3.2,17)<.33)&(r>9)&(r<24);seat=np.where(fall,seat-.5*np.floor(1+2*fbm(x,y,1.1,18)),seat);k=(r<24.7)&(dy>-.8);h=np.where(k,np.where(r<5.4,-26,seat),h);m=np.where(k,np.where(r<5.4,PAVE,SEAT),m)
        k=(np.abs(dx)<21.5+.5*n2)&(dy<=-.8)&(dy>-22);h=np.where(k,-26+0*x,h);m=np.where(k,PAVE,m);k=(np.abs(dx)<14)&(dy<=-4.4)&(dy>-10);h=np.where(k,-24.7,h);m=np.where(k,STEP,m)
        k=(np.abs(dx-18.6)<2.6)&(dy>-24)&(dy<-1);t=-26+np.clip(np.floor((-1-dy)/.8),0,25)*.58;h=np.where(k,np.maximum(np.minimum(t,-11.2),-26),h);m=np.where(k,STEP,m)   # a stair down for whoever came late
        k=(np.abs(x-BATH[0])<7)&(np.abs(y-BATH[1]+2)<4.2);h=np.where(k,-13.4,h);m=np.where(k,STEP,m)
    # ---- the gardens
    if not far(-92,40,78,150):
        a=np.maximum(np.abs(x-GH[0])/23,np.abs(y-GH[1])/12.);k=a<1.12;t=5.8-np.floor(np.clip(a-1,0,1)/.035)*.9;h=np.where(k,np.maximum(h,t),h);m=np.where(k,np.where(a<1,PAVE,STEP),m)
        for i in range(4):   # long beds on both sides of the walk
            for sx in(-1,1):k=(np.abs(x-GH[0]-sx*11.5)<8.4)&(np.abs(y-(80.5+i*4.4))<1.35)&(x>-37);h=np.where(k,h+.7,h);m=np.where(k,SOIL,m)
        k=(np.abs(x-GH[0])<2)&(y>76)&(y<GH[1]-10);m=np.where(k,STEP,m)
    # ---- the avenue: steps down from the gardens, a long floor, the circle
    if not far(-60,90,-155,-74):
        ax,ay=-26,-90;d=np.array([QO[0]-ax,QO[1]-ay],float);Lq=np.hypot(*d);d/=Lq;u=(x-ax)*d[0]+(y-ay)*d[1];v=-(x-ax)*d[1]+(y-ay)*d[0]
        k=(np.abs(v)<4.6)&(u>-6)&(u<30);t=np.clip(1.8-np.floor(np.clip(u,0,99)/.9)*.62,-11.1,2.1);t=np.where(k,t,-99);h=np.where(k,np.where(np.abs(v)<3.9,t,np.maximum(h,t+.5)),h);m=np.where(k,STEP,m)
        k=(np.abs(v)<3.4)&(u>=28)&(u<Lq-12)&(fbm(x,y,3,14)>.34);h=np.where(k,-11.2,h);m=np.where(k,PAVE,m)
        r=np.hypot(x-QO[0],y-QO[1]);a=np.arctan2(y-QO[1],x-QO[0]);k=r<23;gr=(np.abs(r%4.2-2.1)<.3)&((h2(np.floor(r/4.2),1.)*7+a*r/4.2)%5.3<4.2)|(np.abs(((a/(2*np.pi)*28)%1)-.5)<.5/(.12*r+.5)*.09*r/4)&(np.floor(r/4.2)==4)
        h=np.where(k,np.where(gr,-12.3,-11.35),h);m=np.where(k,np.where(gr,RING,np.where(fbm(x,y,4,15)>.40,STEP,m)),m)
    return h,m
POOLS=[(-103,27,6),(-116,-16,7),(-168,40,8),(-160,-20,7),(-118,62,7),(-170,82,8),(-122,-68,8),(-158,-62,7),(-110,88,6)]
SONG=[(-160.5,20),(-117.5,20),(-139,47.5),(-128,-11.5)]     # west, east, north, south of the church
# ---- what stands on it
def mats(s):
    M=s.mat;M('stone','ruin',pat=brick(.95,.5,mortar=.1,var=.4),over=[('moss',moss_top(.5,.5,.8)),('stone',patches(.25,1.1,4))]);M('plain','ruin',pat=mottle(.45,.35),over=[('moss',moss_top(.5,.52,.9,2)),('stone',patches(.3,.9,5))]);M('old','stone',pat=brick(1.1,.55,mortar=.1,var=.5),over=[('moss',moss_top(.3,.66,1.0,6)),('ruin',patches(.35,1.2,7))]);M('idol','stone',pat=mottle(.3,.3),over=[('moss',moss_top(.4,.55,.6,9))])
    tall=lambda f:lambda lp,n,wp:f(lp,n,wp*np.array([1,1,COS]));M('church','paper',lo=0,hi=4,bias=.1,pat=brick(.95,1.05,mortar=.07,var=.3),over=[('moss',grime(2.2,13.6,3)),('ruin',tall(patches(.2,1.5,7)),1)])   # a wall is seen at a steep angle: what should look round on it is made taller
    M('trim','paper',lo=1,hi=5,over=[('moss',moss_top(.5,.42,.8,5))]);M('slate','sky',lo=0,hi=3,pat=shingle(.6,.5),over=[('moss',moss_top(.2,.40,1.7,8)),('stone',patches(.35,1.3,2))]);M('lead','sea',lo=0,hi=4,pat=stripes(.42,'x',-1),over=[('moss',patches(.25,.9,4))])
    M('dark','night',hi=1);M('bark','wood',hi=4,pat=stripes(.23,'x',-1),over=[('moss',moss_top(.2,.5,.6,3))]);M('dead','stone',lo=1,hi=4,pat=stripes(.2,'x',-1));M('stem','moss',hi=3);M('iron','pine',hi=5,over=[('wood',patches(.35,.6,8))]);M('pane','sky',lo=1,hi=4);M('cap','arcane',lo=1,spec=.12);M('foot','paper',hi=4);M('glow','arcane',emit=5);M('gl_r','rose',emit=4);M('gl_g','gold',emit=4);M('gl_b','sky',emit=4);M('gl_v','arcane',emit=4)
    M('post','night',hi=2);M('lamp','gold',emit=4);M('gild','gold',hi=5,over=[('moss',patches(.2,.4,2))]);M('wood','wood',hi=5,pat=planks(.32,'x'),over=[('moss',moss_top(.5,.4,.7,4))]);M('beam','wood',hi=4);M('thatch','ruin',lo=1,hi=5,pat=stripes(.2,'x',-1),over=[('moss',moss_top(.2,.45,.9,6))]);M('wall','paper',lo=0,hi=4,pat=mottle(.5,.3),over=[('moss',patches(.3,.8,3)),('ruin',patches(.3,.6,9))])
    M('tiles','stone',lo=0,hi=4,pat=shingle(.42,.36),over=[('moss',moss_top(.2,.45,1.1,4))]);M('roofr','fox',lo=0,hi=3,pat=shingle(.42,.36),over=[('moss',moss_top(.2,.5,1.1,5)),('wood',patches(.4,.8,6))]);M('roofy','moss',lo=0,hi=5,pat=shingle(.42,.36),over=[('gold',patches(.3,1.3,6)),('ruin',patches(.3,.8,2))]);M('clay','fox',lo=0,hi=3,over=[('moss',moss_top(.4,.4,.5))]);M('crack','night',hi=1);M('coral','rose',lo=1,hi=4);M('water','sky',lo=1,hi=4)
    M('veil','stone',lo=0,hi=5,pat=mottle(.7,.16),over=[('ruin',patches(.4,2.6,3)),('moss',moss_top(.6,.34,1.8,8))]);M('void','night',hi=0,gain=.2);M('bronze','sea',lo=1,hi=4,spec=.06,over=[('gold',patches(.3,.7,3))])
    for n,(r,lo,hi) in dict(lf_a=('leaf',1,4),lf_b=('moss',1,4),lf_c=('gold',1,4),lf_d=('pine',1,4),lf_e=('fox',1,4),lf_f=('leaf',2,5),reed=('moss',1,5),bloom=('rose',2,5),fern=('leaf',1,5),lf_g=('pine',0,3),lf_h=('gold',2,5)).items():M(n,r,lo=lo,hi=hi)
LEAF=('lf_a','lf_b','lf_c','lf_d','lf_e','lf_f','lf_g','lf_h','reed','bloom','fern','pane')
rng=np.random.default_rng(7);LAMPS=[];LIL=[];PLACE={}
gz=lambda x,y:float(ground(np.array([float(x)]),np.array([float(y)]))[0][0])
def lamp(s,x,y,r=3.6,h=2.1,z=None,post=1):
    z=gz(x,y) if z is None else z
    if post:s.cyl((x,y,z+h/2),.07,h/2,mat='post').box((x,y,z+h+.22),(.17,.17,.2),mat='lamp').box((x,y,z+h+.5),(.26,.26,.07),mat='post')
    LAMPS.append([round(x,2),round(y,2),round(z+h,2),r])
def crown(s,c,r,n,ms,seed,size=.3,droop=.5):
    g=np.random.default_rng(seed);P=[];N=[]
    for k in range(5):
        a=k*2.4;q=np.array([math.cos(a)*r[0]*.5*(k>0),math.sin(a)*r[1]*.5*(k>0),(.25 if k==0 else -.12)*r[2]])+c;d=g.normal(0,1,(n//5,3));d/=np.linalg.norm(d,axis=1,keepdims=True);d[:,2]=np.where(d[:,2]<-.35,-d[:,2],d[:,2]);P.append(q+d*np.array(r)*(.68 if k==0 else .58)*g.uniform(.85,1.05,(len(d),1)));N.append(d)
    P=np.concatenate(P);N=np.concatenate(N);N/=np.linalg.norm(N,axis=1,keepdims=True);v=N@L+g.normal(0,.35,len(P));flora._leaves(s,P,N,size,[ms[int(np.clip((q+1)/2*len(ms),0,len(ms)-1))] for q in v],g,droop=droop)
AUT=[('lf_e','lf_e','lf_c','lf_c'),('lf_c','lf_c','lf_h','lf_h'),('lf_e','lf_e','lf_e','lf_c'),('lf_d','lf_b','lf_c','lf_c')];GRN=[('lf_d','lf_a','lf_b','lf_b','lf_c'),('lf_g','lf_d','lf_a','lf_a','lf_f'),('lf_d','lf_a','lf_b','lf_c','lf_c')]
def tree(s,x,y,seed,ms,h=(4,5.4),r=2.3,roots=0,z=None):
    g=np.random.default_rng(seed);z=gz(x,y) if z is None else z;top=z+g.uniform(*h);s.bone((x,y,z-.6),(x+.2,y+.1,top),.36,.17,mat='bark')
    for k in range(roots):
        a=k*1.047+g.uniform(-.3,.3);R=g.uniform(1.,1.9);s.bone((x+.1,y,z+.9),(x+R*math.cos(a),y+R*math.sin(a),z-.5),.22,.08,mat='bark')
    q=r*g.uniform(.85,1.15);crown(s,np.array([x+.2,y+.1,top]),(q,q*.9,q*.85),int(150*q*q),ms,seed,.27)
def willow(s,x,y,seed):
    g=np.random.default_rng(seed);z=gz(x,y);top=z+g.uniform(5.5,7);s.bone((x,y,z-1),(x+.5,y,top-1),.6,.35,mat='bark')
    for k in range(5):a=k*1.25+g.uniform(0,1);s.bone((x+.4,y,top-1.6),(x+2.1*math.cos(a),y+2.1*math.sin(a),top),.24,.1,mat='bark')
    P=[];N=[]
    for k in range(46):   # curtains of leaves, down to the water
        a=k*2.4;R=3.4*math.sqrt((k+.5)/46);px,py=x+.4+R*math.cos(a),y+R*.92*math.sin(a);zt=top+1.4*(1-(R/3.4)**2);n=int(14+R*8);t=np.linspace(0,1,n);ln=1+R*1.25*g.uniform(.7,1.2);P.append(np.stack([px+.35*t*math.cos(a)+g.normal(0,.09,n),py+.35*t*math.sin(a)+g.normal(0,.09,n),zt-ln*t],1));N.append(np.stack([np.full(n,math.cos(a)*.7),np.full(n,math.sin(a)*.7),1-.8*t],1))
    P=np.concatenate(P);N=np.concatenate(N);N/=np.linalg.norm(N,axis=1,keepdims=True);v=N@L+g.normal(0,.28,len(P));ms=GRN[seed%2];flora._leaves(s,P,N,.24,[ms[int(np.clip((q+.6)/1.6*len(ms),0,len(ms)-1))] for q in v],g,droop=1.2)
def pine(s,x,y,seed,h=None,z=None):
    g=np.random.default_rng(seed);z=gz(x,y) if z is None else z;h=h or g.uniform(17,25);s.bone((x,y,z-.5),(x,y,z+h),.34,.08,mat='bark');P=[];N=[];k=0
    t=.16
    while t<1:
        R=(1-t)**.8*3.1*g.uniform(.85,1.12)+.15;n=int(9+R*34);a=g.uniform(0,6.283,n);q=np.sqrt(g.uniform(.08,1,n))*R*(1-.22*np.cos(a*7+k));P.append(np.stack([x+q*np.cos(a),y+q*np.sin(a),z+h*t-q*.42],1));N.append(np.stack([np.cos(a)*.75,np.sin(a)*.75,np.full(n,.7)],1));t+=.052;k+=1
    P=np.concatenate(P);N=np.concatenate(N);N/=np.linalg.norm(N,axis=1,keepdims=True);v=N@L+g.normal(0,.3,len(P));flora._leaves(s,P,N,.3,['lf_h' if g.random()<.05 else ('lf_g','lf_d','lf_a')[int(np.clip((q+.5)/1.5*3,0,2))] for q in v],g,droop=.9)
def reeds(s,x,y,n,hh,seed,mat='reed',w=.05,sp=.55):
    g=np.random.default_rng(seed);V=[];T=[];z=gz(x,y)
    for i in range(n):a,b=g.normal(0,sp,2);q=np.array([x+a,y+b,z-.1]);t=q+[g.normal(0,.28),g.normal(0,.2),hh*g.uniform(.6,1.1)];o=len(V);V+=[q-[w,0,0],q+[w,0,0],t];T.append([o,o+1,o+2])
    s.mesh(np.array(V),np.array(T),mat)
def pyr(s,x,y,z,b,h,mat,rot=0):s.frustum((x,y,z+h/2),(b,b),(.04,.04),h/2,rot=(0,0,rot),mat=mat)
def house(s,x,y,seed,a=None,w=None,l=None,z=None,roof=None,hole=None):
    g=np.random.default_rng(seed);z=gz(x,y) if z is None else z;a=g.uniform(-12,12)+90*(g.random()<.4) if a is None else a;w=w or g.uniform(1.9,2.6);l=l or g.uniform(2.6,4.2);h=g.uniform(2.6,4.2);roof=roof or ('roofr','roofy','tiles','roofy')[int(g.integers(0,4))];hole=g.random()<.5 if hole is None else hole
    s.push((x,y,z),(0,0,a)).new().box((0,0,h/2),(w,l,h/2),mat='wall');s.box((0,0,h/2+.6),(w-.3,l-.3,h/2),mat='dark',op='sub') if hole else None
    s.box((w,l*.3,.9),(.2,.5,1.),mat='dark',op='sub').box((-w*.3,-l,.95),(.5,.2,1.05),mat='dark',op='sub').box((w*.45,-l,h*.62),(.36,.2,.4),mat='dark',op='sub')
    s.new().gable((0,0,h),w+.35,l+.35,w*.95,mat=roof)
    if hole:
        q=g.uniform(-.5,.5)*l;s.box((w*.5,q,h+w*.6),(w*.62,l*.3,w),rot=(0,g.uniform(-10,10),g.uniform(0,30)),mat=roof,op='sub')
        for k in(-1,0,1):s.bone((0,q+k*.6,h+w*.86),(w,q+k*.6,h+.1),.07,.07,mat='beam')
    if g.random()<.6:s.box((-w*.5,l*.45,h+w*.8),(.3,.3,.8),mat='stone')
    s.pop();fx=x+g.uniform(-1,1)
def rubble(s,x,y,n,sp,seed,z=None,mat='plain'):
    g=np.random.default_rng(seed)
    for i in range(n):a,b=x+g.normal(0,sp),y+g.normal(0,sp);q=g.uniform(.18,.6,3);s.box((a,b,(gz(a,b) if z is None else z)+q[2]*.5),tuple(q),rot=tuple(g.uniform(-35,35,3)),mat=mat)
def column(s,x,y,z,h,r=.5,cap=1,mat='plain'):
    s.cyl((x,y,z+h/2),r,h/2,mat=mat).box((x,y,z+.18),(r*1.45,r*1.45,.2),mat=mat)
    if cap:s.box((x,y,z+h+.16),(r*1.5,r*1.5,.2),mat=mat)
# ---- 1. the church in the marsh
def church(s):
    x,y=CH;z=14.9;s.push((x,y,z));RF='slate'
    def win(a,b,c,hw,hh,g,ax='y',lit=1):
        """a pointed window: stone frame, coloured glass"""
        n=(0,1) if ax=='y' else (1,0);t=.12
        for k,(q,mm) in enumerate(((1.28,'trim'),(1,g))):
            w,u=hw*q,hh*(1+.12*(q>1.1));d=t*(1-k*.0)+k*.08
            (s.new().box((a,b,c-u*.25),(w,d,u*.75),mat=mm).ell((a,b,c+u*.45),(w,d,u*.62),mat=mm,op='su',k=.02)) if ax=='y' else (s.new().box((a,b,c-u*.25),(d,w,u*.75),mat=mm).ell((a,b,c+u*.45),(d,w,u*.62),mat=mm,op='su',k=.02))
        if ax=='y':s.box((a,b-.22,c),(.07,.05,hh),mat='trim')
    # nave and aisles
    s.box((0,0,5.5),(4.4,15,5.5),mat='church').gable((0,0,11),4.9,15.3,7.2,mat=RF);s.box((0,0,18.3),(.16,15.3,.18),mat='trim')
    for e in(-1,1):
        s.box((e*6.4,-1,2.6),(2.2,12.8,2.6),mat='church');s.box((e*6.45,-1,5.75),(2.55,13.1,.22),rot=(0,e*22,0),mat='lead')
        for k in range(5):
            b=-11.6+k*4.7
            if e>0 and k==1:continue
            s.box((e*9.1,b,3.1),(.5,.55,3.1),mat='church');pyr(s,e*9.1,b,6.2,.55,2.,'trim');s.bone((e*9.0,b,5.6),(e*4.5,b,9.4),.3,.24,mat='trim')
            win(e*8.62,b+2.35,2.7,.55,1.4,('gl_b','gl_g','gl_r')[k%3],'x');win(e*4.42,b+2.35,8.2,.55,1.5,('gl_g','gl_b','gl_v')[k%3],'x')
    # the crossing, and the bell tower over it
    s.box((0,5.2,5.5),(9.6,3.6,5.5),mat='church').gable((0,5.2,11),4.,9.9,6.2,rot=(0,0,90),mat=RF)
    for e in(-1,1):
        win(e*9.65,5.2,6.4,1.1,3.,'gl_v','x')
        for b in(1.6,8.8):s.box((e*9.7,b,5),(.6,.6,5.),mat='church');pyr(s,e*9.7,b,10,.6,2.6,'trim')
    s.new().box((0,5.2,17.5),(3.3,3.3,6.5),mat='church').box((0,5.2,20.5),(1.5,4,2.6),mat='dark',op='sub').box((0,5.2,20.5),(4,1.5,2.6),mat='dark',op='sub').cyl((0,5.2,23.1),1.5,4,rot=(90,0,0),mat='dark',op='sub').cyl((0,5.2,23.1),1.5,4,rot=(0,90,0),mat='dark',op='sub')
    s.ell((0,5.2,20.4),(1.15,1.15,1.5),mat='gild').box((0,2.0,20.4),(.1,.1,2.6),mat='trim');s.box((0,5.2,24.2),(3.75,3.75,.35),mat='trim').box((0,5.2,16.4),(3.6,3.6,.28),mat='trim')
    for a in(-3.3,3.3):
        for b in(1.9,8.5):pyr(s,a,b,24.4,.6,3.4,'trim')
    pyr(s,0,5.2,24.4,3.2,12,RF);s.bone((0,5.2,35.6),(0,5.2,38.6),.12,.05,mat='gild').ball((0,5.2,37.0),.42,mat='gild')
    # the west front looks south, over the water: two slim towers, a rose, a deep door
    f=-15.6;s.box((0,f,6.8),(5.2,.9,6.8),mat='church');s.new().gable((0,f,13.6),5.2,.9,7.4,mat='church');pyr(s,0,f,21,.35,2,'gild')
    for e in(-1,1):
        s.box((e*6.6,f-.1,9.5),(1.9,1.9,9.5),mat='church')
        for q in(6.4,12.8,19):s.box((e*6.6,f-.1,q),(2.2,2.2,.25),mat='trim')
        win(e*6.6,f-2.05,9.6,.6,2.4,'gl_b');s.new().box((e*6.6,f-1.95,15.3),(.72,.2,1.5),mat='dark').ell((e*6.6,f-1.95,16.8),(.72,.2,1.3),mat='dark',op='su',k=.02);win(e*6.6,f-2.05,3.3,.5,1.9,'gl_g');pyr(s,e*6.6,f-.1,19.2,2.0,9 if e<0 else 3.2,RF) if e<0 else None
        for a in(-1.7,1.7):pyr(s,e*6.6+a,f-1.8,19.2,.34,1.9 if e<0 or a<0 else 1.1,'trim')
    s.new().frustum((6.6,f-.1,20.7),(2.,2.),(1.45,1.45),1.5,mat=RF).box((6.6,f-.1,21.6),(1.05,1.05,2.6),mat='dark',op='sub').box((7.9,f-1.4,22.6),(1.3,1.1,1.1),rot=(12,24,30),mat='dark',op='sub')   # of the east spire only the foot is left, hollow; the rest is in the moat
    for a,b in((-1.1,.9),(.9,1.1),(-.9,-1.)):s.bone((6.6+a,f+b,20.6),(6.6+a*.7,f+b*.7,24.2),.13,.1,mat='beam')
    s.new().ell((0,f-.95,12.2),(2.3,.3,5.2),mat='trim').ell((0,f-1.15,12.2),(1.95,.4,4.45),mat='dark',op='sub')
    for k in range(8):a=k*math.pi/4+.39;s.ell((1.25*math.cos(a),f-1.05,12.2+2.85*math.sin(a)),(.45,.14,1.03),mat=('gl_r','gl_b','gl_g','gl_v')[k%4])
    s.ell((0,f-1.1,12.2),(.5,.16,1.14),mat='gl_g')
    for k,q in enumerate((2.5,2.0,1.55)):s.new().box((0,f-1.35+k*.28,2.6),(q,.24,2.6),mat='trim').ell((0,f-1.35+k*.28,5.),(q,.24,2.4),mat='trim',op='su',k=.02)
    s.new().box((0,f-1.3,2.4),(1.15,.5,2.5),mat='dark').ell((0,f-1.3,4.8),(1.15,.5,1.8),mat='dark',op='su',k=.02);s.box((0,f-1.86,2.2),(.06,.04,2.2),mat='gild')
    # where the roof fell in, one can see the rafters
    s.pop();s.push((x,y,z))
    for k in range(6):b=-9+k*1.1;s.bone((.2,b,18.2),(4.7,b,11.2),.14,.14,mat='beam')
    s.pop();flora.vines(s,[(x+4.6,y-12+i*3.2,z+6.2) for i in range(5)]+[(x-9.2,y-9,z),(x+9.2,y+3,z),(x-4.9,y-16.6,z),(x+8.7,y-16.4,z),(x+6.5,y-17.8,z),(x-8.6,y-14,z)],height=9,seed=5,maxn=60,palette=('lf_a','lf_b','lf_f','lf_c'))
    rubble(s,x+13.5,y-13,16,1.8,3);s.push((x+15,y-17,gz(x+15,y-17)+1.2),(0,66,-30)).frustum((0,0,0),(2.,2.),(.04,.04),4.5,mat=RF).pop()
    for a,b in((-4.6,-20.5),(4.6,-20.5)):
        q=max(gz(x+a,y+b),12.9);s.box((x+a,y+b,q),(1.1,1.05,1.),mat='old').push((x+a,y+b,q+1)).ell((0,.2,.75),(1.05,1.0,.85),mat='idol').ell((0,-.5,1.25),(.82,.7,.52),mat='idol',op='su',k=.3).ball((-.46,-.66,1.68),.24,mat='gild').ball((.46,-.66,1.68),.24,mat='gild').pop()
    for a,b,c,r in((0,-17.4,26,5.5),(-7,-18,24,3.6),(7,-18,24,3.6),(-9.6,-9,17.6,4),(9.6,4,17.6,4),(-9.6,4,17.6,4),(-10,5.2,21,4.2),(10,5.2,21,4.2),(0,2,35.4,4.5),(-7,-18.2,18,3.4),(7,-18.2,18,3.4),(0,-18,15.6,5.2)):lamp(s,x+a,y+b,r,h=0,z=c,post=0)
    # four stones that know a tune
    for a,b in SONG:
        q=gz(a,b);s.box((a,b,q+.35),(.75,.7,.5),mat='old').push((a,b,q+.9),sc=.72).ell((0,.1,.5),(.9,.85,.62),mat='idol').ell((0,-.5,.85),(.72,.55,.4),mat='idol',op='su',k=.2).ball((-.4,-.55,1.15),.2,mat='gild').ball((.4,-.55,1.15),.2,mat='gild').pop()
    # the churchyard, and its gate
    g=np.random.default_rng(31)
    for i in range(40):
        a,b=x+g.uniform(-17,17),y+g.uniform(-16,24)
        if abs(a-x)<12.6 and b<y+19.5 or gz(a,b)<13.2:continue
        q=gz(a,b);s.push((a,b,q),(g.uniform(-14,14),g.uniform(-16,16),g.uniform(-20,20)));[lambda:s.box((0,0,.8),(.42,.14,.9),mat='old',rnd=.1),lambda:(s.box((0,0,.9),(.13,.13,1.),mat='old'),s.box((0,0,1.2),(.5,.12,.13),mat='old')),lambda:s.box((0,0,.25),(.6,1.1,.28),mat='old')][i%3]();s.pop()
def frogmere(s):
    g=np.random.default_rng(3);sp=[];x0,y0=CH;tr=0
    ok=lambda a,b,r:not(abs(a-x0)<13.5 and y0-29<b<y0+20) and all(math.hypot(a-p[0],b-p[1])>max(r,p[2]) for p in sp)
    # huts on stilts, joined by planks
    HUT=[(-108,8,8),(-101,-2,-14),(-112.5,-4,20),(-150,-46,6),(-159,-40.5,-18),(-143,-52,30),(-122,78,-8),(-131,84,14)]
    for i,(a,b,r) in enumerate(HUT):
        sp.append((a,b,6));z=14.4;s.push((a,b,z),(0,0,r))
        for u in(-2.2,2.2):
            for v in(-2.4,0,2.4):s.cyl((u,v,-4.4),.16,4.6,mat='beam')
        s.box((0,-.3,0),(2.9,3.4,.16),mat='wood').new().box((0,.4,1.4),(1.8,2.1,1.4),mat='wood').box((.4,-1.7,1.),(.45,.3,1.),mat='dark',op='sub').box((-.9,-1.7,1.5),(.35,.3,.35),mat='lamp',op='sub');s.gable((0,.4,2.6),2.5,2.8,2.1,mat='thatch').bone((2.5,-3.2,0),(2.5,-3.2,2),.08,.08,mat='beam').cyl((-2.2,-2.6,.5),.42,.4,mat='beam');s.pop();lamp(s,a+2.6*math.cos(math.radians(r))+3*math.sin(math.radians(r)),b-3.1,3.6,h=2.,z=z,post=0)
    for q,(i,j) in enumerate(((0,1),(0,2),(3,4),(3,5),(6,7))):
        A,B=np.array(HUT[i][:2],float),np.array(HUT[j][:2],float);n=int(np.hypot(*(B-A))/.62)
        for k in range(4,n-3):
            if g.random()<.1:continue
            p=A+(B-A)*k/n;s.box((p[0],p[1],14.1+.1*math.sin(k)),(.24,.8,.07),rot=(g.uniform(-5,5),g.uniform(-5,5),math.degrees(math.atan2(*(B-A)[::-1]))+g.uniform(-6,6)),mat='beam')
            if k%5==0:s.cyl((p[0],p[1]-.7,10.6),.12,4.2,mat='beam')
    PLACE['cat']=[-96,-8]
    n=0
    for i in range(5000):
        a,b=g.uniform(-184,-93),g.uniform(-120,142);z=gz(a,b)
        if z<12.9 or not ok(a,b,4.4):continue
        sp.append((a,b,4.4));k=n%5;n+=1
        if k<2:willow(s,a,b,100+n)
        elif k==4:   # dead, and quite happy about it
            t=z+g.uniform(4,6.5);s.bone((a,b,z-1),(a+.4,b,t),.4,.14,mat='dead')
            for q in range(5):c=q*1.3+n;f=.35+.12*q;p=(a+.4*f,b,z+(t-z)*f+1);s.bone(p,(p[0]+1.7*math.cos(c),p[1]+1.2*math.sin(c),p[2]+1.1),.14,.05,mat='dead')
        else:tree(s,a,b,200+n,GRN[n%3] if k==2 else AUT[n%2],r=2.1,roots=6)
        if n>118:break
    n=0
    for i in range(9000):
        a,b=g.uniform(-184,-93),g.uniform(-125,145);z=gz(a,b)
        if 9.6<z<13.5 and n<520 and ok(a,b,1.2):reeds(s,a,b,int(g.integers(6,13)),g.uniform(1.8,3.3),1000+i);n+=1
        if 4.5<z<11.2 and len(LIL)<150 and ok(a,b,1.6) and i%4==0 and all(math.hypot(a-q[0],b-q[1])>1.7 for q in LIL) and (fbm(np.array([a]),np.array([b]),9,33)[0]>.5):LIL.append([round(a,2),round(b,2),int(g.integers(0,4))])
    for i in range(26):   # drowned logs
        a,b=g.uniform(-182,-96),g.uniform(-110,130);z=gz(a,b)
        if 5<z<12.4 and ok(a,b,2):c=g.uniform(0,6.28);q=g.uniform(1.6,3.2);s.bone((a-q*math.cos(c),b-q*math.sin(c),z+.4),(a+q*math.cos(c),b+q*math.sin(c),z+1.1),.45,.3,mat='bark').bone((a,b,z+.8),(a+.9,b+.5,z+2.),.14,.07,mat='bark')
    for a,b in((-104,-28),(-126,-38),(-148,-20),(-172,-8),(-176,22),(-168,62),(-146,64),(-124,46),(-108,44),(-120,104),(-150,100),(-134,-84),(-108,-92),(-176,-50),(-150,-80)):
        q=max(gz(a,b),6);lamp(s,a,b,3.8,h=max(2.1,14.6-q),z=q)
# ---- 2. the Low Quarter
def deck(s,x,y,z=14.,w=2.2):
    for a in(-1,1):
        for b in(-1,1):s.cyl((x+a*w*.8,y+b*w*.7,z-5),.15,5.2,mat='beam')
    s.box((x,y,z),(w,w*.85,.14),mat='wood').bone((x-w*.8,y+w*.7,z),(x-w*.8,y+w*.7,z+2.4),.09,.09,mat='beam').box((x-w*.8,y+w*.7-.1,z+2.4),(.16,.16,.2),mat='lamp');LAMPS.append([round(x-w*.8,2),round(y+w*.7,2),round(z+2.4,2),3.8])
def aqueduct(s,x0,x1,y,top,gone=(),z=-11.6):
    p=7.2;n=int((x1-x0)/p)
    for i in range(n+1):
        a=x0+i*p;t=top if i not in gone else z+4+3*h2(i,2)
        s.box((a,y,(z+t)/2),(1.25,1.4,(t-z)/2),mat='stone')
        if i<n and i not in gone and i+1 not in gone:
            for lv,u in((0,-1.5),(1,top)):s.new().box((a+p/2,y,u-1.9),(p/2-1,1.2,1.9),mat='stone').cyl((a+p/2,y,u-3.8),2.35,2,rot=(90,0,0),mat='stone',op='sub')
            s.box((a+p/2,y,top+.35),(p/2+.05,1.5,.38),mat='plain').box((a+p/2,y,top+.72),(p/2+.05,.7,.1),mat='dark')
        elif i in gone:rubble(s,a,y-2,9,1.6,i+60)
def quarter(s):
    x,y=PIT;g=np.random.default_rng(11);f=-26.
    # the stage front, seen from behind: two storeys at the sides, open in the middle
    for k in range(-6,7):
        a=x+k*2.35;hh=[13.2,12.6,13.4,11,6,2.2,1.2,3.1,7.4,12.,13.3,12.8,13.4][k+6];column(s,a,y-10.4,-24.7,hh*.5,.48,mat='plain')
        if hh>8:column(s,a,y-10.4,-24.7+hh*.5+.5,hh*.5-.7,.4)
    for e in(-1,1):
        s.box((x+e*11.7,y-10.4,-17.9),(3.4,.75,.4),mat='plain').box((x+e*11.8,y-10.4,-11.),(3.2,.8,.42),mat='plain');s.new().box((x+e*11.7,y-12.4,-19.4),(3.6,.6,6.2),mat='stone').box((x+e*11.7,y-12.4,-23),(1.1,1,2.4),mat='dark',op='sub').cyl((x+e*11.7,y-12.4,-20.6),1.1,1,rot=(90,0,0),mat='dark',op='sub').box((x+e*11.7,y-12.4,-15.6),(.9,1,1.6),mat='dark',op='sub')
    s.box((x+1.5,y-9.4,-24.2),(4.2,.7,.4),rot=(4,7,16),mat='plain').cyl((x-3.4,y-7.2,-24.1),.5,2.4,rot=(90,0,63),mat='plain')
    for i in range(46):
        a=g.uniform(.05,3.09);r=g.uniform(3,24);px,py=x+r*math.cos(a),y+r*math.sin(a);s.box((px,py,gz(px,py)+.2),tuple(g.uniform(.2,.75,3)),rot=tuple(g.uniform(-40,40,3)),mat='plain')
    for a,r in((20,18),(52,10),(90,18.6),(128,10),(160,18),(90,7)):t=math.radians(a);lamp(s,x+r*math.cos(t),y+r*math.sin(t),4.4)
    for a,b in((-12.5,-6),(12.5,-6),(0,-16)):lamp(s,x+a,y+b,4.2)
    # around the rim, a low balustrade with gaps, and four masts that carried the awning
    for i in range(52):
        t=math.radians(2+i*3.45)
        if h2(i,4)<.28:continue
        s.push((x+27*math.cos(t),y+27*math.sin(t),-11.2),(0,0,math.degrees(t))).box((0,0,.5),(.35,.72,.5),mat='plain').pop()
    for a in(12,50,130,168):t=math.radians(a);px,py=x+29.5*math.cos(t),y+29.5*math.sin(t);hh=g.uniform(9,17);s.box((px,py,-10.8),(1.,1.,.6),mat='stone').bone((px,py,-11),(px+g.uniform(-1,1),py,-11+hh),.3,.2,mat='beam')
    # the street from the city: what is left of its columns
    for k in range(6):
        for e in(-1,1):a=95+k*3.4;hh=[7,2,6.4,9,1.2,8][(k*2+(e>0))%6];column(s,a,3+e*4.6,-11.4,hh,.45,cap=hh>5)
    for k in range(11):
        for e in(-1,1):
            b=-32-k*4.1;hh=[8.4,8.2,2.,6,8.4,1.4,4][(k*3+(e>0)*2)%7];column(s,x+e*5.2,b,-11.4,hh,.48,cap=hh>6)
            if hh<2.2:s.cyl((x+e*7.6,b-.8,-10.8),.46,2.3,rot=(90,0,g.uniform(20,160)),mat='plain')
    # an arch with three doors, for a general nobody remembers
    ax,ay=x,-29.5;s.new().box((ax,ay,-3.2),(7.4,1.9,8.2),mat='stone').box((ax,ay,-7.6),(1.9,3,4.4),mat='stone',op='sub').cyl((ax,ay,-3.2),1.9,3,rot=(90,0,0),mat='stone',op='sub')
    for e in(-1,1):s.box((ax+e*5,ay,-8.8),(1.15,3,2.9),mat='stone',op='sub').cyl((ax+e*5,ay,-5.9),1.15,3,rot=(90,0,0),mat='stone',op='sub')
    for q in(-1.,3.6,5.):s.box((ax,ay,q),(7.8,2.2,.26),mat='plain')
    for e in(-7,-3.2,3.2,7):column(s,ax+e,ay-2.3,-11.2,9.6,.4)
    s.box((ax,ay-2,2.),(3.4,.14,1.),mat='gild');rubble(s,ax+9,ay-3,8,1.3,5)
    # the aqueduct comes this far, above water where it still can
    aqueduct(s,99,180,48,14.6,gone=(3,4,8));PLACE['turt']=[round(99+3*7.2,2),48-0.]
    s.box((99+3*7.2,48,1),(1.3,1.4,12.9),mat='stone')
    # the baths: a pool, a colonnade, half a dome
    bx,by=BATH
    for i in range(9):
        for e in(-1,1):
            if h2(i,e+3)>.2:column(s,bx-9+i*2.25,by-2+e*6,-11.2,5.2,.36)
    for e in(-1,1):s.box((bx-2.5*e,by-2+e*6,-5.5),(6.6,.55,.3),mat='plain')
    for i,(a,b,r) in enumerate(((bx-10,by+8.4,4.6),(bx+9.5,by+8,5.6))):
        s.new().cyl((a,b,-9),r,2.4,mat='stone').ell((a,b,-6.6),(r,r,r*.92),mat='lead',op='su',k=.02).ell((a,b,-6.7),(r-.4,r-.4,r*.92-.4),mat='dark',op='sub').cyl((a,b,-9),r-.5,3,mat='dark',op='sub').ell((a,b,-6.6+r),(1.1,1.1,1.4),mat='lead',op='sub').box((a,b-r,-9.6),(1.,1.4,1.6),mat='dark',op='sub')
        if i:s.box((a+r*.7,b-r*.75,-4),(r*.75,r*.7,6),rot=(0,10,35),mat='lead',op='sub')
    s.box((bx,by-2,-13.3),(6.8,4,.1),mat='water')
    for a in range(-6,7,2):
        for b in range(-3,4,2):s.box((bx+a+.3*(b%4),by-2+b,-13.15),(.55,.5,.08),rot=(0,0,45),mat=('gild','coral','trim')[(a+b)%3])
    for a,b in((-15,-9),(15,-9),(0,5.4),(-15,4),(15,1)):lamp(s,bx+a,by+b,4.)
    # houses without tops: walls to the knee, floors of small stones
    for i in range(3):
        for j in range(3):
            a,b=163+(i-1)*9.4,-48+(j-1)*8.2;q=(i*3+j)%4;s.new().box((a,b,-10.2),(3.9,3.4,.6+.35*((i+j)%3)),mat='wall').box((a,b,-9.6),(3.45,2.95,1.6),mat='wall',op='sub').box((a+(1 if j%2 else -1)*1.2,b-3.2,-9.6),(.8,.8,1.6),mat='wall',op='sub');s.box((a,b,-11.05),(3.4,2.9,.1),mat=('trim','clay','plain','water')[q])
            for u in range(-2,3):
                for v in range(-2,3):
                    if (u+v)%2==0 and abs(u)+abs(v)<4:s.box((a+u*1.1,b+v*1.0,-10.92),(.48,.44,.05),rot=(0,0,45*(q%2)),mat=('coral','trim','gild','lead')[q])
            if (i+j)%2:s.cyl((a+2.4,b+1.6,-10.3),.5,.7,mat='clay')
    # a wine ship that came to the theatre too late
    s.push((166,24,-10.4),(0,16,-28)).hull((0,0,0),7.5,2.6,1.7,mat='wood');s.pop()
    for i in range(44):a,b=g.normal(164,4.2),g.normal(19.5,2.);q=gz(a,b);s.push((a,b,q+.4),(g.uniform(60,110),0,g.uniform(0,360)),.95).ell((0,0,0),(.42,.42,.78),mat='clay').cyl((0,0,.85),.17,.24,mat='clay').pop()
    # an obelisk still upright, another not
    s.box((113,24,-10.6),(1.7,1.7,.9),mat='stone').frustum((113,24,-2),(1.15,1.15),(.72,.72),8,mat='plain');pyr(s,113,24,6,.72,1.3,'gild');s.frustum((112,34,-10.6),(1.,1.),(.62,.62),7,rot=(90,0,64),mat='plain')
    # statues' feet
    for i in range(9):a=108+i*8.3;s.box((a,-23 if i%2 else -31,-10.6),(.95,.95,.8),mat='stone');(s.bone((a-.3,-23 if i%2 else -31,-9.8),(a-.3,-23 if i%2 else -31,-8.2),.25,.2,mat='bronze'),s.bone((a+.35,-23 if i%2 else -31,-9.8),(a+.3,-23 if i%2 else -31,-8.8+i%3),.25,.22,mat='bronze')) if i%3 else None
    for a,b in((96,12),(98,-8),(104,34),(150,38),(172,40),(128,-27),(152,-27),(174,-27),(134,-58),(146,-70),(176,-60),(158,-66),(178,8),(100,-60),(120,-70)):lamp(s,a,b,4.)
# ---- 3. the gardens
def gardens(s):
    x,y=GH;g=np.random.default_rng(13);Z=5.8;w=7.6;hh=3.6;hl=19;n=15;R=w*.86
    arc=lambda a,t:(a,y+w*math.cos(t),Z+hh+R*math.sin(t));half=lambda i:i in(8,9,10)
    for i in range(n):
        a=x-hl+i*2*hl/(n-1)
        for b in(-1,1):s.bone((a,y+b*w,Z),(a,y+b*w,Z+hh),.15,.15,mat='iron')
        P=[arc(a,t) for t in np.linspace(0,math.pi,15)]
        for k in range(14):
            if half(i) and 2<k<12:continue
            s.bone(P[k],P[k+1],.13,.13,mat='iron')
    for t in np.linspace(0,math.pi,9):
        for a0,a1 in((-hl,2.7),(8.4,hl)):s.bone(arc(x+a0,t),arc(x+a1,t),.1,.1,mat='iron')
    V=[];Tt=[]
    for i in range(n-1):
        for k in range(8):
            if g.random()>.34 or i in(7,8,9,10):continue
            t0,t1=k*math.pi/8+.03,(k+1)*math.pi/8-.03;a0,a1=x-hl+i*2*hl/(n-1)+.2,x-hl+(i+1)*2*hl/(n-1)-.2;o=len(V);V+=[arc(a0,t0),arc(a1,t0),arc(a1,t1),arc(a0,t1)];Tt+=[[o,o+1,o+2],[o,o+2,o+3]]
    s.mesh(np.array(V),np.array(Tt),'pane')
    # a round hall in the middle of its south side, with a lantern on top
    for k in range(12):
        a=k*math.pi/6;P=[(x-9+4.4*math.cos(a)*c,y-w-1+4.4*math.sin(a)*c,Z+q) for c,q in((1,0),(1,4.4),(.86,6.6),(.55,8.3),(.16,9.2))]
        for u,v in zip(P,P[1:]):s.bone(u,v,.12,.12,mat='iron')
    for q,c in((4.4,1),(6.6,.86),(8.3,.55)):s.torus((x-9,y-w-1,Z+q),4.4*c,.12,mat='iron')
    s.cyl((x-9,y-w-1,Z+9.9),.75,.7,mat='pane').ell((x-9,y-w-1,Z+10.6),(.95,.95,.5),mat='iron')
    for b in(-4.6,0,4.6):s.box((x,y+b,Z+.3),(hl-1.2,1.2,.42),mat='beam')
    for i in range(70):   # nobody pruned them, and they did not mind the water
        a,b=x+g.uniform(-hl+1.6,hl-1.6),y+g.choice([-4.6,0,4.6])+g.uniform(-.8,.8);k=i%5
        if k==0:q=g.uniform(.7,2.4);s.bone((a,b,Z+.5),(a+.1,b,Z+.5+q),.14,.1,mat='foot').ell((a+.1,b,Z+.65+q),(.75,.72,.4),mat='cap').ball((a+.05,b-.42,Z+.7+q),.11,mat='glow')
        else:crown(s,np.array([a,b,Z+1.2]),(1.,.95,1.),150,[('fern','lf_f','lf_f'),('lf_d','fern','bloom'),('lf_a','lf_f','lf_c'),('lf_g','lf_d','lf_a')][k-1],300+i,.22,1.)
    crown(s,np.array([x+5.6,y+.6,Z+10.4]),(4.2,3.8,3.4),2600,('lf_g','lf_d','lf_a','lf_f','bloom'),77,.3);s.bone((x+5.2,y,Z),(x+5.6,y+.6,Z+9.6),.7,.3,mat='bark').bone((x+5.3,y+.3,Z+5),(x+8,y+1.8,Z+9),.3,.14,mat='bark').bone((x+5.3,y+.3,Z+5.6),(x+3,y-1.2,Z+9),.28,.12,mat='bark')
    for a,b in((-21,-11),(21,-11),(-21,10.6),(21,10.6),(0,-11.4),(-9,-9),(-14,0),(13,0)):lamp(s,x+a,y+b,3.9)
    # the long beds in front, gone wild; the walk between them
    for i in range(4):
        for e in(-1,1):
            for k in range(9):
                a,b=x+e*(4.4+k*1.75),80.5+i*4.4
                if a<-37 or h2(k,i+e*3)<.16:continue
                crown(s,np.array([a,b,gz(a,b)+.5]),(.95,.9,.8),110,[('lf_d','lf_a','lf_f'),('fern','lf_f','bloom'),('lf_a','lf_b','lf_c')][(i+k//3)%3],500+i*40+k*2+(e>0),.21,.9)
    # the orchard goes on, and the wall round it
    for k,(a,b) in enumerate(((-88,86),(-82,90),(-76,94),(-86,97),(-78,103),(-70,99),(-62,94),(-54,90),(-66,107),(-58,101),(-74,112),(-84,109),(-90,118),(-52,108),(-64,117),(-55,122),(-80,122),(-72,128),(-48,128),(-88,131),(-60,133))):tree(s,a,b,700+k,AUT[k%3],h=(6.4,8.4) if gz(a,b)<8 else (3.6,4.6),r=2.5)
    for a,b,t in((-79,80.6,0),(-72.6,81.6,1),(-66.5,81.9,2),(-59.6,80.8,0),(-52.6,78.6,1),(-68,75.9,1),(-83,75,2),(-46,73.6,0)):tree(s,a,b-.6,760+int(a),AUT[t],h=(3.6,4.6),r=2.3)
    for i in range(30):
        t=math.radians(38+i*3.6);a,b=HILL[0]+27.2*math.cos(t),HILL[1]+27.2*math.sin(t)
        if b>77.5 and h2(i,9)>.2:s.box((a,b,10.7),(.75,.7,.62),rot=(g.uniform(-6,6),g.uniform(-6,6),math.degrees(t)+g.uniform(-9,9)),mat='trim')
    for k in range(200):
        a,b=g.uniform(-91,-8),g.uniform(127,147)
        if gz(a,b)>3 and h2(k,8)>.72:tree(s,a,b,1300+k,(AUT+GRN)[k%7],h=(6.4,8.6),r=2.3)
    for i in range(24):
        a=-92+i*2;hh=2.6+.5*h2(i,1)
        if h2(i,6)>.18:s.box((a,137,gz(a,137)+hh/2),(1.02,.4,hh/2),mat='stone')
    # hives, a sundial, a shed for the pots
    for i in range(6):a,b=-47+i*2.6,96+(i%2)*.7;q=gz(a,b);s.box((a,b,q+.5),(.6,.6,.5),mat='beam');[s.torus((a,b,q+1.15+k*.27),.5-.09*k,.17,mat='thatch') for k in range(4)]
    s.cyl((-47,104,gz(-47,104)+.6),.9,.6,mat='trim').cyl((-47,104,gz(-47,104)+1.3),1.2,.12,mat='bronze').box((-47,104,gz(-47,104)+1.7),(.05,.7,.4),rot=(30,0,0),mat='gild')
    # the town goes on for a few streets, then a mill on the canal
    for k,(a,b,r) in enumerate(((-35,76.6,None),(-19.2,76.8,'roofy'),(6.8,77.2,'roofy'),(14,83,None),(21,79,'roofr'),(8,90,'tiles'),(16,92.5,None),(23,99,None),(10,101,'roofr'),(17,107,None),(26,112,'tiles'),(12,114,None),(21,121,None),(8,125,'roofy'),(16,130,None),(46,80,'roofr'),(45,90,None),(47,99,'tiles'),(-42,84,'tiles'))):house(s,a,b,800+k,roof=r)
    mx,my=30.,103;q=-1.;s.push((mx+3.6,my-1,2),(0,0,14));s.torus((0,0,0),3.7,.3,rot=(0,90,0),mat='wood')
    for k in range(10):a=k*math.pi/5;s.bone((0,0,0),(0,3.6*math.cos(a),3.6*math.sin(a)),.14,.14,mat='beam').box((0,3.9*math.cos(a),3.9*math.sin(a)),(.8,.1,.5),rot=(math.degrees(a),0,0),mat='wood')
    s.pop();house(s,28.4,104,830,a=8,w=3,l=4.4,roof='tiles',hole=False);PLACE['mole']=[-42,90.5];deck(s,-42,90.5)
    for a,b in((4,84),(18,86),(12,96),(20,115),(8,119),(-44,92),(-44,116),(-70,122),(48,86),(40,118),(-30,132),(-4,130)):lamp(s,a,b,3.8)
    # the pines never stop where the paper does
    P=[];i=0
    while i<4000 and len(P)<46:
        a,b=g.uniform(58,130),g.uniform(62,146);i+=1
        if a<93 and b<87 or gz(a,b)>-9 or b<70+(a-93)*.8 and a>93 and b<100-abs(a-100)*2 or any(math.hypot(a-p[0],b-p[1])<5.4 for p in P) or g.random()<(a-70)/75:continue
        P.append((a,b));pine(s,a,b,900+i)
    for k,(a,b) in enumerate(((59,84.4),(66.4,86.2),(71.5,84.6),(83.6,85),(89,86),(94.4,82),(95,74),(94.8,66),(95.6,57),(93.8,49))):pine(s,a,b,980+k)
# ---- 4. the Quiet One
def veiled(s,x,y,sc,yaw,seed,broken=0):
    """a figure under one long cloth, bowed forward. There is nothing where the face should be"""
    g=np.random.default_rng(seed);s.push((x,y,-11.3),(0,0,yaw),sc);s.new().ell((0,.15,.5),(1.7,1.8,.9),mat='veil').bone((0,.1,.6),(0,-.1,3.6),1.35,.8,mat='veil',op='su',k=.6).ell((0,0,3.9),(1.02,.72,.7),mat='veil',op='su',k=.5)
    for k in range(9):a=k*.7+.2;s.bone((1.85*math.cos(a),.1+1.8*math.sin(a),.05),(.7*math.cos(a),.5*math.sin(a),3.8),.24,.1,mat='veil',op='su',k=.14)
    if not broken:s.ell((0,-.55,4.85),(.62,.78,.72),rot=(28,0,0),mat='veil',op='su',k=.28).ell((0,-1.22,4.65),(.38,.36,.5),mat='void',op='sub')
    s.pop()
def quiet(s):
    x,y=QO;g=np.random.default_rng(17);s.push((x,y+1,-11.4));C='veil'
    # an arm out of the sand, an open hand, and above the water the ends of the fingers
    s.new().bone((-1.5,-17,-3.5),(0,-7,8.6),4.6,3.3,mat=C).ell((0,0,11.4),(6.6,7.4,2.7),rot=(8,0,0),mat=C,op='su',k=2.2).ell((3.6,-2.6,12.2),(3.3,4.2,2.4),mat=C,op='su',k=1.1).ell((-4,-2.4,12),(2.5,4.4,2.1),mat=C,op='su',k=1.1)
    s.ell((0,.6,15.4),(4.4,4.6,2.6),mat=C,op='ssub',k=1.2)
    F=[(-5.4,5.0,(-7.6,8.6,17.4),(-8.3,9.4,23.0),(-7.4,8.6,27.4),1.25),(-1.9,6.6,(-2.7,11.,18.0),(-3.0,12.2,25.2),(-2.5,11.,30.6),1.45),(1.9,6.7,(2.7,11.2,18.4),(3.1,12.4,25.6),None,1.5),(5.3,5.4,(7.0,9.4,17.8),(7.7,10.4,24.2),(7.0,9.2,29.2),1.4)]
    for a,b,p,q,t,r in F:
        s.new().bone((a,b,12),p,r*1.12,r,mat=C).bone(p,q,r*.98,r*.88,mat=C,op='su',k=.12)
        if t:s.bone(q,t,r*.86,r*.62,mat=C,op='su',k=.1).ell((t[0],t[1]-r*.5,t[2]+.1),(r*.42,r*.22,r*.62),mat='trim',op='su',k=.05)
    s.new().bone((5.8,-3.6,12.4),(10.2,-.6,17.6),1.9,1.6,mat=C).bone((10.2,-.6,17.6),(11.2,1.2,25.6),1.5,1.1,mat=C,op='su',k=.2);PLACE['pie']=[round(x+11.2,2),round(y+2.2,2)];PLACE['pie_z']=15.4
    s.torus((-2.85,11.6,21.4),1.85,.34,rot=(8,0,0),mat='gild')
    s.new().bone((14.5,-10,1.1),(19,-6.5,1.2),1.35,1.05,mat=C).ell((19.6,-6.1,1.9),(.8,.7,.35),mat='trim')     # the end of the third finger
    # the lines of the palm are writing; at the bottom of it, a door
    for k,P in enumerate(([(4.9,1.6),(3.2,-.4),(1.2,-1.4),(-.8,-3.2),(-1.4,-5.2)],[(4.6,3.0),(2.2,1.5),(-.4,.7),(-2.6,.9),(-4.6,.1)],[(-4.9,3.0),(-2.8,3.4),(-.8,4.6),(.2,6.0)])):
        Q=np.array([(np.interp(t,np.linspace(0,1,len(P)),[p[0] for p in P]),np.interp(t,np.linspace(0,1,len(P)),[p[1] for p in P])) for t in np.linspace(0,1,22)])
        for u,v in zip(Q,Q[1:]):s.box(((u[0]+v[0])/2,(u[1]+v[1])/2,13.2),(.24,.12,1.6),rot=(0,0,math.degrees(math.atan2(v[1]-u[1],v[0]-u[0]))),mat='crack')
        for q in range(2,20,3):s.box((Q[q][0]+.1,Q[q][1]+.55,13.2),(.07,.26,1.6),rot=(0,0,-20+k*18),mat='crack') if h2(q,k)>.3 else None
    s.new().box((-.6,-11.4,4.6),(1.5,1.8,2.6),rot=(-34,0,0),mat='old').box((-.6,-12.4,4.),(.85,2.4,2.),rot=(-34,0,0),mat='dark',op='sub')
    for k in range(7):s.box((-.9-.05*k,-14.2-k*.75,1.7-k*.5),(1.5,.45,.3),mat='old')
    s.pop()
    # another hand, further down: only the tips of it have come up yet
    for k,(a,b,h) in enumerate(((0,0,3.4),(2.9,.9,4.6),(5.8,.6,4.0),(8.4,-.9,2.6),(-3.4,-4.4,2.2))):s.new().bone((x+46+a,y-14+b,-14),(x+46.3+a,y-14.6+b,-11.6+h),1.4,1.0,mat=C)
    for k in range(12):
        a=math.radians(90+k*30);px,py=x+20*math.cos(a),y+18.6*math.sin(a);yaw=math.degrees(a)-90
        if k==6:continue
        s.box((px,py,-11),(2.1,2.,.5),mat='old')
        if k==5:continue                                                # one has gone
        if k==8:s.push((px+2.6,py-1,-10.),(0,78,20));s.push((0,0,11.3-2));veiled(s,0,0,1.2,0,k);s.pop();s.pop()
        else:veiled(s,px,py,1.45,yaw if k!=3 else yaw+180,k,broken=k==9)    # and one is looking away
    ax,ay=-26,-90;d=np.array([x-ax,y-ay],float);Lq=np.hypot(*d);d/=Lq;nv=np.array([-d[1],d[0]]);an=math.degrees(math.atan2(d[1],d[0]))
    for i in range(3):
        for e in(-1,1):p=np.array([ax,ay])+d*(22+i*6.6)+nv*e*6.6;s.box((p[0],p[1],-11),(1.7,1.7,.55),rot=(0,0,an),mat='old');veiled(s,p[0],p[1],1.25,(0 if (i,e)!=(2,1) else 70)+an+90,40+i*2+e,broken=(i,e)==(1,-1))
    for e in(-1,1):p=np.array([ax,ay])-d*4+nv*e*5.6;q=2.1;s.box((p[0],p[1],q+1.6),(.9,.9,1.7),mat='old');pyr(s,p[0],p[1],q+3.3,.95,1.2,'old')
    for k in range(7):a=62+k*11.4;b=float(np.interp(a,[44,60,95,140],[-112,-112,-92,-84])+1.5*math.sin(a*.1));veiled(s,a,b+4.6*(1 if k%2 else -1),1.1,180*(k%2),60+k,broken=k==4)
    # standing stones with rows of marks, out on the sand
    for k in range(17):
        a=k*.571+.3;r=(29+5*h2(k,2))*(1 if k<11 else 1.5);px,py=x+r*math.cos(a),y+r*.8*math.sin(a);q=gz(px,py)
        if q>-10 or py<-146:continue
        hh=g.uniform(3,7);s.push((px,py,q),(g.uniform(-9,9),g.uniform(-9,9),g.uniform(-30,30))).box((0,0,hh/2-.4),(1.1,.6,hh/2+.4),mat='veil',rnd=.2)
        for j in range(int(hh*1.1)):s.box((-.35+.35*(j*7%3),-.62,.7+j*.75),(.13,.06,.2),mat='dark')
        s.pop()
    for a,b in((-13,-13),(13,-13),(-13,13),(14,13),(-6,-20),(-22,2),(22,2)):lamp(s,x+a,y+b,4.2)
    # the end of the gardens: hedges, houses, a chapel wall, wrecks under the drop
    for k,(a,b,r) in enumerate(((-88,-84,None),(-80,-92,'roofy'),(-70,-85,'tiles'),(-60,-94,None),(-86,-100,'roofr'),(-73,-104,None),(-96,-112,'tiles'),(-8,-80.6,'roofr'),(-14,-87,None),(-50,-83,'roofy'),(-104,-104,None),(-116,-122,'roofy'),(-128,-116,None),(-140,-128,'roofr'),(-108,-132,'tiles'),(-152,-136,None),(-166,-126,'roofy'))):house(s,a,b,860+k,roof=r)
    n=0
    for k in range(400):
        a,b=g.uniform(-182,-20),g.uniform(-146,-79)
        if gz(a,b)>1.6 and b<(-79 if a>-93 else -112) and not(-34<a<-18 and b<-82) and n<74:n+=1;tree(s,a,b,930+n,(AUT+GRN)[n%7],h=(7,10),r=2.3) if n%2 else crown(s,np.array([a,b,gz(a,b)+.6]),(1.9,1.1,.9),260,('lf_g','lf_d','lf_b','lf_c'),940+n,.22,.8)
    for a,b,c in((64,-92,35),(-30,-128,-20),(84,-132,70),(-70,-134,12),(150,-128,-35)):
        q=gz(a,b);s.push((a,b,q+1),(0,14,c)).hull((0,0,0),6.4,2.1,1.5,mat='wood');[s.bone((k*1.5,-1.7,.4),(k*1.5,-1.1,-1.),.12,.12,mat='beam').bone((k*1.5,1.7,.4),(k*1.5,1.1,-1.),.12,.12,mat='beam') for k in range(-3,4)];s.bone((.5,0,0),(1.6,2.8,5),.22,.12,mat='beam');s.pop()
    # bones: a long one, that came to look at the hand too
    for k in range(19):
        t=k/18;px,py=104+34*t,-118-14*math.sin(t*2.4);r=2.9*math.sin(math.pi*min(1,t*1.15+.06))+.3;s.ell((px,py,-10.9),(.75,.55,.5),mat='trim')
        for e in(-1,1):
            if h2(k,e+4)>.2 and k<16:s.bone((px,py,-10.8),(px+.5,py+e*r*.8,-9.2+r*.35),.22,.18,mat='trim').bone((px+.5,py+e*r*.8,-9.2+r*.35),(px+.9,py+e*r,-11.4),.18,.12,mat='trim')
    s.new().ell((101,-117,-10.2),(3.4,1.7,1.2),rot=(0,0,-14),mat='trim').ell((99.6,-116,-9.6),(.7,.5,.8),mat='dark',op='sub').ell((99.2,-118,-9.6),(.7,.5,.8),mat='dark',op='sub')
    for a,b in((-86,-92),(-66,-92),(-78,-110),(-46,-90),(-18,-80),(-30,-86),(56,-86),(70,-104),(66,-134),(-12,-136),(-50,-118),(96,-86),(120,-92),(-124,-126),(-150,-118),(112,-126)):lamp(s,a,b,3.8)
def scatter(s):
    g=np.random.default_rng(19);n=0
    for i in range(2600):
        a,b=g.uniform(-184,184),g.uniform(-148,148)
        if abs(a)<94 and abs(b)<77 or abs(a-PIT[0])<32 and abs(b-PIT[1])<32 or math.hypot(a-QO[0],b-QO[1])<24:continue
        z=gz(a,b);k=i%7
        if z>-9 and (k>1 or i%3):continue
        q=g.uniform(.45,1.5);n+=1
        if z>12.4:continue
        if k<3:s.ell((a,b,z+.1),(q,q*.8,q*.6),rot=(0,0,g.uniform(0,90)),mat='plain')
        elif k==3:rubble(s,a,b,4,.9,i)
        elif k==4:   # coral
            for j in range(6):c=j*1.05+q;s.bone((a,b,z),(a+.8*math.cos(c),b+.6*math.sin(c),z+.8+.5*(j%2)),.12,.07,mat='coral')
        elif k==5:s.push((a,b,z+.3),(74,0,g.uniform(0,360)),.95).ell((0,0,0),(.45,.45,.8),mat='clay').cyl((0,0,.85),.18,.22,mat='clay').pop()
        else:s.torus((a,b,z+.12),.5*q,.16*q,rot=(8,0,0),mat='trim')
        if n>640:break
    # the seam in the west: houses the old edge had cut through
    for k,(a,b,r) in enumerate(((-93.6,30.4,'roofr'),(-93.4,1.6,'roofy'),(-94,14,None),(-97,24,'tiles'),(-95,-14,'roofy'),(-96,-24,None),(-95,-52,'tiles'),(-96,-62,None))):house(s,a,b,890+k,roof=r,z=4.25 if b>-31 else 2.1)
    for k,(a,b) in enumerate(((-93.3,63),(-94,52),(-96,44),(-95,71),(-94,-44),(-93.5,-70))):tree(s,a,b,870+k,AUT[k%3],h=(6,8),r=2.4)
PARTS=[church,frogmere,quarter,gardens,quiet,scatter];SCN=None;OLD=None
def build():
    s=Scene();mats(s)
    for f in PARTS:s.new();f(s)
    return s
def bed(i,j):
    """the ground of one tile, column by column from the south"""
    r0=j*TH;pad=4;xs=((i*TW+np.arange(-pad,TW+pad)+.5)-W/2)/SC;row=np.arange(TH)+r0;dy=1/26;y0=((H/2-(r0+TH))/SC-20*COS)/SIN;y1=((H/2-r0)/SC+27.5*COS)/SIN;ys=np.arange(y0,y1,dy);hh,mm=ground(xs[None,:],ys[:,None]);hh=np.clip(hh,-28,19.8);hx=np.gradient(hh,1/SC,axis=1);hy=np.gradient(hh,dy,axis=0);hh,mm,hx,hy=[q[:,pad:-pad] for q in(hh,mm,hx,hy)];xs=xs[pad:-pad];f=np.minimum.accumulate(H/2-(ys[:,None]*SIN+hh*COS)*SC,0);Z=np.zeros((TH,TW));Y=Z.copy();M=np.zeros((TH,TW),int);N=np.zeros((TH,TW,3));F=np.zeros((TH,TW),bool)
    for x in range(TW):
        q=np.clip(np.searchsorted(-f[:,x],-row.astype(float),'left'),0,len(ys)-1);Y[:,x]=ys[q];M[:,x]=mm[q,x];Z[:,x]=np.clip(((H/2-row)/SC-ys[q]*SIN)/COS,-28,hh[q,x]);F[:,x]=Z[:,x]<hh[q,x]-np.where(np.isin(mm[q,x],[STEP,SEAT]),.16,.5);N[:,x]=np.stack([-hx[q,x],-hy[q,x],np.ones(TH)],1)
    N/=np.linalg.norm(N,axis=2,keepdims=True);N[N[...,2]<.35]=[0,0,1];top=np.take_along_axis(hh,np.clip(((Y-y0)/dy).round().astype(int),0,len(ys)-1),0);N[F]=[0,-.97,.25];return xs,Z,Y,M,N,F,top-Z
def objects(i,j):
    """what stands there, in four pieces, each with only what can be seen in it"""
    out=[];tw,th=300,220
    for v in range(2):
        for u in range(2):
            px,py=i*TW+u*tw,j*TH+v*th;cx=(px+tw/2-W/2)/SC;cyp=(H/2-(py+th/2))/SC;s=SCN;keep={}
            for p in s.P:c=p.bc;r=p.br+.8;q=c[1]*SIN+c[2]*COS;keep[p.group]=keep.get(p.group,False) or (p.op<2 and abs(c[0]-cx)<tw/2/SC+r and abs(q-cyp)<th/2/SC+r)
            q=Scene();q.mats=s.mats;q.mi=s.mi;q.P=[p for p in s.P if keep[p.group]]
            for V,t,m,nn,lo in s.tris:
                b=BB[id(V)]
                if b[1]<cx-tw/2/SC-2 or b[0]>cx+tw/2/SC+2 or b[3]<cyp-th/2/SC-2 or b[2]>cyp+th/2/SC+2:continue
                sv=V[:,1]*SIN+V[:,2]*COS;tr=np.asarray(t);k=(np.abs(V[tr,0].mean(1)-cx)<tw/2/SC+2)&(np.abs(sv[tr].mean(1)-cyp)<th/2/SC+2)
                if k.any():q.tris.append((V,tr[k],m if isinstance(m,str) else [x for x,b in zip(m,k) if b],None if nn is None else np.asarray(nn)[k],None if lo is None else np.asarray(lo)[k]))
            if not q.P and not q.tris:continue
            st={};g0=q.gbuf
            def gb(*b,**k):k['far']=140.;st['g']=g0(*b,**k);return st['g']
            q.gbuf=gb;pd=4;fr=q.render(tw+2*pd,th+2*pd,SC,yaw=0,pitch=math.degrees(math.asin(SIN)),center=(cx,cyp*SIN,cyp*COS),outline=False,crease=.5,clean=False);g=st['g'];inn=np.s_[pd:pd+th,pd:pd+tw];rg=fr.rgba[inn];U=(rg[...,0].astype(int)<<16)|(rg[...,1].astype(int)<<8)|rg[...,2];idx=np.zeros((th,tw),int)
            for n in NAMES:
                for k,c in enumerate(RAMPS[n]):idx[U==(int(c[0])<<16|int(c[1])<<8|int(c[2]))]=R6[n]+k
            m=g['mat'].reshape(th+2*pd,tw+2*pd)[inn];out.append((v*th,u*tw,rg[...,3]>0,idx,g['pos'].reshape(th+2*pd,tw+2*pd,3)[inn][...,2],np.isin(m,[q.mi[k] for k in('lamp','glow','gl_r','gl_g','gl_b','gl_v')]),np.isin(m,[q.mi[k] for k in LEAF])))
    if not out:return None
    A=[np.zeros((TH,TW),bool),np.zeros((TH,TW),int),np.full((TH,TW),-99.),np.zeros((TH,TW),bool),np.zeros((TH,TW),bool)]
    for y,x,*q in out:
        for a,b in zip(A,q):a[y:y+th,x:x+tw]=b
    return A
isold=lambda i,j:2<=i<6 and 2<=j<6
def first(a):
    i,j=a;o=objects(i,j) if not isold(i,j) or i in(2,5) or j in(2,5) else None;return a,bed(i,j),o
G=6;GW,GH_=int(374*G),int(330*G);TOP=None
gx=lambda v:np.clip(((v+187)*G).astype(int),0,GW-1);gy=lambda v:np.clip(((v+165)*G).astype(int),0,GH_-1)
def cast(a):
    """shadows of the new things on the edge of the old map"""
    i,j,z,idx,fl=a;row=np.arange(TH)+j*TH;X=np.broadcast_to(((i*TW+np.arange(TW)+.5)-W/2)/SC,(TH,TW));zz=z/8.-12;yy=((H/2-row[:,None])/SC-zz*COS)/SIN;sh=np.zeros((TH,TW),bool);lh=np.hypot(L[0],L[1])
    for k in range(1,56):d=k*.45;sh|=TOP[gy(yy+L[1]*d/lh)*GW+gx(X+L[0]*d/lh)]>zz+d*L[2]/lh+.35
    sh&=(fl&1)>0;return i,j,np.where(sh,idx-np.minimum(idx%6,2),idx)
def paint(a):
    """shadows and colours of one tile"""
    (i,j),(xs,Z,Y,Mt,n,face,drop),o=a;row=np.arange(TH)+j*TH;X=np.broadcast_to(xs,(TH,TW));obj,oi,oz,ol,of=o if o else [np.zeros((TH,TW),bool)]*5;over=obj&(oz>Z-.12) if o else obj;yy=np.where(over,((H/2-row[:,None])/SC-oz*COS)/SIN,Y);zz=np.where(over,oz,Z);look=lambda x,y:TOP[gy(y)*GW+gx(x)]
    sh=np.zeros((TH,TW));ao=sh.copy();lh=np.hypot(L[0],L[1])
    for k in range(1,56):d=k*.45;sh=np.maximum(sh,(look(X+L[0]*d/lh,yy+L[1]*d/lh)>zz+d*L[2]/lh+.35)*1.)
    for k in range(8):ao+=np.clip((look(X+.75*np.cos(k*.785),yy+.75*np.sin(k*.785))-zz-.3)/3,0,1)/8
    bay=np.tile(np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32,(TH//4,TW//4));lam=np.clip(n@L,0,1);v=.30+.62*lam-.34*sh-.45*ao
    def ram(name,g=1.,b=0.,lo=0,hi=5):return R6[name]+np.clip(np.floor(np.clip(v*g+b,0,.999)*6+(bay-.5)*.55),lo,hi).astype(int)
    def cells(s,sd):
        x,y=X/s,Y/s;i,j=np.floor(x),np.floor(y);a=np.full(x.shape,9.);b=a.copy();w=np.zeros(x.shape)
        for q in(-1,0,1):
            for r in(-1,0,1):u=i+q;t=j+r;d=np.hypot(u+.15+.7*h2(u+sd,t)-x,t+.15+.7*h2(u,t+sd*3.3)-y);k=d<a;b=np.where(k,a,np.minimum(b,d));w=np.where(k,h2(u*3.1,t*1.7),w);a=np.where(k,d,a)
        return b-a,w
    less=lambda c,k,q=1:np.where(k,c-np.minimum(c%6,q),c);rip=np.sin(Y*2.1+X*.5+3.2*fbm(X,Y,7,31));out=R6['ruin']+np.clip(np.floor(2.4+rip*.8*(fbm(X,Y,4,32)>.42)+lam*.5-1.3*sh-1.4*ao+(fbm(X,Y,13,33)-.5)*2.4),0,4).astype(int);has=lambda k:(Mt==k).any()
    if has(COB):   # the city's own paving: round stones, worn smooth in places
        c,w=cells(1.05,7);wo=fbm(X,Y,6,52)>.5;q=ram('ruin',.92,-.04,0,4);q=less(q,(c<.1)&~wo&~face);q=np.where((w>.8)&~wo&(q%6<4),q+1,q);q=np.where(fbm(X,Y,4.5,53)<.36,less(ram('moss',.9,-.06),(c<.1)&~wo),q);q=np.where((np.hypot(X-HILL[0],Y-HILL[1])<28)&(Y>60),less(ram('ruin',.84,-.05,0,4),(c<.1)&~face),q);out=np.where(Mt==COB,q,out)
    if has(PAVE):c,w=cells(1.35,2);q=ram('ruin',1.05,.06);q=less(q,(c<.09)&~face,2);q=np.where((w>.8)&(q%6<5)&~face,q+1,q);q=np.where((fbm(X,Y,3.4,41)<.40)&~face,less(ram('moss',1.,-.04),c<.07),q);out=np.where(Mt==PAVE,q,out)
    if has(SEAT):
        r=np.hypot(X-PIT[0],Y-PIT[1]);an=np.arctan2(Y-PIT[1],X-PIT[0]);tier=np.floor((r-5.4)/.74);jn=np.abs(((an*r/1.5+h2(tier,3.)*9)%1)-.5)>.46;q=less(ram('paper',1.12,.08,1,5),jn&~face);wall=face&(drop>1.1);bj=(np.abs(((X/1.3+np.where(np.floor(Z/.6)%2,.5,0))%1)-.5)>.45)|((Z/.6)%1<.16);q=np.where(face,R6['ruin']+np.clip(np.floor(np.where(wall,2.9-.5*sh-.5*ao-bj*1.2+(fbm(X,Z,2,51)-.5)*2,1.0-.8*sh-.6*ao)+(bay-.5)),0,4).astype(int),q);q=np.where((fbm(X,Y,2.6,43)<.32)&~face,ram('moss',.95,-.05),q);out=np.where(Mt==SEAT,q,out)
    c,w=cells(2.6,5);rk=less(ram('stone',.95,-.02,0,4),c<.12);rk=np.where(fbm(X,Y,4,45)<.5,ram('ruin',1.,0.),rk);rk=np.where((fbm(X,Y,2.4,46)<.45)&~face,ram('moss',1.),rk);bj=(np.abs(((X/1.7+np.where(np.floor(Z/.85)%2,.5,0))%1)-.5)>.455)|((Z/.85)%1<.13);cl=face&(drop>1.2);ma=R6['ruin']+np.clip(np.floor(3.-.7*sh-bj*1.3+(fbm(X,Z,2.4,51)-.5)*2.4+(bay-.5)),0,5).astype(int);ma=np.where(fbm(X,Z,3,54)<.34,R6['moss']+np.clip(ma%6-1,0,4),ma);out=np.where(Mt==ROCK,rk,out);out=np.where(cl&np.isin(Mt,[PAVE,STEP,DEEP,COB]),ma,out)
    if has(MUD):q=np.where(fbm(X,Y,5,47)<.5,ram('moss',.9,-.06,0,4),ram('pine',1.,.02,0,4));q=np.where(fbm(X,Y,4,50)<.36,ram('ruin',.86,-.06,0,4),q);q=less(q,fbm(X,Y,1.3,48)<.3);out=np.where(Mt==MUD,q,out)
    if has(TURF):k=np.floor(X*4.3)+np.floor(Y*4.3)*57.;q=np.where(h2(k,1.)<.3,ram('leaf',1.,-.12),ram('moss',1.05,.0));q=np.where(fbm(X,Y,4,55)<.42,ram('pine',1.1,.05,0,4),q);q=np.where(h2(k,5.)<.04,ram('gold',.9,0),q);q=less(q,h2(k,9.)<.16);q=np.where(Z<13.1,ram('wood',.75,-.12,0,3),q);out=np.where(Mt==TURF,q,out)
    if has(STEP):k=np.where(np.floor(Y/.9)%2,.5,0);jo=(np.abs(((X/1.5+k)%1)-.5)>.455)|((Y/.9)%1<.09);q=np.where(face,R6['ruin']+1,less(ram('ruin',1.05,.05),jo));q=np.where(fbm(X,Y,2.4,49)<.38,ram('moss',1.,0),q);out=np.where((Mt==STEP)&~cl,q,out)
    if has(SOIL):out=np.where(Mt==SOIL,less(ram('wood',.95,0,0,4),fbm(X,Y,.9,48)<.4),out)
    if has(RING):out=np.where(Mt==RING,ram('night',.9,-.1,0,2),out)
    q=over&~ol&(sh>0)&~of;oi2=np.where(q,oi-np.minimum(oi%6,1),oi);z=np.where(over,oz,Z);zz=np.clip(np.round((z+12)*8),-128,500).astype(np.int16);nz=np.where(over,1,n[...,2]);fl=((zz<196)&(nz>.3)&~(over&of)).astype(np.uint8)|np.where(over&ol,6,0).astype(np.uint8);return (i,j),np.where(over,oi2,out).astype(np.int16),zz,fl,(Mt==DEEP)&~over
def main():
    global SCN,TOP,BB
    old=np.load(sys.argv[2]).astype(np.int16);OO=np.zeros((H,W,3),np.int16);OO[OY:OY+1760,OX:OX+2400]=old;OO[...,2]>>=5
    SCN=build();BB={id(q[0]):(q[0][:,0].min(),q[0][:,0].max(),(q[0][:,1]*SIN+q[0][:,2]*COS).min(),(q[0][:,1]*SIN+q[0][:,2]*COS).max()) for q in SCN.tris};print('prims',len(SCN.P),'meshes',len(SCN.tris),'lamps',len(LAMPS),'lilies',len(LIL),flush=True)
    c,r,nc,nr=[int(v) for v in sys.argv[4].split(',')] if len(sys.argv)>4 else (0,0,8,8);jobs=[(i,j) for j in range(r,r+nr) for i in range(c,c+nc) if not(3<=i<5 and 3<=j<5)]
    with Pool(6) as P:R=P.map(first,jobs,chunksize=1)
    T=np.full(GW*GH_,-28.,np.float32)
    for (i,j),b,o in R:
        if isold(i,j):b=None
        row=(np.arange(TH)+j*TH)[:,None];X=np.broadcast_to(((i*TW+np.arange(TW)+.5)-W/2)/SC,(TH,TW))
        if b:np.maximum.at(T,(gy(b[2])*GW+gx(X)).ravel(),b[1].ravel())
        if o:k=o[0];y=((H/2-row)/SC-o[2]*COS)/SIN;np.maximum.at(T,(gy(y)*GW+gx(X))[k],o[2][k])
    q=T.reshape(GH_,GW);p=np.pad(q,1,mode='edge');TOP=np.maximum.reduce([p[1:-1,1:-1],np.minimum(p[1:-1,:-2],p[1:-1,2:]),np.minimum(p[:-2,1:-1],p[2:,1:-1]),np.minimum(p[:-2,:-2],p[2:,2:]),np.minimum(p[:-2,2:],p[2:,:-2])]).ravel()   # no gaps between one sample and the next
    with Pool(6) as P:Q=P.map(paint,[q for q in R if q[1]],chunksize=1)
    with Pool(6) as P:E_=P.map(cast,[(i,j,OO[j*TH:(j+1)*TH,i*TW:(i+1)*TW,1].astype(float),OO[j*TH:(j+1)*TH,i*TW:(i+1)*TW,0],OO[j*TH:(j+1)*TH,i*TW:(i+1)*TW,2]) for i in range(2,6) for j in range(2,6) if i in(2,5) or j in(2,5)])
    A=OO
    for i,j,q in E_:A[j*TH:(j+1)*TH,i*TW:(i+1)*TW,0]=q
    for (i,j),idx,z,fl,sd in Q:
        s=np.s_[j*TH:(j+1)*TH,i*TW:(i+1)*TW];q=np.dstack([idx,z,fl])
        if not isold(i,j):A[s]=q;continue
        # along the old edge, plain ground gives way to plain ground, along a wandering line
        y,x=np.mgrid[j*TH:(j+1)*TH,i*TW:(i+1)*TW].astype(float);d=np.minimum(np.minimum(x-OX,OX+2399-x),np.minimum(y-OY,OY+1759-y));o=A[s];k=(d/110<fbm(x,y,34,3)*1.5-.45)&((o[...,2]&1)>0)&((fl&1)>0)&(np.abs(o[...,1]-z)<5)&(o[...,0]//6==R6['ruin']//6);o[k]=q[k]
    for (i,j),b,o in R:   # what grows over the old edge
        if not isold(i,j) or not o:continue
        s=np.s_[j*TH:(j+1)*TH,i*TW:(i+1)*TW];z=np.round((o[2]+12)*8);k=o[0]&(z>A[s][...,1]+2);q=np.dstack([o[1],z,np.where(o[3],6,0)]);A[s][k]=q[k]
    ground_=lambda a,b:float(ground(np.array([a]),np.array([b]))[0][0]);g=np.random.default_rng(23);WD=[];tries=0
    while len(WD)<5200 and tries<90000:
        tries+=1;a,b=g.uniform(-184,184),g.uniform(-148,148)
        if abs(a)<92.5 and abs(b)<77 or h2(a//3,b//3)<.35:continue
        z=ground_(a,b);px,py=int(a*SC+W/2),int(H/2-(b*SIN+z*COS)*SC)
        if z>11 or not(0<=px<W and 0<=py<H) or abs(A[py,px,1]-(z+12)*8)>5:continue
        WD.append([round(a,2),round(b,2),round(z,1),round(min(float(g.uniform(.8,2.2)),12.4-z),2),int(g.choice(4,p=[.3,.3,.25,.15])),round(float(g.random()),3)])
    PE=[];TT=TOP.reshape(GH_,GW);op=lambda a,b,r:TT[int((b+165-r)*G):int((b+165+r)*G)+1,int((a+187-r)*G):int((a+187+r)*G)+1].max()
    for q in range(20000):
        a,b=g.uniform(-180,-96),g.uniform(-100,120)
        if 12.3<ground_(a,b)<14.6 and op(a,b,.7)<15.1 and all(math.hypot(a-c[0],b-c[1])>7 for c in PE):PE.append([round(a,2),round(b,2),round(ground_(a,b),2)])
        if len(PE)>26:break
    np.savez_compressed(sys.argv[3],map=A,meta=json.dumps(dict(lamps=LAMPS,lilies=LIL,weeds=WD,perch=PE,place=PLACE,song=[[a,b,round(ground_(a,b)+1.8,2)] for a,b in SONG])));print('weeds',len(WD),'perches',len(PE),PLACE)
if __name__=='__main__':
    import multiprocessing as mp;mp.set_start_method('fork');main()
