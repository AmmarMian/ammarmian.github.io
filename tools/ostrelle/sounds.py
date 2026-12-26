"""Cuts the sounds of the boat game out of free recordings (all CC0) and lays them one after the other in one file.

    python3 tools/ostrelle/sounds.py SRC site/ostrelle

SRC holds the downloads: fsr/<number>.mp3 from freesound.org, raw/<page>/... from opengameart.org (packs unpacked). Writes
  fx.m4a     every short sound, after one click that tells the game where the file really begins
  lake.m4a   water against the shore, a loop       mist.m4a, bye.m4a   the music of the arrival and of the farewell
and prints the table for sound.js: name: [[start, length], ...]
Freesound: 554655 HMTSCCSound (bell), 249707 brunoboselli (paddles), 637823 kyles (dive), 252225 and 242867 Reitanna (breath, candle),
271370 inoshirodesign (bowl), 398496 Anthousai (chime), 528067 laughatlantic (lake), 543683 SamuelGremaud (swallows),
636080 coalcon (steps on a dock), 683102 florianreichelt (drop), 825293 inspire153 (heron).
OpenGameArt: rubberduck, Kenney, EZduzziteh (frogs), BMacZero (bubbles), StarNinjas (pages), Tsorthan Grove (Moonlit Lullaby for the Lost),
Ecrivain (Goodbye to Friends)."""
import sys,glob,json,subprocess,numpy as np
S,D=sys.argv[1:3];SR=32000
def load(f,sr=SR):
    g=glob.glob(f'{S}/{glob.escape(f) if "*" not in f else f}',recursive=True);assert g,f
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sorted(g)[0],'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
def band(x,lo=0,hi=16000):
    F=np.fft.rfft(x,len(x)+SR);f=np.fft.rfftfreq(len(x)+SR,1/SR);g=1/(1+(lo/np.maximum(f,1))**6)/(1+(f/hi)**6);return np.fft.irfft(F*np.sqrt(g))[:len(x)]
def cut(f,a=0,n=None,lo=70,hi=14000,rate=1,peak=.5,fin=.004,fout=.12):
    x=load(f);x=band(x,lo,hi)[int(a*SR):][:int(n*SR) if n else None]
    if rate!=1:x=np.interp(np.arange(0,len(x)-1,rate),np.arange(len(x)),x)
    # silence before the sound goes
    q=np.flatnonzero(np.abs(x)>np.abs(x).max()*.02);x=x[max(0,q[0]-60):q[-1]+200].copy();i,o=int(fin*SR),min(len(x)//2,int(fout*SR));x[:i]*=np.linspace(0,1,i);x[-o:]*=np.linspace(1,0,o)**1.5;return x/np.abs(x).max()*peak
def best(f,n,k,lo,gap=1.):
    """the k cleanest single strokes of a long recording: loud, with quiet before them"""
    x=band(load(f),lo);h=320;e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)])+1e-6;w=int(n*100);p=[(np.log(e[i:i+w//2].mean()/e[max(0,i-25):i].mean())+.6*np.log(e[i:i+w//2].mean()/e[i+w:i+w+20].mean()),i) for i in range(30,len(e)-w-25)];o=[]
    for v,i in sorted(p,reverse=True):
        if all(abs(i-j)>gap*100 for j in o):o.append(i)
        if len(o)==k:break
    return [i/100-.03 for i in sorted(o)]
W='raw/40-cc0-water-splash-slime-sfx/**/';P='249707';T={}
T['oar']=[cut(f'fsr/{P}.mp3',a,1.05,lo=230,hi=7000,peak=.42,fin=.05,fout=.5) for a in best(f'fsr/{P}.mp3',.9,5,230)]
T['splash']=[cut('fsr/637823.mp3',.45,2.2,lo=90,hi=9000,peak=.75,fout=1.2)]
T['surface']=[cut(W+'splash_11.ogg',peak=.45,hi=8000,fout=.5),cut(W+'splash_05.ogg',peak=.45,hi=8000,fout=.5)]
T['plop']=[cut('fsr/683102.mp3',0,.6,peak=.4,fout=.3),cut(W+'bubble_02.ogg',peak=.35)]
T['bubble']=[cut('raw/bubble-sound-effects/bubbles-single%d.wav'%i,peak=.3) for i in(1,2,3)]+[cut(W+'bubble_01.ogg',0,.4,peak=.3)]
T['bump']=[cut('raw/100-cc0-sfx-2/**/sfx100v2_wood_hit_0%d.ogg'%i,peak=.6,hi=3500) for i in(1,2)]
T['step']=[cut('fsr/636080.mp3',a,.34,lo=60,hi=6000,peak=.5,fout=.15) for a in best('fsr/636080.mp3',.3,5,120,.5)]
T['creak']=[cut('raw/50-rpg-sound-effects/**/OGG/creak%d.ogg'%i,peak=.3,rate=.8,hi=5000) for i in(1,2)]
T['inhale']=[cut('fsr/252225.mp3',lo=200,hi=7000,peak=.4,fout=.3)]
T['snuff']=[cut('fsr/242867.mp3',lo=200,hi=6000,peak=.35)]
T['page']=[cut('raw/10-book-page-flips/**/book_flip.%d.ogg'%i,peak=.35,hi=9000) for i in(5,6,10)]
T['bowl']=[cut('fsr/271370.mp3',lo=200,peak=.55,fout=3)]
T['chime']=[cut('fsr/398496.mp3',lo=250,peak=.5,fout=2)]
T['bell']=[cut('fsr/554655.mp3',.4,11,lo=60,peak=.8,fout=7)]
T['tile']=[cut('raw/80-cc0-rpg-sfx/**/item_stone_0%d.ogg'%i,peak=.35,rate=.8) for i in(2,3,4)]
T['tap']=[cut('raw/80-cc0-rpg-sfx/**/stones_04.ogg',peak=.3)]
T['croak']=[cut('raw/frog-croaks/croak_0%s.mp3'%i,lo=150,rate=.62,peak=.4) for i in('1_0','3','4')]
T['heron']=[cut('fsr/825293.mp3',a,.55,lo=300,peak=.4,fout=.25) for a in(5.0,6.0)]
T['chirp']=[cut('fsr/543683.mp3',a,.6,lo=2000,peak=.25,fout=.3) for a in(1.0,1.7)]
def write(x,f,br,ch=1,sr=SR):subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac',str(ch),'-ar',str(sr),'-i','-','-c:a','aac','-b:a',br,'-movflags','+faststart',f'{D}/{f}'],input=np.asarray(x,np.float32).tobytes(),check=True)
out=[np.zeros(int(.1*SR)),np.ones(40)*.9,np.zeros(int(.4*SR)-40)];at=.4;M={}      # times are counted from the click
for k,L in T.items():
    M[k]=[]
    for x in L:M[k].append([round(at,3),round(len(x)/SR,3)]);z=int(np.ceil((len(x)/SR+.12)*100)/100*SR);out+=[x,np.zeros(z-len(x))];at+=z/SR
write(np.concatenate(out),'fx.m4a','64k')
# the lake: its end laid over its beginning
x=band(load('fsr/528067.mp3'),160,7000);x=x[int(.3*SR):int(22.2*SR)];x/=np.sqrt((x**2).mean());e=np.sqrt(np.convolve(x**2,np.hanning(1601)/800,'same'));x=x/np.maximum(1,(e/.9)**.75);x=np.tanh(x/3.2)*3.2      # the hard slaps held down
f=int(3*SR);u=np.linspace(0,1,f);b=x[f:].copy();b[-f:]=b[-f:]*np.cos(u*np.pi/2)+x[:f]*np.sin(u*np.pi/2);b*=.3/np.sqrt((b**2).mean())/3;m=int(.25*SR);write(np.concatenate([b[-m:],b,b[:m]]),'lake.m4a','48k');M['lake']=round(len(b)/SR,4)
def music(f,o,n,db,fo):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',glob.glob(f'{S}/{f}')[0],'-ac','2','-ar','44100','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy();x=x[:int(n*44100)] if n else x;k=int(fo*44100);x[-k:]*=np.linspace(1,0,k)[:,None]**1.4;x*=10**(db/20)/np.sqrt((x**2).mean());x=np.clip(x,-1,1);write(x,o,'80k',2,44100);return round(len(x)/44100,2)
M['mist']=music('raw/moonlit*/moonlit_lullaby_for_the_lost.flac','mist.m4a',62,-21,8);M['bye']=music('raw/goodbye-to-friends/TS3.mp3','bye.m4a',None,-17,3)
print(json.dumps(M,separators=(',',':')))
