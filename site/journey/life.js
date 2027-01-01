/* Fish, ducks, gulls, leaves; then the marsh: fireflies, frogs, herons, otters, swallows. Only what is near the view is simulated. */
(function(G){
const {TAU,h2,SURF,SIN,COS,SC}=G.Drowned,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const KIND={minnow:{n:30,space:.85,wid:3.2,v:2,beat:2.2,up:1.7},perch:{n:9,space:1.55,wid:3,v:1.5,beat:1.6,up:1.4},goldfish:{n:8,space:1.4,wid:2.4,v:1.2,beat:1.5,up:1.3},koi:{n:3,space:2.6,wid:2.4,v:1.1,beat:1.2,up:1.6},carp:{n:1,space:1,wid:0,v:.95,beat:.7,shy:.6,turn:1,up:1.5},ray:{n:1,space:1,wid:0,v:1.1,beat:.5,shy:.5,turn:.9,up:1.1},turtle:{n:1,space:1,wid:0,v:.8,beat:.45,shy:.4,turn:.9,up:3.2}};
const WHERE=[['minnow',3,3],['goldfish',-1,-1.5],['koi',3,8],['turtle',2,-9],['perch',9,-10],['carp',11,-4],['minnow',-23,9],['koi',-27,11],['minnow',24,-13],['perch',-26,-13],['ray',17,10],['carp',-14,-19],
 ['minnow',-50,40],['goldfish',-44,34],['koi',-62,30],['perch',-84,44],['minnow',-86,28],['turtle',-52,26],['minnow',-6,46],['perch',18,52],['goldfish',4,60],['minnow',20,66],['carp',28,56],['minnow',40,44],['perch',36,30],['ray',44,60],['minnow',62,58],['ray',74,50],['carp',78,66],['minnow',84,40],
 ['koi',-64,0],['goldfish',-70,8],['minnow',-56,-10],['turtle',-78,-6],['perch',-60,-26],['minnow',-80,-30],['koi',-74,-62],['goldfish',-48,-62],['goldfish',-61,-58],['minnow',-40,-68],['carp',-50,-42],['ray',-74,-44],
 ['minnow',36,4],['perch',46,-8],['minnow',42,-28],['carp',60,8],['ray',70,-6],['minnow',74,10],['ray',64,-18],['carp',82,-10],['minnow',60,24],['turtle',50,20],['perch',10,-50],['minnow',4,-62],['carp',20,-60],['minnow',30,-54],['ray',38,-68],['minnow',46,-46],['perch',74,-60],['ray',84,-40],['minnow',-22,-58],['perch',-14,-34],
 ['minnow',-139,-13],['perch',-162,28],['koi',-116,14],['carp',-148,62],['goldfish',-126,50],['minnow',-125,-62],['carp',-108,-41],['minnow',-146,96],['perch',-110,98],['turtle',-158,4],['minnow',-164,-30],
 ['goldfish',-22,85],['koi',-62,101],['minnow',-82,98],['perch',33,96],['minnow',36,118],['goldfish',4,92],['minnow',80,104],['ray',112,92],['perch',62,96],
 ['ray',140,16],['ray',118,-12],['minnow',134,6],['turtle',106,10],['minnow',114,-42],['perch',150,-28],['minnow',163,-46],['carp',140,-60],['minnow',120,38],['ray',160,60],
 ['ray',28,-92],['minnow',46,-108],['ray',84,-112],['turtle',4,-112],['perch',-18,-84],['minnow',-58,-96],['koi',-80,-96],['minnow',12,-126],['ray',124,-112],['perch',70,-88]];
function Fish(W){const S=WHERE.map(([k,x,y],i)=>{const s={...KIND[k],k,x,y,cx:x,cy:y,g:0,gx:x,gy:y,i,F:[]},a0=h2(i,4)*TAU;for(let j=0;j<s.n;j++){const f={k,x:x+(h2(j,i+1)-.5)*s.wid*1.5,y:y+(h2(j,i+5)-.5)*s.wid*1.5,a:a0,v:s.v,p:h2(j,7),q:h2(j+i*3,5),boost:0,ft:0,flash:false,z:0};f.z=Math.min(10,Math.max(-25,W.floor(f.x,f.y,2))+s.up);s.F.push(f)}return s});
  return {S,step(dt,cx,cy,threats,out){out.length=0;for(const s of S){const far=Math.hypot(s.cx-cx,(s.cy-cy)*.8);if(far>58)continue;
    s.g-=dt;if(s.g<=0||Math.hypot(s.gx-s.cx,s.gy-s.cy)<2.5){s.g=9+Math.random()*9;const b=Math.random()*TAU,R=6+Math.random()*9;s.gx=s.x+Math.cos(b)*R;s.gy=s.y+Math.sin(b)*R}
    let mx=0,my=0;for(const f of s.F){mx+=f.x/s.n;my+=f.y/s.n;f.ca=Math.cos(f.a);f.sa=Math.sin(f.a)}s.cx=mx;s.cy=my;
    for(const f of s.F){let ax=0,ay=0,n=0,ux=0,uy=0,qx=0,qy=0;const sp=s.space,r1=sp*sp,r2=r1*10.24;
      if(s.n>1)for(const g of s.F){if(g===f)continue;const dx=g.x-f.x,dy=g.y-f.y,e=dx*dx+dy*dy;if(e>=r2)continue;ux+=g.ca;uy+=g.sa;n++;if(e<r1&&e>0){const d=Math.sqrt(e);qx-=dx/d*(sp-d)/sp;qy-=dy/d*(sp-d)/sp}}
      const gx=s.gx-f.x,gy=s.gy-f.y,gd=Math.hypot(gx,gy)+.01;ax+=gx/gd*.55;ay+=gy/gd*.55;if(n){const m=Math.hypot(ux,uy)+.01;ax+=ux/m*.9+(mx-f.x)*.16+qx*2.2;ay+=uy/m*.9+(my-f.y)*.16+qy*2.2}
      for(const T of threats){const dx=f.x-T.x,dy=f.y-T.y,d=Math.hypot(dx,dy)+.01;if(d<T.r&&Math.abs(f.z-T.z)<T.dz){const k=(1-d/T.r)*(s.shy??1);ax+=dx/d*k*5;ay+=dy/d*k*5;f.boost=Math.max(f.boost,k*T.k)}}
      const la=1.2+f.v*.5,wl=W.floor(f.x+Math.cos(f.a)*la,f.y+Math.sin(f.a)*la,f.z);if(wl>Math.min(f.z+2.6,11)){const L=W.floor(f.x+Math.cos(f.a+.9)*la,f.y+Math.sin(f.a+.9)*la,f.z),t=L>f.z?-1:1;ax+=Math.cos(f.a+t*1.5)*3;ay+=Math.sin(f.a+t*1.5)*3}
      const da=wrap(Math.atan2(ay,ax)-f.a),mt=(s.turn||2.6)*(1+f.boost*1.6)*dt,tr=Math.max(-mt,Math.min(mt,da*2.4*dt));f.a=wrap(f.a+tr);const ca=f.ca=Math.cos(f.a),sa=f.sa=Math.sin(f.a);
      if(s.k==='minnow'){if(Math.abs(tr)/dt>1.5&&Math.random()<dt*5)f.ft=.18;f.ft-=dt;f.flash=f.ft>0}
      f.boost*=Math.exp(-dt*1.3);const v=s.v*(1+f.boost*3.2);f.v+=(v-f.v)*Math.min(1,dt*(v>f.v?7:1.5));f.x+=ca*f.v*dt;f.y+=sa*f.v*dt;
      const A=W.floor(f.x,f.y,f.z),B=W.floor(f.x+ca*1.2,f.y+sa*1.2,f.z),want=Math.min(10.6,Math.max(-25,Math.max(A,Math.min(B,A+4)))+s.up+f.q*.9);f.z+=Math.max(-1.6*dt,Math.min(2.6*dt,(want-f.z)*1.5*dt));f.p+=dt*s.beat*(.55+.45*f.v/s.v);out.push(f)}}}}}
/* Ducks. She sees where the boat is heading and goes aside in good time, away from its path, the faster the closer it is.
   Each duckling swims for itself: it keeps to the one ahead, gets out of the way on its own side, and hurries back into line afterwards */
function Ducks(W){const fam=[[-40,44],[-34,-57],[22,38],[-86,-46],[46,8],[-158,14],[-34,84],[-70,-92]].map(([x,y],i)=>({x,y,hx:x,hy:y,a:i,v:.8,gx:x,gy:y,g:0,p:0,side:0,al:0,L:Array.from({length:3+i%3},(_,q)=>({x:x-Math.cos(i)*(q+1)*.85,y:y-Math.sin(i)*(q+1)*.85,a:i,v:.8,p:q*.3,side:0,al:0}))}));
  /* which way is out, and how urgent: 0 to 1 */
  const flee=(d,B)=>{const c=Math.cos(B.a),s=Math.sin(B.a),dx=d.x-B.x,dy=d.y-B.y,u=dx*c+dy*s,v=-dx*s+dy*c,q=Math.hypot(dx,dy),ahead=u>-3.4&&u<4+Math.max(0,B.v)*2.1&&Math.abs(v)<4.4&&B.v>.5;if(!ahead&&q>4.2){d.side=0;return 0}
    if(!d.side){d.side=v>=0?1:-1;/* not into a wall */const e=d.side;if(W.clear(d.x-s*e*3,d.y+c*e*3)<.6&&W.clear(d.x+s*e*3,d.y-c*e*3)>1&&Math.abs(v)<1&&u>5)d.side=-e}
    if(ahead){const k=Math.max(0,1-Math.abs(v)/4.4),n=Math.max(0,1-Math.max(0,u-3)/(1+Math.max(.5,B.v)*2.1));d.fx=-s*d.side+c*.25;d.fy=c*d.side+s*.25;return Math.min(1,.25+k*.5+n*.5)}
    d.fx=dx/(q+.01);d.fy=dy/(q+.01);return .3+.5*(1-q/4.2)};
  const swim=(d,ax,ay,sp,al,dt,B)=>{const c=W.clear(d.x,d.y);if(c<1.6){const [sx,sy]=W.slope(d.x,d.y);ax+=sx*(1.6-c)*1.6;ay+=sy*(1.6-c)*1.6}
    const da=wrap(Math.atan2(ay,ax)-d.a),mt=(1.6+al*4)*dt;d.a=wrap(d.a+Math.max(-mt,Math.min(mt,da*(2+al*5)*dt)));d.v+=(sp*Math.max(.3,Math.cos(da))-d.v)*Math.min(1,dt*(1.6+al*6));
    let nx=d.x+Math.cos(d.a)*d.v*dt,ny=d.y+Math.sin(d.a)*d.v*dt;if(W.clear(nx,ny)<.45){const [sx,sy]=W.slope(d.x,d.y);nx=d.x+sx*dt*1.2;ny=d.y+sy*dt*1.2}d.x=nx;d.y=ny;
    /* the hull itself pushes what it touches aside */if(B&&dt){const c=Math.cos(B.a),s=Math.sin(B.a),dx=d.x-B.x,dy=d.y-B.y,u=dx*c+dy*s,v=-dx*s+dy*c,w=1.65*Math.min(1,(3.6-Math.abs(u))/1.4);if(w>0&&Math.abs(v)<w){const e=d.side||Math.sign(v)||1,k=Math.min(w-v*e,dt*9);const X=d.x-s*e*k,Y=d.y+c*e*k;if(W.clear(X,Y)>.2){d.x=X;d.y=Y}}}
    d.p+=dt*(.35+d.v*1.25)};
  return {fam,step(dt,threats,out){const B=threats[0];for(const d of fam){d.g-=dt;if(d.g<0||Math.hypot(d.gx-d.x,d.gy-d.y)<1){d.g=9+Math.random()*9;for(let q=0;q<9;q++){const b=Math.random()*TAU,R=4+Math.random()*9;d.gx=d.hx+Math.cos(b)*R;d.gy=d.hy+Math.sin(b)*R;if(W.clear(d.gx,d.gy)>1.5)break}}
      const f=B?flee(d,B):0;d.al+=(f-d.al)*Math.min(1,dt*(f>d.al?9:.9));let ax=d.gx-d.x,ay=d.gy-d.y,m=Math.hypot(ax,ay)+.01;ax/=m;ay/=m;if(f){ax=ax*.15+d.fx*2;ay=ay*.15+d.fy*2}
      /* she waits for those who fell behind */const last=d.L[d.L.length-1],lag=Math.hypot(last.x-d.x,last.y-d.y)-d.L.length*.95;swim(d,ax,ay,(f?1.2+3.6*f:.85*Math.max(.25,1-Math.max(0,lag)*.3)),d.al,dt,B);out.push({k:'duck',x:d.x,y:d.y,a:d.a,p:d.p});
      let pr=d;d.L.forEach((k,i)=>{const f=B?flee(k,B):0;k.al+=(f-k.al)*Math.min(1,dt*(f>k.al?9:1.2));const g=i?.72:1,tx=pr.x-Math.cos(pr.a)*g-k.x,ty=pr.y-Math.sin(pr.a)*g-k.y,q=Math.hypot(tx,ty)+.01;let ax=tx/q,ay=ty/q,sp=Math.min(2.7,q*1.7);if(q<.25){ax=Math.cos(pr.a);ay=Math.sin(pr.a);sp=pr.v*.8}
        if(f){ax=ax*.2+k.fx*2;ay=ay*.2+k.fy*2;sp=1.2+3.4*f}for(const o of d.L)if(o!==k){const X=k.x-o.x,Y=k.y-o.y,e=Math.hypot(X,Y)+.01;if(e<.6){ax+=X/e*(.6-e)*3;ay+=Y/e*(.6-e)*3}}
        swim(k,ax,ay,sp,Math.max(k.al,Math.min(.6,q*.2)),dt,B);out.push({k:'duckling',x:k.x,y:k.y,a:k.a,p:k.p*1.5+i*.3});pr=k})}}}}
/* a bird turns by leaning into the curve: the turn itself builds up and dies away, nothing jerks */
const lean=(o,to,max,dt,quick=1.6)=>{const w=Math.max(-max,Math.min(max,wrap(to-o.a)*1.1));o.w=(o.w||0)+(w-(o.w||0))*Math.min(1,dt*quick);o.a=wrap(o.a+o.w*dt);o.x+=Math.cos(o.a)*o.v*dt;o.y+=Math.sin(o.a)*o.v*dt};
/* Gulls hang on still wings in wide loose rounds, sinking a little, and beat their wings a few times to gain it back.
   Now and then one sees a shoal ahead, comes down to it in a long slant, takes its fish from the surface and labours up again */
function Gulls(){const g=[[-67,55,9,24],[-67,55,14,21],[-15,62,10,22],[-10,-3,11,21],[66,-44,12,22],[31,-65,9,20],[74,56,16,24],[-47,2,18,22],[122,48,11,21],[142,-26,13,22],[36,-104,10,21],[30,-108,15,24],[8,104,14,22],[-150,-44,12,23]].map(([x,y,r,z],i)=>{const u=h2(i,3)*TAU,s=i%2?1:-1;return{hx:x,hy:y,r,hz:z,x:x+Math.cos(u)*r,y:y+Math.sin(u)*r,z,a:u+s*Math.PI/2,w:0,v:2,s,i,p:6,beat:0,n:h2(i,5)*6,m:'soar'}});
  return {g,step(dt,t,out,fish,W,hit){for(const o of g){
      if(o.m==='soar'){const u=Math.atan2(o.y-o.hy,o.x-o.hx),r=o.r*(1+.3*Math.sin(t*.07+o.i*2)),e=u+o.s*.8,dx=o.hx+Math.cos(e)*r-o.x,dy=o.hy+Math.sin(e)*r-o.y;o.v+=((o.beat?2.5:2.05)-o.v)*Math.min(1,dt*.8);lean(o,Math.atan2(dy,dx)+.25*Math.sin(t*.21+o.i),.55,dt);
        o.n-=dt;if(o.beat){o.z+=dt*.55;if(o.n<0||o.z>o.hz+1.4){o.beat=0;o.n=4+Math.random()*6}}else{o.z-=dt*.2;if(o.n<0||o.z<o.hz-1.6){o.beat=1;o.n=1.8+Math.random()*2.2}}
        if(dt&&o.z>o.hz-1&&Math.random()<dt*.07){const f=fish[Math.random()*fish.length|0];if(f&&f.k==='minnow'){const X=f.x-o.x,Y=f.y-o.y,d=Math.hypot(X,Y);if(d>11&&d<24&&Math.abs(wrap(Math.atan2(Y,X)-o.a))<.6&&W.clear(f.x,f.y)>1.2){o.m='stoop';o.tx=f.x;o.ty=f.y;o.d0=d;o.z0=o.z;o.n=0;o.beat=0}}}}
      else if(o.m==='stoop'){const X=o.tx-o.x,Y=o.ty-o.y,d=Math.hypot(X,Y),k=Math.min(1,d/o.d0);o.n+=dt;o.v+=((d<4?2.7:3.7)-o.v)*Math.min(1,dt*1.2);lean(o,Math.atan2(Y,X),1.1,dt,3);const z=SURF+.3+(o.z0-SURF-.3)*k*k*(3-2*k);o.z+=(z-o.z)*Math.min(1,dt*4);
        if(d<.6||o.n>14){if(d<.6)hit(o.x,o.y);o.m='rise';o.beat=1}}
      else{o.beat=1;o.v+=(2.3-o.v)*Math.min(1,dt);const X=o.hx-o.x,Y=o.hy-o.y;lean(o,Math.atan2(Y,X),.6,dt);o.z+=dt*Math.min(1.5,.4+(o.z-SURF)*.5);if(o.z>o.hz){o.m='soar';o.n=1}}
      /* a beat once begun is finished, then the wings are held */if(o.beat||Math.floor(o.p)%8!==6)o.p+=dt*(o.m==='rise'?9:6.5);out.push({k:'gull',x:o.x,y:o.y,z:o.z,a:o.a,f:Math.floor(o.p)%8})}}}}
/* Leaves. One comes down from the trees of the sky, lies on the water for some minutes, takes water, and goes down to the bottom.
   m: 0 afloat, 1 falling, 2 going down, 3 on the bottom. n: seconds left of it */
function Leaves(W){const L=[];const add=(x,y,i)=>{if(W.clear(x,y)>.3)L.push({x,y,hx:x,hy:y,k:h2(i,6)*5|0,r:h2(i,7),vx:0,vy:0,m:0,n:4+h2(i,8)*260,z:SURF,o:{k:'leaf',x:0,y:0,f:0}})};let i=0;
  for(;i<330;i++){const a=h2(i,2)*TAU,r=9+h2(i,3)*20;add(-65+Math.cos(a)*r,53+Math.sin(a)*r*.95,i)}for(;i<520;i++)add(-88+h2(i,2)*54,-74+h2(i,3)*26,i);for(;i<1500;i++)add((h2(i,2)-.5)*178,(h2(i,3)-.5)*142,i);for(;i<2300;i++)add(-182+h2(i,2)*92,-118+h2(i,3)*250,i);for(;i<2700;i++)add(-90+h2(i,2)*80,80+h2(i,3)*60,i);
  const again=(l,top)=>{l.m=1;l.x=l.hx;l.y=l.hy;l.vx=l.vy=0;l.k=Math.random()*5|0;l.z=SURF+Math.max(9,(top-l.y)*SIN/COS+4)};
  return {L,step(dt,t,x0,x1,y0,y1,rip,boat,out,air,sunk){for(const l of L){const o=l.o,w=t*.9+l.r*40;if(l.x<x0||l.x>x1||l.y<y0||l.y>y1){if(l.m>1){l.m=0;l.x=l.hx;l.y=l.hy;l.z=SURF;l.n=40+Math.random()*220}continue}
      if(l.m===1){l.z-=dt*(3.4+1.5*Math.sin(w*2.3));const k=Math.min(1,(l.z-SURF)/5);o.x=l.x+(Math.sin(w*1.15)*1.1-(l.z-SURF)*.16)*k;o.y=l.y+Math.cos(w*.8)*.4*k;o.z=l.z;o.f=l.k*4+((Math.floor(t*4.5+l.r*4)%4)+4)%4;if(l.z<=SURF){l.m=0;l.n=70+Math.random()*230;l.z=SURF;if(rip.length<24)rip.push({x:l.x,y:l.y,age:.05,life:.7,amp:.34})}else{air.push(o);continue}}
      if(l.m>1){if(l.m===2){l.n+=dt;l.z-=dt*Math.min(1.25,.12+l.n*.16);l.x+=Math.sin(w*1.3)*.35*dt;l.y+=Math.cos(w)*.2*dt;const g=W.floor(l.x,l.y)+.25;if(l.z<=g){l.z=g;l.m=3;l.n=14+Math.random()*30}}else if((l.n-=dt)<0){again(l,y1);continue}
        o.x=l.x;o.y=l.y;o.z=l.z;o.f=l.k*4+(l.m===3?l.r*4|0:((Math.floor(t*1.5+l.r*4)%4)+4)%4);sunk.push(o);continue}
      if((l.n-=dt)<0){if(W.clear(l.x,l.y)>.4&&W.floor(l.x,l.y)<SURF-1){l.m=2;l.n=0}else l.n=20}
      let ax=.05*Math.sin(t*.1+l.y*.2)-l.vx*.7+.02,ay=.03*Math.cos(t*.13+l.x*.17)-l.vy*.7;
      for(const r of rip){const dx=l.x-r.x,dy=l.y-r.y,d=Math.sqrt(dx*dx+dy*dy)+.1;if(Math.abs(d-r.age*2.6)<.7){const k=1.5*r.amp*(1-r.age/r.life);ax+=dx/d*k;ay+=dy/d*k}}
      if(boat){const dx=l.x-boat.x,dy=l.y-boat.y,c=Math.cos(boat.a),s=Math.sin(boat.a),u=dx*c+dy*s,v=-dx*s+dy*c;if(Math.abs(u)<3&&Math.abs(v)<1.3){const q=(1.3-Math.abs(v))*9*Math.sign(v||1);ax+=-s*q+c*boat.v*.5;ay+=c*q+s*boat.v*.5}else if(u<0&&u>-14&&boat.v>1.5){/* the arm of the wake carries it a little outwards */const d=Math.abs(v)-(.3-(u-2.7)*.33);if(Math.abs(d)<.6){const q=boat.v*.22*Math.sign(v)*(1+u/14);ax-=s*q;ay+=c*q}}}
      l.vx+=ax*dt;l.vy+=ay*dt;const c=W.clear(l.x,l.y);if(c<.25){const [sx,sy]=W.slope(l.x,l.y);l.vx+=sx*dt*2;l.vy+=sy*dt*2}l.x+=l.vx*dt;l.y+=l.vy*dt;o.x=l.x;o.y=l.y;o.z=undefined;o.f=l.k*4+Math.floor(((Math.sin(t*.45+l.r*6.28)+1)/2*1.2+l.r*4))%4;out.push(o)}}}}
/* What moves over the water leaves a V behind it: from the bow two arms run outwards, always at the same angle however fast it goes,
   behind the stern the water is churned white, and where a blade was pulled through a short curved streak stays. All of it lies where it was made, and breaks up.
   bow, stern: how far they are from the middle; size: 1 for the boat */
function Wake(bow,stern,size=1){const T=[],U=[];let id=0,X=0,Y=0,C=1,S=0,V=0;const LIFE=5.2*Math.sqrt(size),
  side=p=>.12*size+p.q,force=p=>Math.min(1.25,Math.max(0,(p.v-.9)/3.6))*Math.exp(-p.t/(2.3*Math.sqrt(size)))*Math.max(0,1-p.t/LIFE);
  const now={q:0,x:0,y:0,c:1,s:0,v:0,t:0,i:0,cut:0};
  return {T,U,step(dt,x,y,a,v,on){/* the arms open by the way it makes: a straight V at any speed. When it stops they run on a little */const go=on?Math.max(0,v):0;for(const p of T){p.t+=dt;p.q+=dt*.37*Math.max(go,p.v*.5*Math.exp(-p.t/1.4))*Math.max(.25,1-p.q/16)}while(T.length&&T[0].t>LIFE)T.shift();for(let i=U.length;i--;){U[i].t+=dt;if(U[i].t>U[i].l)U.splice(i,1)}C=Math.cos(a);S=Math.sin(a);X=x;Y=y;V=on?v:0;
      const bx=x+C*bow,by=y+S*bow,q=T[T.length-1],d=q?Math.hypot(q.x-bx,q.y-by):9;if(on&&v>.9&&d>.42*size)T.push({x:bx,y:by,c:C,s:S,v,q:0,t:0,i:++id,cut:d>2.5});now.x=bx;now.y=by;now.c=C;now.s=S;now.v=v;now.i=id+1;now.cut=!on||v<=.9||d>2.5},
    pull(x,y,e,k){U.push({x,y,c:C,s:S,e,k,t:0,l:1.5+1.9*k,i:++id})},
    /* the swell: runs of points along each arm, with the way out and the strength */
    arms(f){const n=T.length;if(n<2)return;for(const e of[-1,1]){let run=[];for(let i=0;i<=n;i++){const p=i<n?T[i]:now;if(p.cut){if(run.length>1)f(run);run=[];if(i===n)break}const q=side(p)*e;run.push([p.x-p.s*q,p.y+p.c*q,-p.s*e,p.c*e,force(p),(.42+.17*p.t)*Math.sqrt(size),p.i])}if(run.length>1)f(run)}},
    /* the foam, point by point */
    foam(dot){const n=T.length;for(let i=0;i<n;i++){const p=T[i],o=i<n-1?T[i+1]:now,k=force(p);
        if(k>.05&&!o.cut)for(const e of[-1,1]){const a=side(p)*e,b=side(o)*e,x=p.x-p.s*a,y=p.y+p.c*a,dx=o.x-o.s*b-x,dy=o.y+o.c*b-y,m=Math.min(40,Math.ceil(Math.hypot(dx,dy)*SC)),r=h2(p.i*1.7,e+11);
          for(let j=0;j<m;j++){const d=r*.6+h2(p.i*3.1+(j>>1),e+7)*.4;if(d>k*1.45+.06)continue;const u=j/m,X=x+dx*u,Y=y+dy*u,z=Math.min(4,1+Math.floor((k*1.6-d)*3.4));for(let q=0;q<z;q++)dot(X+p.s*e*q*.08,Y-p.c*e*q*.085,q<z-1||z===1&&k>.2?59:53)}
          /* slanting tails that peel off to the inside */if(p.i%2===0&&k>.16)for(let j=0,m=8+k*14;j<m;j++){const u=j/m;if(h2(p.i*2.3+(j>>1),e+31)<u*.75)continue;const s=.1+u*(.45+p.t*.2),l=u*(.75+p.t*.35);dot(x+p.s*e*s-p.c*l,y-p.c*e*s-p.s*l,u<.4&&k>.35?59:53)}}
        const kk=Math.min(1.3,p.v/6),lx=p.x-p.c*(bow+stern),ly=p.y-p.s*(bow+stern);/* the stern gets there later than the bow */const late=p.t-(bow+stern)/Math.max(1.5,p.v);if(late>0&&size>.5)for(let j=0;j<20;j++){const h=h2(p.i,j+20),l=.4+h*h*3.2*kk;if(late>l)continue;const q=(h2(p.i,j+40)-.5)*(1.05+late*.42),g=(h2(p.i,j+60)-.5)*.6,x=p.x+p.c*g-p.s*q,y=p.y+p.s*g+p.c*q,c=late<l*.55?59:53;dot(x,y,c);if(h>.25)dot(x-p.c*.077,y-p.s*.077,c);if(h>.5){dot(x-p.c*.154,y-p.s*.154,c);dot(x-p.s*.08,y+p.c*.08,53)}}}
      for(const p of U){const u=p.t/p.l,g=1+p.t*.22;for(let m=0;m<2;m++)for(let j=0;j<17;j++){const v=j/16,r=h2(p.i*7+(j>>1),m+3)*.7+h2(p.i*5+j,m)*.3;if(r>1.08-u*1.05||(m&&(v<.2||v>.85)))continue;const a=(.45-v)*1.45*g*(.7+p.k*.35),b=p.e*((v*v*.62-.12)*g+m*.2);dot(p.x+p.c*a-p.s*b,p.y+p.s*a+p.c*b,u<.42?59:53)}
        if(p.t<.9)for(let j=0;j<12;j++){const r=h2(p.i,j);if(r<p.t/.9)continue;const a=(h2(p.i+j,2)-.5)*1.1,b=(h2(p.i+j,5)-.5)*.6;dot(p.x+p.c*a-p.s*b,p.y+p.s*a+p.c*b,59)}}}}}
/* The marsh. Each kind minds the others: frogs answer each other and fall silent for the boat, herons hunt frogs, frogs and swallows hunt
   fireflies, fireflies blink in step and come to a quiet lantern, otters follow the fox and sometimes know where things are. */
function Wild(W,D,api){
  const R=Math.random,near=(a,b,d)=>Math.hypot(a.x-b.x,a.y-b.y)<d,turn=(o,to,k)=>{o.a=wrap(o.a+Math.max(-k,Math.min(k,wrap(to-o.a))))};
  const spots=D.lilies.map(([x,y,k])=>({x,y,k,z:0,by:null})).concat(D.perch.map(([x,y,z])=>({x,y,z:z+.1,by:null}))),lil=D.lilies.length,free=(o,d0,d1,away)=>{let b=null,m=1e9;for(const s of spots){if(s.by)continue;const d=Math.hypot(s.x-o.x,s.y-o.y);if(d<d0||d>d1)continue;const c=d+R()*2-(away?Math.hypot(s.x-away.x,s.y-away.y)*1.4:0);if(c<m){m=c;b=s}}return b};
  const frogs=[];for(let i=0;i<54;i++){const s=spots[(i*37+11)%spots.length];if(s.by)continue;const f={x:s.x,y:s.y,z:s.z,a:h2(i,3)*TAU,s,m:'sit',u:0,c:1+R()*9,cr:0,pit:.8+h2(i,8)*.6,bl:R()*5,to:null,eat:0};s.by=f;frogs.push(f)}
  const flies=[];for(const [x,y] of [...D.perch.filter((_,i)=>i%2===0).map(q=>[q[0]+1.5,q[1]-2]),[-139,-15],[-122,28],[-42,87],[-22,97],[-62,72],[-104,0],[-152,-40]])flies.push({x,y,q:0,F:Array.from({length:13},(_,i)=>({x:x+(R()-.5)*5,y:y+(R()-.5)*5,z:SURF+1+R()*2,vx:0,vy:0,p:R()*TAU,w:1.75+R()*.5,n:R()*9}))});
  const herons=D.perch.map(p=>({p,n:frogs.reduce((n,f)=>n+(near(f,{x:p[0],y:p[1]},9)?1:0),0)})).sort((a,b)=>b.n-a.n).reduce((L,{p})=>(L.length<4&&!L.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<18)&&L.push(p),L),[]).map(([x,y,z],i)=>({x,y,z,a:h2(i,2)*TAU,m:'stand',u:0,c:3+i*2,pr:null}));
  const otters=[[-120,-14],[-20,-38],[-30,84]].map(([x,y],i)=>({x,y,hx:x,hy:y,a:i,v:0,m:'swim',u:0,z:SURF,p:0,gx:x,gy:y,g:0,side:1,know:null}));
  const flock=Array.from({length:9},(_,i)=>({x:0,y:0,z:19,a:i,v:4.3,w:0,sk:0,i})),ROOST=[[-139,25],[-60,52],[-22,104],[-66,-24]];let rider=null,still=0,fast=0,hush=0,at=null,choir=0,rest=0;
  const jump=(f,s,quick)=>{if(f.s)f.s.by=null;f.s=s;if(s)s.by=f;f.m='jump';f.u=quick?.12:0;f.x0=f.x;f.y0=f.y;f.z0=f.z||SURF;const d=s?Math.hypot(s.x-f.x,s.y-f.y):2;f.t=.34+d*.06;if(s)f.a=Math.atan2(s.y-f.y,s.x-f.x)};
  const dive=f=>{if(f.s)f.s.by=null;f.s=null;f.m='jump';f.u=0;f.t=.4;f.x0=f.x;f.y0=f.y;f.z0=f.z||SURF;const c=f.a+(R()-.5);f.x1=f.x+Math.cos(c)*1.8;f.y1=f.y+Math.sin(c)*1.8;f.a=c};
  return {frogs,flies,herons,otters,flock,get rider(){return rider},sing(){choir=9;hush=0},
  step(dt,c,top,air,sw,sparks,lights){const {boat,cam,rad,night,t}=c,see=(o,k=6)=>Math.abs(o.x-cam.x)<rad+k&&Math.abs(o.y-cam.y)<rad+k;
    still=Math.abs(boat.v)<.35&&c.aboard?still+dt:0;fast=boat.v>4?fast+dt:0;hush=Math.max(0,hush-dt);rest-=dt;choir=Math.max(0,choir-dt);
    for(let i=0;i<lil;i++){const s=spots[i];if(see(s,3))top.push({k:'lily',x:s.x+.06*Math.sin(t*.7+i),y:s.y+.05*Math.cos(t*.6+i*2),f:s.k,z:SURF})}
    // fireflies
    if(night>.25){let ln=0;for(const s of flies){if(!see(s,12))continue;let S=0,C=0,B=0,mx=0,my=0;for(const f of s.F){S+=Math.sin(f.p);C+=Math.cos(f.p);mx+=f.x;my+=f.y}const n=s.F.length;mx/=n;my/=n;
        const lamp=c.lamp,ld=Math.hypot(lamp.x-s.x,lamp.y-s.y),lure=ld<13&&Math.abs(boat.v)<1.4;
        for(const f of s.F){f.p=(f.p+dt*(f.w+1.5*(S*Math.cos(f.p)-C*Math.sin(f.p))/n))%TAU;const q=((f.p+TAU)%TAU)/TAU,b=q<.34?Math.sin(q/.34*Math.PI):0;B+=b;f.n+=dt;const hx=lure?lamp.x+Math.cos(f.n*.9+f.w*9)*1.7:s.x+Math.cos(f.n*.31+f.w*40)*3.2,hy=lure?lamp.y+Math.sin(f.n*.8+f.w*9)*1.5:s.y+Math.sin(f.n*.27+f.w*30)*2.8;
          let ax=(hx-f.x)*.5+Math.sin(f.n*2.3+f.w*50)*1.1,ay=(hy-f.y)*.5+Math.cos(f.n*1.9+f.w*70)*1.1;if(boat.v>2.5){const dx=f.x-boat.x,dy=f.y-boat.y,d=Math.hypot(dx,dy)+.1;if(d<4){ax+=dx/d*9;ay+=dy/d*9}}
          f.vx+=(ax-f.vx*1.3)*dt;f.vy+=(ay-f.vy*1.3)*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z=SURF+1.6+Math.sin(f.n*.7+f.w*20)*.9;sparks.push({x:f.x,y:f.y,z:f.z,b:b*night})}
        B/=n;if(B>.3&&ln<3){ln++;lights.push({x:mx,y:my,z:SURF+1,r:1.2+2.6*B})}}}
    // frogs
    for(const f of frogs){if(!see(f,10)&&f!==rider)continue;const d=Math.hypot(boat.x-f.x,boat.y-f.y);
      if(f.m==='gone'){f.u-=dt;if(f.u<0){const s=free(f,0,14,boat);if(s){f.x=s.x;f.y=s.y;f.z=s.z;f.s=s;s.by=f;f.m='sit';api.ring(f.x,f.y,.3)}else f.u=4}continue}
      if(f.m==='jump'){f.u+=dt/f.t;const u=Math.min(1,f.u),aim=f.to==='boat'?{x:boat.x+Math.cos(boat.a)*1.5,y:boat.y+Math.sin(boat.a)*1.5,z:SURF+.75}:f.s||{x:f.x1,y:f.y1,z:0};f.x=f.x0+(aim.x-f.x0)*u;f.y=f.y0+(aim.y-f.y0)*u;const z1=aim.z||SURF;top.push({k:'frog',x:f.x,y:f.y,z:f.z0+(z1-f.z0)*u+Math.sin(u*Math.PI)*1.7,a:f.a,f:u<.5?5:6});
        if(u>=1){if(f.to==='boat'){f.to=null;f.m='ride';f.u=26+R()*20;rider=f;api.aboard()}else if(f.s){f.m='sit';f.z=f.s.z;f.a=wrap(f.a+(R()-.5));api.ring(f.x,f.y,.35)}else{f.m='gone';f.u=5+R()*6;api.plop(f.x,f.y)}}continue}
      f.bl-=dt;if(f.bl<0)f.bl=2+R()*5;f.eat-=dt;f.cr-=dt;f.c-=dt;
      if(f.m==='ride'){f.x=boat.x+Math.cos(boat.a)*1.5;f.y=boat.y+Math.sin(boat.a)*1.5;f.a=boat.a;f.u-=dt;if(f.u<0||fast>5||!c.aboard){rider=null;rest=40;f.z=SURF+.7;const s=free(f,1.5,7);s?jump(f,s):dive(f)}}
      else{const scare=2.4+Math.max(0,boat.v)*.35;if(d<scare&&boat.v>.6){hush=3;const s=free(f,2,7,boat);s&&R()<.7?jump(f,s):dive(f);continue}
        if(!rider&&rest<=0&&still>4&&d<5&&R()<dt*.16){f.to='boat';if(f.s)f.s.by=null;f.s=null;f.m='jump';f.u=0;f.t=.6;f.x0=f.x;f.y0=f.y;f.z0=f.z||SURF;f.a=Math.atan2(boat.y-f.y,boat.x-f.x);rider=f;continue}
        if(R()<dt*.025){const s=free(f,1.5,5);if(s){jump(f,s);continue}}}
      // one calls, the neighbours answer
      if(f.c<0&&hush<=0){f.c=(night>.5||choir?3:9)+R()*(choir?1:9);f.cr=.62;api.croak(f.pit,Math.max(0,1-Math.hypot(f.x-cam.x,f.y-cam.y)/30));for(const g of frogs)if(g!==f&&near(f,g,10)&&R()<.6)g.c=Math.min(g.c,.22+R()*.5)}
      if(night>.25&&f.eat<-1.5)for(const s of flies){if(Math.abs(s.x-f.x)>14)continue;for(const q of s.F)if(near(q,f,1.7)&&R()<dt*5){f.a=Math.atan2(q.y-f.y,q.x-f.x);f.eat=.2;q.x=s.x+(R()-.5)*7;q.y=s.y+5;break}if(f.eat>0)break}
      const o={k:'frog',x:f.x,y:f.y,a:f.a,f:f.eat>0?7:f.cr>0?(f.cr>.45||f.cr<.14?2:3):f.bl<.14?1:0};if(f.m==='ride'){o.z=SURF+.75;o.s=boat.y-.01}else if(f.z)o.z=f.z;top.push(o)}
    // herons
    for(const h of herons){const d=Math.hypot(boat.x-h.x,boat.y-h.y);if(h.m==='fly'){h.u+=dt/h.t;const u=Math.min(1,h.u),e=u*u*(3-2*u);h.x=h.x0+(h.x1-h.x0)*e;h.y=h.y0+(h.y1-h.y0)*e;const z=h.z0+(h.z1-h.z0)*u+Math.sin(u*Math.PI)*h.up;if(u>=1){h.m='stand';h.z=h.z1;h.c=3}if(see(h))air.push({k:'heron',x:h.x,y:h.y,z,a:h.a,f:u>.8?10:8+Math.floor(h.u*h.t*5.2)%4});continue}
      if(!see(h,14))continue;h.c-=dt;
      if(d<6.5&&(boat.v>.8||d<4)){let b=null,m=-1;for(const p of D.perch){const e=Math.hypot(p[0]-h.x,p[1]-h.y),q=Math.hypot(p[0]-boat.x,p[1]-boat.y);if(e>9&&e<34&&q-e*.5+R()*8>m&&!herons.some(o=>Math.hypot(o.x-p[0],o.y-p[1])<4)){m=q-e*.5;b=p}}if(b){h.m='fly';h.u=0;h.x0=h.x;h.y0=h.y;h.z0=h.z;[h.x1,h.y1,h.z1]=b;h.a=Math.atan2(h.y1-h.y,h.x1-h.x);{const e=Math.hypot(h.x1-h.x,h.y1-h.y);h.t=1.6+e/3.4;h.up=Math.min(6,2+e*.14)}api.squawk();continue}}
      if(h.m==='stand'&&h.c<0){let p=null;for(const f of frogs)if(f.m==='sit'&&near(f,h,9)&&!near(f,h,1)){p=f;break}if(p){h.pr=p;h.m='stalk';h.u=0}else{h.c=4+R()*6;if(R()<.4){h.m='strike';h.u=0;h.pr=null}else h.to=h.a+(R()-.5)*2}}
      if(h.to!=null){turn(h,h.to,dt*1.5);if(Math.abs(wrap(h.to-h.a))<.05)h.to=null}
      if(h.m==='stalk'){const p=h.pr,q=Math.atan2(p.y-h.y,p.x-h.x);turn(h,q,dt*1.4);h.u+=dt;if(p.m!=='sit'){h.m='stand';h.c=4}else if(h.u>1.8){const e=Math.hypot(p.x-h.x,p.y-h.y);if(e>2.6){h.x+=Math.cos(q)*dt*.0;h.m='stand';h.c=6;const s=free(p,2,7,h);s?jump(p,s):dive(p)}else{h.m='strike';h.u=0;if(R()<.75)dive(p)}}}
      let f=h.c%5<.9?1:0;if(h.m==='strike'){h.u+=dt*2.6;f=h.u<.35?0:h.u<.7?6:h.u<1.5?7:6;if(h.u>=.7&&h.u-dt*2.6<.7)api.ring(h.x+Math.cos(h.a)*1.3,h.y+Math.sin(h.a)*1.3,.5);if(h.u>2){h.m='stand';h.c=5+R()*5}}
      top.push({k:'heron',x:h.x,y:h.y,z:h.z,a:h.a,f})}
    // otters
    for(const o of otters){const d=Math.hypot(boat.x-o.x,boat.y-o.y);if(d>70)continue;o.u-=dt;o.g-=dt;let sp=2.4,zt=SURF;
      const fox=c.fox,home=Math.hypot(o.hx-o.x,o.hy-o.y);
      if(fox&&Math.hypot(fox.x-o.x,fox.y-o.y)<16){const q=t*1.3+o.hx;o.gx=fox.x+Math.cos(q)*2.5;o.gy=fox.y+Math.sin(q)*2.2;zt=Math.min(11.4,fox.z+.4);sp=Math.min(7,3+Math.hypot(o.gx-o.x,o.gy-o.y));o.m='swim'}
      else if(o.m==='float'){sp=0;o.p+=dt;if(o.u<0||d<2.2){o.m='swim';o.g=0}else if(Math.random()<dt*2.4)api.tap(d)}
      else if(o.m==='under'){zt=9.6;sp=4.4;if(o.u<0){o.m=R()<.4&&boat.v<1?'float':'swim';o.u=6+R()*5;api.ring(o.x,o.y,.8)}}
      else if(o.g<0){o.g=2+R()*3;const k=c.know(o.x,o.y);if(k&&d<16&&R()<.6){o.gx=k[0]+(R()-.5)*1.5;o.gy=k[1]+(R()-.5)*1.5;sp=3.4}else if(d<22&&home<60){o.side=R()<.5?-1:1;o.fol=1}else{o.fol=0;o.gx=o.hx+(R()-.5)*16;o.gy=o.hy+(R()-.5)*14}if(R()<.3){o.m='under';o.u=1.2+R()*1.6;api.ring(o.x,o.y,.7)}}
      if(!fox&&o.fol&&o.m!=='float'){o.gx=boat.x-Math.cos(boat.a)*1.2-Math.sin(boat.a)*3.1*o.side;o.gy=boat.y-Math.sin(boat.a)*1.2+Math.cos(boat.a)*3.1*o.side;sp=Math.max(sp,Math.min(6.4,boat.v+(d-3)*.7))}
      const dx=o.gx-o.x,dy=o.gy-o.y,m=Math.hypot(dx,dy);if(m<.6)sp*=m/.6*.5;let ax=dx/(m+.01),ay=dy/(m+.01);const cl=W.clear(o.x,o.y);if(cl<1.3&&o.z>9){const [sx,sy]=W.slope(o.x,o.y);ax+=sx*(1.3-cl)*1.6;ay+=sy*(1.3-cl)*1.6}
      turn(o,Math.atan2(ay,ax),dt*4.2);o.v+=(sp-o.v)*Math.min(1,dt*2.5);const nx=o.x+Math.cos(o.a)*o.v*dt,ny=o.y+Math.sin(o.a)*o.v*dt;if(o.z<9||W.clear(nx,ny)>.35){o.x=nx;o.y=ny}else{const [sx,sy]=W.slope(o.x,o.y);o.x+=sx*dt*1.5;o.y+=sy*dt*1.5}
      if(zt<SURF)zt=Math.max(zt,Math.min(11,W.floor(o.x,o.y)+.8));const wasUp=o.z>12.4;o.z+=Math.max(-9*dt,Math.min(7*dt,(zt-o.z)*4*dt));if(wasUp!==o.z>12.4)api.ring(o.x,o.y,.7);if(o.m!=='float')o.p=(o.p+dt*(.5+o.v*.35))%1;c.threats.push({x:o.x,y:o.y,z:o.z,dz:5,r:2.6,k:.8});
      if(!see(o))continue;const q={k:'otter',x:o.x,y:o.y,a:o.a,f:o.m==='float'?4+(Math.floor(o.p*4)&1):Math.floor(o.p*4)%4};if(o.z>12.2){top.push(q);if(o.v>1.6&&Math.random()<dt*2.2)api.ring(o.x,o.y,.35)}else{q.z=o.z;sw.push(q)}}
    // swallows: they fly in the light, drink on the wing, and hunt what blinks at dusk
    {let b=ROOST[0],m=1e9;for(const q of ROOST){const d=Math.hypot(q[0]-cam.x,q[1]-cam.y);if(d<m){m=d;b=q}}if(night<.75&&m<50){if(at!==b){at=b;flock.forEach((f,i)=>{f.x=b[0]+20+i;f.y=b[1]+16+(i%3);f.z=20})}
      const cx=b[0]+Math.sin(t*.13)*15,cy=b[1]+Math.cos(t*.175)*12;let mx=0,my=0;for(const f of flock){mx+=f.x/9;my+=f.y/9}
      for(const f of flock){let ax=(cx-f.x)*.10+(mx-f.x)*.10,ay=(cy-f.y)*.10+(my-f.y)*.10;for(const g of flock){if(g===f)continue;const dx=f.x-g.x,dy=f.y-g.y,d=Math.hypot(dx,dy)+.01;if(d<2){ax+=dx/d*(2-d)*1.6;ay+=dy/d*(2-d)*1.6}else if(d<7){ax+=Math.cos(g.a)*.25;ay+=Math.sin(g.a)*.25}}
        ax+=Math.cos(t*.5+f.i*2)*.6+Math.cos(f.a)*.7;ay+=Math.sin(t*.6+f.i*3)*.6+Math.sin(f.a)*.7;const cy_=(t*.42+f.i*.37)%1,flap=cy_<.42;f.v+=((flap?4.7:3.9)-f.v)*Math.min(1,dt*1.5);lean(f,Math.atan2(ay,ax),1.5,dt,2.6);
        if(f.sk<=0&&R()<dt*.06&&W.clear(f.x+Math.cos(f.a)*6,f.y+Math.sin(f.a)*6)>2)f.sk=3.6;f.sk-=dt;const low=f.sk>0&&W.clear(f.x,f.y)>.8;f.z+=((low?SURF+.35:17.5+f.i*.5+Math.sin(t*.8+f.i)*1.4)-f.z)*Math.min(1,dt*(low?1.7:.9));if(low&&f.z<SURF+.8&&R()<dt*3)api.ring(f.x,f.y,.4);if(R()<dt*.02)api.chirp(Math.max(0,1-m/50));
        if(see(f))air.push({k:'swallow',x:f.x,y:f.y,z:f.z,a:f.a,f:flap?[1,0,1,2][Math.floor(cy_*2.38*10)%4]:1})}}else at=null}}}}
G.Life={Fish,Ducks,Gulls,Leaves,Wake,Wild,wrap};
})(window);
