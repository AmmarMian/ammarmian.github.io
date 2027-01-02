/* What happens in the south, on hand.js. South.fall(): how it began. South.run(): how it ends. Both go by the beats of their music */
const South=(()=>{
const H=Hand,Z=H.Z,{clamp,sm,mix,out,inn,add,sub,len,nrm,mx3,TAU}=H.util,BT=H.BT,calm=H.calm,RULES={hearts:5,good:.17,perfect:.065,lead:1.15};
const keys=(b,L)=>{if(b<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(b<=L[i][0]){const u=(b-L[i-1][0])/(L[i][0]-L[i-1][0]),e=(L[i][2]||sm)(u),A=L[i-1][1],B=L[i][1];return Array.isArray(A)?A.map((v,j)=>mix(v,B[j],e)):mix(A,B,e)}return L[L.length-1][1]},lin=u=>u;
/* where the beats of the film are in the recording, in seconds: on the accents of the orchestra */
const MAP={hand:[[0,0],[24,13],[28,15.4],[32,18.07],[36,20.72],[40,23.39],[48,27.28],[52,29.97],[56,32.65],[60,35.31],[64,37.97],[68,39.81],[72,42.45],[76,45.11],[80,47.77],[84,51.2],[86,53.6],[100,61.2],[103,62.85],[105.5,64.2],[108,65.62],[118,72.5],[132,82],[153,96.5]],legend:[[0,0],[7.5,13],[11,22],[15,30],[21.5,43],[26.8,54],[29.2,57],[31,62],[32.5,65.5],[39,84]]};
const conv=(x,L,i,j)=>{let k=1;while(k<L.length-1&&x>L[k][i])k++;const a=L[k-1],b=L[k];return a[j]+(x-a[i])*(b[j]-a[j])/(b[i]-a[i])},sec=b=>conv(b,MAP[run.name],0,1),beat=s=>conv(s,MAP[run.name],1,0);
let run=null,raf=0,last=0;const hash=i=>{const x=Math.sin(i*127.1)*43758.5;return x-Math.floor(x)};
// ---- one film: its clock, its hands, its end
async function film(name,step,end,o={}){await H.load();H.fresh();H.parts.length=H.ghosts.length=H.streaks.length=0;H.Z.stub=1;H.sink=0;H.tilt(H.LEAN[0]);for(let i=0;i<5;i++)H.bend[i]=.12;H.volume(o.vol??1,!!o.mute);H.on=true;
  return new Promise(done=>{if(Thumbs.coarse())o.hand='touch';run={name,b:0,prev:-1,t:0,step,end,o,done,press:null,hold:false};if(!window.__still)H.music(name==='legend'?'tale':name);last=performance.now();const go=n=>{if(!run)return;raf=requestAnimationFrame(go);const dt=Math.min(.05,(n-last)/1000);last=n;if(!window.__still)tick(dt)};raf=requestAnimationFrame(go)})}
function tick(dt,show=true){const r=run;if(!r)return;r.t+=dt;H.T+=dt;r.prev=r.b;let s=sec(r.b)+dt;const m=H.now();if(m!=null&&m>0){const d=m-s;s+=Math.abs(d)>.8?d:d*.12}r.b=Math.max(r.prev,beat(s));H.flow(dt);r.step(r.b,dt,r);if(run!==r)return;if(show){H.paint();hud()}if(r.b>=r.end)finish('done')}
function finish(how){const r=run;if(!r)return;run=null;Thumbs.set(false,null);cancelAnimationFrame(raf);H.hush(1.5);H.say('');r.done(how)}
const at=b=>run.prev<b&&run.b>=b,seek=b=>{run.b=b;run.prev=b-.001;if(!window.__still)H.music(run.name,sec(b))};
// ---- hands: the sword and the feet, as in the church
const press=v=>{if(run)run.press=v};
addEventListener('keydown',e=>{if(!run||e.metaKey||e.ctrlKey||e.altKey)return;const c=e.code;if(c==='Escape'){if(run.o.skip!==false){e.preventDefault();e.stopImmediatePropagation();skip()}return}const v=/^(Space|Enter|KeyJ|KeyX)$/.test(c)?'b':/^(Arrow|KeyW|KeyA|KeyS|KeyD|KeyQ|KeyZ)/.test(c)?'f':null;if(v){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){run.o.hand='keys';press(v)}}},true);
addEventListener('pointerdown',e=>{if(!run||e.target.closest('button'))return;run.o.hand=e.pointerType==='touch'?'touch':run.o.hand;const v=e.pointerType==='mouse'?(e.button===2?'f':'b'):e.clientX>innerWidth/2?'b':'f';press(v);if(run.o.hand==='touch')Thumbs.hit(v)},true);addEventListener('contextmenu',e=>run&&e.preventDefault());
let pads=[];const gamepad=()=>{const g=[...(navigator.getGamepads?.()||[])].find(Boolean);if(!g)return;const n=g.buttons.map(b=>b.pressed);if(n[0]&&!pads[0]){run.o.hand='pad';press('b')}if(n[1]&&!pads[1]){run.o.hand='pad';press('f')}pads=n};
document.addEventListener('visibilitychange',()=>{if(run){H.suspend(document.hidden);last=performance.now()}});
const skip=()=>{if(run&&run.skip)run.skip();else finish('skipped')};
// ---- what is written over it: rings, and hearts in pixels
const HEART=['0110110','1111111','1111111','0111110','0011100','0001000'];let marks=[];
const keyOf=v=>{const h=run.o.hand;return h==='touch'?(v==='b'?'tap right':'tap left'):h==='pad'?(v==='b'?'A':'B'):v==='b'?'Space':'Arrow key'};
function hud(){const g=H.hud,c=g.canvas,W=c.width,Y=c.height,k=(devicePixelRatio||1)*(innerWidth<700?.8:1);g.clearRect(0,0,W,Y);if(!run)return;const r=run;
  const loop=(q,R,l,col)=>{g.beginPath();g.arc(q[0],q[1],R,0,TAU);g.strokeStyle='#1408109c';g.lineWidth=(l+4.5)*k;g.stroke();g.strokeStyle=col;g.lineWidth=l*k;g.stroke()},place=p=>{const q=H.scr(p)||[W/2,Y/2];return[clamp(q[0],90*k,W-90*k),clamp(q[1],Math.max(Y*.11,0)+100*k,Y*.89-60*k)]};
  for(const m of marks){const f=(r.t-m.t)/.4;if(f>1)continue;g.globalAlpha=1-f;loop(m.q,(26+26*f)*k,3.2,m.r==='miss'?'#ff6a4a':m.r==='perfect'?'#ffe08a':'#fff6dc')}marks=marks.filter(m=>r.t-m.t<.4);
  const q=r.q&&r.q.i<r.q.L.length?r.q.L[r.q.i]:null;{const s=q?sec(q.b)-sec(r.b):99;Thumbs.set(r.o.hand==='touch'&&s<RULES.lead+1.2,q&&!q.r&&s<RULES.lead?q.v:'')}if(q&&!q.r){const s=sec(q.b)-sec(r.b),u=1-s/RULES.lead;if(u>0){const p=place(q.p()),b=q.v==='b',e=Math.min(1,u*6);q.at=p;g.globalAlpha=Math.min(1,u*5);loop(p,26*k,3.2,'#ffe9b8');const R=(26+Math.max(-10,(1-u)*118))*k;if(R>3)loop(p,R,Math.abs(s)<RULES.good?4.5:2.2,'#ffe9b8');
    const z=k*(1+.9*(1-e)),col=b?'#d8f0ff':'#ffc14a';g.save();g.translate(p[0],p[1]-51*k);g.scale(z,z);g.lineJoin=g.lineCap='round';g.beginPath();if(b){g.moveTo(-15,13);g.quadraticCurveTo(0,4,16,-16);g.quadraticCurveTo(9,6,-15,13);g.closePath();g.moveTo(-13,3);g.lineTo(-4,13)}else if(r.o.hand==='touch')Thumbs.draw(g,'f',col);else for(const y of[3,-9]){g.moveTo(-13,y+9);g.lineTo(0,y-3);g.lineTo(13,y+9)}if(b||r.o.hand!=='touch'){g.strokeStyle='#140810d0';g.lineWidth=b?8:10;g.stroke();g.strokeStyle=col;g.lineWidth=b?2.5:4.6;g.stroke()}if(b){g.fillStyle='#fff';g.fill()}
    if((r.know[q.v]||0)<2){g.font='600 20px Cormorant,serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#140810d0';g.strokeText(keyOf(q.v),0,-25);g.fillStyle=col;g.fillText(keyOf(q.v),0,-25)}g.restore()}}
  if(r.beat){const e=r.t-r.beat.t;if(e<1.9){const p=Math.round(4*k),n=RULES.hearts,X=Math.round(W/2-n*4*p),y0=Math.round(Y*.89-9*p),sk=!r.beat.up&&e<.3?Math.round(Math.sin(r.t*90)*3)*p:0;g.globalAlpha=Math.min(1,e*9)*Math.min(1,(1.9-e)*3);for(const pass of[0,1])for(let h=0;h<n;h++)HEART.forEach((row,j)=>{for(let i=0;i<7;i++)if(row[i]==='1'){const x=X+sk+h*8*p+i*p,y=y0+j*p;if(!pass){g.fillStyle='#16101c';g.fillRect(x-p/2,y-p/2,p*2,p*2)}else{g.fillStyle=h<r.hearts?j===1&&i===1?'#f5cbe7':'#bd3c2a':'#3b4060';g.fillRect(x,y,p,p)}}})}}g.globalAlpha=1}
// ---- pressing at the right moment
function judge(dt){const r=run,Q=r.q;if(!Q)return;gamepad();const q=Q.L[Q.i];if(!q){r.press=null;return}const s=sec(r.b)-sec(q.b);if(!q.r){if(r.o.auto&&s>=0){q.r=r.o.auto===2&&hash(Q.i+.5)<.5?'miss':'perfect';tell(q)}else if(r.press&&s>-RULES.lead*.62){const e=Math.abs(s);q.r=r.press!==q.v||e>RULES.good?'miss':e<=RULES.perfect?'perfect':'good';tell(q)}else if(s>RULES.good){q.r='miss';tell(q)}}r.press=null;if(q.r&&s>=0&&!q.did){q.did=1;q.done&&q.done(q.r)}if(q.r&&s>=(q.r==='miss'?RULES.good:0)+.02){Q.i++}}
function tell(q){const r=run;marks.push({q:q.at||[H.hud.canvas.width/2,H.hud.canvas.height/2],t:r.t,r:q.r});if(q.r==='miss'){H.play('wood',.3);H.tone(110,.3,.12);r.row=0;if(!q.soft){r.hearts--;r.beat={t:r.t,up:0}}}else{r.know[q.v]=(r.know[q.v]||0)+1;H.tone(q.r==='perfect'?880:660,.5,.10);r.row=(r.row||0)+(q.r==='perfect'?1:.5);if(r.row>=3&&r.hearts<RULES.hearts){r.row=0;r.hearts++;r.beat={t:r.t,up:1}}}}
// ---- the end of it
const PALM=()=>H.toW(0,-2,16),DOCK=[0,2.9,205],ORDER=[4,0,1,2,3],HIT=[48,56,64,72,80],DUCK=[52,60,68,76];
const perch=i=>{const k=i===4?.55:.60;return add(H.onFinger(i,k),[i===4?-7:(i-1.5)*3,-4,13])};
/* where he is between two places: gone, and there, by a way round the outside */
const way=(a,b,u,c=26,i=0)=>{const e=u<.5?4*u*u*u:1-(2-2*u)**3/2,p=mx3(a,b,e),s=Math.sin(e*Math.PI);return[p[0]+(i%2?-1:1)*s*c*.5,p[1]+s*c*.45,p[2]+s*c]};
function ending(o={}){const fresh_=()=>({i:0,L:[]}),free=[0,0,0,0,0],lost=[0,0,0,0,0];let ph=0,ghost_=0,blow_=0,rel=null,slash=null,hurt=-9,spin=-9,pos=[...DOCK],was=[...DOCK],face=1.57;
  const setPhase=(n,b)=>{const r=run;ph=n;r.hearts=RULES.hearts;r.row=0;const L=[];
    if(n===0){for(const[x,v]of[[28,'f'],[32,'f'],[36,'b']])L.push({b:x,v,p:()=>add(pos,[0,8,0]),done:k=>{if(k==='miss'){hurt=r.t;Z.shake=3.5;H.play('hurt',.5);H.spark(add(pos,[0,5,0]),14,20,[1.5,.4,.2])}else if(v==='f'){H.play('swish3',.6);H.spark([0,2,206],20,18,[1,1,1],.8,-26);Z.shake=1.2}else{H.play('metal',.7);H.play('boom',.5);H.spark(add(pos,[0,8,-5]),60,34,[1.5,1.2,.6],.8);Z.shake=3;Z.wave=[...add(pos,[0,6,-4]),2]}}});L.push({b:40,v:'f',p:()=>add(pos,[0,8,0]),soft:1,done:k=>H.play('swish2',.7)})}
    if(n===1){free.fill(0);lost.fill(0);HIT.forEach((x,i)=>{L.push({b:x,v:'b',p:()=>H.onFinger(ORDER[i],.5),done:k=>{const f=ORDER[i];slash={t:r.t,i:f,big:k==='perfect'};if(k==='miss'){lost[f]=1;hurt=r.t;H.play('metal',.5,.7);Z.shake=2}else{free[f]=r.b;H.play('cut1',.9);H.play('glass2',.35,.6);Z.shake=2.6;const p=H.onFinger(f,.5);H.spark(p,70,38,[1.5,1.15,.5]);H.smoke(p,26,9,7);Z.wave=[...p,2];tear(p)}}});if(i<4)L.push({b:DUCK[i],v:'f',p:()=>add(pos,[0,8,0]),done:k=>{if(k==='miss'){hurt=r.t;Z.shake=3.5;H.play('hurt',.5)}else{spin=r.t;H.play('swish3',.6)}H.play('stone1',.5,.8)}})});L.sort((a,b)=>a.b-b.b)}
    if(n===2)for(const x of[100,103,105.5])L.push({b:x,v:'b',p:()=>add(pos,[0,10,0]),done:k=>{blow_=r.t;Z.shake=4;H.play('boom',.8);if(k==='miss'){hurt=r.t;H.play('hurt',.5)}else{H.play('metal',.8,.8);H.spark(add(pos,[0,10,0]),60,40,[1.5,1.2,.6]);Z.wave=[...add(pos,[0,9,0]),2]}}}),n;if(n===2)L.push({b:108,v:'b',p:()=>add(pos,[0,4,0]),soft:1});r.q={i:0,L};if(b!=null){for(const q of L)if(q.b<b)r.q.i++;seek(b)}};
  const tear=p=>{for(let k=0;k<3;k++){const P=[];for(let j=0;j<14;j++){const u=j/13,a=.9-u*2.6+k*.15;P.push(add(p,[Math.cos(a)*(20+k*4),Math.sin(a)*(20+k*4),9-Math.abs(u-.5)*8]))}H.streaks.push({P,w:2.6-k*.7,l:1,c:[1.6,1.2,.6]})}};
  const SHOT=(b,f)=>{const p=pos,n=H.nose(14);/* a closer glass for a hand held upright */
    if(b<10)return[add(f,[mix(15,26,b/10),mix(5,10,b/10),mix(34,62,sm(b/10))]),mx3(add(f,[0,8,-20]),[0,86,0],sm(b/7)),.72];
    if(b<17)return[mx3([84,58,128],[46,104,122],sm((b-10)/7)),mx3([0,92,10],[0,122,8],sm((b-10)/7)),.7];
    if(b<25.6)return[mx3([24,13,262],[18,10,252],sm((b-17)/8)),mx3([0,88,40],mx3(n,f,.42),sm((b-17)/3)),.95];
    if(b<30)return[add([44,13,246],[Math.sin(b)*2,0,0]),mx3(add(f,[0,6,0]),n,.38),.74];if(b<34)return[[-38,10,250],mx3(add(f,[0,6,0]),n,.36),.74];if(b<39)return[mx3([-58,11,246],[-44,9,240],sm((b-34)/3)),mx3(add(f,[0,7,0]),n,.34),.72];
    if(b<46){const u=sm((b-39)/5);return[mx3([104,34,232],[-66,100,118],u),mx3(add(f,[0,5,0]),add(f,[4,2,-10]),u),.78]}
    if(b<84){const w=(b-46)/38,near=HIT.reduce((m,h)=>Math.max(m,Math.exp(-(((b-h)/.9)**2))),0),th=mix(-.95,1.0,sm(w))+.25*Math.sin(b*.35),R=mix(112,66,near);return[add(mx3(f,[0,104,0],.3),[Math.sin(th)*R,mix(10,-9,near)+8*Math.sin(b*.5),Math.cos(th)*R*.95+12]),mx3(f,mx3([0,104,8],n,.35),.38*(1-near*.6)),.82]}
    if(b<92)return[mx3([110,58,190],[64,112,168],sm((b-84)/8)),mx3([0,98,0],[0,92,0],sm((b-84)/8)),.86];
    if(b<99)return[add(f,mx3([14,1,26],[9,-1.5,20],sm((b-92)/7))),mx3(add(f,[0,40,-20]),n,.75),1.0];
    if(b<108.1){const e=Math.floor((b-98)/3);return[add(f,e===1?[-40,9,40]:[mix(46,38,(b-98)/10),e>1?6:14,mix(48,40,(b-98)/10)]),add(f,[0,10,0]),.80]}
    if(b<118)return[mx3([26,92,42],[86,172,232],out((b-108.1)/8)),mx3(add(f,[0,8,0]),[0,84,-6],sm((b-108.1)/5)),.84];
    if(b<133)return[mx3([-74,168,136],[-26,134,84],sm((b-118)/14)),mx3([0,92,-4],[0,80,2],sm((b-118)/12)),.78];
    return[mx3([30,20,296],[6,24,330],sm((b-133)/16)),mx3([0,70,60],[0,44,0],sm((b-133)/12)),.74]};
  const step=(b,dt,r)=>{judge(dt);if(run!==r)return;
    if(r.hearts<=0&&!r.down){r.down=r.t;H.hush(1)}if(r.down){const u=(r.t-r.down)/2;Z.fade=1-sm(u);if(u>=1){r.down=0;hurt=-9;const[n,x]=[[0,23],[1,44],[2,93]][ph];setPhase(n,x);Z.fade=0;r.up=r.t}}else if(r.up){const u=(r.t-r.up)/1;Z.fade=sm(u);if(u>1)r.up=0}else Z.fade=b<3?sm(b/3):1;
    if(ph===0&&b>=42&&!r.down)setPhase(1);if(ph===1&&b>=84&&!r.down)setPhase(2);
    // the hours
    Z.dusk=0;Z.dawn=sm((b-113)/21);Z.lamps=sm((b-136)/10);Z.sun=b>108?[-.55,.62,.56]:[-.42,.52,-.74];
    // the Hand: it wakes finger by finger, then opens and holds him, and lies down
    const lay=sm((b-84.5)/10),M=H.MARK;H.tilt(mix(H.LEAN[0],H.LEAN[1],lay));const shel=sm((b-104)/3.4)*(1-sm((b-109)/5)),sleep=sm((b-122)/9);
    for(let i=0;i<5;i++){const fr=free[i]?clamp((b-free[i])/2.5):0,g=lost[i]?sm((b-84)/2):sm(fr);const all=b>=86?1:g;Z.heal[i]=all;Z.bind[i]=1-all;const tw=free[i]?.16*Math.exp(-(b-free[i])*1.1)*Math.sin((b-free[i])*9):0;let v=mix(.62+.05*Math.sin(b*.7+i),i===4?.10:.16+.05*Math.abs(i-1.5),all)+tw;v=mix(v,i===4?.62:.80,shel);v=mix(v,i===4?.34:.42,sleep);H.bend[i]=v}
    Z.heal[5]=Math.max(.10*free.filter(Boolean).length,b>108?sm((b-108)/4):0);if(ph===2||b>84)Z.heal[5]=Math.max(Z.heal[5],.3);
    // the way of the other
    Z.len=keys(b,[[0,1000],[112,1000],[130,300]]);Z.rad=keys(b,[[112,1],[130,.62]]);Z.pure=clamp((b-109.5)/7);Z.lid=sm((b-126)/4);Z.gone=0;
    let s=keys(b,[[0,M.top-250],[10,M.top-150],[18,M.face-22],[25.6,M.face+6],[28.1,M.bite1-6,inn],[30,M.a],[32.1,M.bite2-6],[34,M.b],[36.1,M.bite3-12],[38,M.bite3-60],[42,M.c],[84,M.round,lin],[92,M.sky,lin]]);
    if(b>92){s=keys(b,[[92,M.sky],[98.6,M.dive-96],[100.05,M.dive-3,inn],[101.6,M.dive-92,out],[103.05,M.dive-1,inn],[104.3,M.dive-80,out],[105.55,M.dive+1,inn],[107,M.dive-20,out],[108.2,M.dive-8],[111,M.dive-70,out],[114,M.dive-60],[130,M.nest]])}Z.s=s;
    Z.jaw=b<23?.06:b<25.6?1.0*sm((b-23.4)/.5)*(1-sm((b-25)/.6)):0;for(const x of[28,32,36,100,103,105.5])Z.jaw=Math.max(Z.jaw,1.0*clamp((b-x+1.1)/.7)*(1-clamp((b-x)/.12)));if(b>46&&b<108)Z.jaw=Math.max(Z.jaw,.22+.16*Math.sin(b*2.2));if(b>108)Z.jaw=Math.max(.0,.7*(1-sm((b-108)/8)));
    Z.pk=0;Z.ak=0;Z.face=null;for(const x of DUCK){const e=b-x;if(e>-1.5&&e<2){const k=e<0?inn((e+1.5)/1.5):1-sm(e/2);Z.pull=add(r.aim||pos,[0,3,0]);if(e<-.35||!r.aim)r.aim=[...pos];Z.pk=k*.96;Z.face=r.aim;Z.ak=clamp(k*1.3);Z.jaw=Math.max(Z.jaw,e<0?clamp((e+1.1)/.8):0)}}if(b>17&&b<25.8){Z.face=pos;Z.ak=sm((b-18)/2)*.85}
    if(b>99&&b<112){Z.face=pos;Z.ak=.75}
    // he
    let f=6,p,a=1.57,turn=0;
    if(b<27){const z=mix(330,DOCK[2],out(b/15));p=[0,DOCK[1],z];f=b<14?42+((r.t*1.4|0)&1):b<24?6:b<26?50:6;a=b<17?-1.57:-1.1}
    else if(b<40){p=[...DOCK];f=6;a=-.9;for(const[x,e]of[[28,1],[32,-1]]){const q=r.q.L.find(q=>q.b===x),u=(b-x+.35)/1.5;if(u>0&&u<1&&ph===0&&q&&q.r!=='miss'){const h=Math.sin(u*Math.PI);p=add(p,[e*15*Math.sin(u*Math.PI)**.6,13*h,3*h]);f=13;turn=-e*TAU*sm(u)}}if(b>34.8&&b<37.6)f=b<36?49:b<36.5?50:51;if(b>=39.2)f=7}
    else if(b<46){const u=clamp((b-40)/3.6);p=way(DOCK,perch(ORDER[0]),u,46,1);f=u<1?u<.15?24:48:6;turn=u>.2&&u<.85?-TAU*sm((u-.2)/.65):0}
    else if(b<84){/* at every beat he is somewhere, and between two of them nobody could say where */const i=clamp(Math.floor((b-44)/8),0,4),h=HIT[i],e=b-h,A=perch(ORDER[i]),side=i%2?-1:1;
      if(e<.45){const u=clamp((e+.38)/.5),d=[-18*side*(1-2*out(u)),9*(1-2*out(u)),3];p=add(A,d);f=e<-.38?7:u<.5?8:9;a=side>0?.4:2.7;if(e>-2&&e<-.38)f=(b*2|0)&1?6:7}
      else if(i<4){const B=perch(ORDER[i+1]),x=DUCK[i],g=b-x,sB=(i+1)%2?-1:1,C=add(B,[-18*sB,9,3]);if(g<-.5){p=add(A,[18*side,-9,3]);p=mx3(p,add(A,[22*side,5,9]),sm((e-.45)/1.5));f=10;if(e>1.4)f=6}else{const u=clamp((g+.5)/1.5);p=way(add(A,[22*side,5,9]),C,u,44,i);f=u<1?13:6;turn=u<1?-TAU*2*u*side:0}a=-1.57+((i%2)?.6:-.6)+3.14}
      else{p=add(A,[18*side,-9,3]);f=10}}
    else if(b<116){const L=add(perch(3),[18,-9,3]),u=clamp((b-86)/3);p=way(L,PALM(),u,24);f=u<1&&u>0?13:b<97?42+((r.t*1.4|0)&1):49;turn=u>0&&u<1?-TAU*u:0;if(b>98)for(const x of[100,103,105.5]){const e=b-x;if(e>0&&e<1.3)f=e<.25?50:51}if(b>106.9)f=b<107.8?7:b<108.1?8:b<111?10:39;if(b<87.2&&b>=84&&u<=0){p=L;f=6}}
    else if(b<128){p=PALM();const u=sm((b-117)/3);/* room for it to lie down */const T_=H.onFinger(4,.3,10);p=u<=0?p:u>=1?T_:way(PALM(),T_,u,10);f=u>0&&u<1?27:u>=1?37+((r.t*.8|0)&1):39;a=u>=1?0:1.57}
    else{const u=clamp((b-129)/3.4),T_=H.onFinger(4,.3,10);p=way(T_,[0,2.9,214+Math.max(0,b-134)*2.2],u,40);f=u<=0?37:u<1?48:b<146?31:30;turn=u>0&&u<1?-TAU*sm(u):0;if(u>=1)a=-1.57}
    if(r.t-hurt<.5&&b<108){f=19;p=add(p,[Math.sin(r.t*60)*.6,0,2])}
    const moved=len(sub(p,was))/Math.max(dt,.001);if(moved>95&&b>27&&!calm){ghost_+=dt;if(ghost_>.028){ghost_=0;H.ghosts.push({p:[...was],f:13,a,l:1});r.tr=r.tr&&r.tr.l>.2?r.tr:null;}H.streaks.push({P:[[...was],[...p]].map(q=>add(q,[0,4,0])),w:1.5,l:.8,c:[1.5,1.05,.5]})}
    was=pos=p;Z.fox={p,f,a,r:turn};Z.town=GO.map(()=>[66,b<112?3:Math.max(0,3-Math.round(3*sm((b-112)/18)))]);Z.stub=1-sm((b-108)/3);Z.moor=Z.stub>.02?GO.map(()=>9+r.t*.2):null;Z.boat=1;Z.boatAt=b<15?[0,0,p[2]]:b>=132.4?[0,0,p[2]]:b>128?[0,0,214]:[0,0,205];Z.boatA=0;
    // the light: in his blade until he gives it away
    Z.hold=b<108.1;Z.sword=b<108.1?mix(.5,1,sm(b/20)):0;Z.blk=b<108.1?mix(.5,.8,sm((b-84)/14))+.5*Math.exp(-(r.t-blow_)*5)*(blow_?1:0):mix(2.6,.55,sm((b-108)/10))*(1-sm((b-140)/9)*.5);if(b>=108.1){Z.bl=add(H.toW(0,4,13),[0,-H.sink*0,0])}
    Z.glow=b>138?sm((b-138)/8)*.9:0;
    if(at(108.1)){H.play('boom',1,.7);H.play('glass2',.4,.6);Z.shake=5;const q=PALM();H.spark(q,160,70,[1.6,1.25,.7],1.1,-4,2);Z.wave=[...q,2];r.big=1;for(const x of[659,880,1109])H.tone(x,5,.07)}
    if(Z.wave[3]>0){Z.wave[3]+=dt*(r.big?115:150);if(Z.wave[3]>(r.big?1500:90))Z.wave=[0,0,0,0]}
    Z.white=b>108.05&&b<109.2?(calm?.3:.9)*(1-sm((b-108.05)/1.1)):b>150?sm((b-150)/2.4):0;
    H.sink=keys(b,[[136,0],[150,112]]);
    if(b>108&&b<136&&Math.random()<dt*26){const q=H.toW(Math.random()*56-28,Math.random()*80-34,17);H.parts.push({p:q,v:[0,5+Math.random()*7,0],s:.7+Math.random(),l:2.4,q:1,a:.9,c:[1.5,1.1,.5],g:0})}
    if(b>110&&b<115&&Math.random()<dt*50){const[q]=H.onRail(Math.max(0,Z.s-Math.random()*Z.len*.8));H.smoke(q,1,3,4)}
    if(b<108&&b>2&&Math.random()<dt*16){const q=H.onFinger(Math.random()*5|0,Math.random());H.smoke(q,1,2,2.4)}
    if(b>136&&b<150&&Math.random()<dt*20)H.spark([Math.random()*70-35,.6,Math.random()*60-20],2,7,[1,1,1],.7,-9,.7);
    if(at(23.5)){H.play('roar2',.8,.8)}if(at(23.8))Z.shake=3;if(at(10))H.play('creak',.5,.6);if(at(85)){H.play('stone1',.6,.5)}for(const x of[27,31,35,51,59,67,75,99,102,104.6])if(at(x))H.play('swish1',.4,.5);if(at(98.6))H.play('roar2',.6,.9);if(at(137))H.play('splash',.4,.6);
    Z.shake=Math.max(b>84&&b<94?.5:0,Z.shake*(1-4*dt));const[e,t_,fv]=SHOT(b,p);if(r.ce&&!r.cut_(b)){const k=1-Math.exp(-dt*7);r.ce=mx3(r.ce,e,k);r.ca=mx3(r.ca,t_,k)}else{r.ce=[...e];r.ca=[...t_]}Z.eye=r.ce;Z.at=r.ca;Z.fov=fv;Z.roll=b>46&&b<84&&!calm?.10*Math.sin(b*.6):0};
  const CUTS=[10,17,25.6,30,34,92,98,101,104,108.1,118,133];const pr=film('hand',step,153,o);return Promise.resolve(pr_(pr,r=>{r.hearts=RULES.hearts;r.know={};r.cut_=b=>CUTS.some(c=>r.prev<c&&b>=c);r.skip=()=>{if(r.b<108)return;seek(150)};setPhase(o.from?1:0,o.at)}))}
/* film() first loads; when its clock exists, what is particular to this one is put in */
const pr_=(pr,f)=>{const t=setInterval(()=>{if(run){clearInterval(t);f(run)}},4);return pr};
/* ---- what the old diver tells, without a word. It had hold of them all; something came up its arm, and opened one finger after the other; and the one light that got away */
const GO=[15.6,17.2,18.8,20.3,21.8,23.4,25];
function fall(o={}){const CUTS=[7.5,15,21.5,26.8];const step=(b,dt,r)=>{const M=H.MARK;H.tilt(.40);const dk=sm((b-11)/9);/* there was no sea yet */Z.dry=1;Z.mud=.52*sm((b-27)/9);
    Z.boat=0;Z.fox=null;Z.blk=0;Z.sword=0;Z.dawn=0;Z.dusk=1-sm((b-21)/5.5);const gone=x=>Math.max(0,sec(b)-sec(x));Z.moor=GO.map(x=>gone(x));Z.town=GO.map((x,i)=>[30*sm(gone(x)/9)+(b>x?.5*Math.sin(r.t*31+i)*Math.exp(-gone(x)*.8):0),b<18?0:Math.min(3,Math.round(3*sm((b-18)/8)))]);for(const x of GO)if(at(x)){H.play('wood',.22,.6);Z.shake=Math.max(Z.shake,.9);const q=[[-250,-210],[235,-300],[40,-560],[-470,-20],[520,-90],[-560,-420],[430,-560]][GO.indexOf(x)];for(let i=0;i<6;i++)H.parts.push({d:1,p:[q[0]+Math.random()*150-75,4+Math.random()*8,q[1]+24],v:[Math.random()*16-8,3+Math.random()*5,4],s:12+Math.random()*10,gr:5,l:2+Math.random()*1.5,q:.5,a:.5,c:[.16,.12,.10],g:0})}Z.lamps=1-sm((b-20)/6);Z.sun=b<15?[-.55,.62,.56]:[-.42,.52,-.74];
    for(let i=0;i<5;i++){const q=1-sm((b-13-i*1.1)/5);Z.heal[i]=q;Z.bind[i]=sm((b-20-i*.9)/4);/* each gives way once, and slowly */const op=sm((b-GO[Math.min(6,i+1)]+1)/4.2);H.bend[i]=mix(i===4?.85:1.28,i===4?.06:.10+.06*Math.abs(i-1.5),op)}Z.heal[5]=1-sm((b-10.5)/5);
    Z.head=b>14?1:0;Z.len=1000;Z.s=keys(b,[[14,30],[26.5,M.top-10],[29,M.face+4],[31.5,M.face+14],[36,M.bite1-40,inn]]);Z.jaw=b<28.9?.08:b<33?1.05*sm((b-28.9)/.5):.9;Z.pk=0;Z.face=b>26.5?Z.eye:null;Z.ak=sm((b-27)/1.6)*.9;Z.rad=1;Z.pure=0;Z.lid=0;
    const c=b<7.5?[mx3([-170,7,470],[-60,13,262],b/7.5),mx3([40,40,0],[0,84,0],sm(b/7)),.7]:b<15?[mx3([54,120,128],[16,84,74],sm((b-7.5)/7.5)),mx3([0,96,0],[0,68,12],sm((b-7.5)/7)),.72]:b<21.5?[mx3([-120,12,150],[-70,30,176],sm((b-15)/6.5)),mx3([0,50,0],[0,92,0],sm((b-15)/6)),.9]:b<26.8?[mx3([150,70,250],[120,96,230],(b-21.5)/5.3),[0,84,0],.8]:b<31?[mx3([10,74,196],[4,82,172],sm((b-26.8)/4)),mx3([0,112,40],H.nose(10),sm((b-26.8)/2)),.72]:[mx3([4,82,172],[-30,5,1150],((b-31)/7)**2.2),mx3(H.nose(10),[0,60,0],sm((b-31)/2)),mix(.72,.5,sm((b-31)/4))];
    if(r.ce&&!CUTS.some(x=>r.prev<x&&b>=x)){const k=1-Math.exp(-dt*8);r.ce=mx3(r.ce,c[0],k);r.ca=mx3(r.ca,c[1],k)}else{r.ce=[...c[0]];r.ca=[...c[1]]}Z.eye=r.ce;Z.at=r.ca;Z.fov=c[2];
    if(b>10.6&&b<16&&Math.random()<dt*40)H.smoke(H.toW(Math.random()*26-13,Math.random()*30-10,12),1,5,4);if(b<11&&Math.random()<dt*8)H.parts.push({p:[Math.random()*160-80,20+Math.random()*100,Math.random()*120],v:[3,2,0],s:.7,l:3,q:1,a:.7,c:[1.5,1.2,.6],g:0});
    if(at(29.2)){H.play('roar2',.2,.55);Z.shake=5}Z.shake*=1-2*dt;
    /* it goes up from the last window of the far city, over the sea, and comes down a long way off */
    if(b>32.6&&b<37.6){const u=(b-32.6)/5,P=[mix(470,-620,u),30+330*Math.sin(Math.PI*Math.min(1,u*.93+.04)),mix(-900,-120,u)],k=6+5*Math.sin(u*3.1);if(!calm||1){H.parts.push({p:P,v:[0,0,0],s:k*1.5,l:.09,q:1,a:1,c:[1.6,1.4,.9],g:0});for(let i=0;i<2;i++)H.parts.push({p:P.map(v=>v+Math.random()*8-4),v:[Math.random()*14-2,-6-Math.random()*16,0],s:2.2+Math.random()*2,l:1.2+Math.random()*1.4,q:1,a:.9,c:[[1.5,.5,.5],[1.5,1.1,.4],[.5,.9,1.5]][i*7+(b*30|0)%3-i*7]||[1.5,1.1,.4],g:-3})}}
    
    Z.fade=Math.min(sm(b/2),1-sm((b-37.4)/1.5))};const pr=film('legend',step,39,o);return pr}
return{run:ending,fall,tick,skip,press,get on(){return!!run},get state(){return run&&{b:run.b,hearts:run.hearts,i:run.q&&run.q.i,next:run.q&&run.q.L[run.q.i]&&[run.q.L[run.q.i].b,run.q.L[run.q.i].v],down:run.down}},get r(){return run},RULES}})();
