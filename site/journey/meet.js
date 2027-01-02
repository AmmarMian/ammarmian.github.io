/* The old turtle in the open sea: where it goes round before the battle, and what it does after. Touch it, and the battle begins. */
function Meet(G){
const HOME=[-132,-20],FZ=10.7,TZ=9.3,TAU=Math.PI*2,wrap=a=>a-TAU*Math.round(a/TAU),clamp=(v,a,b)=>v<a?a:v>b?b:v,ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
const T={x:HOME[0]+5,y:HOME[1],z:TZ,a:Math.PI/2,p:0,f:0},F=G.F,ALL=Battle.RULES.turtle.max;let step_=0,rest_=0,rang=0,st='roam',t=0,orbit=0,seen_=false,lit=0,wait=0,far=4,ropes=G.S.strands??ALL;
const bubbles=(x,y,z,n,s=1)=>{for(let i=0;i<n;i++)G.bub.push({x:x+(Math.random()-.5)*s,y:y+(Math.random()-.5)*s,z:z+Math.random()*.6,s:1+Math.random()*2.2,v:2.4+Math.random()*3})},go=s=>{st=s;t=0},to=()=>Math.atan2(T.y-F.y,T.x-F.x);
const save=()=>{G.S.strands=ropes;G.S.freed=/friend|gone|free|lift/.test(st)?1:0;G.save()};
async function begin(){go('battle');G.pause(true);G.Snd.fight(3);const r=await Battle.start({Snd:G.Snd,kind:'turtle',place:'under',gift:'wrack',hp:ropes,hand:G.hand(),taught:!!G.S.taught});ropes=r.hp;G.S.taught=1;G.Snd.fight(0);G.pause(false);G.breath=G.maxB();
  if(r.how==='won'){go('free');const a=to();T.x=F.x+Math.cos(a)*3.6;T.y=F.y+Math.sin(a)*3.6}else{go('roam');wait=5;G.rise()}save()}
function step(dt){t+=dt;if(st==='roam'){wait-=dt;if(wait<0&&Math.hypot(T.x-F.x,T.y-F.y)<4.4){begin();return true}return false}
  if(st==='battle')return true;if(st!=='free'&&st!=='lift')return false;
  F.p+=dt*.8;F.v=0;const a=to();F.a=wrap(F.a+wrap(a-F.a)*Math.min(1,dt*5));
  if(st==='free'){if(t<dt*1.5){orbit=a;far=Math.hypot(T.x-F.x,T.y-F.y)}orbit+=dt*TAU/3.4;far+=(4.3-far)*Math.min(1,dt*1.5);T.x=F.x+Math.cos(orbit)*far;T.y=F.y+Math.sin(orbit)*far;T.a=wrap(T.a+wrap(orbit+Math.PI/2-T.a)*Math.min(1,dt*5));T.p+=dt*1.1;T.f=T.p*8&7;T.z+=(TZ-T.z)*Math.min(1,dt*2);F.z+=(FZ-F.z)*dt*2;if(t>3.4){go('lift');G.Snd.surface()}return true}
  T.x+=(F.x-Math.cos(T.a)*.3-T.x)*Math.min(1,dt*2.6);T.y+=(F.y-Math.sin(T.a)*.3-T.y)*Math.min(1,dt*2.6);T.p+=dt*1.3;T.f=T.p*8&7;F.a=wrap(F.a+wrap(T.a-F.a)*Math.min(1,dt*3));
  if(t<1.1)T.z+=(F.z-2-T.z)*Math.min(1,dt*3);else{T.z=Math.min(11.4,T.z+3.2*Math.min(1,t-1.1)*dt);F.z=Math.max(F.z,Math.min(12.9,T.z+1.7));if(Math.random()<dt*10)bubbles(T.x,T.y,T.z,1,3)}
  if(t>1.1&&F.z>12.6){go('friend');lit=0;seen_=true;save();G.splash(F.x,F.y,.7);G.rise();G.freed();G.Snd.hum(0)}return true}
function always(dt){if(st==='roam'){orbit+=dt*.24;const x=HOME[0]+Math.cos(orbit)*5,y=HOME[1]+Math.sin(orbit)*5,dx=x-T.x,dy=y-T.y,m=Math.hypot(dx,dy),v=Math.min(m,dt*2.2);if(m>.01){T.x+=dx/m*v;T.y+=dy/m*v}T.a=wrap(T.a+wrap((m>.6?Math.atan2(dy,dx):orbit+Math.PI/2)-T.a)*Math.min(1,dt*2));T.p+=dt*.5;T.f=T.p*8&7;T.z+=(TZ-T.z)*Math.min(1,dt*2);if(Math.random()<dt*2.2)bubbles(T.x,T.y,T.z+1,1,2)}
  /* it goes round the boat once, to say goodbye, and then away to its own water */
  if(st==='friend'){lit+=dt;const B=G.B;if(lit<dt*1.5)orbit=Math.atan2(T.y-B.y,T.x-B.x);if(lit<9.5){orbit+=dt*TAU/8.5;const x=B.x+Math.cos(orbit)*4.8,y=B.y+Math.sin(orbit)*4.8;T.x+=(x-T.x)*Math.min(1,dt*2);T.y+=(y-T.y)*Math.min(1,dt*2);T.a=wrap(T.a+wrap(orbit+Math.PI/2-T.a)*Math.min(1,dt*3));T.p+=dt;T.z+=(10.9-T.z)*Math.min(1,dt*1.5)}else go('gone');T.f=T.p*8&7}
  if(st==='gone'){lit+=dt;orbit+=dt*.16;const L=G.leads(),o=L&&L[step_%4];let dx=HOME[0]+Math.cos(orbit)*9-T.x,dy=HOME[1]+Math.sin(orbit)*9-T.y;if(o){dx=o[0]-T.x;dy=o[1]-T.y}const m=Math.hypot(dx,dy),v=Math.min(m,dt*(o?4.6:1.7));if(o&&m<1.6){rest_+=dt;if(rest_>.2&&!rang){rang=1;G.rip.push({x:T.x,y:T.y,age:0,life:2.6,amp:1.2});if(Math.hypot(G.B.x-T.x,G.B.y-T.y)<40)G.Snd.hum(step_%4)}if(rest_>(step_%4===3?5:2)){step_++;rest_=0;rang=0}}else if(!o)step_=0;if(m>.01){T.x+=dx/m*v;T.y+=dy/m*v;T.a=wrap(T.a+wrap(Math.atan2(dy,dx)-T.a)*Math.min(1,dt*1.5))}T.p+=dt*.5;T.f=T.p*8&7;T.z+=(8.9-T.z)*Math.min(1,dt*.6)}}
if(G.S.freed){st='gone';T.x=HOME[0]+9;T.y=HOME[1]}
return{T,step,always,sx:0,time:dt=>dt,frame:null,draw(sw,sparks){const a={x:T.x,y:T.y,z:T.z,a:T.a};sw.push({...a,k:'elder',f:T.f});if(st!=='roam'&&st!=='battle')return;for(let k=4-Math.ceil(ropes/3);k<4;k++)sw.push({...a,k:'ties',f:k});sw.push({...a,k:'ties',f:4})},
  restart(){ropes=ALL;wait=0;orbit=0;T.x=HOME[0]+5;T.y=HOME[1];T.z=TZ;seen_=false;go('roam');save()},act(){return G.mode==='swim'&&/battle|free|lift/.test(st)},label:()=>null,leave:()=>false,get busy(){return G.mode==='swim'&&(st==='free'||st==='lift')},
  cam(){const l=G.eye();if(l)return l;if(/friend|gone/.test(st)&&lit<11&&seen_){if(G.keys.l||G.keys.r||G.keys.u||G.keys.d||G.ptr.on||G.pad.m)seen_=false;const A=G.mode==='row'?G.B:F,u=ease((lit-1.2)/3)*(1-ease((lit-8.2)/2.6));return [A.x+(-139-A.x)*u,A.y-A.y*u]}return G.mode==='swim'&&(st==='free'||st==='lift')?[F.x,F.y]:null},
  get state(){return{st,t,ropes}}}}
