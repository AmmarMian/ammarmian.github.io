// The curves of the vixen, taken from vixens.js: a skeleton, and parts with names.
const W=400,H=520,Z=1.6,NF=8,TAU=Math.PI*2,{sin,cos,abs,min,max,hypot,floor}=Math;
let seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,ro=n=>{seed=n*7919+13;for(let i=0;i<4;i++)rnd()};
const noise=(()=>{const T=new Float32Array(65536);ro(5);for(let i=0;i<65536;i++)T[i]=rnd();const g=(x,y)=>T[(x&255)+((y&255)<<8)];return(x,y)=>{const a=floor(x),b=floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return(g(a,b)*(1-u)+g(a+1,b)*u)*(1-v)+(g(a,b+1)*(1-u)+g(a+1,b+1)*u)*v}})();
const cat=(P,n=10)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],d=P[i+2]||c;for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)])}}o.push(P.at(-1));return o};
const at=(w,u)=>{const x=u*(w.length-1),i=min(w.length-2,floor(x));return w[i]+(w[i+1]-w[i])*(x-i)};
// a limb that swells and thins along a curve
const taper=(P,w)=>{const C=cat(P),L=[],R=[],n=C.length-1;C.forEach((p,i)=>{const a=C[max(0,i-1)],b=C[min(n,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,r=at(w,i/n),x=-(b[1]-a[1])/l*r,y=(b[0]-a[0])/l*r;L.push([p[0]+x,p[1]+y]);R.unshift([p[0]-x,p[1]-y])});return{d:'M'+[...L,...R].map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L')+'Z',C,w}};
// a path written in units of the head, put in its place
const put=(s,x,y,r,a=0,f=1)=>{let k=0;const c=cos(a),d=sin(a);const N=s.match(/[a-zA-Z]|-?\d*\.?\d+/g);let o='',X=0;for(const q of N){if(/[a-zA-Z]/.test(q)){o+=q;k=0}else if(k++%2===0)X=+q*f;else{const Y=+q;o+=(x+(X*c-Y*d)*r).toFixed(1)+','+(y+(X*d+Y*c)*r).toFixed(1)+' '}}return o};
const SIDE={skull:'M-.85 .1C-.95 -.55 -.5 -.95 .05 -.92C.5 -.9 .72 -.55 .95 -.22C1.2 -.04 1.5 .06 1.78 .2Q1.88 .32 1.7 .42C1.4 .5 1.1 .58 .85 .66C.6 .78 .4 .9 .12 1.34C.02 1.08 -.06 1.02 -.16 .98L-.42 1.32L-.48 .9L-.86 1C-.8 .6 -.83 .4 -.85 .1Z',
 pale:'M1.8 .27C1.4 .22 1.05 .18 .72 .3C.42 .42 .1 .4 -.2 .22C-.3 .6 -.3 .8 -.16 .98C-.06 1.02 .02 1.08 .12 1.34C.4 .9 .6 .78 .85 .66C1.1 .58 1.4 .5 1.7 .42Z',ear:'M-.42 -.7C-.62 -1.25 -.6 -1.7 -.45 -2.1C-.1 -1.8 .2 -1.35 .26 -.85Z',earin:'M-.28 -.82C-.42 -1.25 -.42 -1.5 -.37 -1.75C-.12 -1.5 .05 -1.2 .1 -.9Z',ear2:'M.28 -.86C.32 -1.3 .45 -1.65 .66 -1.95C.86 -1.5 .86 -1.1 .68 -.55Z',
 eye:'M.36 .04C.44 -.18 .66 -.27 .98 -.06C.8 .03 .58 .1 .36 .04Z',lid:'M.1 -.06C.36 -.3 .7 -.36 1.02 -.06C.72 -.22 .46 -.18 .36 .04Z',mark:'M.12 -.72C.3 -.66 .5 -.5 .6 -.36C.4 -.42 .2 -.5 .12 -.72ZM-.1 .1C.08 .14 .2 .2 .34 .32C.14 .34 0 .28 -.1 .1Z',nose:'M1.66 .13L1.8 .2Q1.88 .3 1.76 .34Q1.64 .3 1.66 .13Z',mouth:'M1.66 .4C1.4 .42 1.15 .44 .95 .36C1.15 .5 1.4 .48 1.66 .4Z'};
const mir=s=>{let k=0;return s+s.replace(/-?\d*\.?\d+/g,q=>k++%2?q:String(-q))};
const FACE={skull:'M0 1.2C.2 1.16 .28 .86 .46 .66C.86 .5 1.02 .14 .95 -.25L1.08 -1.55C.78 -1.36 .5 -1.02 .36 -.78C.14 -.86 -.14 -.86 -.36 -.78C-.5 -1.02 -.78 -1.36 -1.08 -1.55L-.95 -.25C-1.02 .14 -.86 .5 -.46 .66C-.28 .86 -.2 1.16 0 1.2Z',earin:mir('M.9 -.5L.97 -1.3C.78 -1.14 .62 -.94 .54 -.74Z'),eye:mir('M.17 .16C.3 -.08 .55 -.2 .78 -.2C.72 .04 .46 .22 .17 .16Z'),lid:mir('M.14 .17C.28 -.16 .56 -.3 .84 -.3C.6 -.18 .34 -.1 .17 .16Z'),mark:mir('M.2 -.34C.3 -.5 .46 -.56 .6 -.52C.5 -.42 .36 -.34 .2 -.34ZM.44 .42C.58 .38 .7 .3 .8 .2C.76 .36 .62 .48 .44 .42Z')+'M0 -.3C.1 -.5 .08 -.6 0 -.78C-.08 -.6 -.1 -.5 0 -.3Z',nose:'M-.11 .74C-.04 .7 .04 .7 .11 .74C.08 .84 .03 .88 0 .9C-.03 .88 -.08 .84 -.11 .74Z',mouth:'M0 .9L.02 1C.08 1.02 .14 .98 .18 .92C.12 1.08 .04 1.06 0 1.03C-.04 1.06 -.12 1.08 -.18 .92C-.14 .98 -.08 1.02 -.02 1Z'};
/* o: R head, hx hy its place, s the body's size, tails, spread, front face?, horn kind, lean of the weapon */
function figure(o,t){
  const A=[],ph=t*TAU,s=o.s||1,gx=o.gx||190,G=490,X=x=>gx+(x-190)*s,Y=y=>G+(y-G)*s,q=(a,...k)=>a.map(p=>[X(p[0]),Y(p[1])]),P=(id,d,k={})=>A.push({id,...(typeof d==='string'?{d}:d),...k}),M=str=>{let k=0;return str.replace(/-?\d*\.?\d+/g,n=>(k++%2?Y(+n):X(+n)).toFixed(1)+' ')},sw=(a,k=1)=>k*sin(ph+a);
  const n=o.tails??9,hw=sw(0,3);
  // tails, the outermost first
  const order=[...Array(n).keys()].sort((a,b)=>abs(b-(n-1)/2)-abs(a-(n-1)/2));
  for(const i of order){const u=n>1?i/(n-1):.5,sp=o.spread||2.5,a=-Math.PI/2-.32-sp/2+u*sp,L=(o.tl||215)*(1-.16*abs(u-.5)*2)*s,b=[X(168),Y(322)],c=(u-.62)*-1.15,T=[b];for(let j=1;j<=5;j++){const v=j/5,g=a+c*(v*v)*.9+.07*sin(ph+i*.8-v*2.4)*v;T.push([T.at(-1)[0]+cos(g+(.5-u)*.55*(1-v))*L/5,T.at(-1)[1]+sin(g+(.5-u)*.55*(1-v))*L/5])}
    const w=(o.tw||17)*s,ta=taper(T,[3*s,w*.55,w*.95,w*1.12,w*.86,0]);P('tail',ta,{i});const k=ta.C.length;P('tip',taper(ta.C.slice(floor(k*.7)).filter((_,j)=>j%3===0||j===k-1-floor(k*.7)),[w*.98,w*.86,w*.62,w*.33,0]),{i})}
  const hx=X(o.hx??204),hy=Y(o.hy??178),R=o.R||25,f=!!o.face;
  // hair behind
  const hn=o.hair??7;for(let i=0;i<hn;i++){const u=i/(hn-1||1),l=(o.hl||130)*(.75+.25*sin(i*2.3+1));P('hair2',taper([[hx-R*.3,hy-R*.6+u*R*.4],[hx-R*(1.15+.3*u),hy+R*.2+u*6],[hx-R*(1.3+.9*u)-8+sw(i*.6,3),hy+l*.5],[hx-R*(1+1.5*u)-14*u+sw(i*.6+1,7),hy+l*.85],[hx-R*(1.4+1.9*u)-16*u+sw(i*.6+1.6,11),hy+l]],[R*.3,R*.34,R*.26,R*.17,0]),{i})}
  // the far sleeve, hand at the hip
  P('leg',M('M196 400C200 440 206 462 210 480L238 484Q240 490 234 490L192 490C188 460 180 430 178 400Z'));
  P('sleeve2',M(`M168 236C140 246 118 268 108 300C${100+hw} 335 ${104+hw} 362 ${112+hw} 382C132 372 150 350 162 330L172 318C160 312 148 306 142 298C152 280 166 268 176 262Z`));
  // the gown: one line from the shoulder to the train
  const tr=o.train??64;P('robe',M(`M166 232C156 264 168 292 160 326C146 380 ${tr+50} 440 ${tr+hw} 482Q${tr-8+hw} 492 ${tr+14} 490L196 490C204 440 206 380 212 330L232 330C226 300 232 262 226 236C210 222 182 220 166 232Z`));
  P('robe',M(`M204 322C214 372 240 430 ${262-hw*.6} 482Q262 491 250 490L218 490C212 440 204 400 190 350Z`),{i:1});
  P('hem',M(`M${tr+22+hw} 462C${tr+70} 470 150 474 199 470L196 490L${tr+14} 490Q${tr-8+hw} 492 ${tr+hw} 482Z`));P('hem',M(`M216 470C232 472 246 470 ${256-hw*.5} 466L${262-hw*.6} 482Q262 491 250 490L218 490Z`));
  P('panel',M(`M186 326L208 326C210 366 ${212+hw*.5} 400 ${208+hw} 436L${196+hw} 448L${184+hw} 436C186 400 182 366 186 326Z`));
  P('leather',M('M168 268C172 296 164 312 161 332C186 342 212 342 232 332C228 312 224 292 228 268Z'));
  for(const[a,b]of[[284,288],[298,302],[312,316]])P('lace',M(`M176 ${a}C190 ${a+5} 208 ${a+5} 224 ${a}L224 ${a+2.4}C208 ${b+4} 190 ${b+4} 176 ${a+2.4}Z`));
  // plates on the hips, one over the other
  for(let j=2;j>=0;j--){P('plate',M(`M${156-j*5} ${326+j*19}C${168-j*4} ${334+j*19} ${182-j*3} ${334+j*19} ${190-j*2} ${328+j*19}L${190-j*3} ${350+j*19}C${178-j*5} ${358+j*19} ${162-j*7} ${358+j*19} ${150-j*8} ${348+j*19}Z`),{i:j});P('rim',M(`M${150-j*8} ${348+j*19}C${162-j*7} ${358+j*19} ${178-j*5} ${358+j*19} ${190-j*3} ${350+j*19}L${190-j*3} ${347+j*19}C${178-j*5} ${354+j*19} ${162-j*7} ${354+j*19} ${150.6-j*8} ${345+j*19}Z`))}
  P('sash',M(`M158 322C180 332 212 332 234 322L234 334C212 344 180 344 157 334Z`));
  // breastplate: a ridge, and a lily of gold
  P('plate',M('M166 234C180 224 210 222 227 236C236 250 236 266 226 280C208 290 186 288 170 276C164 262 162 246 166 234Z'),{i:5});P('rim',M('M170 276C186 288 208 290 226 280L226 276C208 285 186 283 169 271ZM212 284C219 266 220 246 212 229L209 229C216 247 215 266 208 285Z'));P('gem',M('M213 244C219 250 219 258 213 265C207 258 207 250 213 244Z'));
  // weapon
  const l=o.lean??-.09,wx=X(280),wy=Y(272),V=(d,e=0)=>[wx+sin(l)*d*s+cos(l)*e*s,wy-cos(l)*d*s+sin(l)*e*s],wl=o.wl||188,sg=(a,b,w)=>taper([V(a),V((a+b)/2),V(b)],[w*s,w*s,w*s]);
  P('shaft',sg(-218,wl,2.6));P('blade',taper([V(wl,1),V(wl+22,-3),V(wl+46,-2),V(wl+66,7),V(wl+82,20)],[5*s,9*s,10*s,7.5*s,0]));P('rim',sg(wl-8,wl+2,5));P('rim',sg(wl-36,wl-32,4));P('rim',sg(-218,-208,4));P('tass',taper([V(wl-8),V(wl-26,12+sw(0,3)),V(wl-52,15+sw(.7,7)),V(wl-74,10+sw(1.3,11))],[3*s,5*s,4*s,0]));
  // the near arm
  P('sleeve',M(`M214 238C232 244 244 262 246 284C250 312 ${252+hw} 340 ${246+hw} 362C232 352 224 330 222 306C214 290 208 262 214 238Z`));P('arm',taper(q([[226,262],[242,285],[262,281],[279,272]]),[9*s,8*s,7*s,5*s]));P('plate',taper(q([[243,286],[258,283],[270,276]]),[9.5*s,9*s,7*s]),{i:6});P('rim',taper(q([[269,277],[272,275]]),[8*s,8*s]));P('hand',M('M272 264C280 260 290 264 290 272C290 280 280 284 273 280C268 276 268 268 272 264Z'));
  // shoulders
  for(const[e,x]of[[1,222],[0,166]])for(let j=2;j>=0;j--){const a=e?1:-1,c=x+a*j*8,y=240+j*13;P('plate',M(`M${c-a*17} ${y-8}C${c-a*6} ${y-22} ${c+a*14} ${y-18} ${c+a*21} ${y+6}C${c+a*10} ${y+13} ${c-a*8} ${y+10} ${c-a*17} ${y-8}Z`),{i:7+j});P('rim',M(`M${c-a*17} ${y-8}C${c-a*8} ${y+10} ${c+a*10} ${y+13} ${c+a*21} ${y+6}L${c+a*20} ${y+3}C${c+a*9} ${y+9} ${c-a*7} ${y+6} ${c-a*17} ${y-8}Z`))}
  // neck and ruff
  const cx=X(196),cy=Y(232);P('ruff',put('M-1 -.3L-1.35 .25L-.95 .2L-1 .75L-.55 .45L-.4 1.05L0 .6L.4 1.05L.55 .45L1 .75L.95 .2L1.35 .25L1 -.3C.6 -.7 .6 -1.2 .4 -1.6L-.5 -1.6C-.5 -1.2 -.6 -.7 -1 -.3Z',cx,cy,max(17*s,R*.66)));
  // horns behind, then the head
  const B=f?FACE:SIDE,sn=o.snout??.74,short=q=>{let k=0;return f?q:q.replace(/-?\d*\.?\d+/g,n=>k++%2?n:+n>.8?(.8+(n-.8)*sn).toFixed(3):n)},hp=(id,k)=>P(id,put(short(B[k]),hx,hy,R,o.nod||0)),hl=o.horn||1.9,F=(x,y)=>[hx+R*x,hy+R*y];
  const horn=(e)=>{const a=f?e:1,K=f?[[.34*a,-.72],[.62*a,-1.25],[.72*a*(1+hl*.14),-1-hl*.55],[.3*a*(1+hl*.3),-1-hl*.95],[.02*a+.5*a,-1-hl*1.3]]:e>0?[[-.12,-.84],[-.42,-1.35],[-1,-1-hl*.42],[-1.35,-1-hl*.72],[-1.2,-1-hl*1.15]]:[[.4,-.82],[.3,-1.4],[-.1,-1-hl*.5],[-.38,-1-hl*.85],[-.15,-1-hl*1.25]];
    P('horn',taper(K.map(p=>F(...p)),[R*.19,R*.18,R*.15,R*.09,0]));if(o.branch){const p=K[2];P('horn',taper([F(...p),F(p[0]+(f?a*.4:-.35),p[1]-.25),F(p[0]+(f?a*.55:-.42),p[1]-.75)],[R*.11,R*.08,0]))}P('rim',taper([F(K[0][0]*.9+K[1][0]*.1,K[0][1]*.8+K[1][1]*.2),F(K[0][0]*.72+K[1][0]*.28,K[0][1]*.62+K[1][1]*.38)],[R*.23,R*.22]))};
  if(f){horn(1);horn(-1)}else{horn(-1);hp('fur','ear2')}
  hp('fur','skull');if(!f){hp('pale','pale');hp('fur','ear');horn(1)}hp('earin','earin');hp('lid','lid');hp('eye','eye');hp('mark','mark');hp('nose','nose');hp('mouth','mouth');
  // the fringe, and a lock that falls before the shoulder
  if(f){for(const a of[1,-1]){P('hair',taper([F(0,-.9),F(.5*a,-.7),F(.9*a,-.2),F(1.05*a,.6),F(.95*a+sw(a,.1),1.9)],[R*.1,R*.2,R*.16,R*.14,0]))}}
  else{P('hair',taper([F(.1,-.95),F(-.35,-.72),F(-.72,-.1),F(-.75,.8),F(-.45,1.7),F(-.6+sw(0,.1),2.9)],[R*.08,R*.24,R*.24,R*.2,R*.15,0]));P('hair',taper([F(0,-.98),F(.38,-.9),F(.62,-.62),F(.68,-.35)],[R*.06,R*.13,R*.09,0]))}
  A.hx=hx;A.hy=hy;A.R=R;return A}
