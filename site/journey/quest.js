/* The journey. Where the dark lies, what moves in it, who is caught in it, and what becomes of that. game.js gives the hands and the eyes (G), this gives the reasons.
   Three places are held by the dark. In each five stone lanterns stand in the water; he lights them by rowing close, and what lives there puts them out again. When all five burn at once it has nowhere left to go, and comes for him.
   Each place set free, and the old turtle, wake one of the four stones round the church. Then the song, the door, the window; then the south. */
function Quest(G){
const {S,F,B,W,D,Snd,top,sw,air,sparks,lights,foam,rip,bub}=G,TAU=Math.PI*2,SURF=13,clamp=(v,a,b)=>v<a?a:v>b?b:v,ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)},wrap=a=>a-TAU*Math.round(a/TAU),hyp=Math.hypot,rnd=(a=1)=>(Math.random()*2-1)*a;
const q=S.q=Object.assign({wards:[],lit:[],free:[],seen:[],got:[],turtle:0,light:0,rest:0,told:{}},S.q);
const HAND=[26,-108],DOOR=[-139,3.2];
const WARDS=[
 {id:'library',x:-64,y:4,r:21,form:'ink',gift:'mirror',who:'owl'},
 {id:'glass',x:-22,y:98,r:25,form:'palm',gift:'jar',who:'mole'},
 {id:'low',x:136,y:6,r:31,form:'mask',gift:'bell',who:'turt'}];
for(const P of WARDS)P.free=q.wards.includes(P.id);
// ---- the land. rows of heights, a character each, half a unit apart
const L=G.land,cell=(x,y)=>{const i=Math.floor((x-L.x0)*2),j=Math.floor((y-L.y0)*2);return i<0||j<0||i>=L.w||j>=L.h?0:L.rows[j].charCodeAt(i)-40},high=(x,y)=>12.9+(Math.max(1,cell(x,y))-1)/8,dry=(x,y)=>cell(x,y)>0&&!SOLID.some(o=>hyp(o[0]-x,o[1]-y)<o[2]);
const STONES=[[-103,64,0],[-163,103,1],[-148.5,1.2,2],[-63.5,52,3],[-139,-59,4],[-106,-84,5]].map(([x,y,i])=>({x,y,i})),SOLID=STONES.map(o=>[o.x,o.y,.9]);
for(const o of STONES){for(let n=0;n<400&&!(cell(o.x,o.y)>0&&cell(o.x+1,o.y)>0&&cell(o.x-1,o.y)>0&&cell(o.x,o.y-1.2)>0);n++){const a=n*2.4,r=n*.03;o.x+=Math.cos(a)*r;o.y+=Math.sin(a)*r}}SOLID.forEach((s,i)=>{s[0]=STONES[i].x;s[1]=STONES[i].y});
const onLand=(x,y)=>{let b=[x,y];for(let n=0;n<700&&!(cell(...b)>0&&cell(b[0]+1,b[1])>0&&cell(b[0]-1,b[1])>0&&!SOLID.some(s=>hyp(s[0]-b[0],s[1]-b[1])<2.4));n++)b=[x+Math.cos(n*2.4)*n*.04,y+Math.sin(n*2.4)*n*.04];return b};
/* who is caught on land. The five under the water are in words.js */
const CAUGHT=[['otter',-112,78],['heron',-172,92],['frog',-145,-64],['otter',-110,-99]].map(([k,x,y],i)=>{const[a,b]=onLand(x,y);return{k,x:a,y:b,z:high(a,b),i,hits:0,free:q.free.includes(i),t:99,a:-1.4+i}});
/* baskets: on the water and on the islands */
const BASK=[['persimmon',-113,91],['willow',-98,98],['ginger',-125,57],['persimmon',-168,110],['wrack',-90,52],['poppy',-143,-58],['persimmon',-112,-90],['willow',-63,47],['persimmon',-46,14],['ginger',-40,72],['wrack',4,84],['persimmon',20,64],['poppy',56,22],['willow',96,-6],['persimmon',108,30],['ginger',150,34],['persimmon',20,-46],['willow',-38,-40],['ginger',-80,-52],['persimmon',-106,-24],['poppy',-150,18],['persimmon',-130,-16],['persimmon',4,-82],['willow',44,-86]].map(([k,x,y],i)=>{let b;if(cell(x,y)>0)b=onLand(x,y);else b=G.safe(x,y);return{k,i,x:b[0],y:b[1],z:cell(...b)>0?high(...b)+.5:SURF+.1}});
// ---- the lanterns of a place: as far from each other as they can be, where a boat can come
for(const P of WARDS){const C=[];for(let a=0;a<46;a++)for(let r=3;r<=P.r;r+=2){const t=a*2.39+r,x=P.x+Math.cos(t)*r,y=P.y+Math.sin(t)*r,c=W.clear(x,y);if(c>1.05&&G.main(x,y))C.push([x,y,c])}
  const pick=[];for(let n=0;n<5&&C.length;n++){let b=C[0],m=-1;for(const c of C){const d=(c[2]>1.9?-3:0)+(pick.length?Math.min(...pick.map(p=>hyp(p[0]-c[0],p[1]-c[1]))):hyp(c[0]-P.x,c[1]-P.y));if(d>m){m=d;b=c}}pick.push(b)}
  P.toro=pick.map(([x,y,c])=>{const[a,b]=W.slope(x,y),k=c<1.9?.55:0;return{x:x-a*k,y:y-b*k,lit:P.free,warm:0}});P.lamps=D.lamps.map((l,i)=>i).filter(i=>hyp(D.lamps[i][0]-P.x,D.lamps[i][1]-P.y)<P.r+6);P.s={x:P.x,y:P.y,st:'sleep',t:0,k:1,hp:null}}
const wardAt=(x,y)=>WARDS.find(P=>hyp(P.x-x,P.y-y)<P.r+8),mine=(P,n)=>P.lamps.filter(i=>{let b=0,m=1e9;P.toro.forEach((o,j)=>{const d=hyp(D.lamps[i][0]-o.x,D.lamps[i][1]-o.y);if(d<m){m=d;b=j}});return b===n});
/* before he comes, a lamp is burning here and there, and none near the three places, the church or the south */
const start=()=>{D.lamps.forEach((l,i)=>{if(i===G.LAST)return;const far=!WARDS.some(P=>hyp(l[0]-P.x,l[1]-P.y)<P.r+10)&&hyp(l[0]+139,l[1]-18)>30&&l[1]>-74,h=Math.sin(i*12.9898)*43758.5453;if(far&&(h-Math.floor(h)<.34||l[2]>14)||q.lit.includes(i))G.light(i)});for(const P of WARDS)if(P.free)P.lamps.forEach(G.light);if(S.song)church(true)};
const church=now=>D.lamps.map((l,i)=>[hyp(l[0]+139,l[1]-10),i]).filter(a=>a[0]<46).sort((a,b)=>a[0]-b[0]).forEach(([,i],n)=>now?G.light(i):setTimeout(()=>G.light(i),900+n*260));
const voices=()=>WARDS.filter(P=>P.free).length+(q.turtle?1:0),A=()=>G.mode==='row'||G.mode==='intro'||G.mode==='end'||G.mode==='inhale'?B:F;
const once=(k,s,ms)=>{if(q.told[k])return false;q.told[k]=1;s&&G.hint(s,ms);return true};
const burst=(x,y,z,n,v=3)=>{for(let i=0;i<n;i++)fly.push({x,y,z,vx:rnd(v),vy:rnd(v),vz:1+Math.random()*v,l:.8+Math.random()*1.2,g:3})};
const fly=[];   // sparks that are on their way: loose ones, and those that know where they go
const send=(x,y,z,to,n=60,s=3.4)=>{for(let i=0;i<n;i++)fly.push({x:x+rnd(.6),y:y+rnd(.6),z:z+rnd(.5),x0:x,y0:y,z0:z,to,d:-i*.03,s:s+rnd(.3),w:rnd(5),up:5+Math.random()*4,l:9})};
let t=0,tell_=7,coil=null,coilT=70,shake=0;
/* 0: not all of them are quiet yet; 1: the old diver has something to say; 2: it has been said */
const tale=()=>voices()<4?0:q.told.tale||q.light?2:1;
// ---- a place is free
function freed(P){P.free=true;P.s.st='gone';q.wards.push(P.id);P.toro.forEach(o=>{if(!o.lit){o.lit=true}});P.lamps.map(i=>[hyp(D.lamps[i][0]-B.x,D.lamps[i][1]-B.y),i]).sort((a,b)=>a[0]-b[0]).forEach(([,i],n)=>setTimeout(()=>G.light(i),400+n*90));G.save();
  const n=voices()-1;setTimeout(()=>{send(B.x,B.y,SURF+2,D.song[n],90,5);Snd.hum(n);G.hint(['Far in the west, a stone has begun to hum.','Two of them now.','Three.','All four.'][n],6500);if(n===3)setTimeout(()=>{G.call();G.hint('Somebody is rowing to the church, without a lamp.',7000)},7600)},3600);setTimeout(()=>pass(),9500)}
/* what lies under everything turns over in its sleep */
function pass(x=A().x,y=A().y,long=9){if(coil||G.mode==='end')return;const a=Math.random()*TAU;coil={x,y,a,t:0,T:long};Snd.low();setTimeout(()=>Snd.low(),900)}
// ---- what lives in a place
async function face(kind,form,place,o={}){if(Battle.on||fighting)return null;fighting=1;G.pause(true);Snd.low();const r=await Battle.start({Snd,kind,form,place,zone:o.zone,gift:o.gift,hp:o.hp,hand:G.hand(),taught:!!S.taught});S.taught=1;fighting=0;G.pause(false);G.save();return r}
let fighting=0;
function ward(P,dt){const s=P.s,near=hyp(B.x-P.x,B.y-P.y)<P.r+13&&G.mode==='row';s.t+=dt;if(P.free)return;
  if(near)for(const o of P.toro){const d=hyp(o.x-B.x,o.y-B.y);if(!o.lit){o.warm=clamp(o.warm+(d<4?dt*1.5:-dt),0,1);if(d<4&&Math.random()<dt*16)fly.push({x:B.x+Math.cos(B.a)*2.7,y:B.y+Math.sin(B.a)*2.7,z:SURF+1,x0:B.x+Math.cos(B.a)*2.7,y0:B.y+Math.sin(B.a)*2.7,z0:SURF+1,to:[o.x,o.y,SURF+2],d:0,s:.5,w:0,up:.6,l:2});if(o.warm>=1){o.lit=true;o.warm=0;Snd.tile();burst(o.x,o.y,SURF+2.2,16,2);mine(P,P.toro.indexOf(o)).forEach(G.light);once('toro','',0);const n=P.toro.filter(o=>o.lit).length;if(n===1&&s.st==='sleep'){s.st='go';s.t=0;s.x=P.x;s.y=P.y;Snd.low();pass(P.x,P.y,7)}if(n===5&&s.st!=='corner'){s.st='corner';s.t=0;Snd.bell(0)}}}}
  if(s.st==='sleep')return;const d=hyp(B.x-s.x,B.y-s.y),to=(x,y,v)=>{const a=x-s.x,b=y-s.y,m=hyp(a,b)||1,k=Math.min(m,v*dt);s.x+=a/m*k;s.y+=b/m*k;return m};
  if(!near){if(s.t>5){for(const o of P.toro)if(o.lit){o.lit=false;mine(P,P.toro.indexOf(o)).forEach(G.douse);s.t=0;break}}if(!P.toro.some(o=>o.lit))s.st='sleep';return}
  if(s.st==='corner'){/* every way is lit */s.k+=(1.7-s.k)*dt*2;if(s.t>.9&&to(B.x,B.y,4+s.t*2)<2.4)meet_(P);return}
  s.k+=(1-s.k)*dt*3;if(d<5.5&&s.st!=='flee'){s.st='flee';s.t=0}
  if(s.st==='flee'){const a=Math.atan2(s.y-B.y,s.x-B.x)+.5*Math.sin(s.t*5);s.x+=Math.cos(a)*6.5*dt;s.y+=Math.sin(a)*6.5*dt;const m=hyp(s.x-P.x,s.y-P.y);if(m>P.r+4){s.x=P.x+(s.x-P.x)/m*(P.r+4);s.y=P.y+(s.y-P.y)/m*(P.r+4)}if(s.t>1.5&&d>7){s.st='go';s.t=0}return}
  const T=P.toro.filter(o=>o.lit).sort((a,b)=>hyp(a.x-s.x,a.y-s.y)-hyp(b.x-s.x,b.y-s.y))[0];if(!T){const a=t*.5;to(P.x+Math.cos(a)*7,P.y+Math.sin(a)*7,2.5);return}
  /* the more of them burn, the slower it goes; and when it has eaten one it has to rest */const n_=P.toro.filter(o=>o.lit).length;s.full=Math.max(0,(s.full||0)-dt);if(s.full>0)return;if(to(T.x+.2,T.y-.9,2.9-.4*n_)<1.1){if(s.st!=='feed'){s.st='feed';s.t=0}if(Math.random()<dt*22)fly.push({x:T.x,y:T.y,z:SURF+2.2,x0:T.x,y0:T.y,z0:SURF+2.2,to:[s.x,s.y-.4,SURF+1],d:0,s:.45,w:rnd(2),up:.8,l:1});if(s.t>4+n_){T.lit=false;s.full=7;mine(P,P.toro.indexOf(T)).forEach(G.douse);Snd.snuff();s.st='go';s.t=0;s.k=1.25}}else if(s.st==='feed'){s.st='go';s.t=0}}
async function meet_(P){const r=await face('shade',P.form,'boat',{zone:P.id,gift:P.gift,hp:P.s.hp||undefined});if(!r)return;if(r.how==='won')freed(P);else{P.s.hp=Math.max(6,r.hp);P.s.st='go';P.s.t=0;P.s.x=P.x;P.s.y=P.y;P.toro.forEach((o,i)=>{if(i>1){o.lit=false;mine(P,i).forEach(G.douse)}});const b=G.safe(P.x+(B.x-P.x)*1.2,P.y+(B.y-P.y)*1.2);B.x=b[0];B.y=b[1];B.v=0;calm=9}}
/* whose ruins are in sight */
const NEAR=[['library',-65,3],['library',1,58],['glass',-26,104],['glass',-61,-62],['low',140,2],['low',72,-1],['marsh',-139,16]],near_=(x,y)=>{const n=NEAR.map(([k,a,b])=>[hyp(a-x,b-y),k]).sort((a,b)=>a[0]-b[0])[0];return n[0]<60?n[1]:undefined};
// ---- what goes about at night, on the water and on land. It keeps out of the light. Led into a lamp, it burns away by itself
const ROAM=[];let calm=12,wait=0;
function roam(dt){const a=A(),land=G.mode==='land',out=(G.mode==='row'||land)&&G.playing&&!G.show,dark=G.night>.75&&!q.rest;calm=Math.max(0,calm-dt);const most=q.light?4:1+Math.min(2,q.wards.length);
  if(dark&&out&&!calm&&ROAM.length<most&&!wardAt(a.x,a.y)){wait-=dt;if(wait<0){wait=5+Math.random()*7;const u=Math.random()*TAU,r=17+Math.random()*5,x=a.x+Math.cos(u)*r,y=a.y+Math.sin(u)*r;if(G.dark(x,y)>6.5&&Math.abs(x)<180&&y>-140&&y<138&&(!land||cell(x,y)>0||Math.random()<.4)){ROAM.push({x,y,k:0,heat:0,p:Math.random()*9,st:0});if(ROAM.length===1)Snd.low()}}}
  const reach=q.light?8.5:2.2;for(let i=ROAM.length;i--;){const o=ROAM[i],dx=a.x-o.x,dy=a.y-o.y,m=hyp(dx,dy)||1,lamp=G.dark(o.x,o.y),lit=lamp<4.6||q.light&&m<reach;o.p+=dt;
    if(lit)o.heat+=dt*(q.light&&m<reach?2.2:1);else o.heat=Math.max(0,o.heat-dt*.5);if(lit&&Math.random()<dt*20)burst(o.x,o.y,SURF+1,1,1.5);
    if(o.heat>1.7){burst(o.x,o.y,SURF+1.3,34,4);Snd.hum(1);ROAM.splice(i,1);wait=8;if(once('burn'))G.hint('It could not bear the lamp.',5200);if(!q.light&&Math.random()<.6)drop(o.x,o.y);continue}
    if(!dark||!out&&G.mode!=='inhale'||m>34){o.k-=dt*.9;if(o.k<=0){ROAM.splice(i,1);continue}}else o.k=Math.min(1,o.k+dt*.7);
    /* it goes round a lamp when it sees one, if it is not too eager */let vx=dx/m,vy=dy/m;const keen=m<5.5?1.35:1,v=(q.light?-2:2.75+.5*Math.sin(o.p*1.7))*keen;let lx=0,ly=0;if(lamp<8&&m>5.5){const l=G.lampBy(o.x,o.y);if(l){const ax=o.x-l[0],ay=o.y-l[1],n=hyp(ax,ay)||1;lx=ax/n*1.3;ly=ay/n*1.3}}
    o.x+=(vx*v+lx*2-vy*Math.sin(o.p*.9)*1.2)*dt;o.y+=(vy*v+ly*2+vx*Math.sin(o.p*.9)*1.2)*dt;
    if(Bag.has('bell')&&m<16&&!q.light){o.ring=(o.ring||0)-dt;if(o.ring<0){o.ring=.6+m*.09;Snd.hum(2,true);if(once('bell'))G.hint('The bell is ringing. Nobody has touched it.')}}
    if(m<2.5&&o.k>.6&&!lit&&out&&!fighting&&G.dark(a.x,a.y)>3.4){ROAM.splice(i,1);clash(land);return}}}
let n_=Math.random()*4|0;async function clash(land){const r=await face('shade',['palm','ink','king','mask'][n_++%4],land?'land':'boat',{zone:near_(A().x,A().y)});calm=r&&r.how==='won'?40:22;ROAM.length=0;if(r&&r.how==='won'){const a=A();D.lamps.map((l,i)=>[hyp(l[0]-a.x,l[1]-a.y),i]).filter(l=>!D.lit[l[1]]&&!WARDS.some(P=>!P.free&&P.lamps.includes(l[1]))&&D.lamps[l[1]][1]>-74).sort((a,b)=>a[0]-b[0]).slice(0,6).forEach(([,i],n)=>{q.lit.push(i);setTimeout(()=>G.light(i),900+n*380)});G.save()}}
const DROP=[];const drop=(x,y)=>{const k=['persimmon','willow','ginger','poppy'][Math.random()*4|0];DROP.push({k,x,y,z:cell(x,y)>0?high(x,y)+.5:SURF+.1,t:0})};
// ---- those who are caught, on land
const held=(r=2.6)=>CAUGHT.find(c=>!c.free&&hyp(c.x-F.x,c.y-F.y)<r);
function cut(c){if(c.w>0)return;c.w=.42;c.hits++;Snd.cut();for(let i=0;i<9;i++)foam.push({x:c.x+rnd(),y:c.y+rnd(),vx:rnd(3),vy:rnd(3),l:.4+Math.random()*.4,r:1,c:i%3?1:43});F.a=Math.atan2(c.y-F.y,c.x-F.x);if(c.hits>2){c.free=true;c.t=0;q.free.push(c.i);Snd.find();burst(c.x,c.y,c.z,26,3);c.x0=c.x;c.y0=c.y;drop(c.x+1,c.y-.8);G.save();G.hint({otter:'It shakes itself, looks at him once, and is gone.',heron:'It had stopped calling a long time ago.',frog:'It sings before it is out of sight.'}[c.k],5600);if(c.k==='heron')Snd.squawk();else if(c.k==='frog')Snd.croak(1,1)}}
/* where to go next: nobody says it, but the flame in his lantern leans that way */
const goal=()=>{if(q.rest)return null;if(q.light)return HAND;if(S.song)return DOOR;const L=WARDS.filter(P=>!P.free).sort((a,b)=>hyp(a.x-B.x,a.y-B.y)-hyp(b.x-B.x,b.y-B.y));if(L[0])return[L[0].x,L[0].y];return q.turtle?[D.song[0][0],D.song[0][1]]:[-132,-20]};
const shore=()=>{if(G.mode!=='row'||B.v>7)return null;let b=null,m=3.1;for(let i=0;i<20;i++)for(const r of[1.6,2.2,2.9]){const a=i/20*TAU,x=B.x+Math.cos(a)*r,y=B.y+Math.sin(a)*r;if(r<m&&dry(x,y)&&dry(x+Math.cos(a)*.6,y+Math.sin(a)*.6)){m=r;b=[x+Math.cos(a)*.6,y+Math.sin(a)*.6]}}return b};
let hop=null,door=0;
function ashore(p){hop={t:0,x0:B.x,y0:B.y,z0:SURF+.3,x1:p[0],y1:p[1],z1:high(...p),to:'land'};F.a=Math.atan2(p[1]-B.y,p[0]-B.x);F.x=B.x;F.y=B.y;F.z=SURF;F.p=0;G.mode='land';Snd.creak(.16)}
const aboard=()=>{hop={t:0,x0:F.x,y0:F.y,z0:F.z,x1:B.x,y1:B.y,z1:SURF+.3,to:'row'};F.a=Math.atan2(B.y-F.y,B.x-F.x);Snd.step()};
const stone=()=>STONES.find(o=>hyp(o.x-F.x,o.y-F.y)<2.5),atDoor=()=>S.song&&!q.light&&hyp(DOOR[0]-F.x,DOOR[1]-F.y)<2.6,atBoat=()=>hyp(B.x-F.x,B.y-F.y)<3.9;
/* a step on land */
function land(dt){if(hop){hop.t+=dt/.55;const u=Math.min(1,hop.t);F.x=hop.x0+(hop.x1-hop.x0)*u;F.y=hop.y0+(hop.y1-hop.y0)*u;F.z=hop.z0+(hop.z1-hop.z0)*u+Math.sin(u*Math.PI)*1.6;F.f=4;if(u===1){const k=hop.to;hop=null;if(k==='row'){G.mode='row';Snd.bump();rip.push({x:B.x,y:B.y,age:0,life:2.6,amp:1.2});G.save()}else{Snd.step();once('land')}}return}
  const[ix,iy,m]=G.inp(F.x,F.y,F.z);if(m>.05){F.a=wrap(F.a+wrap(Math.atan2(iy,ix)-F.a)*Math.min(1,dt*11));const v=5.1*(G.keys.run||G.pad.run?1.5:1)*Math.max(.35,m)*dt,o=F.p;let x=F.x+ix*v,y=F.y+iy*v;const ok=(x,y)=>dry(x,y)&&Math.abs(high(x,y)-high(F.x,F.y))<1.1;
    if(ok(x,y)){F.x=x;F.y=y}else{let hit=1;for(const e of[.5,-.5,1,-1,1.4,-1.4]){const c=Math.cos(e),s=Math.sin(e),a=F.x+(ix*c-iy*s)*v*.8,b=F.y+(iy*c+ix*s)*v*.8;if(ok(a,b)){F.x=a;F.y=b;hit=0;break}}if(hit&&!dry(F.x,F.y)){const b=onLand(F.x,F.y);F.x=b[0];F.y=b[1]}}
    F.p=(F.p+v*.36)%1;F.f=Math.floor(F.p*8);if(o%.5>F.p%.5)Snd.step()}else{F.p=0;F.f=t%7<1.2?9:t%7<2?10:8}F.z+=(high(F.x,F.y)-F.z)*Math.min(1,dt*9);
  for(const c of CAUGHT)if(c.w>0)c.w-=dt}
// ---- the south. Without the light nobody gets there
function south(dt){const d=hyp(B.x-HAND[0],B.y-HAND[1]);if(G.mode!=='row'||q.rest)return;if(!q.light){if(d<47){const k=(47-d)*.7;B.x+=(B.x-HAND[0])/d*k*dt*3;B.y+=(B.y-HAND[1])/d*k*dt*3;B.v*=1-dt*1.5;dim=Math.min(1,dim+dt*1.4);if(dim>.9&&once('south'))G.hint('The lantern has gone out. It will not burn here.',6500)}else dim=Math.max(0,dim-dt*.8)}else if(d<19&&G.playing&&!fighting)G.last()}
let dim=0;
// ---- every step
function step(dt){t+=dt;shake=Math.max(0,shake-dt*6);if(G.mode!=='intro'&&G.mode!=='end'){for(const P of WARDS)ward(P,dt);roam(dt);south(dt)}
  const a=A();if(G.playing&&G.mode!=='intro'&&G.mode!=='end'){for(const L_ of[BASK,DROP])for(let i=L_.length;i--;){const o=L_[i];if(L_===BASK&&q.got.includes(o.i))continue;if(hyp(o.x-a.x,o.y-a.y)<(G.mode==='land'?1.7:2.9)&&/row|land/.test(G.mode)){if(L_===BASK)q.got.push(o.i);else L_.splice(i,1);Bag.add(o.k);Snd.find();burst(o.x,o.y,o.z,8,1.5);G.hint(Bag.name(o.k)+'. '+Bag.about(o.k));G.save()}}
    coilT-=dt*(G.night>.6?1.6:1);if(coilT<0){coilT=80+Math.random()*60;if(!q.rest&&G.mode==='row')pass()}
    /* the flame leans */tell_-=dt;const g=goal();if(tell_<0&&g&&G.mode==='row'&&!Battle.on){tell_=q.told.toro?9:5.5;const d=hyp(g[0]-B.x,g[1]-B.y);if(d>16){const u=Math.atan2(g[1]-B.y,g[0]-B.x),x=B.x+Math.cos(B.a)*2.75,y=B.y+Math.sin(B.a)*2.75;send(x,y,SURF+1.1,[x+Math.cos(u)*11,y+Math.sin(u)*11,SURF+2],13,1.7)}}}
  for(let i=fly.length;i--;){const o=fly[i];if(o.to){o.d+=dt;if(o.d<0)continue;const u=Math.min(1,o.d/o.s),e=ease(u);o.x=o.x0+(o.to[0]-o.x0)*e+Math.sin(u*9+o.w)*.5*Math.sin(u*Math.PI);o.y=o.y0+(o.to[1]-o.y0)*e+Math.cos(u*7+o.w)*.5*Math.sin(u*Math.PI);o.z=o.z0+(o.to[2]-o.z0)*e+Math.sin(u*Math.PI)*o.up;if(u>=1)fly.splice(i,1)}else{o.l-=dt;o.vz-=o.g*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;if(o.l<0||o.z<12)fly.splice(i,1)}}if(fly.length>420)fly.splice(0,fly.length-420);
  if(coil){coil.t+=dt;if(coil.t>coil.T)coil=null;else if(coil.t>1&&coil.t<coil.T-2)shake=Math.max(shake,1.1)}
  for(const c of CAUGHT)if(c.free&&c.t<30){c.t+=dt;if(c.k==='heron'){const u=c.t/6;c.z=high(c.x0,c.y0)+u*9;c.a=.2;c.x=c.x0+u*u*40;c.y=c.y0-u*6}else if(c.t>.7){c.a=c.a+wrap(-1.2-c.a)*dt*3;c.x+=Math.cos(c.a)*4.5*dt;c.y+=Math.sin(c.a)*4.5*dt;c.z+=((cell(c.x,c.y)>0?high(c.x,c.y):10.5)-c.z)*dt*6}}}
// ---- what it puts into the picture
const see=(o,R)=>{const[x,y]=G.cam;return Math.abs(o.x-x)<R&&Math.abs(o.y-y)<R};
function draw(R){const n=voices();for(const P of WARDS){for(const o of P.toro)if(see(o,R)){top.push({k:'toro',x:o.x,y:o.y,z:SURF+1.2,f:o.lit?1:0,a:0,s:o.y});if(o.lit||o.warm>.1)lights.push({x:o.x,y:o.y-.2,z:SURF,r:(o.lit?4.6:2.5*o.warm)+.15*Math.sin(t*6+o.x)});if(o.lit&&Math.random()<.16)sparks.push({x:o.x+rnd(.2),y:o.y-.4,z:SURF+2,b:.8})}
    const s=P.s;if(!P.free&&s.st!=='sleep'&&see(s,R))ghost(s.x,s.y,s.st==='flee'?7:(t*7|0)%6,s.k,P)}
  for(const o of ROAM)if(see(o,R))ghost(o.x,o.y,o.heat>.2?6+(o.heat>1?1:0):(o.p*7|0)%6,o.k);
  for(const o of STONES)if(see(o,R)){top.push({k:'stele',x:o.x,y:o.y,z:high(o.x,o.y)+.85,f:o.i,a:0,s:o.y});if(!q.seen.includes(o.i)&&(t*.6+o.i)%3<.3)sparks.push({x:o.x+.4,y:o.y,z:high(o.x,o.y)+2.6,b:.9})}
  for(const c of CAUGHT)if(see(c,R+8)&&c.t>0&&(c.t<9||!c.free)){const j=c.w>0?Math.sin(c.w*50)*.1:0;if(c.free&&c.k==='heron')air.push({k:'heron',x:c.x,y:c.y,z:c.z,a:c.a,f:8+(t*9|0)%4});else{top.push({k:c.k,x:c.x+j,y:c.y,z:c.z+.5,a:c.a,f:c.free?(t*9|0)%(c.k==='frog'?8:6):0,s:c.y});if(!c.free)top.push({k:'net',x:c.x+j,y:c.y-.05,z:c.z+.45,a:0,f:Math.min(2,c.hits),s:c.y-.05})}}
  for(const o of[...BASK.filter(o=>!q.got.includes(o.i)),...DROP])if(see(o,R)){const wet=o.z<SURF+.3;top.push({k:'basket',x:o.x,y:o.y+(wet?Math.sin(t*1.8+o.x)*.08:0),z:o.z,f:0,a:0,s:o.y});if((t+o.x)%2.6<.2)sparks.push({x:o.x+.2,y:o.y+.2,z:o.z+.7,b:1})}
  if(G.mode==='land')top.push({k:'walk',x:F.x,y:F.y,z:F.z+.95,a:F.a,f:F.f,s:F.y});
  /* the stones that are awake can be seen from the boat */if(!S.song)D.song.forEach(([x,y,z],i)=>{if(i<n&&see({x,y},R)){lights.push({x,y,z,r:3+.5*Math.sin(t*2+i)});for(let k=0;k<3;k++)sparks.push({x:x+.3*Math.sin(t*2+k*2),y,z:SURF+((t*.8+k*.7+i)%2.2),b:.5})}});
  if(S.song&&!q.light&&see({x:DOOR[0],y:DOOR[1]},R))lights.push({x:DOOR[0],y:DOOR[1]-.6,z:15,r:3.4+.2*Math.sin(t*3)});
  if(q.light&&!q.rest){const a=A();lights.unshift({x:a.x,y:a.y,z:G.mode==='row'?SURF:F.z,r:8.5+.3*Math.sin(t*2.3)});for(let i=0;i<2;i++)sparks.push({x:a.x-.9+rnd(.25),y:a.y+rnd(.25),z:(G.mode==='row'?SURF:F.z)+.8+Math.random()*1.4,b:.7})}
  for(const o of fly)if(!(o.d<0)&&see(o,R+6))sparks.push({x:o.x,y:o.y,z:o.z,b:o.to?1-.5*Math.abs(o.d/o.s-.5):Math.min(1,o.l)})}
function ghost(x,y,f,k,P){const dryland=cell(x,y)>0,z=(dryland?high(x,y):SURF)+.55;top.push({k:'shade',x,y,z:z-(1-Math.min(1,k))*1.4,f,a:0,s:y});if(k>1.3)for(const e of[-.7,.7])top.push({k:'shade',x:x+e*1.5,y:y+.5,z:z-.2,f:(f+2)%6,a:0,s:y+.5});if(!dryland)for(let i=0;i<2;i++){const a=Math.random()*TAU;foam.push({x:x+Math.cos(a)*1.4*k,y:y+Math.sin(a)*1.1*k,vx:Math.cos(a)*.5,vy:Math.sin(a)*.4,l:.3+Math.random()*.4,r:1,c:i?0:1})}}
/* and the dark itself, over the picture */
function dark(w,h){const[vx,vy]=G.corner,SC=13,SIN=.8988,COS=.4384,H=[],scr=(x,y,z=SURF)=>{const[a,b]=W.wp(x,y,z);return[a-vx,b-vy]},hole=(x,y,z,r,k=1)=>{const[a,b]=scr(x,y,z);if(a>-r&&b>-r&&a<w+r&&b<h+r)H.push([a,b,r,k])};
  const lit=D.lamps;for(let i=0;i<lit.length;i++)if(D.lit[i])hole(lit[i][0],lit[i][1],Math.max(SURF,lit[i][2]),58);
  for(const P of WARDS)for(const o of P.toro)if(o.lit)hole(o.x,o.y,SURF+1,92);const a=A(),me=G.mode==='row'||G.mode==='intro'||G.mode==='end';const r=(q.light&&!q.rest?190:104)*(1-.72*dim)+3*Math.sin(t*5);hole(a.x,a.y,me?SURF:a.z,r,G.mode==='swim'?.8:1);if(S.song)hole(DOOR[0],DOOR[1],15,110);
  for(const[x,y,z]of D.song.slice(0,S.song?4:voices()))hole(x,y,SURF,60,.8);
  const U=WARDS.filter(P=>!P.free).map(P=>({P,x:P.x,y:P.y,r:P.r+5,k:.98-.1*P.toro.filter(o=>o.lit).length})),n=q.rest?0:G.night*(q.light?.62:.40),hr=q.rest?0:q.light?70:50,C=[];const mist_=G.fade;
  if(coil){const u=coil.t/coil.T,len=46;for(let i=0;i<26;i++){const s=(u*1.7-.35)*len*1.5-i*1.9,x=coil.x+Math.cos(coil.a)*(s-len*.2)-Math.sin(coil.a)*Math.sin(s*.16+coil.t*.5)*7,y=coil.y+Math.sin(coil.a)*(s-len*.2)+Math.cos(coil.a)*Math.sin(s*.16+coil.t*.5)*7,p=scr(x,y,8);C.push([p[0],p[1],(i===0?36:i===1?42:40*(1-i/30))*Math.min(1,coil.t,coil.T-coil.t)+1])}}
  const px=(i,j)=>[(i+vx-D.W/2)/SC,(-(j+vy-D.H/2)/SC-SURF*COS)/SIN];
  return{thick:(i,j)=>{const[x,y]=px(i,j);let v=n;for(const o of U){const d=hyp(x-o.x,y-o.y);if(d<o.r+13)v=Math.max(v,o.k*ease((o.r+13-d)/13))}if(hr){const d=hyp(x-HAND[0],y-HAND[1]);if(d<hr+18)v=Math.max(v,ease((hr+18-d)/18))}return v*(1-mist_)},holes:H,coil:C}}
return{WARDS,STONES,CAUGHT,BASK,ROAM,q,goal,start,step,draw,dark,pass,church,voices,cell,high,dry,DOOR,HAND,
  get shake(){return shake},get hop(){return hop},land,ashore,shore,freed,onLand,
  label(){if(G.mode==='land'){if(hop)return'';if(held())return'Cut';if(atDoor())return'Go in';if(stone())return'Look';if(atBoat())return'Back in the boat';return''}return null},
  act(){if(hop||fighting)return true;if(G.mode!=='land')return false;const c=held();if(c){cut(c);return true}if(atDoor()){if(tale()===1)G.hint('Somebody is calling him from the water.',5200);else G.temple();return true}const o=stone();if(o){if(!q.seen.includes(o.i)){q.seen.push(o.i);G.save()}G.look(o.i);return true}if(atBoat())aboard();return true},
  turtle(){if(q.turtle)return;q.turtle=1;const n=voices()-1;setTimeout(()=>{send(B.x,B.y,SURF+1,D.song[n],90,4);Snd.hum(n);G.hint(['A stone beside the church has begun to hum.','Two of them now.','Three.','All four.'][n],6500)},2600);G.save()},
  tale,told(){q.told.tale=1;G.save()},bless(){q.light=1;S.q=q;dim=0;ROAM.length=0;G.save()},peace(){q.rest=1;ROAM.length=0;coil=null;for(const P of WARDS){P.free=true;P.toro.forEach(o=>o.lit=true)}G.save()},calm(v){calm=v},get fighting(){return fighting}}}
