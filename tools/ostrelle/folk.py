"""Models everyone who moves in the boat game: the fox and his boat, the animals, the people met on the way.

    python3 tools/ostrelle/folk.py ENGINE_DIR OUT.npz

Every sheet is headings down, frames across, seen by the game's camera (64 degrees up, 13 pixels a unit)."""
import sys,math,warnings;import numpy as np
from multiprocessing import Pool
warnings.filterwarnings('ignore');sys.path.insert(0,sys.argv[1])
from pxr import *;from palette import RAMPS
SC=13;PITCH=math.degrees(math.asin(.8988));NAMES=list(RAMPS);KEY={tuple(c):i*6+k+1 for i,n in enumerate(NAMES) for k,c in enumerate(RAMPS[n])}
def index(rgba):
    o=np.zeros(rgba.shape[:2],np.uint8);u=(rgba[...,0].astype(int)<<16)|(rgba[...,1].astype(int)<<8)|rgba[...,2]
    for c,v in KEY.items():o[(u==(c[0]<<16|c[1]<<8|c[2]))&(rgba[...,3]>0)]=v
    return o
def mats():
    s=Scene();M=s.mat
    M('fur','fox',lo=1,hi=4,gain=1.12,soft=.4);M('furd','fox',lo=0,hi=2);M('cream','paper',lo=2,hi=5,gain=1.1);M('paw','night',lo=0,hi=2);M('ink','night',emit=0);M('scarf','sky',lo=2,hi=5);M('brass','gold',lo=1,hi=4,spec=.12);M('lens','sky',emit=5);M('fin','sea',lo=2,hi=5,gain=1.1);M('strap','wood',lo=0,hi=2)
    M('wood','wood',lo=1,hi=5,pat=planks(.2,'z'));M('plank','wood',lo=2,hi=5);M('dwood','wood',lo=0,hi=3);M('oar','paper',lo=1,hi=5);M('cush','rose',lo=1,hi=4);M('glow','gold',emit=5);M('iron','night',hi=3)
    M('frog','leaf',lo=1,hi=5,gain=1.1);M('belly','gold',lo=3,hi=5);M('eye','gold',emit=4);M('grey','stone',lo=1,hi=5,gain=1.1);M('white','paper',lo=2,hi=5,gain=1.15);M('beak','gold',lo=2,hi=4);M('black','night',lo=0,hi=3);M('red','fox',lo=1,hi=3)
    M('ott','wood',lo=1,hi=4);M('ottl','wood',lo=3,hi=5);M('pad','leaf',lo=1,hi=4,pat=mottle(.3,.3));M('petal','rose',lo=2,hi=5);M('blue','sea',lo=0,hi=3);M('robe','arcane',lo=0,hi=4);M('robe2','moss',lo=0,hi=4);M('tub','paper',lo=1,hi=5);M('shell','moss',lo=0,hi=4,pat=mottle(.22,.5));M('skin','leaf',lo=2,hi=5);M('mole','stone',lo=0,hi=3);M('pink','rose',lo=3,hi=5);M('book','rose',lo=0,hi=3);M('page','paper',emit=5);M('owl','ruin',lo=1,hi=5,pat=mottle(.16,.5))
    return s
# ---- the fox. He looks where he goes, but turns his face to whoever is watching from above
def head(s,at,a,yaw=0,pitch=28,gog='up',mouth=0,blink=0,follow=62):
    w=(-90-a+180)%360-180;y=max(-follow,min(follow,w))*.85+yaw;s.push(at,(0,-pitch,y))
    s.new().ell((0,0,0),(.47,.48,.42),mat='fur').ell((.26,.25,-.12),(.25,.2,.2),mat='cream',op='su',k=.06).ell((.26,-.25,-.12),(.25,.2,.2),mat='cream',op='su',k=.06).ell((.5,0,-.13),(.27,.16,.14),mat='cream',op='su',k=.08).ball((.76,0,-.06),.085,mat='ink')
    for e in(-1,1):
        s.cone((-.12,.31*e,.44),.21,.05,.24,rot=(-14*e,0,0),mat='fur').cone((-.14,.34*e,.62),.1,.02,.1,rot=(-14*e,0,0),mat='paw')
        if gog!='down':s.ell((.41,.21*e,.1),(.1,.095,.035 if blink else .15),mat='ink')
    if gog:
        q=(.42,.04,0) if gog=='down' else (-.16,.42,-78)
        for e in(-1,1):s.push((q[0],.19*e,q[1]),(0,q[2],0)).cyl((0,0,0),.185,.05,rot=(0,90,0),mat='brass').cyl((.05,0,0),.125,.03,rot=(0,90,0),mat='lens').pop()
        if gog=='down':s.torus((-.02,0,.05),.47,.05,mat='strap')
    if mouth:s.ell((.52,0,-.25),(.12,.09,.06),mat='red')
    s.pop()
def fox(s,a,arms=((.55,.35,.55),(.55,-.35,.55)),lean=0,z=0,hy=0,hp=26,gog='up',tank=0,fins=0,legs=None,tail=0,mouth=0,blink=0,hold=None):
    s.push((0,0,z),(0,lean,0));s.new().ell((0,0,.52),(.36,.33,.46),mat='fur').ell((.17,0,.5),(.24,.24,.34),mat='cream',op='su',k=.05)
    s.new().bone((-.25,0,.2),(-.75,.12*tail,.24),.17,.25,mat='fur').bone((-.75,.12*tail,.24),(-1.12,.3*tail,.38),.24,.13,mat='cream',op='su',k=.08)
    s.torus((.04,0,.93),.25,.1,mat='scarf').bone((-.18,.16,.9),(-.42,.3+.1*tail,.72),.09,.06,mat='scarf')
    for e,p in zip((1,-1),arms):s.new().bone((.08,.29*e,.76),((p[0]+.08)/2,p[1]+.05*e,(p[2]+.76)/2-.05),.12,.1,mat='fur').bone(((p[0]+.08)/2,p[1]+.05*e,(p[2]+.76)/2-.05),p,.1,.11,mat='paw',op='su',k=.03)
    for e,l in zip((1,-1),legs or ((.45,.2,.08),(.45,-.2,.08))):
        s.new().bone((.05,.18*e,.22),l,.15,.12,mat='fur').ball(l,.13,mat='paw')
        if fins:s.box((l[0]+.22,l[1],l[2]),(.28,.15,.04),mat='fin')
    if tank:s.cyl((-.42,0,.62),.19,.3,mat='brass',rnd=.08).ball((-.42,0,.98),.08,mat='iron')
    if hold:s.ball(hold,.17,mat='glow')
    head(s,(.08,0,1.3),a,hy,hp,gog,mouth,blink);s.pop()
def f_fox(s,a,k,fr):
    c,q=math.cos,math.sin
    if fr<8:
        t=fr/8*6.283;x=.62+.3*c(t);z=.62+.16*q(t);fox(s,a,((x,.42,z),(x,-.42,z)),lean=9*c(t),tail=.4*q(t),hp=26+5*c(t))
    elif fr<12:fox(s,a,((.5,.4,.5),(.5,-.4,.5)),hy=[0,0,42,-42][fr-8],blink=fr==9,tail=[0,.5,1,-1][fr-8])
    elif fr<16:   # the gear: bend for the tank, swing it on, tighten, goggles down
        [lambda:fox(s,a,((.62,.2,.22),(.62,-.2,.22)),lean=26,hp=5,hold=(.72,0,.2)),lambda:fox(s,a,((.1,.36,1.1),(.1,-.36,1.1)),tank=1,lean=4),lambda:fox(s,a,((.36,.12,.72),(.36,-.12,.72)),tank=1,hp=2),lambda:fox(s,a,((.42,.32,1.42),(.42,-.32,1.42)),tank=1,gog='down',hp=30)][fr-12]()
    elif fr<21:   # joy
        u=[(-.1,14,.5),(.35,-6,1.5),(.75,-10,1.72),(.35,-6,1.6),(0,6,1.1)][fr-16];l=((.1,.3,.0),(.1,-.3,.0)) if fr in(17,18,19) else None
        fox(s,a,((.2+.1*(fr%2),.55,u[2]),(.2-.1*(fr%2),-.55,u[2])),z=max(0,u[0]*.25),lean=u[1],mouth=1,legs=l,tail=1 if fr%2 else -1,hp=44,gog='up',blink=fr==18)
    elif fr<23:fox(s,a,((.45,.35,.5),(.2,-.6,1.55+.12*(fr-21))),tail=1-2*(fr-21),mouth=1,hp=36)
    else:fox(s,a,((.5,.2,.62),(.5,-.2,.62)),hp=-6);s.box((.62,0,.72),(.2,.34,.03),rot=(0,-30,0),mat='page')
def f_swim(s,a,k,fr):
    f=fr//8;p=fr%8/8*6.283;fin=f==1
    if fr>=16:   # turning over with something found
        t=(fr-16)/6*360;s.push((0,0,.2),(0,t,0))
        arms=((.95,.28,.28),(.95,-.28,.28));kick=.2
    else:s.push((0,0,0),(0,0,4*math.sin(p)));c,q=math.cos(p),math.sin(p);arms=((.42+.5*c,.42+.2*abs(q),-.05+.1*q),(.42+.5*c,-.42-.2*abs(q),-.05+.1*q));kick=.22*q
    s.new().ell((0,0,0),(.62,.31,.28),mat='fur').ell((.2,0,-.12),(.42,.22,.2),mat='cream',op='su',k=.05);s.new().bone((-.5,0,.02),(-1.05,.16*math.sin(p),.06),.15,.25,mat='fur').bone((-1.05,.16*math.sin(p),.06),(-1.5,.3*math.sin(p-.6),.08),.24,.1,mat='cream',op='su',k=.08)
    s.torus((.5,0,.05),.24,.1,rot=(0,90,0),mat='scarf').cyl((-.05,0,.34),.17,.34,rot=(0,90,0),mat='brass',rnd=.07).ball((.36,0,.34),.08,mat='iron')
    for e,m in zip((1,-1),arms):s.new().bone((.3,.26*e,0),m,.12,.1,mat='fur').ball(m,.13,mat='paw')
    for e in(1,-1):
        z=kick*e;s.new().bone((-.45,.2*e,-.05),(-.92,.27*e,z),.14,.11,mat='fur').ball((-.95,.27*e,z),.12,mat='paw')
        if fin or fr>=16 and False:s.box((-1.2,.29*e,z*1.3),(.3,.17,.035),rot=(0,14*e*math.sin(p),0),mat='fin')
    if fr>=16:s.ball((1.12,0,.3),.17,mat='glow')
    head(s,(.86,0,.14),a,0,36,'down',mouth=fr>=16,follow=60);s.pop()
def f_surf(s,a,k,fr):
    p=fr/4*6.283;s.new().ell((-.35,0,-.02),(.45,.24,.14),mat='fur').ell((-1.0,.12*math.sin(p),0),(.34,.16,.12),mat='cream')
    for e in(1,-1):m=(.55+.28*math.cos(p+(e>0)*3.14),.42*e,.02);s.new().bone((.0,.24*e,0),m,.1,.1,mat='fur').ball(m,.12,mat='paw')
    s.torus((.18,0,.05),.24,.09,mat='scarf');head(s,(.32,0,.34),a,0,30,'up')
def f_leap(s,a,k,fr):
    s.push((0,0,.1),(0,[-30,-12,14,42,62][fr],0));s.new().ell((0,0,0),(.6,.31,.29),mat='fur').ell((.15,0,-.12),(.4,.22,.2),mat='cream',op='su',k=.05).cyl((-.05,0,.34),.17,.32,rot=(0,90,0),mat='brass',rnd=.07);s.new().bone((-.5,0,.02),(-1.35,0,.2),.16,.2,mat='fur').ball((-1.45,0,.22),.16,mat='cream');s.torus((.48,0,.05),.24,.1,rot=(0,90,0),mat='scarf')
    for e in(1,-1):s.new().bone((.3,.24*e,0),(1.05+.2*fr/4,.16*e,.05),.12,.1,mat='fur').ball((1.1+.2*fr/4,.16*e,.05),.12,mat='paw');s.new().bone((-.45,.2*e,-.03),(-1.0,.24*e,-.05),.14,.11,mat='fur').ball((-1.05,.24*e,-.05),.12,mat='paw')
    head(s,(.84,0,.12),a,0,24,'down',follow=50);s.pop()
def f_boat(s,a,k,fr):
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
    if fr:   # oars taken in
        for e in(-1,1):s.bone((-1.9,.52*e,.66),(1.2,.46*e,.66),.05,.05,mat='plank').ell((1.5,.46*e,.66),(.42,.13,.05),mat='plank')
def f_oars(s,a,k,fr):
    t=fr/8*6.283;d=.55*math.cos(t);up=.28*max(0,math.sin(t))-.1
    if fr==8:d,up=0,.1
    for e in(-1,1):
        o=np.array([.12,.94*e,.66]);v=np.array([-math.sin(d),math.cos(d)*e,0]);h=o-v*.55+np.array([0,0,.05]);b=o+v*2.05+np.array([0,0,up*1.1-.1]);s.bone(tuple(h),tuple(b),.055,.05,mat='plank');b2=b+v*.6+np.array([0,0,(up-.12)*.35]);s.push(tuple((b+b2)/2),(0,0,math.degrees(math.atan2(v[1],v[0])))).ell((0,0,0),(.42,.15,.05),mat='plank').pop()
# ---- the animals
def f_frog(s,a,k,fr):
    # 0 still, 1 blink, 2-3 croak, 4 crouch, 5-6 leap, 7 tongue
    th=[0,0,.13,.2,0,0,0,.03][fr];up=[0,0,0,0,-.05,.1,.05,0][fr];st=fr in(5,6);s.push((0,0,.12+up),(0,-18 if fr==5 else 10 if fr==6 else -8,0),1.25);s.new().ell((0,0,.12),(.36 if not st else .45,.27,.19),mat='frog').ell((.26,0,.17),(.2,.23,.14),mat='frog',op='su',k=.08)
    s.ell((.27,0,.0),(.12+th,.14+th,.1+th),mat='belly')
    for e in(-1,1):
        s.ball((.27,.16*e,.32),.095,mat='eye' if fr!=1 else 'frog').ball((.32,.18*e,.35),.045,mat='ink')
        if st:s.bone((-.3,.2*e,.05),(-.85,.24*e,-.02),.09,.06,mat='frog').bone((.2,.2*e,.02),(.5,.28*e,.05),.06,.05,mat='frog')
        else:s.new().ell((-.16,.28*e,.04),(.24,.11,.12),mat='frog').bone((.18,.22*e,.02),(.3,.32*e,-.1),.06,.06,mat='frog')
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
        for e in(-1,1):s.ball((.12,.17*e,.14),.05,mat='ink').ball((-.12,.24*e,.12),.07,mat='ott')
        s.pop()
    else:   # on his back, breaking a shell
        s.new().ell((0,0,.05),(.7,.29,.22),mat='ottl').bone((-.6,0,.0),(-1.25,.15,0),.14,.06,mat='ott',op='su',k=.05);s.push((.75,0,.2),(0,-60,0)).new().ell((0,0,0),(.27,.27,.24),mat='ott').ell((.14,0,.1),(.16,.18,.13),mat='ottl',op='su',k=.05).ball((.22,0,.2),.06,mat='ink')
        for e in(-1,1):s.ball((.2,.14*e,.02),.05,mat='ink')
        s.pop();u=.16*(fr%2)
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
    for e in(-1,1):s.cone((-.03,.29*e,.38),.18,.02,.19,rot=(-10*e,0,0),mat='grey').ball((.36,.18*e,.06),.07,mat='ink' if fr!=2 else 'grey')
    s.cone((-.08,0,.42),.62,.1,.13,mat='oar').pop();s.bone((.25,.25,1.0),(1.9,.7,2.1),.045,.03,mat='strap').ball((.3,.28,1.0),.11,mat='white').pop()
def f_owl(s,a,k,fr,big=0):
    s.push((0,0,0),(0,0,-90));s.new().ell((0,0,.75),(.5,.55,.75),mat='owl').ell((.24,0,.65),(.32,.38,.5),mat='white',op='su',k=.05);t=[0,0,34,-34][fr];s.push((.05,0,1.6),(0,-30,t));s.new().ell((0,0,0),(.5,.58,.46),mat='owl')
    for e in(-1,1):s.cyl((.38,.23*e,.05),.23,.06,rot=(0,82,0),mat='white').ball((.46,.23*e,.05),.12,mat='eye' if fr!=1 else 'owl').ball((.55,.23*e,.05),.06,mat='ink').cone((-.02,.4*e,.42),.13,.02,.17,rot=(-24*e,0,0),mat='owl').torus((.44,.23*e,.05),.24,.035,rot=(0,82,0),mat='brass')
    s.cone((.54,0,-.12),.1,.01,.12,rot=(0,140,0),mat='beak').pop();s.box((.62,0,.55),(.3,.44,.05),rot=(0,-35,0),mat='book').box((.6,0,.6),(.26,.4,.04),rot=(0,-35,0),mat='page').pop()
def f_toad(s,a,k,fr,big=0):
    s.push((0,0,0),(0,0,-90));s.new().cone((0,0,.55),.78,.42,.58,mat='robe2').ell((0,0,1.05),(.48,.5,.35),mat='robe2',op='su',k=.1);s.push((.1,0,1.42),(0,-34,0));s.new().ell((0,0,0),(.52,.66,.4),mat='skin').ell((.2,0,-.12),(.42,.58,.24),mat='belly',op='su',k=.06)
    for e in(-1,1):s.ball((.16,.36*e,.34),.19,mat='skin').ball((.28,.38*e,.38),.13,mat='eye' if fr!=1 else 'skin').ball((.39,.4*e,.4),.06,mat='ink')
    s.pop().torus((0,0,1.02),.46,.1,mat='brass');z=1.0+.08*(fr%2);s.bone((.55,-.75,0),(.6,-.8,2.3),.05,.05,mat='strap').ball((.62,-.8,2.45),.17+.03*(fr>1),mat='glow').bone((.2,-.4,1.),(.55,-.74,z),.13,.11,mat='robe2').ball((.57,-.76,z),.11,mat='skin').pop()
def f_turt(s,a,k,fr,big=0):
    b=[0,.05,.1,.05][fr];s.push((0,0,.1+b),(0,0,-90));s.new().ell((-.25,0,.75),(.62,.75,.72),mat='shell');s.new().ell((.12,0,.7),(.4,.55,.6),mat='belly')
    for e in(-1,1):s.bone((.15,.5*e,.9),(.65,.75*e,.75+.25*(fr==(1 if e>0 else 3))),.15,.12,mat='skin').ell((.25,.4*e,.1),(.3,.18,.13),mat='skin')
    s.torus((.12,0,1.28),.4,.1,mat='brass');s.new().ball((.14,0,1.66),.5,mat='brass').cyl((.44,0,1.76),.31,.3,rot=(0,62,0),mat='brass',op='sub');s.ell((.3,0,1.72),(.3,.3,.3),mat='skin')
    for e in(-1,1):s.ball((.52,.14*e,1.88),.065,mat='ink')
    s.torus((.42,0,1.78),.31,.055,rot=(0,62,0),mat='brass').bone((-.2,.1,2.05),(-.3,.12,2.35),.07,.07,mat='iron').pop()
def f_mole(s,a,k,fr,big=0):
    s.push((0,0,0),(0,0,-90));s.new().ell((0,0,.6),(.48,.52,.62),mat='mole').box((.28,0,.5),(.24,.36,.4),mat='robe2',rnd=.1);s.push((.1,0,1.35),(0,-22+[0,3,8,3][fr],0));s.new().ell((0,0,0),(.44,.44,.4),mat='mole').bone((.3,0,-.05),(.64,0,-.04),.2,.12,mat='mole',op='su',k=.08).ball((.76,0,-.02),.12,mat='pink')
    for e in(-1,1):s.cyl((.34,.19*e,.16),.15,.05,rot=(0,70,0),mat='brass').cyl((.38,.19*e,.18),.1,.04,rot=(0,70,0),mat='lens')
    s.cone((-.05,0,.4),.6,.3,.09,mat='oar').cyl((-.05,0,.52),.3,.12,mat='oar').pop();z=.5+.14*(fr%2)
    for e in(-1,1):s.bone((.15,.42*e,.8),(.62,.42*e,z),.15,.16,mat='mole').ball((.68,.42*e,z),.15,mat='pink')
    s.cyl((.95,.45,z+.1),.2,.18,mat='brass').bone((1.1,.45,z+.1),(1.42,.45,z+.32),.06,.05,mat='brass').pop()
def f_pie(s,a,k,fr,big=0):
    s.push((0,0,0),(0,0,-60));s.new().ell((0,0,.6),(.42,.4,.55),rot=(0,20,0),mat='black').ell((.2,0,.5),(.28,.32,.36),mat='white',op='su',k=.04).bone((-.3,0,.4),(-1.35,0,.2),.16,.07,mat='blue');s.push((.18,0,1.25),(0,-24,[0,20,0,-26][fr]));s.new().ball((0,0,0),.36,mat='black').bone((.28,0,-.02),(.66,0,-.06),.12,.03,mat='iron')
    for e in(-1,1):s.ball((.26,.17*e,.12),.08,mat='white').ball((.32,.18*e,.13),.045,mat='ink')
    s.cone((-.02,0,.33),.38,.3,.1,mat='book').cyl((-.02,0,.44),.44,.03,mat='book').pop()
    if fr!=1:s.bone((.45,-.35,.85),(1.15,-.45,1.15),.12,.16,mat='brass')
    s.bone((0,.35,.75),(-.35,.5,.35),.16,.07,mat='blue').pop()
SHEETS=dict(boat=(f_boat,32,2,88,84,1.,0),oars=(f_oars,32,9,96,92,1.,0),fox=(f_fox,16,24,44,46,.8,.38),swim=(f_swim,16,22,58,56,.8,0),surf=(f_surf,16,4,44,42,.8,0),leap=(f_leap,16,5,54,54,.8,0),frog=(f_frog,8,8,42,40,1.,0),heron=(f_heron,8,12,62,62,1.,0),otter=(f_otter,16,6,46,46,.95,0),swallow=(f_swallow,16,3,30,30,1.,0),lily=(f_lily,1,4,44,40,1.,0),
 cat=(f_cat,1,4,58,52,1.,0),owl=(f_owl,1,4,36,40,1.,0),toad=(f_toad,1,4,40,44,1.,0),turt=(f_turt,1,4,40,42,1.,0),mole=(f_mole,1,4,42,44,1.,0),pie=(f_pie,1,4,48,44,1.,0))
def one(a):
    n,k,f=a;fn,nh,nf,w,h,sc,z=SHEETS[n];s=mats();A=k*360/nh;s.push((0,0,z),(0,0,A),sc);fn(s,A,k,f);s.pop();fr=s.render(w,h,SC,yaw=0,pitch=PITCH,ss=3,crease=.4,outline=n not in('oars',));return n,k,f,index(fr.rgba)
def face(a):
    n,yaw,z,sc=a;s=mats();SHEETS[n][0](s,0,0,0,**({'big':1} if SHEETS[n][1]==1 else {}));fr=s.render(32,32,sc,yaw=yaw,pitch=22,ss=3,center=(0,0,z));return n,index(fr.rgba)
if __name__=='__main__':
    import multiprocessing as mp;mp.set_start_method('fork');only=sys.argv[3].split(',') if len(sys.argv)>3 else list(SHEETS);jobs=[(n,k,f) for n in only for k in range(SHEETS[n][1]) for f in range(SHEETS[n][2])];O={n:np.zeros((SHEETS[n][1]*SHEETS[n][4],SHEETS[n][2]*SHEETS[n][3]),np.uint8) for n in only}
    with Pool(6) as P:
        for n,k,f,im in P.imap_unordered(one,jobs,chunksize=8):h,w=im.shape;O[n][k*h:(k+1)*h,f*w:(f+1)*w]=im
        F=dict(P.map(face,[('cat',-28,1.2,13),('owl',0,1.3,17),('toad',0,1.3,16),('turt',0,1.4,16),('mole',0,1.15,16),('pie',30,1.,17)]))
    np.savez_compressed(sys.argv[2],**O,**{'face_'+k:v for k,v in F.items()});print({k:v.shape for k,v in O.items()})
