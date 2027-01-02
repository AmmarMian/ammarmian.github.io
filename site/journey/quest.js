/* The journey. Where the dark lies, what moves in it, who is caught in it, and what becomes of that. game.js gives the hands and the eyes (G), this gives the reasons.
   Three places are held by the dark. In each five stone lanterns stand in the water, and what wakes them lies on the bottom (depths.js). When all five burn, what lives there has nowhere left to go, and comes for him.
   Each place set free, and the old turtle, wake one of the four stones round the church. Then the song, the door, the window; then the south. */
function Quest(G){
const {S,F,B,W,D,Snd,top,sw,air,sparks,lights,foam,rip,bub}=G,TAU=Math.PI*2,SURF=13,clamp=(v,a,b)=>v<a?a:v>b?b:v,ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)},wrap=a=>a-TAU*Math.round(a/TAU),hyp=Math.hypot,rnd=(a=1)=>(Math.random()*2-1)*a;
const q=S.q=Object.assign({wards:[],lit:[],free:[],seen:[],got:[],turtle:0,light:0,rest:0,told:{},lamp:1,flame:1,camps:[],trees:[],turned:{},urns:[],heart:0,lung:0,given:[]},S.q);
const HAND=[26,-108],DOOR=[-139,3.2];
const WARDS=[
 {id:'library',x:-64,y:4,r:21,form:'ink',gift:'mirror',who:'owl'},
 {id:'glass',x:-22,y:98,r:25,form:'palm',gift:'jar',who:'mole'},
 {id:'low',x:136,y:6,r:31,form:'mask',gift:'bell',who:'turt'}];
for(const P of WARDS)P.free=q.wards.includes(P.id);
// ---- the land. rows of heights, a character each, half a unit apart
const L=G.land,cell=(x,y)=>{const i=Math.floor((x-L.x0)*2),j=Math.floor((y-L.y0)*2);return i<0||j<0||i>=L.w||j>=L.h?0:L.rows[j].charCodeAt(i)-40},high=(x,y)=>12.9+(Math.max(1,cell(x,y))-1)/8,dry=(x,y)=>cell(x,y)>0&&!SOLID.some(o=>hyp(o[0]-x,o[1]-y)<o[2]);
/* nothing hangs over this ground: what stands here can be seen */
const sky=(x,y)=>{const i=Math.floor((x-L.x0)*2),j=Math.floor((y-L.y0)*2);return !!L.open[j]&&L.open[j][i]==='1'},bare=(x,y,r=1)=>sky(x,y)&&sky(x+r,y)&&sky(x-r,y)&&sky(x,y+r*.8)&&sky(x,y-r*.8)&&cell(x+r,y)>0&&cell(x-r,y)>0&&cell(x,y+r)>0&&cell(x,y-r)>0;
const site=(x,y,r=1,T=[])=>{for(let n=0;n<1600;n++){const a=n*2.4,m=n*.022,u=x+Math.cos(a)*m,v=y+Math.sin(a)*m;if(bare(u,v,r)&&!SOLID.some(o=>hyp(o[0]-u,o[1]-v)<2.8+r)&&!T.some(o=>hyp(o.x-u,o.y-v)<6))return[u,v]}return null};
const STONES=[[-103,64,0],[-163,103,1],[-148.5,1.2,2],[-63.5,52,3],[-139,-59,4],[-106,-84,5]].map(([x,y,i])=>({x,y,i})),SOLID=STONES.map(o=>[o.x,o.y,.9]);
for(const o of STONES){for(let n=0;n<400&&!(cell(o.x,o.y)>0&&cell(o.x+1,o.y)>0&&cell(o.x-1,o.y)>0&&cell(o.x,o.y-1.2)>0);n++){const a=n*2.4,r=n*.03;o.x+=Math.cos(a)*r;o.y+=Math.sin(a)*r}}SOLID.forEach((s,i)=>{s[0]=STONES[i].x;s[1]=STONES[i].y});
const onLand=(x,y)=>{let b=[x,y];for(let n=0;n<700&&!(cell(...b)>0&&cell(b[0]+1,b[1])>0&&cell(b[0]-1,b[1])>0&&!SOLID.some(s=>hyp(s[0]-b[0],s[1]-b[1])<2.4));n++)b=[x+Math.cos(n*2.4)*n*.04,y+Math.sin(n*2.4)*n*.04];return b};
/* who is caught on land. The five under the water are in words.js */
const CAUGHT=[['otter',-112,78],['heron',-172,92],['frog',-145,-64],['otter',-110,-99]].map(([k,x,y],i)=>{const[a,b]=site(x,y,1.2)||onLand(x,y);return{k,x:a,y:b,z:high(a,b),i,hits:0,free:q.free.includes(i),t:99,a:-1.4+i}});
/* baskets: on the water and on the islands */
const BASK=[['persimmon',-113,91],['willow',-98,98],['ginger',-125,57],['persimmon',-168,110],['wrack',-90,52],['poppy',-143,-58],['persimmon',-112,-90],['willow',-63,47],['persimmon',-46,14],['ginger',-40,72],['wrack',4,84],['persimmon',20,64],['poppy',56,22],['willow',96,-6],['persimmon',108,30],['ginger',150,34],['persimmon',20,-46],['willow',-38,-40],['ginger',-80,-52],['persimmon',-106,-24],['poppy',-150,18],['persimmon',-130,-16],['persimmon',4,-82],['willow',44,-86]].map(([k,x,y],i)=>{const b=onLand(x,y);return{k,i,x:b[0],y:b[1],z:high(...b)+.5,ok:cell(...b)>0}}).filter(o=>o.ok);
/* persimmons are on their trees. A tree that was picked bears again when he has slept */
const TREES=[];for(const o of BASK)if(o.k==='persimmon'){const p=site(o.x,o.y,.8,TREES);if(p){o.x=p[0];o.y=p[1];o.z=high(...p)+.5;TREES.push(o);SOLID.push([o.x,o.y,.55])}}for(let i=BASK.length;i--;)if(BASK[i].k==='persimmon')BASK.splice(i,1);
/* all the ground that can be walked to from a place */
const walkable=(x,y,max=26)=>{const k=(a,b)=>a+','+b,X=Math.round(x*2),Y=Math.round(y*2),Q_=[[X,Y]],seen=new Set([k(X,Y)]),out=[];while(Q_.length&&out.length<6000){const[a,b]=Q_.shift();out.push([a/2,b/2]);for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=a+i,v=b+j;if(seen.has(k(u,v))||hyp(u/2-x,v/2-y)>max)continue;seen.add(k(u,v));if(cell(u/2,v/2)>0&&Math.abs(high(u/2,v/2)-high(a/2,b/2))<.9)Q_.push([u,v])}}return out};
/* ---- camps: a ring of stones with nobody's fire in it. Lit, it stays lit; there he can sleep until the light changes, and from there he sees what lies next.
   On three of the islands the fire can be sent on, from mirror to mirror, to an urn that wants it */
const CAMPS=[[-112,86],[-150,-60],[-116,-24],[-46,20],[-104,-92],[-20,112],[-166,96],[-120,40]].map(([x,y],i)=>{const p=site(x,y,1.6,CAUGHT);return p&&{i,x:p[0],y:p[1],z:high(...p),posts:[],urn:null}}).filter(Boolean).filter((c,i,A)=>!A.slice(0,i).some(o=>hyp(o.x-c.x,o.y-c.y)<14));
const STEP=TAU/16,head=(a,b)=>Math.round(wrap(Math.atan2(b.y-a.y,b.x-a.x))/STEP)*STEP,true_=(a,b)=>Math.abs(wrap(Math.atan2(b.y-a.y,b.x-a.x)-head(a,b)))<.05;
const free_=(x,y,L)=>!CAUGHT.some(o=>hyp(o.x-x,o.y-y)<4.8)&&!L.some(o=>hyp(o.x-x,o.y-y)<2.6)&&!SOLID.some(o=>hyp(o[0]-x,o[1]-y)<2);
{let n=0;for(const C of CAMPS){SOLID.push([C.x,C.y,.95]);if(n>2)continue;const G_=walkable(C.x+1.5,C.y,24).filter(([x,y])=>bare(x,y,.8));if(G_.length<120)continue;const L=[C];let at=C,bad=0;
  for(let k=0;k<3;k++){const want=k?7:5,P=G_.filter(([x,y])=>{const d=hyp(x-at.x,y-at.y);return d>want-1.5&&d<want+5&&free_(x,y,L)&&(k===0||true_(at,{x,y}))});if(!P.length){bad=1;break}const p=P.reduce((b,p)=>{const s=L.reduce((m,o)=>Math.min(m,hyp(o.x-p[0],o.y-p[1])),99);return s>b[1]?[p,s]:b},[P[0],0])[0];const o={x:p[0],y:p[1],z:high(...p),id:C.i+'.'+k};L.push(o);at=o}
  if(bad)continue;n++;C.posts=[L[1],L[2]];C.urn=L[3];C.posts.forEach((o,k)=>{o.a=q.turned[o.id]??((Math.round(head(o,L[k+2])/STEP)+5+k*4+C.i)%16)});for(const o of L.slice(1))SOLID.push([o.x,o.y,.7])}}
/* where the fire goes: from post to post as they are turned, and into the urn */
const beam=C=>{const out=[];if(!q.camps.includes(C.i)||!C.urn)return out;let o=C.posts[0],a=C,n=0;out.push([a,o,1]);o.on=1;C.posts[1].on=0;for(;n<3;n++){const u=o.a*STEP,to=[...C.posts,C.urn].filter(p=>p!==o).map(p=>({p,d:hyp(p.x-o.x,p.y-o.y),e:Math.abs(wrap(Math.atan2(p.y-o.y,p.x-o.x)-u))})).filter(p=>p.e<.14&&p.d<30).sort((a,b)=>a.d-b.d)[0];if(!to){out.push([o,{x:o.x+Math.cos(u)*13,y:o.y+Math.sin(u)*13,z:o.z},0]);break}out.push([o,to.p,1]);if(to.p===C.urn){C.full=1;break}if(to.p.on)break;to.p.on=1;o=to.p}return out};
/* the first net lay where he arrives: it hangs farther off now */
{const n=NETS[0],b=G.safe(-158,70);n[1]=b[0];n[2]=b[1];n[3]=Math.max(-2,W.floor(b[0],b[1],10))+.6}
// ---- the lanterns of a place: as far from each other as they can be, where a boat can come
for(const P of WARDS){const C=[];for(let a=0;a<46;a++)for(let r=3;r<=P.r;r+=2){const t=a*2.39+r,x=P.x+Math.cos(t)*r,y=P.y+Math.sin(t)*r,c=W.clear(x,y);if(c>1.05&&G.main(x,y))C.push([x,y,c])}
  const pick=[];for(let n=0;n<5&&C.length;n++){let b=C[0],m=-1;for(const c of C){const d=(c[2]>1.9?-3:0)+(pick.length?Math.min(...pick.map(p=>hyp(p[0]-c[0],p[1]-c[1]))):hyp(c[0]-P.x,c[1]-P.y));if(d>m){m=d;b=c}}pick.push(b)}
  P.toro=pick.map(([x,y,c])=>{const[a,b]=W.slope(x,y),k=c<1.9?.55:0;return{x:x-a*k,y:y-b*k,lit:P.free,warm:0}});P.lamps=D.lamps.map((l,i)=>i).filter(i=>hyp(D.lamps[i][0]-P.x,D.lamps[i][1]-P.y)<P.r+6);P.s={x:P.x,y:P.y,st:'sleep',t:0,k:1,hp:null}}
const deep=P=>P.id==='low'?1:.42+.58*clamp(G.night*1.4,0,1);
const wardAt=(x,y)=>WARDS.find(P=>hyp(P.x-x,P.y-y)<P.r+8),mine=(P,n)=>P.lamps.filter(i=>{let b=0,m=1e9;P.toro.forEach((o,j)=>{const d=hyp(D.lamps[i][0]-o.x,D.lamps[i][1]-o.y);if(d<m){m=d;b=j}});return b===n});
/* before he comes, a lamp is burning here and there, and none near the three places, the church or the south */
const start=()=>{D.lamps.forEach((l,i)=>{if(i===G.LAST)return;const far=!WARDS.some(P=>hyp(l[0]-P.x,l[1]-P.y)<P.r+10)&&hyp(l[0]+139,l[1]-18)>30&&l[1]>-74,h=Math.sin(i*12.9898)*43758.5453;if(far&&(h-Math.floor(h)<.34||l[2]>14)||q.lit.includes(i))G.light(i)});for(const P of WARDS)if(P.free)P.lamps.forEach(G.light);if(S.song)church(true)};
const church=now=>D.lamps.map((l,i)=>[hyp(l[0]+139,l[1]-10),i]).filter(a=>a[0]<46).sort((a,b)=>a[0]-b[0]).forEach(([,i],n)=>now?G.light(i):setTimeout(()=>G.light(i),900+n*260));
/* one thing at a time. 0: the boat, those who live here, and the first of the three places. 1: night, what comes in it, a fire to sleep by. 2: those caught in nets, the baskets. What is not open yet is not there to be seen, or heard */
const open_=()=>q.light||q.rest?3:WARDS.filter(P=>P.free).length;
const voices=()=>WARDS.filter(P=>P.free).length+(q.turtle?1:0),A=()=>G.mode==='row'||G.mode==='intro'||G.mode==='end'||G.mode==='inhale'?B:F;
const once=(k,s,ms)=>{if(q.told[k])return false;q.told[k]=1;s&&G.hint(s,ms);return true};
const burst=(x,y,z,n,v=3)=>{for(let i=0;i<n;i++)fly.push({x,y,z,vx:rnd(v),vy:rnd(v),vz:1+Math.random()*v,l:.8+Math.random()*1.2,g:3})};
const fly=[];   // sparks that are on their way: loose ones, and those that know where they go
const send=(x,y,z,to,n=60,s=3.4)=>{for(let i=0;i<n;i++)fly.push({x:x+rnd(.6),y:y+rnd(.6),z:z+rnd(.5),x0:x,y0:y,z0:z,to,d:-i*.03,s:s+rnd(.3),w:rnd(5),up:5+Math.random()*4,l:9})};
let t=0,tell_=7,coil=null,coilT=70,shake=0;
/* 0: not all of them are quiet yet; 1: the old diver has something to say; 2: it has been said */
const tale=()=>voices()<4?0:q.told.tale||q.light?2:1;
// ---- a place is free
function freed(P){if(q.wards.length===0)G.soon();P.free=true;P.s.st='gone';q.wards.push(P.id);P.toro.forEach(o=>{if(!o.lit){o.lit=true}});P.lamps.map(i=>[hyp(D.lamps[i][0]-B.x,D.lamps[i][1]-B.y),i]).sort((a,b)=>a[0]-b[0]).forEach(([,i],n)=>setTimeout(()=>G.light(i),400+n*90));G.save();
  const n=voices()-1;setTimeout(()=>{send(B.x,B.y,SURF+2,D.song[n],90,5);Snd.hum(n);if(n===3)setTimeout(()=>{G.call()},7600)},3600);setTimeout(()=>pass(),9500)}
/* what lies under everything turns over in its sleep */
function pass(x=A().x,y=A().y,long=9){if(coil||G.mode==='end')return;const a=Math.random()*TAU;coil={x,y,a,t:0,T:long};Snd.low()}
// ---- what lives in a place
async function face(kind,form,place,o={}){if(Battle.on||fighting)return null;fighting=1;G.pause(true);Snd.tense(0);Snd.fight(form==='king'?4:1);const had=Bag.keep(),r=await Battle.start({Snd,kind,form,place,zone:o.zone,gift:o.gift,hp:o.hp,hand:G.hand(),hearts:q.heart,taught:!!S.taught});S.taught=1;if(r.how==='lost'&&form==='king'){/* what he used up is his again, for the next time */Bag.back(had);ROAM.length=0;await G.fell(q.kept);fighting=0;return r}fighting=0;Snd.fight(0);G.pause(false);G.save();return r}
let fighting=0;
function ward(P,dt){const s=P.s,near=hyp(B.x-P.x,B.y-P.y)<P.r+13&&G.mode==='row';s.t+=dt;if(P.free)return;
  if(near&&s.st!=='corner'&&!film){if(dive.done(P)){s.st='corner';s.t=0;s.x=P.x;s.y=P.y;Snd.low()}else if(s.st==='sleep'&&P.id!=='low'&&dive.now(P)){s.st='go';s.t=0;s.x=P.x;s.y=P.y;Snd.low();pass(P.x,P.y,7)}}
  if(s.st==='sleep')return;const d=hyp(B.x-s.x,B.y-s.y),to=(x,y,v)=>{const a=x-s.x,b=y-s.y,m=hyp(a,b)||1,k=Math.min(m,v*dt);s.x+=a/m*k;s.y+=b/m*k;return m};
  if(!near){if(G.mode==='row')s.st='sleep';return}
  if(s.st==='corner'){/* every way is lit */s.k+=(1.7-s.k)*dt*2;if(s.t>.9&&to(B.x,B.y,4+s.t*2)<2.4)meet_(P);return}
  s.k+=(1-s.k)*dt*3;if(d<10&&lit_()&&s.st!=='flee'){s.st='flee';s.t=0;burst(s.x,s.y,SURF+1,14,2)}else if(s.st==='go'&&d<2.4&&!lit_()){meet_(P);return}
  if(s.st==='flee'){const a=Math.atan2(s.y-B.y,s.x-B.x)+.5*Math.sin(s.t*5);s.x+=Math.cos(a)*6.5*dt;s.y+=Math.sin(a)*6.5*dt;const m=hyp(s.x-P.x,s.y-P.y);if(m>P.r+4){s.x=P.x+(s.x-P.x)/m*(P.r+4);s.y=P.y+(s.y-P.y)/m*(P.r+4)}if(s.t>1.5&&d>7){s.st='go';s.t=0}return}
  {const a=t*.35;to(P.x+Math.cos(a)*(P.r*.6),P.y+Math.sin(a)*(P.r*.5),2.3)}}
async function meet_(P){const r=await face('shade',P.form,'boat',{zone:P.id,gift:P.gift,hp:Math.max(8,Math.min(P.s.hp||20,P.toro.every(o=>o.lit)?16:20))});if(!r)return;if(r.how==='won')freed(P);else{P.s.hp=Math.max(6,r.hp);P.s.st='go';P.s.t=0;P.s.x=P.x;P.s.y=P.y;const b=G.safe(P.x+(B.x-P.x)*1.2,P.y+(B.y-P.y)*1.2);B.x=b[0];B.y=b[1];B.v=0;calm=9}}
/* whose ruins are in sight */
const NEAR=[['library',-65,3],['library',1,58],['glass',-26,104],['glass',-61,-62],['low',140,2],['low',72,-1],['marsh',-139,16]],near_=(x,y)=>{const n=NEAR.map(([k,a,b])=>[hyp(a-x,b-y),k]).sort((a,b)=>a[0]-b[0])[0];return n[0]<60?n[1]:undefined};
/* ---- his own lantern. He can shut it. Open, it keeps them at the edge of its light, but they drink from it; empty, it goes out by itself. Any lamp or fire fills it again */
/* his lantern. It always gives him a little light. Held up it gives a great deal: what comes near burns, and a dead lamp takes the flame. It does not last, and a lamp, a fire or the day gives it back */
let up=0,up_=0;const lit_=()=>!!up&&q.flame>0&&dim<.5,lampAt=()=>G.mode==='land'?[F.x,F.y]:[B.x+Math.cos(B.a)*2.75,B.y+Math.sin(B.a)*2.75];let drink=0;
function raise(v){if(!v){if(up){up=0;Snd.shut()}return}if(up||film||fighting||q.light||G.mode!=='row'&&G.mode!=='land')return;if(q.flame<.06){Snd.snuff();return}up=1;q.told.raised=1;Snd.flame();Snd.swing&&Snd.swing(true)}
/* a dead lamp he could give the flame to */
const deadLamp=a=>{let b=-1,m=6;D.lamps.forEach((l,i)=>{if(D.lit[i]||i===G.LAST||l[1]<-74||hyp(l[0]+139,l[1]-18)<30&&!S.song||WARDS.some(P=>!P.free&&P.lamps.includes(i)))return;const d=hyp(l[0]-a.x,l[1]-a.y);if(d<m){m=d;b=i}});return b};
/* something here asks for the light */
const asks=()=>{if(film||fighting||q.light||G.mode!=='row'&&G.mode!=='land'||!G.playing)return 0;const a=A();if(EYES.some(o=>o.k>.5)||ROAM.some(o=>o.k>.4&&hyp(o.x-a.x,o.y-a.y)<14)||WARDS.some(P=>!P.free&&(P.s.st==='go'&&hyp(P.s.x-a.x,P.s.y-a.y)<12||P.id==='low'&&q.told.see_low&&P.toro.some(o=>!o.lit&&hyp(o.x-a.x,o.y-a.y)<<7))))return 2;return G.night>.45&&deadLamp(a)>=0?1:0};
let charge=0,chargeI=-1,askT=0;
function flame(dt){const a=A();up_+=((lit_()?1:0)-up_)*Math.min(1,dt*6);if(q.light){q.flame=1;return}if(G.mode!=='row'&&G.mode!=='land')up=0;
  if(up){if(!WARDS.some(P=>P.id==='low'&&!P.free&&P.toro.some(o=>hyp(o.x-A().x,o.y-A().y)<8.5)))q.flame=Math.max(0,q.flame-dt/6.5);if(Math.random()<dt*26){const u=lampAt();fly.push({x:u[0]+rnd(.5),y:u[1]+rnd(.5),z:(G.mode==='land'?F.z:SURF)+1.6,vx:rnd(5),vy:rnd(5),vz:1+Math.random()*2,l:.5+Math.random()*.6,g:1})}
    const i=deadLamp(a);if(i!==chargeI){chargeI=i;charge=0}if(i>=0&&(charge+=dt)>.75){const l=D.lamps[i];charge=0;chargeI=-1;G.light(i);if(!q.lit.includes(i))q.lit.push(i);burst(l[0],l[1],Math.max(SURF,l[2])+1,30,3);Snd.glow&&Snd.glow();q.flame=Math.min(1,q.flame+.25);G.save()}
    if(q.flame<=0){up=0;Snd.snuff()}}
  else{const near=G.dark(a.x,a.y)<6||CAMPS.some(c=>q.camps.includes(c.i)&&hyp(c.x-a.x,c.y-a.y)<6)||G.night<.3;q.flame=Math.min(1,q.flame+dt*(near?.6:.04))}
  askT-=dt;if(!q.told.raised&&askT<0&&asks()){askT=16;G.hint({touch:'Hold the lantern sign to raise it.',pad:'Hold L1 to raise the lantern.'}[G.hand()]||'Hold L to raise the lantern.',7000)}}
/* ---- short scenes: the bands close, he can only watch. c: where the eye goes */
let film=null;const scene=(T,step,done)=>{film={t:0,T,step,done,c:null,f:{}};G.cine(true);G.still()};
const at_=(k,s)=>film.t>=s&&!film.f[k]&&(film.f[k]=1);
function films(dt){if(!film)return;const f=film;f.t+=dt;f.step(f,dt);if(f.t>=f.T&&film===f){film=null;G.cine(false);f.done&&f.done()}}
/* a place seen for the first time: the eye leaves the boat, goes slowly over it, and comes back. Not when something is after him; the three held places have a scene of their own */
const greet=P=>{if(film||fighting||G.mode!=='row'||ROAM.some(o=>hyp(o.x-B.x,o.y-B.y)<22)||WARDS.some(w=>!w.free&&w.s.st==='corner'))return false;up=0;const a=Math.atan2(P.y-B.y,P.x-B.x),r=Math.min(7,P.r*.25),T=7;q.told['zone_'+P.id]=1;scene(T,f=>{const u=f.t/T;f.zone=f.c=[P.x+Math.cos(a)*r*(u*2-1),P.y+Math.sin(a)*r*(u*2-1)];f.u=f.t<T-1.9?f.t/2.1:1-(f.t-T+1.9)/1.9;G.wide(ease(f.u))},()=>{G.wide(0);G.greeted();G.save()});return true};
const eye=()=>{if(!film||!film.c)return null;const a=A(),u=ease(film.u??1);return[a.x+(film.c[0]-a.x)*u,a.y+(film.c[1]-a.y)*u]};
/* the first time: the lamps go out one after the other, each nearer than the last */
function first(o){q.told.first=1;const L=D.lamps.map((l,i)=>[hyp(l[0]-B.x,l[1]-B.y),i]).filter(([d,i])=>D.lit[i]&&d<46).sort((a,b)=>b[0]-a[0]).slice(-5),S_=[B.x,B.y];let b=null;let m_=0;for(let i=0;i<60;i++){const u=i*2.4,d=7+i%4,x=S_[0]+Math.cos(u)*d,y=S_[1]+Math.sin(u)*d*.8,c=Math.min(3.2,W.clear(x,y),W.clear(x,y+1.5)+.6);if(c>m_){m_=c;b=[x,y]}}b=b||[B.x+8,B.y];o.x=b[0];o.y=b[1];o.k=0;o.stay=1;Snd.still(1);
  scene(10.5,(f,dt)=>{f.c=b;f.u=f.t<4.6?0:f.t<8?(f.t-4.6)/1.4:1-(f.t-8)/1;o.x=b[0];o.y=b[1];L.forEach(([,i],n)=>{if(at_('l'+n,.9+n*.62)){G.douse(i);Snd.snuff()}});if(at_('low',4.1)){Snd.low();pass(b[0],b[1],8)}o.k=f.t<5.6?0:Math.min(1,o.k+dt*.55);if(at_('up',5.8)){Snd.hum(1,true);for(let i=0;i<22;i++)foam.push({x:b[0]+rnd(1.6),y:b[1]+rnd(1.2),vx:rnd(2),vy:rnd(2),l:.6+Math.random(),r:1,c:i%2})}if(at_('fl',8.2)){Snd.snuff();q.dip=1}},()=>{q.dip=0;Snd.still(0);const i=ROAM.indexOf(o);if(i>=0)ROAM.splice(i,1);L.forEach(([,i])=>q.back=(q.back||[]).concat(i));clash(false,o.form).then(()=>{for(const i of q.back||[])G.light(i);q.back=null})})}
/* the first sight of a place that is held: it goes to the one light there, and the light goes */
function held_(P){q.told['see_'+P.id]=1;const s=P.s,T=P.toro.reduce((b,o)=>hyp(o.x-P.x,o.y-P.y)<hyp(b.x-P.x,b.y-P.y)?o:b);T.lit=true;mine(P,P.toro.indexOf(T)).forEach(G.light);s.x=T.x+6;s.y=T.y+2.5;s.st='shown';Snd.low();
  const o_=dive.first(P);scene(11.4,(f,dt)=>{/* and then to what is still awake, down there */const v=ease((f.t-5.9)/1.9);f.c=[T.x+1+(o_.x-T.x-1)*v,T.y+(o_.y-T.y)*v];f.u=f.t<9.6?f.t/1.6:1-(f.t-9.6)/1.6;if(at_('hm',7.6))Snd.hum(2);const u=ease((f.t-1.4)/2);s.x=T.x+6-5.6*u;s.y=T.y+2.5-3.3*u;if(f.t>3.2&&f.t<4.7&&Math.random()<dt*26)fly.push({x:T.x,y:T.y,z:SURF+2.2,x0:T.x,y0:T.y,z0:SURF+2.2,to:[s.x,s.y-.4,SURF+1],d:0,s:.45,w:rnd(2),up:.8,l:1});if(at_('out',4.7)){T.lit=false;mine(P,P.toro.indexOf(T)).forEach(G.douse);Snd.snuff()}},()=>{s.st='sleep';s.t=0;dive.light(P,1)})}
/* ---- the king. Twice he is seen from far off, and the others bow to him. Then, when the windows of the church are lit, he stands before its door with all of them, and there is no other way in */
const COURT=[];let seenT=25;
const lampsBy=(x,y,r)=>D.lamps.map((l,i)=>[hyp(l[0]-x,l[1]-y),i]).filter(([d,i])=>d<r&&D.lit[i]).sort((a,b)=>b[0]-a[0]).map(a=>a[1]);
const rise=(o,on,dt,v=.6)=>{o.k=clamp(o.k+(on?dt:-dt)*v,0,o.most||1)};
function sight(n){q.told['king'+n]=1;const C=n===2?G.safe(DOOR[0]+8,DOOR[1]-12):(()=>{let b=[B.x+15,B.y],m=-1;for(let i=0;i<48;i++){const a=i*2.4,d=14+i%5,x=B.x+Math.cos(a)*d,y=B.y+Math.sin(a)*d,c=Math.min(6,W.clear(x,y));if(c>m){m=c;b=[x,y]}}return b})(),L=lampsBy(C[0],C[1],34).slice(-9),K={x:C[0],y:C[1],k:0,form:'king',r:1};COURT.length=0;COURT.push(K);
  for(let i=0;i<5;i++){const a=-.3+i/4*(Math.PI+.6)+Math.PI,d=5.2;COURT.push({x:C[0]+Math.cos(a)*d,y:C[1]+Math.sin(a)*d*.8,k:0,form:LESS[(i*2+1)%6],most:.62})}Snd.still(1);Snd.wind(.8,1.5);
  scene(13.5,(f,dt)=>{f.c=C;f.u=f.t<11.6?f.t/2.4:1-(f.t-11.6)/1.9;L.forEach((i,j)=>{if(at_('l'+j,1.6+j*.34)){G.douse(i);Snd.snuff()}});rise(K,f.t>4.4&&f.t<10,dt,.42);if(at_('k',4.5)){Snd.low();shake=1.4}COURT.forEach((o,i)=>{if(i)rise(o,f.t>2.4+i*.3&&f.t<8.6+i*.22,dt,.7)});if(at_('go',10))pass(C[0],C[1],6)},()=>{COURT.length=0;Snd.still(0);Snd.wind(0,2);L.forEach((i,j)=>setTimeout(()=>G.light(i),300+j*160));calm=25;G.save()})}
const before=()=>S.song&&!q.king&&!q.light&&!q.rest;
function court(){const again=q.told.court;q.told.court=1;ROAM.length=0;up=0;G.stop();const me=A(),land=G.mode==='land',K0=land?[DOOR[0]+.5,DOOR[1]-1.5]:G.safe(DOOR[0]+4,DOOR[1]-9),dx=me.x-K0[0],dy=me.y-K0[1],m=hyp(dx,dy)||1,n=[-dy/m,dx/m],end=[me.x-dx/m*3.4,me.y-dy/m*3.4],K={x:K0[0],y:K0[1],k:0,form:'king'},L=lampsBy(me.x,me.y,48),T=again?6.5:17,rows=again?0:4;COURT.length=0;COURT.push(K);
  for(let i=0;i<rows;i++)for(const e of[-1,1])COURT.push({x:K0[0]+dx*(.06+i*.25)+n[0]*e*6.4,y:K0[1]+dy*(.06+i*.25)+n[1]*e*6.4,k:0,form:LESS[(i*2+(e>0))%6],i,most:.8});Snd.still(1);Snd.wind(1,1.2);
  const t1=again?.6:7.2,t2=again?2.6:10.4;
  scene(T,(f,dt)=>{const u=ease(clamp((f.t-t2)/(T-t2-.9),0,1));K.x=K0[0]+(end[0]-K0[0])*u;K.y=K0[1]+(end[1]-K0[1])*u;rise(K,f.t>t1,dt,.5);f.c=f.t<t1-.6?[K0[0]+dx*.4,K0[1]+dy*.4]:[K.x,K.y];f.u=Math.min(1,f.t/2);if(!again)G.wide(f.t<t1+1.6?ease(f.t/2.4):1-ease((f.t-t1-1.6)/2));
    L.forEach((i,j)=>{if(at_('l'+j,.8+j*(again?.05:Math.min(.4,5/L.length)))){G.douse(i);if(j<9)Snd.snuff()}});if(at_('k',t1)){Snd.low();shake=2.4;pass(K0[0],K0[1],9)}if(at_('k2',t2)){Snd.low();shake=1.2}
    for(const o of COURT)if(o!==K)rise(o,f.t>2.2+o.i*.75&&u<.12+o.i*.22+.1,dt,.8);if(at_('dip',T-1.3)){q.dip=1;Snd.snuff()}},async()=>{G.wide(0);COURT.length=0;q.dip=0;Snd.still(0);Snd.wind(0,1);const r=await clash(land,'king');if(r&&r.how==='won'){q.king=1;G.save()}[...L].reverse().forEach((i,j)=>setTimeout(()=>G.light(i),200+j*140))})}
function kingly(dt){if(film||fighting||!G.playing||G.show||G.mode!=='row'&&G.mode!=='land')return;const a=A();if(before()){if(hyp(a.x-DOOR[0],a.y-DOOR[1])<(G.mode==='land'?11:31)&&!hop)court();return}
  if(G.mode!=='row'||G.night<.8||q.light||q.rest||ROAM.length||wardAt(a.x,a.y)){seenT=Math.max(seenT,8);return}const n=q.told.king1?q.told.king2?0:2:1;if(!n||q.wards.length<n+1)return;if((seenT-=dt)<0){seenT=60;sight(n)}}
/* from a camp he looks at what comes next */
function outlook(C){const g=goal();if(!g)return;let m=hyp(g[0]-C.x,g[1]-C.y);const k=Math.min(1,62/m);scene(6.4,f=>{f.c=[C.x+(g[0]-C.x)*k,C.y+(g[1]-C.y)*k];f.u=f.t<4.4?f.t/2.6:1-(f.t-4.4)/1.9})}
function camp_(C){if(!q.camps.includes(C.i)){q.camps.push(C.i);Snd.flame();burst(C.x,C.y,C.z+.6,30,3);q.flame=1;G.reveal(C.x,C.y);G.save();setTimeout(()=>G.playing&&!film&&outlook(C),window.__still?0:900);return}
  G.sleep(()=>{q.trees=[];q.flame=1;q.lamp=1;ROAM.length=0;calm=10;G.turnSky();G.save()},()=>outlook(C))}
function turn_(o,C){o.a=(o.a+1)%16;q.turned[o.id]=o.a;Snd.turn();const was=C.full;C.full=0;C.posts.forEach(p=>p.on=0);beam(C);if(C.full&&!q.urns.includes(C.i)){q.urns.push(C.i);scene(5.4,f=>{f.c=[C.urn.x,C.urn.y];f.u=f.t<4?f.t/1:1-(f.t-4)/1.3;if(at_('a',1.1)){Snd.bell(0);burst(C.urn.x,C.urn.y,C.urn.z+1.5,46,4)}if(at_('b',1.9))send(C.urn.x,C.urn.y,C.urn.z+1.6,[F.x,F.y,F.z+1],46,1.6);if(at_('c',3.5)){Snd.find();q.heart++;G.save();burst(F.x,F.y,F.z+1,20,2)}})}G.save()}
const treeAt=()=>open_()<1?null:TREES.find(o=>!q.trees.includes(o.i)&&hyp(o.x-F.x,o.y-F.y)<2.3),campAt=()=>open_()<1?null:CAMPS.find(o=>hyp(o.x-F.x,o.y-F.y)<2.5),postAt=()=>{return null;for(const C of CAMPS)for(const o of C.posts)if(hyp(o.x-F.x,o.y-F.y)<2.1)return[o,C];return null};
function pick_(o){q.trees.push(o.i);Bag.add('persimmon');Snd.pick();for(let i=0;i<10;i++)fly.push({x:o.x+rnd(1.4),y:o.y+rnd(1.2),z:o.z+2.5+Math.random(),vx:rnd(1),vy:rnd(1),vz:.4,l:1.2,g:4});G.save()}
/* a dive does not save him from what is already there */
function grab(){if(fighting||film)return true;const a=B,o=ROAM.find(o=>o.k>.35&&hyp(o.x-a.x,o.y-a.y)<10);if(o){ROAM.splice(ROAM.indexOf(o),1);clash(false,o.form);return true}const P=WARDS.find(P=>!P.free&&/go|feed|flee|hunt|corner/.test(P.s.st)&&hyp(P.s.x-a.x,P.s.y-a.y)<7);if(P){meet_(P);return true}return false}
// ---- what goes about at night, on the water and on land. It keeps out of the light. Led into a lamp, it burns away by itself
const FORM=['palm','ink','king','mask'],LESS=['ink','veil','palm','bloom','mask','knot'];/* the king is not one of those that roam: see court() */let n_=q.met_||0;const ROAM=[],EYES=[];let calm=12,wait=0;
function roam(dt){const a=A(),land=G.mode==='land',out=(G.mode==='row'||land)&&G.playing&&!G.show,dark=G.night>.75&&!q.rest;calm=Math.max(0,calm-dt);const most=q.light?4:1+Math.min(2,q.wards.length);
  /* first only eyes, at the edge of the light. They follow. Held up, the lantern puts them out; left alone, that is where it comes from */
  for(let i=EYES.length;i--;){const o=EYES[i],m=hyp(a.x-o.x,a.y-o.y);o.t+=dt;const gone=o.t>o.T||m>24||!dark||!out||fighting||film||lit_()&&m<15;if(gone){o.k-=dt*3;if(o.k<=0){if(lit_()&&m<16)calm=Math.max(calm,7);EYES.splice(i,1)}continue}o.k=Math.min(1,o.k+dt*.7);if(m>12.5){o.x+=(a.x-o.x)/m*dt*Math.min(4,m-12);o.y+=(a.y-o.y)/m*dt*Math.min(4,m-12)}else if(m<10){o.x-=(a.x-o.x)/m*dt*5;o.y-=(a.y-o.y)/m*dt*5}
    if(o.t>o.T-.3&&o.real&&ROAM.length<most&&!calm){ROAM.push({x:o.x,y:o.y,k:0,heat:0,p:Math.random()*9,st:0,form:LESS[(q.met_=++n_)%6]});EYES.splice(i,1);if(ROAM.length===1)Snd.low()}}
  if(dark&&out&&open_()>0&&!calm&&!film&&!fighting&&EYES.length<2&&!wardAt(a.x,a.y)){wait-=dt;if(wait<0){wait=7+Math.random()*9;let u,x,y,ok=false;for(let i=0;i<12&&!ok;i++){u=Math.random()*TAU;const r=12.5+Math.random()*2;x=a.x+Math.cos(u)*r;y=a.y+Math.sin(u)*r;ok=G.dark(x,y)>(i<8?6.5:4.5)&&Math.abs(x)<180&&y>-140&&y<138&&(!land||cell(x,y)>0)}if(ok){if(!q.told.first&&!land){const o={x,y,k:0,heat:0,p:0,st:0,form:'palm'};ROAM.push(o);first(o);return}q.eyes_=(q.eyes_||0)+1;/* most of it is nothing. It is enough that it could be */const s_=q.eyes_%4;if(s_===1&&!land){const L=lampsBy(a.x,a.y,20),i=L[L.length-1];if(i!=null){for(const[n,f]of[[0,G.douse],[140,G.light],[420,G.douse],[900,G.light]])setTimeout(()=>f(i),n);return}}if(s_===3&&!land){const c=Math.cos(u+1.9),s=Math.sin(u+1.9);for(let k=0;k<9;k++)rip.push({x:x+c*k*1.5,y:y+s*k*1.5,age:-k*.22,life:1.9,amp:.55});return}EYES.push({x,y,k:0,t:0,T:7+Math.random()*3,real:s_===0&&ROAM.length<most,w:Math.random()*9,n:1+(q.eyes_%3===0)})}}}
  drink=0;const reach=q.light?8.5:2.2;for(let i=ROAM.length;i--;){const o=ROAM[i],dx=a.x-o.x,dy=a.y-o.y,m=hyp(dx,dy)||1,lamp=G.dark(o.x,o.y),lit=lamp<4.6||q.light&&m<reach;o.p+=dt;
    if(lit)o.heat+=dt*(q.light&&m<reach?2.2:1);else o.heat=Math.max(0,o.heat-dt*.35);if(lit&&Math.random()<dt*20)burst(o.x,o.y,SURF+1,1,1.5);
    if(o.heat>1.7){burst(o.x,o.y,SURF+1.3,34,4);Snd.hum(1);ROAM.splice(i,1);wait=14;Snd.vanish?Snd.vanish():0;if(!q.light&&Math.random()<.6)drop(o.x,o.y);continue}
    if(!dark||!out&&G.mode!=='inhale'||m>34){o.k-=dt*.9;if(o.k<=0){ROAM.splice(i,1);continue}}else o.k=Math.min(1,o.k+dt*.7);
    /* straight at him; and back from the lantern when it is held up, burning */let vx=dx/m,vy=dy/m;const held=!q.light&&lit_()&&m<11.5,shy=held,v=(q.light?-2:held?-1.5:2.6+.5*Math.sin(o.p*1.7))*(m<5.5&&!held?1.25:1);if(held){if(o.form!=='king')o.heat+=dt*1.4;if(Math.random()<dt*30)burst(o.x,o.y,SURF+1.2,1,2)}let lx=0,ly=0;if(lamp<8&&m>5.5){const l=G.lampBy(o.x,o.y);if(l){const ax=o.x-l[0],ay=o.y-l[1],n=hyp(ax,ay)||1;lx=ax/n*1.3;ly=ay/n*1.3}}
    o.x+=(vx*v+lx*2-vy*Math.sin(o.p*.9)*1.2)*dt;o.y+=(vy*v+ly*2+vx*Math.sin(o.p*.9)*1.2)*dt;
    if(Bag.has('bell')&&m<16&&!q.light){o.ring=(o.ring||0)-dt;if(o.ring<0){o.ring=1.8+m*.25;once('bell')}}
    if(m<2.5&&o.k>.6&&!lit&&out&&!fighting&&!film&&!shy&&G.dark(a.x,a.y)>3.4){ROAM.splice(i,1);clash(land,o.form);return}}}
async function clash(land,form){const r_=await clash_(land,form);return r_}
async function clash_(land,form){const r=await face('shade',form,land?'land':'boat',{zone:near_(A().x,A().y)});calm=r&&r.how==='won'?40:22;ROAM.length=0;if(r&&r.how==='won'){q.flame=1;const a=A();D.lamps.map((l,i)=>[hyp(l[0]-a.x,l[1]-a.y),i]).filter(l=>!D.lit[l[1]]&&!WARDS.some(P=>!P.free&&P.lamps.includes(l[1]))&&D.lamps[l[1]][1]>-74).sort((a,b)=>a[0]-b[0]).slice(0,6).forEach(([,i],n)=>{q.lit.push(i);setTimeout(()=>G.light(i),900+n*380)});G.save()}return r}
const DROP=[];const drop=(x,y)=>{const k=['persimmon','willow','ginger','poppy'][Math.random()*4|0];DROP.push({k,x,y,z:cell(x,y)>0?high(x,y)+.5:SURF+.1,t:0})};
// ---- those who are caught, on land
const held=(r=2.6)=>open_()<2?null:CAUGHT.find(c=>!c.free&&hyp(c.x-F.x,c.y-F.y)<r);
function cut(c){if(c.w>0)return;c.w=.42;c.hits++;Snd.cut();for(let i=0;i<9;i++)foam.push({x:c.x+rnd(),y:c.y+rnd(),vx:rnd(3),vy:rnd(3),l:.4+Math.random()*.4,r:1,c:i%3?1:43});F.a=Math.atan2(c.y-F.y,c.x-F.x);if(c.hits>2){c.free=true;c.t=0;q.free.push(c.i);Snd.find();burst(c.x,c.y,c.z,26,3);c.x0=c.x;c.y0=c.y;drop(c.x+1,c.y-.8);G.save();if(c.k==='heron')Snd.squawk();else if(c.k==='frog')Snd.croak(1,1)}}
/* where to go next: nobody says it, but the flame in his lantern leans that way */
const goal=()=>{if(q.rest)return null;if(q.light)return HAND;if(S.song)return DOOR;const P=WARDS.find(P=>!P.free);if(P){const o=dive.first(P);return[o.x,o.y]}return q.turtle?[D.song[0][0],D.song[0][1]]:[-132,-20]};
const shore=()=>{if(G.mode!=='row'||B.v>7)return null;let b=null,m=3.1;for(let i=0;i<20;i++)for(const r of[1.6,2.2,2.9]){const a=i/20*TAU,x=B.x+Math.cos(a)*r,y=B.y+Math.sin(a)*r;if(r<m&&dry(x,y)&&dry(x+Math.cos(a)*.6,y+Math.sin(a)*.6)){m=r;b=[x+Math.cos(a)*.6,y+Math.sin(a)*.6]}}return b};
let hop=null,door=0;
function ashore(p){hop={t:0,x0:B.x,y0:B.y,z0:SURF+.3,x1:p[0],y1:p[1],z1:high(...p),to:'land'};F.a=Math.atan2(p[1]-B.y,p[0]-B.x);F.x=B.x;F.y=B.y;F.z=SURF;F.p=0;G.mode='land';Snd.creak(.16)}
const aboard=()=>{hop={t:0,x0:F.x,y0:F.y,z0:F.z,x1:B.x,y1:B.y,z1:SURF+.3,to:'row'};F.a=Math.atan2(B.y-F.y,B.x-F.x);Snd.step()};
const stone=()=>open_()<2?null:STONES.find(o=>hyp(o.x-F.x,o.y-F.y)<2.5),atDoor=()=>S.song&&!q.light&&hyp(DOOR[0]-F.x,DOOR[1]-F.y)<2.6,atBoat=()=>hyp(B.x-F.x,B.y-F.y)<3.9;
/* a step on land */
function land(dt){if(hop){hop.t+=dt/.55;const u=Math.min(1,hop.t);F.x=hop.x0+(hop.x1-hop.x0)*u;F.y=hop.y0+(hop.y1-hop.y0)*u;F.z=hop.z0+(hop.z1-hop.z0)*u+Math.sin(u*Math.PI)*1.6;F.f=4;if(u===1){const k=hop.to;hop=null;if(k==='row'){G.mode='row';Snd.bump();rip.push({x:B.x,y:B.y,age:0,life:2.6,amp:1.2});G.save()}else{Snd.step();once('land')}}return}
  const[ix,iy,m]=G.inp(F.x,F.y,F.z);if(m>.05){F.a=wrap(F.a+wrap(Math.atan2(iy,ix)-F.a)*Math.min(1,dt*11));const v=5.1*(G.keys.run||G.pad.run?1.5:1)*Math.max(.35,m)*dt,o=F.p;let x=F.x+ix*v,y=F.y+iy*v;const ok=(x,y)=>dry(x,y)&&Math.abs(high(x,y)-high(F.x,F.y))<1.1;
    if(ok(x,y)){F.x=x;F.y=y}else{let hit=1;for(const e of[.5,-.5,1,-1,1.4,-1.4]){const c=Math.cos(e),s=Math.sin(e),a=F.x+(ix*c-iy*s)*v*.8,b=F.y+(iy*c+ix*s)*v*.8;if(ok(a,b)){F.x=a;F.y=b;hit=0;break}}if(hit&&!dry(F.x,F.y)){const b=onLand(F.x,F.y);F.x=b[0];F.y=b[1]}}
    F.p=(F.p+v*.36)%1;F.f=Math.floor(F.p*8);if(o%.5>F.p%.5)Snd.step()}else{F.p=0;F.f=t%7<1.2?9:t%7<2?10:8}F.z+=(high(F.x,F.y)-F.z)*Math.min(1,dt*9);
  for(const c of CAUGHT)if(c.w>0)c.w-=dt}
// ---- the south. Without the light nobody gets there
function south(dt){const d=hyp(B.x-HAND[0],B.y-HAND[1]);if(G.mode!=='row'||q.rest)return;if(!q.light){if(d<47){const k=(47-d)*.7;B.x+=(B.x-HAND[0])/d*k*dt*3;B.y+=(B.y-HAND[1])/d*k*dt*3;B.v*=1-dt*1.5;G.stop();dim=Math.min(1,dim+dt*1.4);if(dim>.9&&once('south'))Snd.snuff()}else dim=Math.max(0,dim-dt*.8)}else if(d<19&&G.playing&&!fighting)G.last()}
let dim=0,ear_=0;
/* what is heard: the place he is in, and how near the nearest of them is */
function ear(dt){ear_-=dt;if(ear_>0||G.mode==='intro'||G.mode==='end')return;ear_=.4;const a=A();let k=G.night>.6?'night':'day';for(const[n,x,y,r]of[['library',-64,4,30],['glass',-22,104,40]])if(hyp(a.x-x,a.y-y)<r)k=n;if(a.x<-94)k='marsh';Snd.place(k,G.night>.6);
  let m=99;for(const o of ROAM)if(o.k>.3)m=Math.min(m,hyp(o.x-a.x,o.y-a.y));for(const P of WARDS)if(!P.free&&P.s.st!=='sleep'&&P.s.st!=='shown')m=Math.min(m,hyp(P.s.x-a.x,P.s.y-a.y));if(film&&q.told.first&&!film.c)m=99;Snd.tense(q.rest||fighting?0:clamp((17-m)/11,0,1))}
// ---- every step
/* the last lamp he came close to keeps his place, if he falls. It flares once, and that is all it says */
let kt=0;const keep=dt=>{if((kt+=dt)<.5)return;kt=0;if(film||fighting||G.mode!=='row'||!G.playing||G.show||q.rest)return;let b=-1,m=7;D.lamps.forEach((l,i)=>{if(!D.lit[i])return;const d=hyp(l[0]-B.x,l[1]-B.y);if(d<m){m=d;b=i}});if(b<0||b===q.kept)return;q.kept=b;const l=D.lamps[b];burst(l[0],l[1],SURF+2,22,2.4);G.save()};
function step(dt){t+=dt;keep(dt);shake=Math.max(0,shake-dt*6);films(dt);if(G.playing&&!film)flame(dt);if(!film&&G.mode==='row'&&G.playing&&!fighting){const P=WARDS.find(P=>!P.free&&!q.told['see_'+P.id]&&hyp(P.x-B.x,P.y-B.y)<P.r*deep(P)+13);if(P){if(q.told['zone_'+P.id]||!G.zone(P.id))held_(P)}}for(const C of CAMPS)if(C.urn){C.posts.forEach(p=>p.on=0);C.beam=beam(C)}if(!film&&G.mode!=='intro'&&G.mode!=='end'){for(const P of WARDS)ward(P,dt);roam(dt);south(dt);kingly(dt)}
  if(G.mode==='row'&&!S.end&&!film){const x=B.x-24,y=(B.y+51)*1.5,d=hyp(x,y);if(d<4.2){const k=4.2/(d||1);B.x=24+(d?x*k:4.2);B.y=-51+y*k/1.5}}
  dive.step(dt);ear(dt);const a=A();if(G.playing&&!film&&G.mode!=='intro'&&G.mode!=='end'){for(const L_ of open_()>1?[BASK,DROP]:[DROP])for(let i=L_.length;i--;){const o=L_[i];if(L_===BASK&&q.got.includes(o.i))continue;if(hyp(o.x-a.x,o.y-a.y)<(G.mode==='land'?1.7:2.9)&&/row|land/.test(G.mode)){if(L_===BASK)q.got.push(o.i);else L_.splice(i,1);Bag.add(o.k);Snd.gain();burst(o.x,o.y,o.z,8,1.5);G.hint(Bag.name(o.k),2600);G.save()}}
    coilT-=dt*(G.night>.6?1.6:1);if(coilT<0){coilT=80+Math.random()*60;if(!q.rest&&G.mode==='row'&&open_()>1)pass()}
    /* the flame leans */tell_-=dt;const g=goal();if(tell_<0&&g&&G.mode==='row'&&!Battle.on){tell_=q.told.toro?9:5.5;const d=hyp(g[0]-B.x,g[1]-B.y);if(d>16){const u=Math.atan2(g[1]-B.y,g[0]-B.x),x=B.x+Math.cos(B.a)*2.75,y=B.y+Math.sin(B.a)*2.75;send(x,y,SURF+1.1,[x+Math.cos(u)*11,y+Math.sin(u)*11,SURF+2],13,1.7)}}}
  for(let i=fly.length;i--;){const o=fly[i];if(o.to){o.d+=dt;if(o.d<0)continue;const u=Math.min(1,o.d/o.s),e=ease(u);o.x=o.x0+(o.to[0]-o.x0)*e+Math.sin(u*9+o.w)*.5*Math.sin(u*Math.PI);o.y=o.y0+(o.to[1]-o.y0)*e+Math.cos(u*7+o.w)*.5*Math.sin(u*Math.PI);o.z=o.z0+(o.to[2]-o.z0)*e+Math.sin(u*Math.PI)*o.up;if(u>=1)fly.splice(i,1)}else{o.l-=dt;o.vz-=o.g*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;if(o.l<0||o.z<12)fly.splice(i,1)}}if(fly.length>420)fly.splice(0,fly.length-420);
  if(coil){coil.t+=dt;if(coil.t>coil.T)coil=null;else if(coil.t>1&&coil.t<coil.T-2)shake=Math.max(shake,1.1)}
  for(const c of CAUGHT)if(c.free&&c.t<30){c.t+=dt;if(c.k==='heron'){const u=c.t/6;c.z=high(c.x0,c.y0)+u*9;c.a=.2;c.x=c.x0+u*u*40;c.y=c.y0-u*6}else if(c.t>.7){c.a=c.a+wrap(-1.2-c.a)*dt*3;c.x+=Math.cos(c.a)*4.5*dt;c.y+=Math.sin(c.a)*4.5*dt;c.z+=((cell(c.x,c.y)>0?high(c.x,c.y):10.5)-c.z)*dt*6}}}
const dive=Depths(G,{q,WARDS,scene,wrap,ease,pass,film:()=>film,cell,high,burst,once,lamp:()=>lit_(),drop:()=>{up=0;q.flame=Math.max(0,q.flame-.35)},dark:(P,i)=>mine(P,i).forEach(G.douse),lit:(P,i)=>{const o=P.toro[i];burst(o.x,o.y,SURF+2.2,16,2);mine(P,i).forEach(G.light)}});
/* ---- whose things these were. He holds one out; they say one thing; the first is thanked for with what they have, and when both are back they teach him something */
const OWED={cat:['toyboat','star'],owl:['teapot','hourglass'],toad:['candle','musicbox'],turt:['mask','mug'],mole:['tonic','key'],pie:['knight','telescope']},LEARN={cat:'lung',owl:'heart',toad:'heart',turt:'lung',mole:'heart',pie:'lung'},THANK={cat:'persimmon',owl:'willow',toad:'ginger',turt:'wrack',mole:'poppy',pie:'ginger'};
const gift=f=>S.end?null:(OWED[f.id]||[]).find(k=>S.found.includes(k)&&!q.given.includes(k))||null;
function give(f,k){q.given.push(k);const both=OWED[f.id].every(k=>q.given.includes(k)),a=[B.x,B.y,SURF+1.5];send(f.x,f.y,SURF+2,a,both?50:14,1.4);if(!both){Bag.add(THANK[f.id]);setTimeout(()=>{Snd.gain();G.hint(Bag.name(THANK[f.id]),2600)},900)}else{q[LEARN[f.id]]=(q[LEARN[f.id]]||0)+(LEARN[f.id]==='lung'?2:1);setTimeout(()=>{Snd.find();burst(B.x,B.y,SURF+1.5,24,2);0},1300)}G.save()}
/* the floor of the square is whole again */
function floor(){q.heart++;burst(B.x,B.y,SURF+1,40,4);send(B.x,B.y,SURF,[B.x,B.y,SURF+3],40,2);G.save()}
// ---- what it puts into the picture
const see=(o,R)=>{const[x,y]=G.cam;return Math.abs(o.x-x)<R&&Math.abs(o.y-y)<R};
function draw(R){const n=voices();for(const P of WARDS){for(const o of P.toro)if(see(o,R)){top.push({k:'toro',x:o.x,y:o.y,z:SURF+1.2,f:o.lit?1:0,a:0,s:o.y});if(o.lit||o.warm>.1)lights.push({x:o.x,y:o.y-.2,z:SURF,r:(o.lit?6.4:3.5*o.warm)+.15*Math.sin(t*6+o.x)});if(o.lit&&Math.random()<.16)sparks.push({x:o.x+rnd(.2),y:o.y-.4,z:SURF+2,b:.8})}
    const s=P.s;if(!P.free&&s.st!=='sleep'&&see(s,R))ghost(s.x,s.y,(t*(s.st==='flee'||s.st==='hunt'?10:6)|0)%6+0,s.k,P.form,s.st==='hunt'&&hyp(s.x-B.x,s.y-B.y)<7)}
  dive.draw(see,R);
  for(const o of EYES)if(o.k>.1&&(t*.9+o.w)%3.1>.16)for(let j=0;j<o.n;j++)for(const e of[-1,1])for(let z=0;z<2;z++)sparks.push({x:o.x+e*.42+j*2.1,y:o.y+j*1.2,z:SURF+1.5+z*.16+.15*Math.sin(t+o.w),b:.75*o.k});for(const o of COURT)if(see(o,R))ghost(o.x,o.y,(t*6+o.x|0)%6,o.k,o.form);
  /* a lamp that is out: an ember in it, when he is near and it is dark */if(G.night>.45&&!q.rest&&!film){const i=deadLamp(A());if(i>=0){const l=D.lamps[i];for(let z=0;z<3;z++)sparks.push({x:l[0]+rnd(.12),y:l[1],z:l[2]+rnd(.15),b:.55+.4*Math.sin(t*5)})}}
  for(const P of WARDS)if(P.id==='low'&&!P.free)for(const o of P.toro)if(!o.lit&&see(o,R)&&hyp(o.x-B.x,o.y-B.y)<16)for(let z=0;z<3;z++)sparks.push({x:o.x+rnd(.15),y:o.y-.4,z:SURF+1.9+rnd(.2),b:.5+.4*Math.sin(t*4+o.x)});
  for(const o of ROAM)if(see(o,R))ghost(o.x,o.y,(o.p*7|0)%6,o.k,o.form,hyp(o.x-A().x,o.y-A().y)<5);
  for(const o of TREES)if(open_()>0&&see(o,R))top.push({k:'kaki',x:o.x,y:o.y,z:o.z+1.6,f:q.trees.includes(o.i)?1:0,a:0,s:o.y});
  for(const C of CAMPS)if(open_()>0&&see(C,R+16)){const on=q.camps.includes(C.i);top.push({k:'camp',x:C.x,y:C.y,z:C.z+.6,f:on?1+((t*7|0)%4):0,a:0,s:C.y});if(on){lights.push({x:C.x,y:C.y,z:C.z+.5,r:5+.3*Math.sin(t*9)});if(Math.random()<.3)sparks.push({x:C.x+rnd(.3),y:C.y,z:C.z+1+Math.random(),b:.8})}}
  for(const o of STONES)if(open_()>1&&see(o,R)){top.push({k:'stele',x:o.x,y:o.y,z:high(o.x,o.y)+.85,f:o.i,a:0,s:o.y});if(!q.seen.includes(o.i)&&(t*.6+o.i)%3<.3)sparks.push({x:o.x+.4,y:o.y,z:high(o.x,o.y)+2.6,b:.9})}
  for(const c of CAUGHT)if(open_()>1&&see(c,R+8)&&c.t>0&&(c.t<9||!c.free)){const j=c.w>0?Math.sin(c.w*50)*.1:0;if(c.free&&c.k==='heron')air.push({k:'heron',x:c.x,y:c.y,z:c.z,a:c.a,f:8+(t*9|0)%4});else{top.push({k:c.k,x:c.x+j,y:c.y,z:c.z+.5,a:c.a,f:c.free?(t*9|0)%(c.k==='frog'?8:6):0,s:c.y});if(!c.free)top.push({k:'net',x:c.x+j,y:c.y-.05,z:c.z+.45,a:0,f:Math.min(2,c.hits),s:c.y-.05})}}
  for(const o of[...(open_()>1?BASK.filter(o=>!q.got.includes(o.i)):[]),...DROP])if(see(o,R)){const wet=o.z<SURF+.3;top.push({k:'basket',x:o.x,y:o.y+(wet?Math.sin(t*1.8+o.x)*.08:0),z:o.z,f:0,a:0,s:o.y});if((t+o.x)%2.6<.2)sparks.push({x:o.x+.2,y:o.y+.2,z:o.z+.7,b:1})}
  if(G.mode==='land')top.push({k:'walk',x:F.x,y:F.y,z:F.z+.95,a:F.a,f:F.f,s:F.y});
  /* the stones that are awake can be seen from the boat */if(!S.song)D.song.forEach(([x,y,z],i)=>{if(i<n&&see({x,y},R)){lights.push({x,y,z,r:3+.5*Math.sin(t*2+i)});for(let k=0;k<3;k++)sparks.push({x:x+.3*Math.sin(t*2+k*2),y,z:SURF+((t*.8+k*.7+i)%2.2),b:.5})}});
  if(S.song&&!q.light&&see({x:DOOR[0],y:DOOR[1]},R))lights.push({x:DOOR[0],y:DOOR[1]-.6,z:15,r:3.4+.2*Math.sin(t*3)});
  if(q.light&&!q.rest){const a=A();lights.unshift({x:a.x,y:a.y,z:G.mode==='row'?SURF:F.z,r:8.5+.3*Math.sin(t*2.3)});for(let i=0;i<2;i++)sparks.push({x:a.x-.9+rnd(.25),y:a.y+rnd(.25),z:(G.mode==='row'?SURF:F.z)+.8+Math.random()*1.4,b:.7})}
  for(const o of fly)if(!(o.d<0)&&see(o,R+6))sparks.push({x:o.x,y:o.y,z:o.z,b:o.to?1-.5*Math.abs(o.d/o.s-.5):Math.min(1,o.l)})}
function ghost(x,y,f,k,form,rear){const dryland=cell(x,y)>0,z=(dryland?high(x,y):SURF)+(form==='king'?1.1:.8);if(k<.06)return;top.push({k:form==='mask'||!form?'shade':'s_'+form,x,y,z:z-(1-Math.min(1,k))*2.2,f:rear?6+((t*5|0)&1):f,a:0,s:y});if(!dryland)for(let i=0;i<2;i++){const a=Math.random()*TAU;foam.push({x:x+Math.cos(a)*1.5,y:y+Math.sin(a)*1.1,vx:Math.cos(a)*.5,vy:Math.sin(a)*.4,l:.3+Math.random()*.4,r:1,c:i?0:1})}}
/* and the dark itself, over the picture */
function dark(w,h){const[vx,vy]=G.corner,SC=13,SIN=.8988,COS=.4384,H=[],scr=(x,y,z=SURF)=>{const[a,b]=W.wp(x,y,z);return[a-vx,b-vy]},hole=(x,y,z,r,k=1)=>{const[a,b]=scr(x,y,z);if(a>-r&&b>-r&&a<w+r&&b<h+r)H.push([a,b,r,k])};
  const lit=D.lamps;for(let i=0;i<lit.length;i++)if(D.lit[i])hole(lit[i][0],lit[i][1],Math.max(SURF,lit[i][2]),58);
  for(const P of WARDS)for(const o of P.toro)if(o.lit)hole(o.x,o.y,SURF+1,150);else if(!P.free)hole(o.x,o.y,SURF+1.2,64,.75);const a=A(),me=G.mode==='row'||G.mode==='intro'||G.mode==='end';const r=(q.light&&!q.rest?190:q.dip?40:70+84*up_)*(1-.72*dim)+(3+5*up_)*Math.sin(t*5);if(film&&film.zone)hole(film.zone[0],film.zone[1],SURF,330*ease(film.u),.95);hole(a.x,a.y,me?SURF:a.z,r,G.mode==='swim'?.8:1);if(S.song)hole(DOOR[0],DOOR[1],15,110);
  dive.holes(hole);for(const[x,y,z]of D.song.slice(0,S.song?4:voices()))hole(x,y,SURF,60,.8);
  for(const C of CAMPS){if(q.camps.includes(C.i))hole(C.x,C.y,C.z+.5,120);for(const[a,b]of C.beam||[])for(let i=0;i<5;i++)hole(a.x+(b.x-a.x)*i/4,a.y+(b.y-a.y)*i/4,a.z+1,40,.7)}for(const o of COURT)if(o.k>.1)hole(o.x,o.y,SURF+1,o.form==='king'?58:28,(o.form==='king'?.85:.6)*Math.min(1,o.k));for(const o of ROAM)if(o.k>.3)hole(o.x,o.y,SURF+1,26,.5*o.k);
  const U=WARDS.filter(P=>!P.free).map(P=>({P,x:P.x,y:P.y,r:(P.r+5)*deep(P),k:.96-.1*P.toro.filter(o=>o.lit).length})),n=q.rest?0:Math.max(G.night*(q.light?.62:.40),film&&COURT.length?.66*Math.min(1,film.t/3):0),hr=q.rest?0:q.light?70:50,C=[];const mist_=G.fade;
  if(coil){const u=coil.t/coil.T,len=46;for(let i=0;i<26;i++){const s=(u*1.7-.35)*len*1.5-i*1.9,x=coil.x+Math.cos(coil.a)*(s-len*.2)-Math.sin(coil.a)*Math.sin(s*.16+coil.t*.5)*7,y=coil.y+Math.sin(coil.a)*(s-len*.2)+Math.cos(coil.a)*Math.sin(s*.16+coil.t*.5)*7,p=scr(x,y,8);C.push([p[0],p[1],(i===0?36:i===1?42:40*(1-i/30))*Math.min(1,coil.t,coil.T-coil.t)+1])}}
  const px=(i,j)=>[(i+vx-D.W/2)/SC,(-(j+vy-D.H/2)/SC-SURF*COS)/SIN];
  return{thick:(i,j)=>{const[x,y]=px(i,j);let v=n;for(const o of U){const d=hyp(x-o.x,y-o.y);if(d<o.r+13)v=Math.max(v,o.k*ease((o.r+13-d)/13))}if(hr){const d=hyp(x-HAND[0],y-HAND[1]);if(d<hr+18)v=Math.max(v,ease((hr+18-d)/18))}return v*(1-mist_)},holes:H,coil:C}}
const lookAt=(x,y,T=4.4)=>scene(T,f=>{f.c=[x,y];f.u=f.t<T-1.4?f.t/1.3:1-(f.t-T+1.4)/1.3});
return{greet,dive,gift,give,floor,OWED,CAMPS,lookAt,TREES,FORM,raise,asks,lamp:lit_,get up(){return up_},drop(){up=0;q.flame=Math.max(0,q.flame-.35)},grab,eye,first:()=>{const o={x:0,y:0,k:0,heat:0,p:0,st:0,form:'palm'};ROAM.push(o);first(o)},clash,EYES,open:open_,court,sight,COURT,meet:P=>meet_(P),heldScene:held_,walkable,get film(){return film},set film(v){film=v},get drink(){return drink},near:near_,WARDS,STONES,CAUGHT,BASK,ROAM,q,goal,start,step,draw,dark,pass,church,voices,cell,high,dry,DOOR,HAND,
  get shake(){return shake},get hop(){return hop},land,ashore,shore,freed,onLand,
  label(){if(G.mode==='land'){if(hop)return'';if(held())return'Cut';if(atDoor())return'Go in';if(treeAt())return'Pick';if(campAt())return q.camps.includes(campAt().i)?'Rest':'Light the fire';if(postAt())return'Turn';if(stone())return'Look';if(dive.label())return'Turn';if(atBoat())return'Back in the boat';return''}return null},
  act(){if(hop||fighting||film)return true;if(G.mode!=='land')return false;const c=held();if(c){cut(c);return true}if(atDoor()){if(tale()===1)G.watch();else G.temple();return true}{const o=treeAt();if(o){pick_(o);return true}const C=campAt();if(C){camp_(C);return true}const P=postAt();if(P){turn_(...P);return true}if(dive.act())return true}const o=stone();if(o){if(!q.seen.includes(o.i)){q.seen.push(o.i);G.save()}G.look(o.i);return true}if(atBoat())aboard();return true},
  turtle(){if(q.turtle)return;q.turtle=1;const n=voices()-1;setTimeout(()=>{send(B.x,B.y,SURF+1,D.song[n],90,4);Snd.hum(n);0},2600);G.save()},
  tale,told(){q.told.tale=1;G.save()},bless(){q.light=1;S.q=q;dim=0;ROAM.length=0;G.save()},peace(){q.rest=1;ROAM.length=0;coil=null;for(const P of WARDS){P.free=true;P.toro.forEach(o=>o.lit=true)}G.save()},calm(v){calm=v},get fighting(){return fighting}}}
