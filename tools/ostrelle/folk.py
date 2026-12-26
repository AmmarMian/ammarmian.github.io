"""Models everyone who moves in the boat game: the fox and his boat, the animals, the people met on the way.

    python3 tools/ostrelle/folk.py ENGINE_DIR OUT.npz

Every sheet is headings down, frames across, seen by the game's camera (64 degrees up, 13 pixels a unit)."""
import sys,math,warnings;import numpy as np
from multiprocessing import Pool
warnings.filterwarnings('ignore');sys.path.insert(0,sys.argv[1])
sys.path.insert(1,__file__.rsplit('/',1)[0] if '/' in __file__ else '.')
from pxr import *;from palette import RAMPS;import foxhead
SC=13;PITCH=math.degrees(math.asin(.8988));NAMES=list(RAMPS);KEY={tuple(c):i*6+k+1 for i,n in enumerate(NAMES) for k,c in enumerate(RAMPS[n])}
def index(rgba):
    o=np.zeros(rgba.shape[:2],np.uint8);u=(rgba[...,0].astype(int)<<16)|(rgba[...,1].astype(int)<<8)|rgba[...,2]
    for c,v in KEY.items():o[(u==(c[0]<<16|c[1]<<8|c[2]))&(rgba[...,3]>0)]=v
    return o
def mats():
    s=Scene();M=s.mat
    M('fur','fox',lo=1,hi=4,gain=1.12,soft=.4);M('furd','fox',lo=0,hi=2);M('cream','paper',lo=2,hi=5,gain=1.1);M('paw','wood',lo=0,hi=2);M('ink','night',emit=0);M('scarf','sea',lo=1,hi=4,gain=1.1);M('coat','moss',lo=2,hi=5,gain=1.12);M('belt','wood',lo=0,hi=1);M('bag','wood',lo=1,hi=4);M('cape','ruin',lo=0,hi=1,gain=.9);M('steel','stone',lo=3,hi=5,spec=.2);M('brass','gold',lo=1,hi=4,spec=.12);M('lens','sky',emit=5);M('tank','gold',lo=0,hi=3,spec=.2);M('fin','sea',lo=2,hi=5,gain=1.1);M('strap','wood',lo=0,hi=2)
    M('wood','wood',lo=1,hi=5,pat=planks(.2,'z'));M('plank','wood',lo=2,hi=5);M('dwood','wood',lo=0,hi=3);M('oar','paper',lo=1,hi=5);M('cush','rose',lo=1,hi=4);M('glow','gold',emit=5);M('iron','night',hi=3)
    M('frog','leaf',lo=1,hi=5,gain=1.1);M('belly','gold',lo=3,hi=5);M('eye','gold',emit=4);M('grey','stone',lo=1,hi=5,gain=1.1);M('white','paper',lo=2,hi=5,gain=1.15);M('beak','gold',lo=2,hi=4);M('black','night',lo=0,hi=3);M('red','fox',lo=1,hi=3)
    M('ott','wood',lo=1,hi=4);M('ottl','wood',lo=3,hi=5);M('pad','leaf',lo=1,hi=4,pat=mottle(.3,.3));M('petal','rose',lo=2,hi=5);M('blue','sea',lo=0,hi=3);M('robe','arcane',lo=0,hi=4);M('robe2','moss',lo=0,hi=4);M('tub','paper',lo=1,hi=5);M('shell','moss',lo=0,hi=4,pat=mottle(.22,.5));M('skin','leaf',lo=2,hi=5);M('mole','stone',lo=0,hi=3);M('pink','rose',lo=3,hi=5);M('book','rose',lo=0,hi=3);M('page','paper',emit=5);M('owl','ruin',lo=1,hi=5,pat=mottle(.16,.5));M('hide','moss',lo=2,hi=5,gain=1.1);M('canvas','ruin',lo=1,hi=5,gain=1.05);M('copper','gold',lo=0,hi=3,gain=.95,spec=.25);M('oldsh','pine',lo=0,hi=4,pat=mottle(.24,.45));M('lead_','night',lo=2,hi=4);M('shellrim','wood',lo=1,hi=3);M('glassd','sea',lo=1,hi=5,spec=.4)
    return s
# ---- the fox. His body is modelled, his head is drawn by hand (foxhead.py) and set on it, on whole pixels.
# Three layers: what is behind the head, the head, and the paws raised in front of it. He looks where he goes, but turns his face to whoever watches from above.
def turn(a,yaw=0,follow=38):
    w=(a+90+yaw+180)%360-180;t=max(0,abs(w)-follow)/(180-follow)*180;return int(round(math.copysign(t,w)/22.5))
class Fox:
    def __init__(s,k,nh,w,h,pitch,sc,z):s.a=k*360/nh;s.w,s.h,s.pitch,s.sc,s.z=w,h,pitch,sc,z;s.out=np.zeros((h,w),np.uint8)
    def scene(s,spin=0,lift=0):S=mats();S.push((0,0,s.z),(0,0,s.a),s.sc).push((0,0,lift),(0,spin,0));return S
    def layer(s,S):
        S.stack=S.stack[:1];s.fr=S.render(s.w,s.h,SC,yaw=0,pitch=s.pitch,ss=3,crease=.4);i=index(s.fr.rgba);s.out[i>0]=i[i>0]
    def at(s,p,spin=0,lift=0):
        M=T((0,0,s.z),(0,0,s.a),s.sc)@T((0,0,lift),(0,spin,0));return project((M@np.array([*p,1.]))[:3],s.fr)
    def head(s,p,step,spin=0,lift=0,flip=0,dy=0,**k):
        im,cx=foxhead.draw(step,**k);im=im[::-1] if flip else im;x,y=s.at(p,spin,lift);h,w=im.shape;X=int(round(x-cx-.5));Y=int(round(y-min(h,16)/2+dy))
        for j in range(h):
            for i in range(w):
                if im[j,i] and 0<=Y+j<s.h and 0<=X+i<s.w:s.out[Y+j,X+i]=im[j,i]
def arm(s,e,p):
    m=((p[0]+.08)/2,p[1]+.05*e,(p[2]+.72)/2-.05);s.new().bone((.08,.27*e,.72),m,.13,.12,mat='coat').bone(m,p,.12,.11,mat='coat').ball(p,.13,mat='paw')
def sword(s,a,b,up=(0,0,1),r=1):
    """from the hilt at a to the point at b; up: which way its flat side faces"""
    a,b=np.array(a,float),np.array(b,float);q=b-a;at=lambda t:tuple(a+q*t);s.new().bone(at(.2),at(.93),.085*r,.07*r,mat='steel').bone(at(.93),at(1.03),.07*r,.02,mat='steel').bone(at(0),at(.17),.06*r,.06*r,mat='belt').ball(at(-.02),.09*r,mat='tank');n=np.cross(up,q);n/=np.linalg.norm(n);c=a+q*.18;s.bone(tuple(c-n*.24*r),tuple(c+n*.24*r),.065*r,.065*r,mat='tank')
BACK=((-.68,.6,1.66),(-1.2,-.62,-.02))      # slung over the back, the hilt behind the left shoulder, where it shows when he goes right
def cloak(s,sway=0,wide=0):
    """the cape, from the shoulders to the ground, open on the tail; wide: how far it flies"""
    s.new().ell((-.12,0,.6),(.26,.47,.32),mat='cape').ell((-.36-.2*wide,.05*sway,.3+.2*wide),(.3+.1*wide,.62+.14*wide,.3),mat='cape',op='su',k=.12);s.ball((.29,-.02,.7),.075,mat='tank')
def body(s,arms,tail=0,legs=None,wide=0):
    s.new().ell((0,0,.46),(.36,.35,.44),mat='coat').ell((.27,0,.72),(.13,.12,.16),mat='cream',op='su',k=.03);s.torus((0,0,.3),.33,.055,mat='belt').ball((.36,0,.3),.07,mat='tank')
    s.bone((.2,-.3,.74),(.3,.26,.38),.045,.045,mat='belt').box((.06,.4,.26),(.17,.08,.14),mat='bag',rnd=.03)
    s.new().bone((-.25,0,.18),(-.72,.14*tail,.28),.16,.27,mat='fur').bone((-.72,.14*tail,.28),(-1.08,.34*tail,.5),.27,.13,mat='cream',op='su',k=.08)
    cloak(s,tail,wide);s.torus((.05,0,.84),.25,.12,mat='scarf')
    s.bone((.27,.13,.8),(.38,.2,.46),.085,.07,mat='scarf');s.new().bone((-.12,.2,.86),(-.5,.42+.12*tail,.9),.1,.1,mat='scarf').bone((-.5,.42+.12*tail,.9),(-.88,.5+.34*tail,.72),.1,.09,mat='scarf',op='su',k=.05)
    for e,p in zip((1,-1),arms):arm(s,e,p)
    for e,l in zip((1,-1),legs or ((.42,.2,.06),(.42,-.2,.06))):s.new().bone((.05,.18*e,.2),l,.15,.12,mat='fur').ball(l,.12,mat='paw')
def kiseru(o,a,b,ember=0):
    """the long thin pipe, drawn point by point so that it never breaks: a silver mouthpiece at a, a stem of bamboo, and at b a tiny silver bowl that looks up"""
    (x,y),(X,Y)=a,b;n=max(1,int(max(abs(X-x),abs(Y-y))+.5));h,w=o.shape
    def dot(i,j,c):
        if 0<=i<w and 0<=j<h:o[j,i]=c
    L=[(int(math.floor(x+(X-x)*q/n)),int(math.floor(y+(Y-y)*q/n))) for q in range(n+1)]
    i,j=L[-1];e=1 if X>=x else -1
    for u,v in L[2:]+[(i,j-1),(i+e,j-1)]:
        for d,f in((1,0),(-1,0),(0,1),(0,-1)):dot(u+d,v+f,19)
    for q,(u,v) in enumerate(L):dot(u,v,12 if q<2 else 11 if q>n-2 else 24 if q%5 else 23)
    dot(i,j-1,12);dot(i+e,j-1,11)
    if ember:dot(i,j-2,29 if ember>1 else 28)
def f_fox(k,fr):
    c,q=math.cos,math.sin;F=Fox(k,16,48,58,44,.8,.38);A=((.5,.36,.5),(.5,-.36,.5));yaw=dy=lean=lift=tail=0;look={};legs=None
    if fr<8:t=fr/8*6.283;x=.6+.28*c(t);z=.6+.14*q(t);A=((x,.4,z),(x,-.4,z));lean=8*c(t);tail=.5*q(t);dy=(0,1,1,1,0,0,0,0)[fr]
    elif fr<12:yaw=(0,0,45,-45)[fr-8];look=dict(eyes='shut') if fr==9 else {};tail=(0,.6,1,-1)[fr-8]
    elif fr<16:   # before the dive: a deep breath, cheeks full, a paw on the nose, eyes shut, up on his toes
        A,lean,dy,lift=[(((.05,.62,.62),(.05,-.62,.62)),-7,-1,0),(((.1,.5,.5),(.1,-.5,.5)),-3,0,0),(((.5,.2,.8),(.2,-.55,.5)),0,1,0),(((.5,.2,.8),(.05,-.7,.75)),0,0,.1)][fr-12];look=[dict(mouth=1),dict(puff=1),dict(puff=1,pinch=1,eyes='shut'),dict(puff=1,pinch=1,eyes='shut')][fr-12];tail=(0,.3,0,.8)[fr-12]
    elif fr<21:   # joy
        u=[(0,8,.5),(.09,-3,1.5),(.19,-4,1.72),(.09,-3,1.58),(0,3,1.15)][fr-16];lift,lean=u[0],u[1];tail=1 if fr%2 else -1;legs=((.12,.3,.0),(.12,-.3,.0)) if fr in(17,18,19) else None;look=dict(eyes='happy',mouth=1);A=((.1,.55 if fr==16 else .92,u[2]),(.1,-.55 if fr==16 else -.92,u[2]));dy=2 if fr==16 else 0
    elif fr<23:tail=1-2*(fr-21);A=((.45,.35,.5),(.1,-.84-.16*(fr-21),1.6-.14*(fr-21)));look=dict(eyes='happy',mouth=1)
    elif fr==23:A=((.5,.24,.6),(.5,-.24,.6));dy=1
    # just come aboard, the sword still on his back; he reaches for it, holds it a moment, and bends to lay it down
    elif fr==25:A=((-.62,.66,1.3),(.45,-.35,.5));dy=1
    elif fr==26:A=((.62,.5,.66),(.62,-.55,.66));dy=2;look=dict(eyes='shut')
    elif fr==27:A=((.6,.1,.3),(.75,-.4,.25));lean=16;dy=2
    # the pipe: 28 at his mouth, 29 a slow draw with his eyes shut, 30 taken away, breathing out, 31 the ash knocked out over the side
    elif fr in(28,29):A=((.45,.34,.42),(.78,-.5,1.0));dy=0;look=dict(eyes='shut') if fr==29 else {}
    elif fr==30:A=((.45,.34,.42),(.66,-.66,.72));dy=-1;look=dict(mouth=1,eyes='shut')
    elif fr==31:A=((.45,.34,.42),(.42,-.95,.62));dy=1
    pipe={28:((.72,-.1,1.16),(1.62,-.82,1.5),1),29:((.72,-.1,1.16),(1.62,-.82,1.5),2),30:((.56,-.42,.86),(1.4,-1.36,1.12),1),31:((.4,-.72,.78),(.5,-1.86,.4),0)}.get(fr)
    S=F.scene(lean,lift);body(S,A,tail,legs,1 if 17<=fr<=19 else .3 if fr<8 or fr==15 else 0)
    if fr in(24,25):sword(S,*BACK,up=(.6,-.6,.5),r=1.1)
    if fr==26:sword(S,(.76,-1.12,.68),(.76,1.05,.68),r=1.15)
    if fr==23:S.box((.66,0,.66),(.2,.34,.03),rot=(0,-30,0),mat='page')
    # he looks where the boat goes; only when he is glad, waves or holds his breath does he look at us
    ahead=fr<12 or fr>22;F.layer(S);F.head((.1,0,1.42),turn(F.a,yaw,0 if ahead else 38),lean,lift,dy=dy,ahead=ahead,**look)
    if pipe:      # in front of his face, unless he turns his back to us
        o=F.out.copy();S=F.scene(lean,lift);p=A[1];S.new().ball(p,.12,mat='paw');kiseru(F.out,F.at(pipe[0],lean,lift),F.at(pipe[1],lean,lift),pipe[2]);F.layer(S)
        if math.sin(math.radians(F.a))>=.5:F.out[o>0]=o[o>0]
    return F.out
def f_walk(k,fr):
    """on his feet, a lantern in his right paw. 0-7 a step to each side, 8 standing, 9 the lantern held up, 10 looking up, 11 a paw raised; his sword on his back"""
    c,q=math.cos,math.sin;F=Fox(k,8,48,64,44,.8,0);w=fr<8;t=fr/8*6.283 if w else 0;b=.05*abs(q(t)) if w else 0;S=F.scene(4 if w else 0,b+.42)
    S.new().ell((0,0,.46),(.34,.33,.42),mat='coat').ell((.25,0,.72),(.13,.12,.16),mat='cream',op='su',k=.03);S.torus((0,0,.3),.32,.055,mat='belt').ball((.34,0,.3),.07,mat='tank').bone((.2,-.3,.74),(.3,.26,.38),.045,.045,mat='belt').box((.04,.4,.26),(.17,.08,.14),mat='bag',rnd=.03)
    g=.5*q(t);S.new().bone((-.25,0,.14),(-.7,.14*g,.18),.15,.26,mat='fur').bone((-.7,.14*g,.18),(-1.05,.32*g,.4),.26,.13,mat='cream',op='su',k=.08)
    S.new().ell((-.1,0,.6),(.27,.45,.32),mat='cape').ell((-.3-.06*abs(q(t)),.05*q(t),.22),(.26,.5,.36),mat='cape',op='su',k=.12);S.ball((.29,-.02,.7),.075,mat='tank').torus((.05,0,.84),.25,.12,mat='scarf').bone((.27,.13,.8),(.38,.2,.46),.085,.07,mat='scarf').bone((-.12,.2,.86),(-.5,.42+.08*q(t),.8),.1,.08,mat='scarf')
    for e in(1,-1):
        v=q(t)*e if w else 0;u=max(0,c(t)*e)*.14 if w else 0;S.new().bone((0,.17*e,.14),(.26*v,.18*e,-.3+u),.16,.12,mat='fur').ell((.26*v+.06,.18*e,-.36+u),(.16,.11,.09),mat='paw')
    arm(S,1,(.45,.28,1.5) if fr==11 else (.18-.26*q(t),.42,.36));h=(.55,-.38,1.02) if fr==9 else (.42,-.46,.62);arm(S,-1,h);x,y,z=h
    S.bone((x,y,z),(x+.04,y,z-.16),.03,.03,mat='iron').cone((x+.04,y,z-.2),.15,.04,.06,mat='iron').box((x+.04,y,z-.42),(.13,.13,.15),mat='glow').box((x+.04,y,z-.6),(.17,.17,.04),mat='iron')
    sword(S,*BACK,up=(.6,-.6,.5),r=1.1);F.layer(S);F.head((.1,0,1.42),turn(F.a,0,38 if fr==11 else 0),4 if w else 0,b+.42,dy=(0,1,0,0,0,1,0,0)[fr] if w else 0,ahead=w or fr==9,**(dict(eyes='happy',mouth=1) if fr==11 else {}));return F.out
def trail(s,w=0):
    """the cape in the water, floating behind the shoulders"""
    s.new().ell((.1,0,.14),(.42,.32,.18),mat='cape').ell((-.42,.08*w,.18),(.38,.42,.1),mat='cape',op='su',k=.12)
def long(s,p=0,kick=0,arms=(),fin=0):
    """the body stretched out along the water"""
    s.new().ell((-.1,0,0),(.5,.3,.27),mat='fur').ell((.1,0,0),(.5,.32,.29),mat='coat',op='su',k=.03);w=math.sin(p)
    s.new().bone((-.5,0,.02),(-.98,.16*w,.06),.15,.27,mat='fur').bone((-.98,.16*w,.06),(-1.42,.3*math.sin(p-.6),.08),.27,.1,mat='cream',op='su',k=.08);s.torus((.5,0,.05),.24,.12,rot=(0,90,0),mat='scarf');s.new().bone((.4,.2,.22),(-.05,.44+.08*w,.3),.09,.09,mat='scarf').bone((-.05,.44+.08*w,.3),(-.5,.5-.16*w,.26),.09,.07,mat='scarf',op='su',k=.05);trail(s,w)
    for e,m in zip((1,-1),arms):
        if m:s.new().bone((.3,.26*e,.04),m,.15,.13,mat='coat').ball(m,.15,mat='paw')
    for e in(1,-1):
        z=kick*e;s.new().bone((-.45,.2*e,-.05),(-.9,.28*e,z),.14,.11,mat='fur').ball((-.94,.28*e,z),.11,mat='paw')
        if fin:s.box((-1.2,.31*e,z*1.3),(.3,.17,.035),rot=(0,14*e*w,0),mat='fin')
LONG=((.62,.3,.34),(-1.2,-.3,.4))      # the sword along his back, under water
def f_swim(k,fr):
    if fr>39:      # 40-43 a cut with the sword, from the right to the left
        F=Fox(k,16,58,56,54,.8,0);S=F.scene();w=math.radians((-95,-45,15,60)[fr-40]);long(S,fr*1.6,.2,[None,None]);h=(.62+.42*math.cos(w),-.2+.5*math.sin(w),.12);p=(h[0]+1.75*math.cos(w),h[1]+1.75*math.sin(w),.16)
        S.new().bone((.32,-.26,0),h,.14,.12,mat='coat').ball(h,.15,mat='paw').bone((.32,.26,0),(.1,.75,.1),.13,.11,mat='coat').ball((.1,.75,.1),.13,mat='paw');sword(S,h,p,r=1.1);F.layer(S);F.head((.98,0,.16),turn(F.a,0,0),puff=1,ahead=1);return F.out
    # 0-7 one paw on the nose, the other paddles; 8-15 with fins; 16-21 head over heels; 22-37 the paws changed over; 38, 39 both on the nose, for the change
    F=Fox(k,16,58,56,54,.8,0)
    if not 15<fr<22:
        both=fr>37;e=1 if fr<16 else -1;fin=fr in range(8,16) or fr in range(30,38) or fr==39;p=(fr%8 if fr<16 else (fr-22)%8)/8*6.283*(not both);c,q=math.cos(p),math.sin(p);S=F.scene();free=lambda g:(.38+.62*c,(.74+.22*abs(q))*g,.1+.12*q)
        long(S,p,.22*q,[None if both or g==e else free(g) for g in(1,-1)],fin=fin);sword(S,*LONG,r=1.05)
        for g in(1,-1):
            if both or g==e:S.new().bone((.32,.26*g,0),(.6,.44*g,-.04),.13,.12,mat='coat').bone((.6,.44*g,-.04),(1.05,.16*g,-.04),.12,.1,mat='coat')
        F.layer(S);F.head((.98,0,.16),turn(F.a,0,0),puff=1,pinch=2 if both else e,dy=round(.6*q),ahead=1);return F.out
    # head over heels with something found: he curls up, goes round, and opens again. Never a face on its side: turned over, it is a face upside down
    j=fr-16;t=j*60;S=F.scene(t,.1);curl=j in(1,2,3,4);v=turn(F.a,0,0)
    if curl:
        S.new().ell((0,0,0),(.42,.33,.4),mat='cape');S.new().bone((-.35,0,-.05),(-.62,0,-.42),.17,.26,mat='fur').bone((-.62,0,-.42),(-.4,0,-.8),.26,.13,mat='cream',op='su',k=.08)
        for e in(-1,1):S.new().bone((.1,.24*e,-.2),(.42,.24*e,-.45),.12,.1,mat='coat').ball((.45,.24*e,-.45),.11,mat='paw')
        S.ball((.62,0,-.3),.16,mat='glow');F.layer(S);F.head((.6,0,.12),v if j in(1,4) else (8 if abs(v)<5 else 0),t,.1,flip=j in(2,3),puff=1,pinch=1 if j in(1,4) else 0)
    else:long(S,0,.15,(None,(1.05,-.45,.2)));S.ball((1.2,-.5,.3),.16,mat='glow');F.layer(S);F.head((.98,0,.16),v,t,.1,puff=1,pinch=1,ahead=1)
    return F.out
def f_surf(k,fr):
    F=Fox(k,16,44,42,54,.8,0);p=fr/4*6.283;S=F.scene();S.new().ell((-.3,0,.02),(.45,.34,.16),mat='cape').bone((-.7,.05*math.sin(p),.05),(-1.0,.12*math.sin(p),.1),.16,.25,mat='fur').bone((-1.0,.12*math.sin(p),.1),(-1.35,.25*math.sin(p-.6),.1),.25,.1,mat='cream',op='su',k=.08)
    for e in(1,-1):m=(.55+.28*math.cos(p+(e>0)*3.14),.5*e,.02);S.new().bone((.0,.24*e,0),m,.11,.11,mat='coat').ball(m,.12,mat='paw')
    S.torus((.18,0,.05),.25,.1,mat='scarf').bone((.05,.22,.1),(-.5,.42,.08),.09,.07,mat='scarf');sword(S,(-.1,.3,.24),(-1.5,-.35,.2));F.layer(S);F.head((.34,0,.4),turn(F.a,0,0),dy=fr%2,ahead=1);return F.out
def f_leap(k,fr):
    F=Fox(k,16,54,54,54,.8,0);t=[-24,-10,12,34,50][fr];S=F.scene(t,.1);S.new().ell((-.1,0,0),(.5,.3,.27),mat='fur').ell((.1,0,0),(.5,.32,.29),mat='coat',op='su',k=.03);S.new().bone((-.5,0,.02),(-.95,0,.12),.16,.27,mat='fur').bone((-.95,0,.12),(-1.4,0,.24),.27,.1,mat='cream',op='su',k=.08);S.torus((.48,0,.05),.24,.12,rot=(0,90,0),mat='scarf').bone((.4,.2,.2),(-.3,.42,.5),.09,.07,mat='scarf');trail(S);sword(S,*LONG,r=1.05)
    for e in(1,-1):
        m=(.7,.3,-.1) if e>0 else (-.1,-.62,.12);S.new().bone((.3,.24*e,0),m,.13,.11,mat='coat').ball(m,.12,mat='paw');S.new().bone((-.45,.2*e,-.03),(-1.0,.24*e,-.05),.14,.11,mat='fur').ball((-1.05,.24*e,-.05),.11,mat='paw')
    F.layer(S);F.head((.96,0,.14),turn(F.a,0,0),t,.1,puff=1,pinch=1,eyes='shut',ahead=1);return F.out
def f_boat(s,a,k,fr):
    # 0 as he rows, 1 with the oars taken in, 2 before the sword is laid in it, 3 the oars taken in and the sword gone with him
    # built of rings of planks: pointed bow, square stern
    n=15;L=2.55;pr=lambda t:(.98*(1-max(0,t)**2.6)*(1-.22*max(0,-t)**2),.52+.16*max(0,t)**2+.06*max(0,-t)**2)
    for sd in(-1,1):
        P=[(L*t,sd*pr(t)[0],pr(t)[1]) for t in np.linspace(-1,1,n)]
        for i in range(n-1):
            for lv,(r,m) in enumerate(((.075,'plank'),(.07,'dwood'),(.07,'plank'),(.07,'dwood'))):
                f=1-.17*lv;s.bone((P[i][0],P[i][1]*f,P[i][2]-.16*lv),(P[i+1][0],P[i+1][1]*f,P[i+1][2]-.16*lv),r+.03,r+.03,mat=m)
    s.box((-L,0,.36),(.07,.74,.27),mat='plank');s.ell((-.05,0,.02),(2.35,.72,.14),mat='dwood')
    for x in(-1.55,-.35,.95):s.box((x,0,.38),(.2,.78*(1 if x<.5 else .86),.045),mat='plank')
    s.box((-.35,0,.45),(.23,.4,.05),mat='cush',rnd=.03)
    s.bone((2.4,0,.6),(2.62,0,1.05),.05,.05,mat='iron').box((2.66,0,1.05),(.19,.19,.17),mat='glow').cone((2.66,.02,1.3),.13,.03,.07,mat='iron')
    s.cyl((1.5,.12,.3),.32,.17,mat='ott').cyl((1.5,.12,.44),.24,.06,mat='iron').torus((-1.95,-.2,.24),.26,.07,mat='oar').torus((-1.95,-.2,.33),.2,.07,mat='oar')
    # his sword, hilt by the seat, the blade against the side
    if fr<2:sword(s,(.3,-.3,.5),(2.0,-.66,.86))
    if fr in(1,3):   # oars taken in
        for e in(-1,1):s.bone((-1.9,.52*e,.66),(1.2,.46*e,.66),.05,.05,mat='plank').ell((1.5,.46*e,.66),(.42,.13,.05),mat='plank')
def f_net(s,a,k,fr):
    """an old net over something alive: whole, cut once, cut twice"""
    H=(1.15,1.05,.6)[fr];z=lambda x,y:H*max(0,1-(x/2.05)**2-(y/1.6)**2)**.5+.04*math.sin(x*5+y*3);gone=lambda x,y:fr>0 and abs(x-.55-.25*y)<.24 or fr>1 and abs(x+.75+.3*y)<.3
    for i in range(-4,5):
        for f,lim in((lambda t:(i*.45,t),1.6*max(0,1-(i*.45/2.05)**2)**.5),(lambda t:(t,i*.37),2.05*max(0,1-(i*.37/1.6)**2)**.5)):
            T=np.linspace(-lim,lim,13)
            for u,v in zip(T,T[1:]):
                p,q=f(u),f(v)
                if not gone((p[0]+q[0])/2,(p[1]+q[1])/2):s.bone((*p,z(*p)),(*q,z(*q)),.032,.032,mat='oar')
    for j in range(14):t=j/14*6.283;s.ball((2.05*math.cos(t),1.6*math.sin(t),.04),.12 if j%3 else .19,mat='iron' if j%3 else 'red')
def f_oars(s,a,k,fr):
    t=fr/8*6.283;d=.55*math.cos(t);up=.28*max(0,math.sin(t))-.1
    if fr==8:d,up=0,.1
    for e in(-1,1):
        o=np.array([.12,.94*e,.66]);v=np.array([-math.sin(d),math.cos(d)*e,0]);h=o-v*.55+np.array([0,0,.05]);b=o+v*2.05+np.array([0,0,up*1.1-.1]);s.bone(tuple(h),tuple(b),.055,.05,mat='plank');b2=b+v*.6+np.array([0,0,(up-.12)*.35]);s.push(tuple((b+b2)/2),(0,0,math.degrees(math.atan2(v[1],v[0])))).ell((0,0,0),(.42,.15,.05),mat='plank').pop()
# ---- eyes, for everyone. They are not modelled but set on whole pixels once the rest is drawn, two by two, level and alike
def eyes(s,a,b,kind='dark',shut=0,out=None):
    """a, b: where they are, in the axes of the moment; out: which way the first one faces, the second mirrored"""
    M=s.stack[-1];w=lambda p:(M@np.array([*p,1.]))[:3];n=None
    if out:n=[(M[:3,:3]@np.array(v,float)) for v in(out,(out[0],-out[1],out[2]))];n=[v/np.linalg.norm(v) for v in n]
    s.__dict__.setdefault('E',[]).append((w(a),w(b),kind,shut,n))
Kf=foxhead.KEY
TILES={'dark':(['ce','ee','ee'],['ce','ee','ee']),'small':(['e','e'],['ce','ee']),'frog':(['Ge','ee'],['Gee','eee','eee']),'pupil':(['ce','ee'],['cee','eee','eee']),'white':(['cc','ce','ce','cc'],['.cc.','ceec','ceec','.cc.']),'owl':(['.gggg.','gccccg','gceecg','gceecg','gccccg','.gggg.'],['..gggg..','.gccccg.','gccccccg','gcceeccg','gcceeccg','gcceeccg','.gccccg.','..gggg..']),'lens':(['.gg.','glLg','gLLg','gLmg','.gg.'],['.ggg.','glLLg','gLLLg','gLLmg','.ggg.'])}
def stamp(im,s,fr,big=0,pitch=PITCH):
    e=np.radians(pitch);V=np.array([0,-math.cos(e),math.sin(e)])
    for a,b,kind,shut,n in getattr(s,'E',[]):
        t=TILES[kind][big];h,w=len(t),len(t[0]);(x0,y0),(x1,y1)=project(a,fr),project(b,fr);d=x1-x0;c=(x0+x1)/2;D=min((q for q in range(int(abs(d))-1,int(abs(d))+3) if q>=0),key=lambda q:abs((c-(q+w)/2+.5)%1-.5)*2+abs(q-abs(d))*.6);X=int(round(c-(D+w)/2));L=[X,X+D] if d>=0 else [X+D,X];ys=[y0,y1] if n else [(y0+y1)/2]*2
        for i in(0,1):
            if n and n[i]@V<.3:continue
            Y=int(round(ys[i]-h/2))
            for j in range(h):
                for k in range(w):
                    y,x=Y+j,L[i]+k
                    if not(0<=y<im.shape[0] and 0<=x<im.shape[1]) or t[j][k]=='.':continue
                    if shut:
                        q=[i_ for i_,l in enumerate(t) if 'e' in l][-1];im[y,x]=Kf['e'] if j==q and t[j][k]=='e' else Kf[{'e':'c'}.get(t[j][k],t[j][k])] if kind=='owl' else Kf['C'] if kind=='white' and j==q else Kf['e'] if j==q and kind!='white' else im[y,x]
                    else:im[y,x]=Kf[t[j][k]]
    return im
# ---- the animals
def f_frog(s,a,k,fr):
    # 0 still, 1 blink, 2-3 croak, 4 crouch, 5-6 leap, 7 tongue
    th=[0,0,.13,.2,0,0,0,.03][fr];up=[0,0,0,0,-.05,.1,.05,0][fr];st=fr in(5,6);s.push((0,0,.12+up),(0,-18 if fr==5 else 10 if fr==6 else -8,0),1.25);s.new().ell((0,0,.12),(.36 if not st else .45,.27,.19),mat='frog').ell((.26,0,.17),(.2,.23,.14),mat='frog',op='su',k=.08)
    s.ell((.27,0,.0),(.12+th,.14+th,.1+th),mat='belly')
    for e in(-1,1):
        s.ball((.25,.18*e,.31),.11,mat='frog')
        if st:s.bone((-.3,.2*e,.05),(-.85,.24*e,-.02),.09,.06,mat='frog').bone((.2,.2*e,.02),(.5,.28*e,.05),.06,.05,mat='frog')
        else:s.new().ell((-.16,.28*e,.04),(.24,.11,.12),mat='frog').bone((.18,.22*e,.02),(.3,.32*e,-.1),.06,.06,mat='frog')
    eyes(s,(.29,.19,.36),(.29,-.19,.36),'frog',fr==1,out=(.6,.7,.35))
    if fr==7:s.bone((.42,0,.16),(1.35,0,.34),.045,.06,mat='pink')
    s.pop()
def f_heron(s,a,k,fr):
    # 0 stands, 1 looks, 2-5 walks, 6-7 strikes, 8-11 flies
    fly=fr>=8;s.push((0,0,0 if not fly else 0),(0,0,0),.95);z=1.25 if not fly else .3
    s.new().ell((-.1,0,z),(.62,.27,.27),rot=(0,-14 if not fly else 0,0),mat='grey');s.ell((-.68,0,z-.12),(.3,.14,.08),mat='black')
    if fly:
        w=[.5,.1,-.35,.05][fr-8]
        for e in(-1,1):s.new().bone((.05,.2*e,z+.08),(.12,1.0*e,z+.1+w*.6),.2,.17,mat='grey').bone((.12,1.0*e,z+.1+w*.6),(-.25,1.85*e,z+w),.19,.07,mat='black',op='su',k=.1)
        s.new().bone((.4,0,z+.05),(.72,0,z+.18),.12,.12,mat='white').ball((.8,0,z+.2),.15,mat='white').bone((.9,0,z+.2),(1.4,0,z+.16),.07,.02,mat='beak');s.bone((-.6,-.05,z-.05),(-1.45,-.05,z),.04,.03,mat='beak').bone((-.6,.05,z-.05),(-1.45,.05,z),.04,.03,mat='beak')
    else:
        q=[(.72,0,2.35,0),(.62,.12,2.4,24),(.76,0,2.3,0),(.68,0,2.36,0),(.76,0,2.3,0),(.68,0,2.36,0),(1.25,0,1.3,0),(1.35,0,.45,0)][fr];st=[0,0,.25,0,-.25,0,.1,.1][fr]
        s.new().bone((.38,0,z+.1),(.62,0,z+.45),.13,.1,mat='white').bone((.62,0,z+.45),(q[0]-.2,q[1],q[2]-.1),.1,.09,mat='white',op='su',k=.08).ell(q[:3],(.2,.14,.14),mat='white',op='su',k=.05);s.bone((q[0]-.05,q[1],q[2]+.1),(q[0]-.5,q[1],q[2]+.14),.06,.03,mat='black');d=(.55,0,-.12) if fr<6 else (.4,0,-.4);s.push(q[:3],(0,0,q[3])).bone((.12,0,0),d,.07,.02,mat='beak').ball((.1,-.11,.05),.04,mat='ink').ball((.1,.11,.05),.04,mat='ink').pop()
        for e in(-1,1):s.bone((-.05,.1*e,z-.15),(st*e,.12*e,0),.045,.04,mat='beak')
    s.pop()
def f_otter(s,a,k,fr):
    if fr<4:
        t=fr/4*6.283;s.new().ell((-.1,.05*math.sin(t),.02),(.72,.25,.19),mat='ott').bone((-.7,.1*math.sin(t),.02),(-1.4,.28*math.sin(t-.9),0),.14,.05,mat='ott',op='su',k=.08);s.push((.72,0,.2),(0,-24,0))
        s.new().ell((0,0,0),(.3,.26,.22),mat='ott').ell((.2,0,-.06),(.18,.2,.13),mat='ottl',op='su',k=.05).ball((.37,0,.0),.06,mat='ink')
        for e in(-1,1):s.ball((-.12,.24*e,.12),.07,mat='ott')
        eyes(s,(.14,.17,.14),(.14,-.17,.14),'small',out=(.45,.75,.4));s.pop()
    else:   # on his back, breaking a shell
        s.new().ell((0,0,.05),(.7,.29,.22),mat='ottl').bone((-.6,0,.0),(-1.25,.15,0),.14,.06,mat='ott',op='su',k=.05);s.push((.75,0,.2),(0,-60,0)).new().ell((0,0,0),(.27,.27,.24),mat='ott').ell((.14,0,.1),(.16,.18,.13),mat='ottl',op='su',k=.05).ball((.22,0,.2),.06,mat='ink')
        eyes(s,(.2,.15,.02),(.2,-.15,.02),'small',shut=0);s.pop();u=.16*(fr%2)
        for e in(-1,1):s.bone((.3,.24*e,.18),(.18,.08*e,.44+u),.08,.08,mat='ott').ell((-.62,.2*e,.18),(.13,.1,.06),mat='ott')
        s.ell((.16,0,.5+u),(.16,.13,.09),mat='pink')
def f_swallow(s,a,k,fr):
    w=[.45,.05,-.3][fr];s.push((0,0,0),(0,0,0),.9);s.ell((0,0,0),(.42,.16,.14),mat='blue').ell((.1,0,-.07),(.28,.12,.1),mat='white').ball((.4,0,.02),.12,mat='blue').ball((.48,0,-.03),.07,mat='red')
    for e in(-1,1):s.bone((.08,.1*e,.03),(.0,.5*e,w*.5),.12,.09,mat='blue').bone((.0,.5*e,w*.5),(-.42,1.05*e,w),.09,.02,mat='blue').bone((-.36,.05*e,0),(-.95,.2*e,0),.06,.02,mat='blue')
    s.pop()
def f_lily(s,a,k,fr):
    g=np.random.default_rng(fr);R=[1.05,.85,1.0,.7][fr];s.cyl((0,0,0),R,.04,mat='pad').box((R*.75,.1,0),(R*.6,.13,.2),rot=(0,0,20*fr),mat='pad',op='sub')
    if fr!=1:s.cyl((-.9,-.75,-.01),.55,.04,mat='pad')
    if fr in(0,3):
        for i in range(7):t=i*.9;s.ell((-.1+.2*math.cos(t),.1+.2*math.sin(t),.2),(.24,.1,.08),rot=(0,-38,math.degrees(t)),mat='petal')
        s.ball((-.1,.1,.28),.1,mat='glow')
# ---- the people met on the way. big=1: their portrait
def f_cat(s,a,k,fr,big=0):
    s.push((0,0,0),(0,0,-28));s.new().ell((0,0,.25),(1.25,.8,.62),mat='tub').ell((0,0,.62),(1.06,.62,.62),mat='tub',op='sub').box((0,0,1.2),(2,2,.6),mat='tub',op='sub').torus((0,0,.58),.01,.01,mat='tub');s.ell((0,0,.3),(1.0,.58,.12),mat='blue')
    for x in(-1,1):s.cyl((.95*x,-.4,-.05),.09,.12,mat='brass')
    s.new().ell((-.15,0,.78),(.4,.38,.5),mat='grey').ell((.1,0,.75),(.25,.26,.36),mat='white',op='su',k=.05);y=[0,14,0,-8][fr];s.push((-.05,0,1.5),(0,-28,-56+y));s.new().ell((0,0,0),(.42,.46,.38),mat='grey').ell((.3,0,-.12),(.2,.24,.15),mat='white',op='su',k=.06).ball((.5,0,-.06),.05,mat='pink')
    for e in(-1,1):s.cone((-.03,.29*e,.38),.18,.02,.19,rot=(-10*e,0,0),mat='grey')
    eyes(s,(.38,.2,.04),(.38,-.2,.04),'dark',fr==2);s.cone((-.12,0,.42),.5,.12,.13,mat='oar').pop();s.bone((.25,.25,1.0),(1.9,.7,2.1),.045,.03,mat='strap').ball((.3,.28,1.0),.11,mat='white').pop()
def f_owl(s,a,k,fr,big=0):
    s.push((0,0,0),(0,0,-90));s.new().ell((0,0,.75),(.5,.55,.75),mat='owl').ell((.24,0,.65),(.32,.38,.5),mat='white',op='su',k=.05);t=[0,0,34,-34][fr];s.push((.05,0,1.6),(0,-30,t));s.new().ell((0,0,0),(.5,.58,.46),mat='owl')
    for e in(-1,1):s.cone((-.02,.4*e,.42),.13,.02,.17,rot=(-24*e,0,0),mat='owl')
    eyes(s,(.48,.23,.05),(.48,-.23,.05),'owl',fr==1);s.cone((.54,0,-.14),.1,.01,.12,rot=(0,140,0),mat='beak').pop();s.box((.62,0,.55),(.3,.44,.05),rot=(0,-35,0),mat='book').box((.6,0,.6),(.26,.4,.04),rot=(0,-35,0),mat='page').pop()
def f_toad(s,a,k,fr,big=0):
    s.push((0,0,0),(0,0,-90));s.new().cone((0,0,.55),.78,.42,.58,mat='robe2').ell((0,0,1.05),(.48,.5,.35),mat='robe2',op='su',k=.1);s.push((.1,0,1.42),(0,-34,0));s.new().ell((0,0,0),(.52,.66,.4),mat='skin').ell((.2,0,-.12),(.42,.58,.24),mat='belly',op='su',k=.06)
    for e in(-1,1):s.ball((.16,.36*e,.34),.19,mat='skin').ball((.26,.37*e,.37),.15,mat='eye' if fr!=1 else 'skin')
    eyes(s,(.4,.38,.4),(.4,-.38,.4),'pupil',fr==1)
    s.pop().torus((0,0,1.02),.46,.1,mat='brass');z=1.0+.08*(fr%2);s.bone((.55,-.75,0),(.6,-.8,2.3),.05,.05,mat='strap').ball((.62,-.8,2.45),.17+.03*(fr>1),mat='glow').bone((.2,-.4,1.),(.55,-.74,z),.13,.11,mat='robe2').ball((.57,-.76,z),.11,mat='skin').pop()
def f_turt(s,a,k,fr,big=0):
    """an old turtle, bent, with a white beard, in the canvas suit of a diver; the copper helmet stands beside"""
    b=[0,.03,.05,.02][fr];s.push((0,0,0),(0,0,-90),1.08);s.new().ell((-.3,0,.82+b),(.6,.74,.78),mat='oldsh').torus((-.12,0,.78+b),.66,.09,rot=(0,82,0),mat='shellrim')
    s.new().ell((.1,0,.55),(.4,.5,.56),mat='canvas').ell((.12,0,.12),(.42,.56,.16),mat='canvas',op='su',k=.08)
    for e in(-1,1):s.ell((.34,.27*e,.05),(.26,.2,.12),mat='lead_')
    s.box((.42,0,.56),(.07,.4,.05),mat='belt').box((.47,0,.56),(.05,.09,.08),mat='copper',rnd=.02)
    # the collar the helmet is screwed to, with its bolts
    s.new().cyl((.12,0,1.04+b),.5,.09,rot=(0,14,0),mat='copper').torus((.14,0,1.13+b),.36,.07,rot=(0,14,0),mat='copper')
    # the left arm rests on the helmet, the right leans on a stick
    s.new().bone((.12,.46,.88+b),(.34,.78,.86),.15,.13,mat='canvas').ball((.42,.82,.9),.13,mat='hide');s.new().bone((.12,-.46,.88+b),(.52,-.68,.82),.15,.13,mat='canvas').ball((.6,-.7,.84),.13,mat='hide');s.bone((.62,-.72,0),(.6,-.7,1.12),.05,.055,mat='strap').ball((.6,-.7,1.16),.08,mat='strap')
    s.new().ball((.42,.88,.42),.37,mat='copper').cyl((.42,.88,.1),.3,.07,mat='copper').cyl((.72,.86,.46),.22,.07,rot=(0,80,0),mat='copper').ball((.42,.88,.8),.07,mat='copper');s.cyl((.78,.86,.47),.15,.06,rot=(0,80,0),mat='glassd')
    # the head, low and forward: heavy brows, a beaked mouth, a beard
    s.push((.36,0,1.5+b),(0,-14,[0,0,0,16][fr]));s.new().bone((-.2,0,-.3),(0,0,0),.24,.26,mat='hide').ell((0,0,.04),(.43,.42,.36),mat='hide',op='su',k=.08).ell((.26,0,-.06),(.24,.28,.2),mat='hide',op='su',k=.08)
    for e in(-1,1):s.ell((.3,.19*e,.27),(.15,.17,.07),rot=(-16*e,0,0),mat='white')
    s.new().ell((.34,0,-.3),(.17,.3,.2),mat='white').ell((.36,0,-.52),(.13,.17,.2),mat='white',op='su',k=.08)
    eyes(s,(.4,.2,.1),(.4,-.2,.1),'small',fr==2);s.pop().pop()
def f_mole(s,a,k,fr,big=0):
    s.push((0,0,0),(0,0,-90));s.new().ell((0,0,.6),(.48,.52,.62),mat='mole').box((.28,0,.5),(.24,.36,.4),mat='robe2',rnd=.1);s.push((.1,0,1.35),(0,-22+[0,3,8,3][fr],0));s.new().ell((0,0,0),(.44,.44,.4),mat='mole').bone((.3,0,-.05),(.64,0,-.04),.2,.12,mat='mole',op='su',k=.08).ball((.76,0,-.02),.12,mat='pink')
    for e in(-1,1):pass
    eyes(s,(.38,.2,.14),(.38,-.2,.14),'lens');s.cone((-.08,0,.4),.56,.3,.09,mat='oar').cyl((-.08,0,.52),.3,.12,mat='oar').pop();z=.5+.14*(fr%2)
    for e in(-1,1):s.bone((.15,.42*e,.8),(.62,.42*e,z),.15,.16,mat='mole').ball((.68,.42*e,z),.15,mat='pink')
    s.cyl((.95,.45,z+.1),.2,.18,mat='brass').bone((1.1,.45,z+.1),(1.42,.45,z+.32),.06,.05,mat='brass').pop()
def f_pie(s,a,k,fr,big=0):
    s.push((0,0,0),(0,0,-60));s.new().ell((0,0,.6),(.42,.4,.55),rot=(0,20,0),mat='black').ell((.2,0,.5),(.28,.32,.36),mat='white',op='su',k=.04).bone((-.3,0,.4),(-1.35,0,.2),.16,.07,mat='blue');s.push((.18,0,1.25),(0,-24,[0,20,0,-26][fr]));s.new().ball((0,0,0),.36,mat='black').bone((.28,0,-.02),(.66,0,-.06),.12,.04,mat='beak')
    for e in(-1,1):pass
    eyes(s,(.32,.19,.06),(.32,-.19,.06),'white',fr==2);s.cone((-.06,0,.3),.34,.3,.1,mat='book').cyl((-.06,0,.41),.4,.03,mat='book').pop()
    if fr!=1:s.bone((.45,-.35,.85),(1.15,-.45,1.15),.12,.16,mat='brass')
    s.bone((0,.35,.75),(-.35,.5,.35),.16,.07,mat='blue').pop()
def f_pier(s,a,k,fr):
    """the pier on the other side: it runs from west to east, its end in the open water. The planks lie at height 0 of the picture"""
    g=np.random.default_rng(5);x=-9.6
    while x<9:
        w=g.uniform(.3,.44);z=g.uniform(-.05,.05)
        if not(3.1<x<3.5 or -5.2<x<-4.9):s.box((x+w/2,g.uniform(-.12,.12),z),(w/2-.035,1.55+g.uniform(-.12,.1),.09),rot=(g.uniform(-2,2),g.uniform(-2,2),g.uniform(-1.6,1.6)),mat=('plank','ottl','dwood','plank')[g.integers(4)])
        x+=w
    for e in(-1,1):s.box((-.3,1.15*e,-.3),(9.2,.13,.16),mat='dwood')
    for i,x in enumerate((-8.8,-5.6,-2.4,.8,4.,7.2,8.7)):
        for e in(-1,1):h=[.9,.35,1.0,.3,.95,.4,1.15][i];s.bone((x,1.62*e,-3),(x+.05*e,1.62*e,h),.2,.17,mat='dwood').ell((x+.05*e,1.62*e,h),(.19,.19,.07),mat='ottl')
    # a rope from post to post, a post with a cold lamp, a coil, a crate somebody left
    for u,v in((-8.8,-2.4),(-2.4,4.)):
        P=[(u+(v-u)*t,1.62,.8-.7*math.sin(t*math.pi)) for t in np.linspace(0,1,9)]
        for p,q in zip(P,P[1:]):s.bone(p,q,.05,.05,mat='oar')
    s.bone((8.7,1.62,.9),(8.7,1.62,3.1),.1,.08,mat='dwood').bone((8.7,1.62,3.05),(8.1,1.62,3.05),.06,.05,mat='iron').box((8.1,1.62,2.7),(.17,.17,.2),mat='iron').torus((6.4,.9,.14),.34,.08,mat='oar').torus((6.4,.9,.26),.27,.08,mat='oar').box((-1.1,.95,.42),(.42,.36,.34),rot=(0,0,14),mat='wood').bone((8.7,-1.62,.7),(9.5,-2.2,.1),.045,.045,mat='oar')
def f_float(s,a,k,fr):
    """what they come on: 0 a door, 1 a punt, 2 two barrels with planks across, 3 a stool of driftwood for the old one"""
    if fr==0:
        s.box((0,0,.1),(1.5,.95,.1),rot=(0,0,8),mat='plank');[s.box((.7*e*math.cos(.14),.1*e,.2),(.52,.62,.04),rot=(0,0,8),mat='dwood') for e in(-1,1)];s.ball((1.2,-.3,.26),.09,mat='tank')
    elif fr==1:
        s.new().box((0,0,.2),(1.9,.85,.3),mat='dwood',rnd=.12).box((0,0,.42),(1.68,.66,.3),mat='dwood',op='sub');[s.box((x,0,.2),(.14,.7,.05),mat='plank') for x in(-1.1,0,1.1)]
        for e in(-1,1):s.box((0,.85*e,.5),(1.9,.07,.05),mat='plank')
    elif fr==2:
        for y in(-.55,.55):s.cyl((0,y,.05),.42,1.35,rot=(0,90,0),mat='wood');[s.torus((x,y,.05),.42,.05,rot=(0,90,0),mat='iron') for x in(-1,0,1)]
        [s.box((x,0,.52),(.26,1.05,.07),rot=(0,0,3*x),mat='plank') for x in(-.9,-.3,.3,.9)]
    else:
        for i,(y,r) in enumerate(((-.55,.24),(-.1,.28),(.4,.25),(.8,.2))):s.bone((-1.3+.2*i,y,.12),(1.35-.1*i,y+.08,.12),r,r*.85,mat=('ott','dwood')[i%2])
        for x in(-.7,.7):s.bone((x,-.75,.32),(x,1.,.32),.06,.06,mat='oar')
SHEETS=dict(net=(f_net,1,3,64,54,1.,0),boat=(f_boat,32,4,88,84,1.,0),oars=(f_oars,32,9,96,92,1.,0),fox=(f_fox,16,32,48,58,.8,.38),swim=(f_swim,16,44,58,56,.8,0),surf=(f_surf,16,4,44,42,.8,0),leap=(f_leap,16,5,54,54,.8,0),walk=(f_walk,8,12,48,64,.8,0),pier=(f_pier,1,1,280,130,1.,0),float=(f_float,1,4,62,44,1.,0),frog=(f_frog,8,8,42,40,1.,0),heron=(f_heron,8,12,62,62,1.,0),otter=(f_otter,16,6,46,46,.95,0),swallow=(f_swallow,16,3,30,30,1.,0),lily=(f_lily,1,4,44,40,1.,0),
 cat=(f_cat,1,4,58,60,1.,0),owl=(f_owl,1,4,36,60,1.,0),toad=(f_toad,1,4,40,62,1.,0),turt=(f_turt,1,4,40,66,1.,0),mole=(f_mole,1,4,42,58,1.,0),pie=(f_pie,1,4,48,60,1.,0))
LOW=('cat','owl','toad','turt','mole','pie')   # the people met are seen from lower down, or nothing would show but their hats
def one(a):
    n,k,f=a;fn,nh,nf,w,h,sc,z=SHEETS[n]
    if n in('fox','swim','surf','leap','walk'):return n,k,f,fn(k,f)
    s=mats();A=k*360/nh;s.push((0,0,z),(0,0,A),sc);fn(s,A,k,f);s.pop();p=36 if n in LOW else PITCH;fr=s.render(w,h,SC,yaw=0,pitch=p,ss=3,crease=.4,outline=n not in('oars','net'));return n,k,f,stamp(index(fr.rgba),s,fr,0,p)
def face(a):
    n,yaw,z,sc=a;s=mats();SHEETS[n][0](s,0,0,0,**({'big':1} if SHEETS[n][1]==1 else {}));fr=s.render(32,32,sc,yaw=yaw,pitch=22,ss=3,center=(0,0,z));return n,stamp(index(fr.rgba),s,fr,1,22)
if __name__=='__main__':
    import multiprocessing as mp;mp.set_start_method('fork');only=sys.argv[3].split(',') if len(sys.argv)>3 else list(SHEETS);jobs=[(n,k,f) for n in only for k in range(SHEETS[n][1]) for f in range(SHEETS[n][2])];O={n:np.zeros((SHEETS[n][1]*SHEETS[n][4],SHEETS[n][2]*SHEETS[n][3]),np.uint8) for n in only}
    with Pool(6) as P:
        for n,k,f,im in P.imap_unordered(one,jobs,chunksize=8):h,w=im.shape;O[n][k*h:(k+1)*h,f*w:(f+1)*w]=im
        F=dict(P.map(face,[('cat',-6,1.2,13),('owl',0,1.3,17),('toad',0,1.3,16),('turt',0,1.4,16),('mole',0,1.15,16),('pie',30,1.,17)]))
    np.savez_compressed(sys.argv[2],**O,**{'face_'+k:v for k,v in F.items()});print({k:v.shape for k,v in O.items()})
