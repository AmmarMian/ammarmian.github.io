/* Fish, ducks, gulls, leaves. Only what is near the view is simulated. */
(function(G){
const {TAU,h2,SURF}=G.Drowned,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const KIND={minnow:{n:30,space:.85,wid:3.2,v:2,beat:2.2,up:1.7},perch:{n:9,space:1.55,wid:3,v:1.5,beat:1.6,up:1.4},goldfish:{n:8,space:1.4,wid:2.4,v:1.2,beat:1.5,up:1.3},koi:{n:3,space:2.6,wid:2.4,v:1.1,beat:1.2,up:1.6},carp:{n:1,space:1,wid:0,v:.95,beat:.7,shy:.6,turn:1,up:1.5},ray:{n:1,space:1,wid:0,v:1.1,beat:.5,shy:.5,turn:.9,up:1.1},turtle:{n:1,space:1,wid:0,v:.8,beat:.45,shy:.4,turn:.9,up:3.2}};
const WHERE=[['minnow',3,3],['goldfish',-1,-1.5],['koi',3,8],['turtle',2,-9],['perch',9,-10],['carp',11,-4],['minnow',-23,9],['koi',-27,11],['minnow',24,-13],['perch',-26,-13],['ray',17,10],['carp',-14,-19],
 ['minnow',-50,40],['goldfish',-44,34],['koi',-62,30],['perch',-84,44],['minnow',-86,28],['turtle',-52,26],['minnow',-6,46],['perch',18,52],['goldfish',4,60],['minnow',20,66],['carp',28,56],['minnow',40,44],['perch',36,30],['ray',44,60],['minnow',62,58],['ray',74,50],['carp',78,66],['minnow',84,40],
 ['koi',-64,0],['goldfish',-70,8],['minnow',-56,-10],['turtle',-78,-6],['perch',-60,-26],['minnow',-80,-30],['koi',-74,-62],['goldfish',-48,-62],['goldfish',-61,-58],['minnow',-40,-68],['carp',-50,-42],['ray',-74,-44],
 ['minnow',36,4],['perch',46,-8],['minnow',42,-28],['carp',60,8],['ray',70,-6],['minnow',74,10],['ray',64,-18],['carp',82,-10],['minnow',60,24],['turtle',50,20],['perch',10,-50],['minnow',4,-62],['carp',20,-60],['minnow',30,-54],['ray',38,-68],['minnow',46,-46],['perch',74,-60],['ray',84,-40],['minnow',-22,-58],['perch',-14,-34]];
function Fish(W){const S=WHERE.map(([k,x,y],i)=>{const s={...KIND[k],k,x,y,cx:x,cy:y,g:0,gx:x,gy:y,i,F:[]},a0=h2(i,4)*TAU;for(let j=0;j<s.n;j++){const f={k,x:x+(h2(j,i+1)-.5)*s.wid*1.5,y:y+(h2(j,i+5)-.5)*s.wid*1.5,a:a0,v:s.v,p:h2(j,7),q:h2(j+i*3,5),boost:0,ft:0,flash:false,z:0};f.z=Math.min(10,Math.max(-11,W.floor(f.x,f.y,2))+s.up);s.F.push(f)}return s});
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
      const A=W.floor(f.x,f.y,f.z),B=W.floor(f.x+ca*1.2,f.y+sa*1.2,f.z),want=Math.min(10.6,Math.max(-11,Math.max(A,Math.min(B,A+4)))+s.up+f.q*.9);f.z+=Math.max(-1.6*dt,Math.min(2.6*dt,(want-f.z)*1.5*dt));f.p+=dt*s.beat*(.55+.45*f.v/s.v);out.push(f)}}}}}
/* a duck and her line of ducklings: each follows the track of the one ahead */
function Ducks(W){const fam=[[-40,44],[-34,-57],[22,38],[-86,-46],[46,8]].map(([x,y],i)=>({x,y,hx:x,hy:y,a:i,v:.8,gx:x,gy:y,g:0,p:0,tr:[],n:3+i%3}));
  return {step(dt,threats,out){for(const d of fam){d.g-=dt;if(d.g<0||Math.hypot(d.gx-d.x,d.gy-d.y)<1){d.g=8+Math.random()*8;for(let q=0;q<9;q++){const b=Math.random()*TAU,R=4+Math.random()*9;d.gx=d.hx+Math.cos(b)*R;d.gy=d.hy+Math.sin(b)*R;if(W.clear(d.gx,d.gy)>1.5)break}}
      let ax=d.gx-d.x,ay=d.gy-d.y,m=Math.hypot(ax,ay)+.01,sp=.8;ax/=m;ay/=m;for(const T of threats){const dx=d.x-T.x,dy=d.y-T.y,q=Math.hypot(dx,dy)+.01;if(q<5){ax+=dx/q*(5-q);ay+=dy/q*(5-q);sp=2.6}}
      const c=W.clear(d.x,d.y);if(c<2){const [sx,sy]=W.slope(d.x,d.y);ax+=sx*(2-c)*2;ay+=sy*(2-c)*2}
      const da=wrap(Math.atan2(ay,ax)-d.a);d.a+=Math.max(-2*dt,Math.min(2*dt,da));d.v+=(sp-d.v)*dt*2;const nx=d.x+Math.cos(d.a)*d.v*dt,ny=d.y+Math.sin(d.a)*d.v*dt;if(W.clear(nx,ny)>.5){d.x=nx;d.y=ny}d.p+=dt*d.v*1.4;
      const L=d.tr[0];if(!L||Math.hypot(L[0]-d.x,L[1]-d.y)>.18){d.tr.unshift([d.x,d.y,d.a]);if(d.tr.length>60)d.tr.pop()}
      out.push({k:'duck',x:d.x,y:d.y,a:d.a,p:d.p});for(let i=1;i<=d.n;i++){const q=d.tr[Math.min(d.tr.length-1,i*6)];if(q&&d.tr.length>i*6)out.push({k:'duckling',x:q[0]+.12*Math.sin(d.p*3+i*2),y:q[1],a:q[2],p:d.p*1.6+i*.3})}}}}}
function Gulls(){const g=[[-67,55,9,24],[-67,55,14,21],[-15,62,10,22],[-10,-3,11,21],[66,-44,12,22],[31,-65,9,20],[74,56,16,24],[-47,2,18,22]].map(([x,y,r,z],i)=>({x,y,r,z,u:h2(i,3)*TAU,s:i%2?1:-1,i}));
  return {step(dt,t,out){for(const o of g){o.u+=o.s*dt*2.6/o.r;const r=o.r*(1+.25*Math.sin(t*.13+o.i)),x=o.x+Math.cos(o.u)*r,y=o.y+Math.sin(o.u)*r,gl=Math.sin(t*.5+o.i*2)>.1;out.push({k:'gull',x,y,z:o.z+Math.sin(t*.4+o.i),a:o.u+o.s*Math.PI/2,f:gl?6:Math.floor(t*9+o.i*3)%8})}}}}
function Leaves(W){const L=[];const add=(x,y,i)=>{if(W.clear(x,y)>.3)L.push({x,y,k:h2(i,6)*5|0,r:h2(i,7),vx:0,vy:0})};let i=0;
  for(;i<330;i++){const a=h2(i,2)*TAU,r=9+h2(i,3)*20;add(-65+Math.cos(a)*r,53+Math.sin(a)*r*.95,i)}for(;i<520;i++)add(-88+h2(i,2)*54,-74+h2(i,3)*26,i);for(;i<1500;i++)add((h2(i,2)-.5)*178,(h2(i,3)-.5)*142,i);
  return {L,step(dt,t,x0,x1,y0,y1,rip,boat,out){for(const l of L){if(l.x<x0||l.x>x1||l.y<y0||l.y>y1)continue;let ax=.05*Math.sin(t*.1+l.y*.2)-l.vx*.7+.02,ay=.03*Math.cos(t*.13+l.x*.17)-l.vy*.7;
      for(const r of rip){const dx=l.x-r.x,dy=l.y-r.y,d=Math.sqrt(dx*dx+dy*dy)+.1;if(Math.abs(d-r.age*2.6)<.7){const k=1.5*r.amp*(1-r.age/r.life);ax+=dx/d*k;ay+=dy/d*k}}
      if(boat){const dx=l.x-boat.x,dy=l.y-boat.y,c=Math.cos(boat.a),s=Math.sin(boat.a),u=dx*c+dy*s,v=-dx*s+dy*c;if(Math.abs(u)<3&&Math.abs(v)<1.3){const q=(1.3-Math.abs(v))*9*Math.sign(v||1);ax+=-s*q+c*boat.v*.5;ay+=c*q+s*boat.v*.5}}
      l.vx+=ax*dt;l.vy+=ay*dt;const c=W.clear(l.x,l.y);if(c<.25){const [sx,sy]=W.slope(l.x,l.y);l.vx+=sx*dt*2;l.vy+=sy*dt*2}l.x+=l.vx*dt;l.y+=l.vy*dt;const o=l.o||(l.o={k:'leaf',x:0,y:0,f:0});o.x=l.x;o.y=l.y;o.f=l.k*4+Math.floor(((Math.sin(t*.45+l.r*6.28)+1)/2*1.2+l.r*4))%4;out.push(o)}}}}
G.Life={Fish,Ducks,Gulls,Leaves,wrap};
})(window);
