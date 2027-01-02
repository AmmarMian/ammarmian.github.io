/* What there is to do in the three held places, before what holds them has to come up and be met. Each asks for another part of him.
   The library, on foot and by boat: daylight is sent from mirror to mirror to a book. Where light fell for a lifetime no moss grew, and the stone still shows which way; and a mirror is missing from between its two posts.
   The glasshouse, under water: one flower is awake. Its light wakes the others, each at its hour, and the hours are on the stone clock.
   The theatre, by boat, with his lantern: five stone lanterns are out, and all who still sit there look at the nearest.
   No word says any of this. Every right thing done gives him his breath back. */
function Depths(G,Q){
const {S,F,B,W,D,Snd,bub,top}=G,{q,WARDS,scene,wrap,ease}=Q,TAU=Math.PI*2,hyp=Math.hypot,SURF=13,STEP=TAU/16,rnd=(a=1)=>(Math.random()*2-1)*a,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const deep=q.deep=q.deep||{},[LIB,GLA,LOW]=WARDS,NEED={library:3,glass:4,low:5};let t=0;
const fl=(x,y)=>W.floor(x,y,10),flat=(x,y,max,r=1)=>{const z=fl(x,y);return z<=max&&[[r,0],[-r,0],[0,r],[0,-r]].every(([a,b])=>Math.abs(fl(x+a,y+b)-z)<.7)},spot=(x,y,max,r)=>{for(let n=0;n<900;n++){const a=n*2.4,m=n*.014,u=x+Math.cos(a)*m,v=y+Math.sin(a)*m;if(flat(u,v,max,r)&&W.clear(u,v)>.7)return{x:u,y:v,z:fl(u,v)}}return{x,y,z:fl(x,y)}};
const aim=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
// ---- the library: on the crown of the dome, on the causeway, and on a raft between two posts. The places are worked out so that one way only is true (land_lib.py)
const M0={x:-68.5,y:2.5},M1={x:-46.75,y:2.5},RAFT={x:-55.5,y:-19,z:SURF,home:1},BOOK={x:-63,y:-1,z:SURF},MIR=[M0,M1,RAFT],AWAY={x:-64.5,y:-24.5};
MIR.forEach((o,i)=>{o.id='lib.'+i;o.i=i;if(i<2)o.z=Q.high(o.x,o.y);const to=i<2?MIR[i+1]:BOOK;o.good=((Math.round(aim(o,to)/STEP)%16)+16)%16;o.a=q.turned[o.id]??(o.good+[5,11,6][i])%16;o.ph=0});
const raft={x:AWAY.x,y:AWAY.y,vx:0,vy:0,tied:!!deep.raft||LIB.free||(deep.library||0)>1,k:0};if(raft.tied){raft.x=RAFT.x;raft.y=RAFT.y}else if(deep.at)[raft.x,raft.y]=deep.at;
const PILE=[[-3,.2],[3,-.2]].map(([a,b])=>({x:RAFT.x+a,y:RAFT.y+b}));
/* on the causeway the stone is pale already: there it is the moss that leaves a lane */const MOSS=(()=>{const L=[],u=M1.good*STEP,c=Math.cos(u),s=Math.sin(u);for(let y=-.6;y<10;y+=.55)for(let x=-48;x<-45.4;x+=.6){const a=x+Math.sin(x*7+y*13)*.25,b=y+Math.cos(x*11+y*5)*.2;if(Q.cell(a,b)<=0)continue;const p=a-M1.x,w=b-M1.y,k=p*c+w*s,e=Math.abs(p*s-w*c);if(hyp(p,w)<1||k>-.4&&e<1.25||hyp(p,w)>6.5)continue;L.push({x:a,y:b,z:Q.high(a,b),f:Math.abs(x*17+y*31|0)%4})}return L})();
const TRACE=MIR.slice(0,1).flatMap(o=>{const u=o.good*STEP,L=[];for(let d=1.1;d<9;d+=.62){const x=o.x+Math.cos(u)*d,y=o.y+Math.sin(u)*d;if(Q.cell(x,y)<=0)break;L.push({x:x+Math.sin(d*9)*.12,y:y+Math.cos(d*7)*.12,z:Q.high(x,y),f:(d*7|0)%4})}return L});
function beam(){const out=[];for(const m of MIR)m.on=0;BOOK.on=0;let o=M0,n=0;o.on=1;for(let k=0;k<4;k++){const u=o.a*STEP,to=[...MIR,BOOK].filter(p=>p!==o&&(p!==RAFT||raft.tied)).map(p=>({p,d:hyp(p.x-o.x,p.y-o.y),e:Math.abs(wrap(aim(o,p)-u))})).filter(p=>p.e<.1&&p.d<30).sort((a,b)=>a.d-b.d)[0];if(!to){out.push([o,{x:o.x+Math.cos(u)*26,y:o.y+Math.sin(u)*26,z:SURF},0]);break}out.push([o,to.p,1]);if(to.p===BOOK){BOOK.on=1;n=3;break}if(to.p.on)break;to.p.on=1;n=Math.max(n,to.p.i);o=to.p}return{out,n}}
let ray=beam();
/* the raft gives way to the bow. Near its posts the old rope takes it in again */
function float_(dt){if(raft.tied){raft.k=Math.max(0,raft.k-dt);return}const d=hyp(raft.x-RAFT.x,raft.y-RAFT.y);if(G.mode==='row'&&!LIB.free){const x=raft.x-B.x,y=raft.y-B.y,m=hyp(x,y)||1;if(m<4.6){const p=(4.6-m)*5+Math.max(0,B.v)*.35;raft.vx+=(x/m*p-raft.vx)*Math.min(1,dt*6);raft.vy+=(y/m*p-raft.vy)*Math.min(1,dt*6);if(Math.random()<dt*6)G.foam.push({x:raft.x+rnd(2),y:raft.y-1.2,vx:rnd(),vy:rnd(),l:.5,r:1,c:1});if(!raft.hit){raft.hit=1;Snd.bump()}}else raft.hit=0}
  if(d<3.4){raft.vx+=((RAFT.x-raft.x)*1.6-raft.vx)*Math.min(1,dt*3);raft.vy+=((RAFT.y-raft.y)*1.6-raft.vy)*Math.min(1,dt*3)}else if(d>19){raft.vx+=(RAFT.x-raft.x)/d*dt*3;raft.vy+=(RAFT.y-raft.y)/d*dt*3}
  const k=Math.exp(-dt*1.1);raft.vx*=k;raft.vy*=k;const x=raft.x+raft.vx*dt,y=raft.y+raft.vy*dt;if(W.clear(x,y)>1.6||d<5){raft.x=x;raft.y=y}else if(W.clear(x,raft.y)>1.6)raft.x=x;else if(W.clear(raft.x,y)>1.6)raft.y=y;else{/* never left in a corner */raft.x+=(RAFT.x-raft.x)*dt*.1;raft.y+=(RAFT.y-raft.y)*dt*.1}
  if(d<.5){raft.tied=true;raft.x=RAFT.x;raft.y=RAFT.y;raft.k=1;deep.raft=1;Snd.creak(.7);Snd.tap(1);Q.pass(raft.x,raft.y,5);ray=beam();if(ray.n>now(LIB))right(LIB,ray.n,RAFT.x,RAFT.y,SURF+1.5);G.save()}else if((t*2|0)!==((t-dt)*2|0))deep.at=[+raft.x.toFixed(1),+raft.y.toFixed(1)]}
// ---- the glasshouse. The order of the hours is the order on the stone clock (art_hints.py)
const SEQ=[2,4,1,3],HUE=[0,1,2,3,4];
const FLOW=(()=>{const a=spot(-20,88,7.2,1.2),L=[a];const C=[];for(let n=0;n<500;n++){const u=n*2.4,r=4+n*.036,x=a.x+Math.cos(u)*r,y=a.y+Math.sin(u)*r;if(hyp(x-GLA.x,y-GLA.y)<22&&flat(x,y,7.2,1.2)&&W.clear(x,y)>.8&&G.main(x,y))C.push({x,y,z:fl(x,y)})}for(const want of[8,10,12,13]){const z=L[L.length-1];let b=null,m=1e9;for(const c of C){if(L.some(o=>hyp(o.x-c.x,o.y-c.y)<7))continue;const e=Math.abs(hyp(c.x-z.x,c.y-z.y)-want);if(e<m){m=e;b=c}}if(b)L.push(b)}return L})();
const DIAL=(()=>{for(const r of[4.4,5,5.8])for(let i=0;i<16;i++){const a=-1.2+i*2.4,x=FLOW[0].x+Math.cos(a)*r,y=FLOW[0].y+Math.sin(a)*r;if(flat(x,y,7.2,2)&&!FLOW.some(o=>hyp(o.x-x,o.y-y)<4))return{x,y,z:fl(x,y)}}return{x:FLOW[0].x+4.4,y:FLOW[0].y-1.5,z:FLOW[0].z}})();
deep.buds=(deep.buds||[]).length===4||GLA.free?[...SEQ]:(deep.buds||[]).filter((v,i)=>v===SEQ[i]);if(!GLA.free)deep.glass=deep.buds.length;let carry=0;
// ---- the theatre: four lanterns in the order of the play, and the stage
const ACT={...spot(137,-4.5,-20,1)},STAGE={...spot(136.5,-.4,-20,.7)};const ORDER=(()=>{const T=LOW.toro.slice().sort((a,b)=>a.x-b.x);return[2,0,3,1,4].map(i=>T[i])})();LOW.toro.splice(0,5,...ORDER);const FIVE=[...ORDER];if(deep.row&&deep.row.length===5&&new Set(deep.row).size===5)LOW.toro.splice(0,5,...deep.row.map(i=>FIVE[i]));
if(deep.foot&&deep.v!==2){deep.low=deep.low>=4?5:0;delete deep.foot}deep.v=2;
const CROWD=[];for(const[r,n,o]of[[11,4,.1],[15.5,5,0],[20,6,.06]])for(let i=0;i<n;i++){const a=.62+(Math.PI-1.24)*(i+.5)/n+o*(i%2?1:-1)+Math.sin(i*5+r)*.05,x=ACT.x+Math.cos(a)*r,y=ACT.y+Math.sin(a)*r;if(!LOW.toro.some(q=>hyp(q.x-x,q.y-y)<2.6)&&!D.finds.some(f=>hyp(f[1]-x,f[2]-y)<2))CROWD.push({x,y,z:fl(x,y),k:(i*3+(r|0))%2,a:-Math.PI/2,s:.8+.4*Math.random()})}
const eye={x:ACT.x,y:ACT.y+6,i:0,w:0,on:0,hold:0};let cyc=0,seen=0,turned=0,warm=0;const PATROL=[1,3,0,4,2];
const CY=[3.3,4.0,6.1,6.6],face=()=>{return Math.min(4,step_());if(seen>0)return 5;if(G.mode!=='swim'){const x=eye.x-ACT.x;return Math.abs(x)<5?4:3}return cyc<CY[0]?0:cyc<CY[1]?1+Math.min(2,((cyc-CY[0])/(CY[1]-CY[0])*3)|0):cyc<CY[2]?4:3-Math.min(2,((cyc-CY[2])/(CY[3]-CY[2])*3)|0)};
const step_=()=>now(LOW),looks=()=>turned>0?G.mode==='swim'?F:B:step_()<4?LOW.toro[step_()]:step_()<5?STAGE:B;
const rest_=()=>LOW.toro.filter(o=>!o.lit).sort((a,b)=>hyp(a.x-B.x,a.y-B.y)-hyp(b.x-B.x,b.y-B.y))[0];
/* his lantern, held up beside one of them, and it burns. They light in any order; the one on the stage opens its eyes a little more each time */
function play(dt){const T=LOW.toro,n=step_(),in_=hyp(B.x-LOW.x,B.y-LOW.y)<LOW.r+10;{const w=rest_()||B;for(const o of CROWD)o.a+=wrap(aim(o,w)-o.a)*Math.min(1,dt*2.6*o.s)}
  if(G.mode!=='row'||!in_||n>=5||Q.film()){warm=0;return}const i=Q.lamp()?T.findIndex(o=>!o.lit&&hyp(o.x-B.x,o.y-B.y)<7):-1;T.forEach((o,j)=>{if(j!==i)o.warm=0});if(i<0){warm=0;return}
  const o=T[i];warm+=dt;o.warm=clamp(warm/.7,0,1);if(warm>.7){warm=0;o.warm=0;/* the order in which he lit them is the order they have from now on */T.splice(i,1);T.splice(n,0,o);deep.row=T.map(p=>FIVE.indexOf(p));Snd.flame();right(LOW,n+1,o.x,o.y,SURF+2)}}
/* those who came before him left three things. Nobody mentions it */
const LEFT={oldlamp:spot(-57.5,-4.5,7,.6),hilt:spot(FLOW[FLOW.length-1].x+2.8,FLOW[FLOW.length-1].y-1.6,7.4,.6),scarf:spot(ACT.x+5,ACT.y+1.4,-20,.6)};for(const f of D.finds)if(LEFT[f[0]]){f[1]=LEFT[f[0]].x;f[2]=LEFT[f[0]].y;f[3]=LEFT[f[0]].z+.1}
/* and the people who lived here. What they put down is where they put it; when he swims up with a light they are there again, for as long as he stays. No word is said about them, nothing is counted */
const LIVES=[[42,34],[31,45],[-44,38],[-3,-7],[46,42],[22,48],[-118,24],[10,68]].map(([x,y],i)=>{let b=null;for(const r of[2,1.5,1])for(const m of[.6,7,10]){if(m<1&&Math.abs(y-40)>7)continue;const o=spot(x,y,m,r);if(!b&&flat(o.x,o.y,m,r)&&G.main(o.x,o.y)&&!D.finds.some(f=>hyp(f[1]-o.x,f[2]-o.y)<2.5))b=o}return{...(b||spot(x,y,10,.6)),i,v:0}});q.lives=q.lives||[];
// ---- what is right, and when it is all done
const now=P=>P.free?NEED[P.id]:Math.min(NEED[P.id],deep[P.id]||0),done=P=>now(P)>=NEED[P.id],lamps=P=>P.free||done(P)?5:Math.floor(now(P)*5/NEED[P.id]+.01);
function light(P,quick){const n=lamps(P);P.toro.forEach((o,i)=>{if(i<n&&!o.lit){o.lit=true;quick||Q.lit(P,i)}else if(i>=n&&o.lit&&!P.free){o.lit=false;Q.dark(P,i)}})}
function right(P,n,x,y,z){if(n<=now(P))return;deep[P.id]=n;G.breath=G.maxB();Snd.find();if(z<SURF)for(let i=0;i<16;i++)bub.push({x:x+rnd(),y:y+rnd(),z:z+.5,s:1+Math.random()*2.4,v:2+Math.random()*4});else Q.burst(x,y,z,22,3);light(P);G.save();if(n>=NEED[P.id])finish(P,x,y)}
function finish(P,x,y){carry=0;scene(4.6,f=>{f.c=[x,y];f.u=f.t/1.2;G.breath=G.maxB();if(f.t>1.2&&!f.f.a){f.f.a=1;Snd.bell(0)}if(f.t>2.8&&!f.f.b){f.f.b=1;Snd.low();Q.pass(x,y)}},()=>{if(G.mode==='swim')G.rise()})}
const at=(x,y,L,r)=>{let b=null,m=r;for(const o of L){const d=hyp(o.x-x,o.y-y);if(d<m){m=d;b=o}}return b};
const mirror=()=>done(LIB)?null:G.mode==='land'?at(F.x,F.y,MIR.slice(0,2),2.2):G.mode==='row'&&raft.tied?at(B.x,B.y,[RAFT],5.6):null;
function turn(o){o.a=(o.a+1)%16;q.turned[o.id]=o.a;Snd.turn();ray=beam();if(ray.n>now(LIB)){const e=ray.n<3?MIR[ray.n]:BOOK;right(LIB,ray.n,e.x,e.y,e.z+1.5)}G.save()}
function step(dt){t+=dt;const in_=G.mode==='swim';if(hyp(B.x-RAFT.x,B.y-RAFT.y)<40)float_(dt);if(G.playing)play(dt);
  for(const o of LIVES){const n=in_&&hyp(F.x-o.x,F.y-o.y)<4.2&&F.z-o.z<6;o.v=clamp(o.v+(n?dt*1.5:-dt*.6),0,1);if(n&&o.v>.5&&!o.on){o.on=1;if(!q.lives.includes(o.i)){q.lives.push(o.i);G.breath=Math.min(G.maxB(),G.breath+5);G.save()}Snd.hum(o.i%4)}if(o.v<=0)o.on=0}
  if(!in_){if(carry>0&&G.mode!=='leap')carry=0;cyc=(cyc+dt)%CY[3];return}
  const x=F.x,y=F.y;if(hyp(x-GLA.x,y-GLA.y)<34&&!done(GLA)){const i=FLOW.findIndex((o,i)=>(i===0||deep.buds.includes(i))&&hyp(o.x-x,o.y-y)<2.2);if(i>=0){if(carry<8.4){Snd.flame();for(let k=0;k<10;k++)bub.push({x:x+rnd(),y:y+rnd(),z:F.z+.4,s:1+Math.random()*2,v:3});G.breath=Math.min(G.maxB(),G.breath+5)}carry=9}
    else if(carry>0){const a=carry;carry-=dt;if(carry<=0){carry=0;Snd.snuff()}else if(carry<2.5&&(a*2.5|0)!==(carry*2.5|0))Snd.tap(.4);for(let j=1;j<FLOW.length&&carry>0;j++)if(!deep.buds.includes(j)&&hyp(FLOW[j].x-x,FLOW[j].y-y)<2.1){const o=FLOW[j];o.w=t;if(SEQ[deep.buds.length]===j){deep.buds.push(j);carry=9;right(GLA,deep.buds.length,o.x,o.y,o.z+1)}else{/* it is not its hour. It looks, and shuts, and the light is gone */o.no=t;carry=0;Snd.snuff();Snd.hum(0,true);G.breath=Math.max(1.5,G.breath-1);for(let k=0;k<12;k++)bub.push({x:o.x+rnd(.6),y:o.y+rnd(.6),z:o.z+1.4,s:1+Math.random()*1.6,v:2})}}}}}
/* what he dives for, when the boat is over it */
const todo=P=>P.free||done(P)||P===LIB?[]:P===GLA?[FLOW[0],...FLOW.filter((o,i)=>i&&!deep.buds.includes(i))]:[];
const near=(x,y,r=8.5)=>{let b=null,m=r;for(const P of WARDS)for(const o of todo(P)){const d=hyp(o.x-x,o.y-y);if(d<m){m=d;b=[o.x,o.y,o.z]}}if(!b)for(const o of LIVES){const d=hyp(o.x-x,o.y-y);if(d<Math.min(r,6)&&!q.lives.includes(o.i))b=[o.x,o.y+1.8,o.z]}return b},pull=(x,y)=>{const o=at(x,y,WARDS.flatMap(todo),2.3)||at(x,y,LIVES,3.6);return o?o.z+.6:null},first=P=>P===LIB?M0:P===GLA?FLOW[0]:{x:ACT.x,y:ACT.y+5};
function draw(see,R){const I=G.items,L=G.lights,K=G.sparks;
  for(const o of LIVES)if(see(o,R)){const on=o.v>.85||o.v>.12&&Math.sin(t*23+o.i)+Math.sin(t*37)<o.v*3-1.6;I.push({k:'lives',x:o.x,y:o.y,z:o.z+.95,f:o.i*2+(on?1:0)});if(o.v>0){L.push({x:o.x,y:o.y,z:o.z+1,r:3.4*o.v});if(Math.random()<.25*o.v)K.push({x:o.x+rnd(1.6),y:o.y+rnd(1.3),z:o.z+.6+Math.random()*2,b:.9})}else if(WARDS.some(P=>P.free)&&!q.lives.includes(o.i)&&(t+o.i*.9)%3.4<.3)K.push({x:o.x,y:o.y,z:o.z+1.6,b:.8})}
  if(see(LIB,R+30)){const all=BOOK.on||done(LIB);
    for(const o of TRACE)if(see(o,R))top.push({k:'trace',x:o.x,y:o.y,z:o.z+.06,f:o.f,a:0,s:o.y-.65});
    for(const o of MOSS)if(see(o,R))top.push({k:'moss',x:o.x,y:o.y,z:o.z+.1,f:o.f,a:0,s:G.mode==='land'&&hyp(o.x-F.x,o.y-F.y)<1.9?Math.max(o.y-.65,F.y+.02):o.y-.65});
    for(const o of[M0,M1]){top.push({k:'post',x:o.x,y:o.y,z:o.z+1.3,f:(o.a+4)%16+(o.on?16:0),a:0,s:o.y-.6});if(o.on)L.push({x:o.x,y:o.y,z:o.z+1,r:2.4})}
    /* the sun comes down on the first */for(let i=0;i<6;i++)K.push({x:M0.x+Math.sin(i*2.4+t*.3)*.6,y:M0.y+Math.cos(i*3.1+t*.2)*.4,z:M0.z+2+((t*1.1+i*1.5)%8),b:.7});
    const wob=Math.round(Math.sin(t*1.5)*.7)/13,y=raft.y+wob;top.push({k:'float',x:raft.x,y,f:2,a:0,s:y+.9});top.push({k:'post',x:raft.x,y:y+.15,z:SURF+1.5,f:(RAFT.a+4)%16+(RAFT.on?16:0),a:0,s:y});if(RAFT.on)L.push({x:raft.x,y,z:SURF+1,r:2.6});else if(!raft.tied&&(t%3)<.25)K.push({x:raft.x+.3,y,z:SURF+2.6,b:.9});
    PILE.forEach((o,i)=>top.push({k:'pile',x:o.x,y:o.y,z:SURF+.35,f:raft.tied?1:0,a:0,s:o.y}));
    top.push({k:'lect',x:BOOK.x,y:BOOK.y,z:SURF+.35,f:all?1:0,a:0,s:BOOK.y});if(all)L.push({x:BOOK.x,y:BOOK.y,z:SURF,r:4+.2*Math.sin(t*2)});if(Math.random()<.02)G.rip.push({x:BOOK.x,y:BOOK.y,age:.05,life:1.6,amp:.35});
    for(const[a,b,hit]of ray.out){const d=hyp(b.x-a.x,b.y-a.y),n=Math.ceil(d*2.2);for(let i=1;i<n;i++){const u=(i+t*3%1)/n;if(!hit&&u>.35&&(i*7%10)/10<u)continue;K.push({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,z:a.z+1.9+(b.z-a.z)*u,b:hit?1:.6})}}}
  if(see(GLA,R+24)){I.push({k:'dial',x:DIAL.x,y:DIAL.y,z:DIAL.z+.35,f:GLA.free?4:deep.buds.length});L.push({x:DIAL.x,y:DIAL.y,z:DIAL.z+.5,r:2.4});const cold=hyp(F.x-GLA.x,F.y-GLA.y)<36&&G.mode==='swim';FLOW.forEach((o,i)=>{const on=i===0||deep.buds.includes(i)||GLA.free,no=o.no&&t-o.no<1.1;I.push({k:'buds',x:o.x,y:o.y,z:o.z+.9,f:HUE[i]*3+(on?o.w&&t-o.w<.35?1:2:no?t-o.no<.5?2:1:cold&&carry>0&&hyp(o.x-F.x,o.y-F.y)<5.5?1:0)});if(on){L.push({x:o.x,y:o.y,z:o.z+1,r:3+.25*Math.sin(t*2+i)});if(Math.random()<.14)K.push({x:o.x+rnd(.5),y:o.y+rnd(.4),z:o.z+1.6+Math.random(),b:.9})}});
    if(carry>0&&cold){L.push({x:F.x,y:F.y,z:F.z,r:1.6+3.4*carry/9});for(let i=0;i<4;i++){const a=t*3+i*1.57;if(i<carry/2)K.push({x:F.x+Math.cos(a)*.9,y:F.y+Math.sin(a)*.7,z:F.z+.8,b:1})}}}
  if(!LOW.free&&see(ACT,R+26)){const over=done(LOW);
    for(const o of CROWD)if(see(o,R)){const f=((Math.round((o.a+Math.PI/2)/(Math.PI/4))%8)+8)%8,up=over?Math.abs(Math.sin(t*5*o.s+o.x))*.5:0;I.push({k:'crowd',x:o.x,y:o.y,z:o.z+.9+up,f:o.k*8+f});L.push({x:o.x,y:o.y,z:o.z+.8,r:1.5});if(over&&Math.random()<.1)K.push({x:o.x+rnd(.4),y:o.y,z:o.z+1.6+Math.random()*2,b:1})}
    const on=over;if(over){I.push({k:'foot',x:STAGE.x,y:STAGE.y,z:STAGE.z+.5,f:on?1:0});L.push({x:STAGE.x,y:STAGE.y,z:STAGE.z+.6,r:on?4:1.6+.5*Math.sin(t*2)})}
    if(!over){const f=face();I.push({k:'actor',x:ACT.x,y:ACT.y,z:ACT.z+2,f});if(f>3)L.push({x:ACT.x,y:ACT.y-.5,z:ACT.z+2.6,r:f>4?4.4:2.6});}}}
const holes=h=>{for(const o of LIVES)if(o.v>0)h(o.x,o.y,o.z+1,70*o.v);if(!LIB.free){for(const o of[M0,M1])h(o.x,o.y,o.z+1,o.on?56:30);h(raft.x,raft.y,SURF+1,RAFT.on?56:24);if(BOOK.on)h(BOOK.x,BOOK.y,SURF+1,90);for(const[a,b,hit]of ray.out)for(let i=0;i<(hit?6:4);i++)h(a.x+(b.x-a.x)*i/6,a.y+(b.y-a.y)*i/6,SURF+1,34,.7)}if(!GLA.free){FLOW.forEach((o,i)=>{if(!i||deep.buds.includes(i))h(o.x,o.y,o.z+1,64)});h(DIAL.x,DIAL.y,DIAL.z,46)}if(carry>0)h(F.x,F.y,F.z,40+60*carry/9);
  if(!LOW.free){for(const o of CROWD)h(o.x,o.y,o.z+.9,20,.8);if(!done(LOW)){h(ACT.x,ACT.y,ACT.z+2.6,face()>3?60:34)}if(done(LOW))h(STAGE.x,STAGE.y,STAGE.z+.6,done(LOW)?90:36)}};
for(const P of WARDS)light(P,1);
return{step,draw,holes,near,pull,first,done,now,light,NEED,MIR,BOOK,RAFT,raft,SEQ,DIAL,FLOW,STAGE,ACT,CROWD,eye,LEFT,LIVES,deep,get carry(){return carry},get cyc(){return cyc},set cyc(v){cyc=v},face,get seen(){return seen},get turned(){return turned},
  label:()=>mirror()?'Turn':null,act(){const o=mirror();if(!o)return false;turn(o);return true}}}
