"""The fox's head for the boat game, drawn by hand on the model of the Paper & Pixel small foxes, one drawing per direction.
At fourteen pixels a head cannot be left to a shrunken 3D model: the eyes must fall on whole pixels, two wide and three high, alike in every view."""
import numpy as np
from palette import RAMPS
N=list(RAMPS);c=lambda r,k:N.index(r)*6+k+1
KEY={'.':0,'o':c('fox',1),'O':c('fox',0),'f':c('fox',4),'F':c('fox',3),'d':c('fox',2),'r':c('rose',5),'q':c('rose',4),'w':c('wood',1),'W':c('wood',0),'b':c('wood',3),'B':c('wood',2),'c':c('paper',5),'C':c('paper',4),'s':c('paper',3),'p':c('paper',1),'P':c('paper',0),'e':c('wood',0),
 'g':c('gold',2),'G':c('gold',4),'l':c('sky',5),'L':c('sky',3),'m':c('sky',1),'t':c('rose',2),'v':c('moss',4),'V':c('moss',2)}
# steps of 22.5 degrees away from the viewer, all turned to the right: 0 full face ... 8 the back of the head
FRONT='''
.ww........wW.
wbbo......obBW
wrrfo....oFqqW
orrrfooooFqqqO
orrfffffFFFqqO
offfffffFFFFFO
offffffFFFFFdO
offcefFFFceFdO
ocfeefFFFeeFsO
pcceecFFCeeCsP
pccccceeCCCCsP
.pcccceeCCCsP.
..ppcCCCCsPP..
....PPPPPP....'''
SLIGHT='''
.ww.......ww..
wbbo.....obBW.
wrrfo...oFqBW.
orrrfoooFrqqO.
orrrffffFFqqO.
offrffffFFFqO.
offfffffFFFFdO
offfceFFFceFdO
occfeeFFFeeFsO
pccceeFFCeeCsP
pcccccceeCCCsP
.pcccccceeCsP.
..ppccCCCsPP..
....PPPPPP....'''
THREEQ='''
.ww......ww...
wbbo....oBBW..
wbrrooooFrbW..
orrrrffFFFrqO.
orrrrfffFFFqO.
offrrffffFFFO.
offffffffFFFdO
offfffceFFceFO
ofcccfeeFFeeFO
.occcceeFCeesP
.pcccccceeCCsP
..pcccccCeCsP.
...ppCCCCsPP..
.....PPPPP....'''
# the same three when he looks where he is going: the very same round head, bowed. The forehead is higher, eyes and nose sit a row or two lower, and the eyes keep their glint
FRONT_A='''
.ww........wW.
wbbo......obBW
wrrfo....oFqqW
orrrfooooFqqqO
orrfffffFFFqqO
offfffffFFFFFO
offffffFFFFFdO
offffffFFFFFdO
offcefFFFceFdO
ofceefFFFeecsO
pcceecfFCeeCsP
pccccccCCCCCsP
.pcccceeCCCsP.
..ppcceeCCPP..
....PPPPPP....'''
SLIGHT_A='''
.ww.......ww..
wbbo.....obBW.
wrrfo...oFqBW.
orrrfoooFrqqO.
orrrffffFFqqO.
offrffffFFFqO.
offfffffFFFFdO
offfffffFFFFdO
offfceFFFceFdO
occfeeFFFeecsO
pccceecFCeeCsP
pccccccCCCCCsP
.pcccccceeCsP.
..ppccCCeePP..
....PPPPPP....'''
THREEQ_A='''
.ww......ww...
wbbo....oBBW..
wbrrooooFrbW..
orrrrffFFFrqO.
orrrrfffFFFqO.
offrrffffFFFO.
offfffffFFFFdO
offfffffFFFFdO
offfffceFFceFO
ofccffeeFFeeFO
.occcceecFeesP
.pcccccccCCCsP
..pccccccceesP
...ppCCCCsee..
.....PPPPPP...'''
SIDE='''
..ww...w......
.wbbo.wbW.....
.wbrroobFO....
owrrrfffFFFo..
orrrrffFFFFFo.
offrrfffFFFFdo
offffffFFFFFdo
.offffffceFFdo.
.offffcceeFFdoWW
.occcccceeccccWW
..pccccccccCCCP.
..oFcccccCCCsP..
...oFCCCssPP....
....PPPPPP......'''
BACKQ='''
.ww.....ww...
wbbw...wbBW..
wbbBo..obBW..
wbBfoooofBO..
ofBfffffFFdO.
offffffFFFFO.
offfffFFFFFdO
offffFFFFFFcP
offffFFFFFdcsW
.offFFFFFdCsWW
.oFFFFFFddsPP.
..odFFFdddO...
...OOOOOOO....'''
BACK='''
.ww........wW.
wbbw......wbBW
wbbBo....obBBW
obBffooooFFBBO
offffffffFFFFO
offffffFFFFFFO
offfffFFFFFFdO
offffFFFFFFFdO
offfFFFFFFFFdO
ocffFFFFFFFdsO
.pcFFFFFFFdsP.
..podFFFddOP..
....OOOOOO....'''
def grid(s):
    r=s.strip('\n').split('\n');w=max(map(len,r));return np.array([[KEY[q] for q in l.ljust(w,'.')] for l in r],np.uint8)
# drawing, (column, row) of the top left of each eye, column of the middle of the neck
V={'front':(grid(FRONT),[(3,7),(9,7)],6.5),'slight':(grid(SLIGHT),[(4,7),(9,7)],6.5),'threeq':(grid(THREEQ),[(6,7),(10,7)],6.5),'side':(grid(SIDE),[(8,7)],6.5),'backq':(grid(BACKQ),[],6),'back':(grid(BACK),[],6.5),
   'front_a':(grid(FRONT_A),[(3,8),(9,8)],6.5),'slight_a':(grid(SLIGHT_A),[(4,8),(9,8)],6.5),'threeq_a':(grid(THREEQ_A),[(6,8),(10,8)],6.5)}
NOSE=dict(front=(6,10),slight=(7,10),threeq=(8,10),side=(13,8),front_a=(6,12),slight_a=(8,12),threeq_a=(10,12))
STEP=['front','slight','threeq','side','side','side','backq','backq','back']
F,E,C_=KEY['F'],KEY['e'],KEY['c']
def draw(step,eyes='open',mouth=0,puff=0,pinch=0,ahead=0):
    """step: -8..8, how far he looks away, right is positive. Gives the drawing and the point where the neck enters it."""
    n=STEP[abs(step)];n+='_a' if ahead and n+'_a' in V else '';a,ey,cx=V[n];a=a.copy();h,w=a.shape
    for i,(x,y) in enumerate(ey):
        if eyes=='open':continue
        if ahead and n[-2:]=='_a':a[y,x:x+2]=F;a[y+1,x:x+2]=E;a[y+2,x:x+2]=C_;continue
        a[y,x:x+2]=F;a[y+1,x:x+2]=E;a[y+2,x:x+2]=C_
        if eyes=='happy':a[y,x:x+2]=E;a[y+1,x:x+2]=C_;a[y+1,x-1]=E;a[y+1,min(w-1,x+2)]=E
    if mouth:
        m={'front':(6,11,2),'slight':(7,11,2),'threeq':(8,11,2),'side':(11,11,2)}.get(n)
        if m:a[m[1],m[0]:m[0]+m[2]]=KEY['t']
    if puff and ey:   # a mouthful of air: the cheeks a pixel rounder on each side, and pink
        b=np.zeros((h,w+2),np.uint8);b[:,1:-1]=a;P0=KEY['P'];P1=KEY['p']
        for y in range(8+(n[-2:]=='_a'),min(12+(n[-2:]=='_a'),h)):
            q=np.flatnonzero(b[y]);l,m=q[0],q[-1]
            if n!='side' or y>9:b[y,m+1]=b[y,m] if n!='side' else P0;b[y,m]=KEY['s']
            if n not in('side','backq','back'):b[y,l-1]=P1;b[y,l]=C_
        for x in dict(front_a=(1,2,13,14),slight_a=(1,2,12,13),threeq_a=(3,4)).get(n,()) if n[-2:]=='_a' else dict(front=(1,2,13,14),slight=(1,2,12,13),threeq=(3,4),side=(6,7)).get(n,()):b[11 if n[-2:]=='_a' else 10,x]=KEY['q']
        a=b;w+=2;cx+=1;h=len(a)
    if pinch and n in NOSE:   # two fingers on the nose. pinch: 1 with his left paw, -1 with his right, 2 with both
        X,Y=NOSE[n];X+=1 if puff else 0;a=np.pad(a,((0,4),(8,8)));X+=8;cx+=8;h,w=a.shape;m=-1 if step<0 else 1
        T=('.ww....','wbbw...','wbbvw..','.wVvvw.','..wVvvw','...wwww')
        for e in((1,-1) if pinch==2 else (pinch,)):
            d,near=(e*m,1) if n[:5] in('front','sligh') else (-1,e*m<0)   # from the side: the near arm crosses the cheek, of the far one only the paw shows
            for i,q in enumerate(T if near else ('.ww.','wbbw','wbbw','.ww.')):
                for j,t in enumerate(q):
                    if t!='.':a[Y-1+i,X-1+j if d>0 else X+2-j]=KEY[t]
    return (a[:,::-1],w-1-cx) if step<0 else (a,cx)
