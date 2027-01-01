/* What both painters share: the measures of the world, and the grid the boat, the fish and the leaves steer by. */
(function(G){
const SIN=.8988,COS=.4384,SC=13,SURF=13,TAU=Math.PI*2,WET=200;
const h2=(x,y)=>{const s=Math.sin(x*12.9898+y*78.233)*43758.5453;return s-Math.floor(s)};
const levelOf=d=>d<=0?0:d<2?.9+d*.1:d>27?Math.min(11.4,8.4+(d-27)*.25):Math.min(8.4,1.1+Math.pow((d-2)/19,1.3)*7);
function Core(D){
  const {W,H}=D,wp=(x,y,zz)=>[x*SC+W/2,H/2-(y*SIN+zz*COS)*SC];
  // distance to the nearest obstacle at the water line, and the height of the ground (world grid, 4 cells a unit)
  const GX=186,GY=156,GR=4,gw=GX*2*GR,gh=GY*2*GR,low=new Int16Array(gw*gh>>2),dist=new Float32Array(gw*gh);
  {let k=0,w=0;for(const n of D.walls){dist.fill(w?0:99,k,k+n);k+=n;w^=1}dist.fill(99,k)}
  {const n=gw>>1;for(let k=0;k<low.length;k++){let v=D.low.charCodeAt(k);v=v<160?v-40:160-v;low[k]=v+(k<n?0:low[k-n])}for(let k=0;k<low.length;k++)low[k]=low[k]*4-203;D.low=null}
  // the weeds come as columns of small differences
  {const [X,Y,Z,L,K,S]=D.weeds;let x=0,y=0,z=0;D.weeds=K.map((k,i)=>[(x+=X[i])/10,(y+=Y[i])/10,(z+=Z[i])/10,L[i]/10,k,S[i]/100])}
  {const s2=1.4142;for(let b=0;b<gh;b++)for(let a=0;a<gw;a++){const i=b*gw+a;let v=dist[i];if(!v)continue;if(a)v=Math.min(v,dist[i-1]+1);if(b){v=Math.min(v,dist[i-gw]+1);if(a)v=Math.min(v,dist[i-gw-1]+s2);if(a<gw-1)v=Math.min(v,dist[i-gw+1]+s2)}dist[i]=v}
   for(let b=gh-1;b>=0;b--)for(let a=gw-1;a>=0;a--){const i=b*gw+a;let v=dist[i];if(!v)continue;if(a<gw-1)v=Math.min(v,dist[i+1]+1);if(b<gh-1){v=Math.min(v,dist[i+gw]+1);if(a<gw-1)v=Math.min(v,dist[i+gw+1]+s2);if(a)v=Math.min(v,dist[i+gw-1]+s2)}dist[i]=v}}
  const clear=(x,y)=>{const a=(x+GX)*GR-.5,b=(y+GY)*GR-.5,i=Math.floor(a),j=Math.floor(b);if(i<0||j<0||i>=gw-1||j>=gh-1)return 0;const u=a-i,v=b-j,k=j*gw+i;return((dist[k]*(1-u)+dist[k+1]*u)*(1-v)+(dist[k+gw]*(1-u)+dist[k+gw+1]*u)*v)/GR};
  const slope=(x,y)=>{const e=.3,a=clear(x+e,y)-clear(x-e,y),b=clear(x,y+e)-clear(x,y-e),m=Math.hypot(a,b)||1;return[a/m,b/m]};
  const floor=(x,y)=>{const a=Math.floor((x+GX)*GR),b=Math.floor((y+GY)*GR);return a<0||b<0||a>=gw||b>=gh?-12:low[(b>>1)*(gw>>1)+(a>>1)]/8-12};
  return{W,H,wp,clear,slope,floor}}
/* the net of light on the sea bed: where its cells are at step t of 48 */
const CN=128,CT=48,CC=6,cells=t=>{const q=CN/CC,p=t/CT*TAU,o=new Float32Array(CC*CC*2);for(let j=0;j<CC;j++)for(let i=0;i<CC;i++){const s=h2(i,j+3)<.5?1:-1,k=(j*CC+i)*2;o[k]=(i+.5+.36*Math.cos(s*p+h2(i,j)*TAU)+.12*Math.cos(2*p+h2(j,i+5)*TAU))*q;o[k+1]=(j+.5+.36*Math.sin(s*p+h2(i+9,j)*TAU)+.12*Math.sin(-2*p+h2(j+2,i)*TAU))*q}return o};
const RN=64,ripple=()=>{const r=new Int8Array(RN*RN);for(let y=0;y<RN;y++)for(let x=0;x<RN;x++){const u=x/RN*TAU,v=y/RN*TAU;r[y*RN+x]=Math.round(50*(Math.sin(v*3+Math.sin(u)*1.3)+Math.sin(v*2-u+Math.sin(u*2+v)*.9)))}return r};
/* the level of depth (0-11) of a height: by itself, for the plain ramps, and on lighter ground. LEV[kind][z], and LEV[kind+4][z+256] below the old floor.
   Heights are eighths of a unit above -12; a piece of the map keeps the low byte in its green, and in its blue 1 for +256, 2 for -256 */
const LEV=(()=>{const T=[0,1,2,3,4,5,6,7].map(()=>new Uint8Array(256));for(let z=0;z<256;z++)T[4][z]=T[5][z]=T[6][z]=T[7][z]=Math.min(11,Math.floor(levelOf(SURF-((z-256)/8-12))+.3));for(let z=0;z<256;z++){const d=SURF-(z/8-12),l0=Math.floor(levelOf(d)+.3);for(let k=0;k<4;k++){let l=l0;if(d>.9&&l<3)l=d<7.6&&(k&1)?2:3;if(k&2&&l>0)l=Math.max(d>1.3?2:1,l-2);T[k][z]=Math.min(8,l)}}return T})(),PLAIN=r=>r===3||r===4||r===5||r===10||r===11;
const LIT=[60,62,72,84,98,120,150,190,256,256,256,256],BASE=[72,42,66,30];
/* every blade of weed, sorted into squares of 128 pixels: x, y, length, foot, two phases, lean, steps, colour, number, thin, plant x, plant y */
const BL=13,blades=(D,wp)=>{const B=new Map();for(const [gx,gy,gz,gh,k,sd] of D.weeds){const [a,b]=wp(gx,gy,gz),key=(a>>7)+(b>>7)*64,L=B.get(key)||B.set(key,[]).get(key),nb=k===2?5:4+(sd*4|0);for(let j=0;j<nb;j++){const r1=h2(sd*91+j,3),r2=h2(sd*57+j,8),l=gh*(.55+.6*r1);L.push(a+(r2-.5)*7,b+(h2(j,sd*31)-.5)*5,l,gz,sd*6+j*.9+gx*.35,gx*.2+gy*.3,(r2-.5)*6,Math.ceil(l*SC*.9),BASE[k],j,k===2?1:0,gx,gy)}}for(const [k,v] of B)B.set(k,Float32Array.from(v));return B};
const push=(o,gx,gy)=>{const dx=gx-o.x,dy=gy-o.y,d=Math.hypot(dx,dy);return d<2.2?dx/(d+.2)*(2.2-d)*7:0};
/* the small marks drawn last, the same for both painters: X, Y, where to look, colour, what to look for, height */
/* waves, long to short, their crests mostly level: across, down, speed, tilt, phase, direction, turn from point to point */
const MOON=128,WV=[[52,1.35,.2],[33,1.95,.26],[21,1.2,.38],[13.5,1.75,.5],[8.6,1.42,.44],[5.6,1.7,.2]].map(([l,a,s],i)=>{const k=TAU/l,p=k*Math.cos(a);return[p,k*Math.sin(a),.62*Math.sqrt(k*13),s,i*1.7,Math.cos(a)*s*1.6,Math.sin(a)*s,Math.cos(p),Math.sin(p)]});
const marks=(D,wp,st,w,h,out)=>{const vx=st.vx|0,vy=st.vy|0,t=st.t,P=12.8,n=st.night||0;let k=0;
  /* look: 1 nothing on the surface at the looking place, 2 nothing higher there on the bed, 4 no stone higher there, 8 nothing on the surface at the mark itself */
  const put=(X,Y,c,tx,ty,f,z)=>{if(X<0||Y<0||X>=w||Y>=h||k+8>out.length)return;out[k]=X;out[k+1]=Y;out[k+2]=tx;out[k+3]=ty;out[k+4]=c;out[k+5]=f;out[k+6]=Math.floor(z);k+=8};
  /* the moon on the water. Nobody sees a disc there: every wave is a small mirror with its own tilt, and shows the moon only where the tilt is right. So for each point the slope of the waves is worked out, and with it which piece of the sky it shows.
     The waves belong to the water, the moon does not: when the boat goes on, the light runs over them. Dim, and thin enough to see the bottom through it */
  const mo=st.moon;if(mo&&mo.a>0){const r=mo.r*.8,X0=Math.round(mo.x),Y0=Math.round(mo.y),A=Math.ceil(r*2),N=WV.length,ring=[];for(const q of st.rip){const [a,b]=wp(q.x,q.y,SURF),R=q.age*2.6*SC,k=(q.amp||1)*Math.max(0,1-q.age/(q.life||2.6));if(k>.05&&Math.hypot(a-vx-X0,(b-vy-Y0)/SIN)<R+r*4)ring.push([a-vx,b-vy,R,k])}
    const C=new Float32Array(N),S=new Float32Array(N);
    for(let j=-Math.ceil(r*2.3);j<=r*3.2;j++){const y=Y0+j,Y=y+vy;if(y<0||y>=h)continue;/* along a row each wave is turned on by the same small angle: no sine for every point */for(let q=0;q<N;q++){const o=WV[q],p=(X0-A-1+vx)*o[0]+Y*o[1]+o[2]*t+o[4];C[q]=Math.cos(p);S[q]=Math.sin(p)}
      for(let i=-A;i<=A;i++){let u=0,v=0;for(let q=0;q<N;q++){const o=WV[q],c=C[q]*o[7]-S[q]*o[8];S[q]=S[q]*o[7]+C[q]*o[8];C[q]=c;u+=c*o[5];v+=c*o[6]}const x=X0+i;if(x<0||x>=w)continue;
      for(const [a,b,R,k] of ring){const p=x-a,q=(y-b)/SIN,d=Math.hypot(p,q)||1,e=d-R;if(e>-24&&e<4){const f=Math.cos(e*.72)*k*.5;u+=f*p/d;v+=f*q/d}}
      const d=Math.hypot(i/r+u,(j/r+v)*.8);if(d>1.9)continue;/* light, not paint: how much of it is laid over what is there, in steps */const m=(d<.36?1:d<.8?.74:d<1?.46:.2*(1-(d-1)/.9)**1.5)*Math.max(0,Math.min(1,1.75-Math.hypot(i,j)/r*.42))*mo.a,l=Math.min(7,Math.round(m*7));if(l>0)put(x,y,MOON+l,x,y,5,WET-1)}}}
  if(n>.5)for(let q=0;q<D.lamps.length;q++){if(!D.lit[q])continue;const [lx,ly,lz]=D.lamps[q],[a,b]=wp(lx,ly,lz),X=Math.round(a-vx),Y=Math.round(b-vy);if(X<3||Y<3||X>=w-3||Y>=h-3)continue;const big=Math.sin(t*4.4+q*2)>-.3;for(let j=-3;j<4;j++)for(let i=-3;i<4;i++){const d=Math.abs(i)+Math.abs(j)*1.1;if(d<(big?3.4:2.4))put(X+i,Y+j,d<1.2?35:d<2.3?34:33,X,Y,3,(lz+12)*8+8)}}
  for(const W of st.wakes||[])W.foam((x,y,c)=>{const X=Math.round(x*SC+D.W/2-vx),Y=Math.round(D.H/2-(y*SIN+SURF*COS)*SC-vy);if(X<1||Y<0||X>=w-1||Y>=h)return;put(X,Y,n>.5?(c===59?5:4):c,X,Y,5,WET-1)});
  for(const f of st.foam){const [a,b]=wp(f.x,f.y,SURF),X=Math.round(a-vx),Y=Math.round(b-vy);if(X<1||Y<0||X>=w-1||Y>=h)continue;const c=n>.5?5:f.c;put(X,Y,c,X,Y,5,WET-1);if(f.r>1)put(X+1,Y,c,X,Y,13,WET-1)}
  for(const o of st.bubbles){const [a,b]=wp(o.x,o.y,o.z),X=Math.round(a-vx),Y=Math.round(b-vy);if(X<3||Y<3||X>=w-3||Y>=h-3)continue;const z=(o.z+12)*8+6,c=o.z>9?59:o.z>3?53:52,dot=(i,j,c)=>put(X+i,Y+j,c,X,Y,3,z);if(o.s<1.5)dot(0,0,c);else if(o.s<2.5){dot(0,-1,c);dot(-1,0,c);dot(1,0,c-1);dot(0,1,c-1)}else{dot(-1,-2,c);dot(0,-2,c);dot(-2,-1,c);dot(-2,0,c);dot(1,-1,c-1);dot(1,0,c-1);dot(0,1,c-1);dot(-1,1,c-1);dot(-1,-1,59)}}
  if(!st.under){const T=t/P;for(let gy=Math.floor(vy/9);gy<(vy+h)/9+1;gy++)for(let gx=Math.floor(vx/14);gx<(vx+w)/14+1;gx++){const r3=h2(gy,gx+3);if(r3<.35)continue;const sw=Math.sin(gx*.33-gy*.21+TAU*T)+Math.sin(gx*.13+gy*.37-TAU*T*2+1.4)+.6*Math.sin(gx*.5+gy*.11+TAU*T);if(sw<1.14)continue;const r=h2(gx,gy+7),v=sw*.5+Math.sin(((T*(4+(r3*3|0))+r)%1)*TAU)*.75;if(v<1.32)continue;const L=v>1.75?4:v>1.5?3:1,X=Math.round(gx*14+r*13)-vx,Y=Math.round(gy*9+r3*8)-vy;for(let q=0;q<L;q++){const x=X+q-(L>>1);put(x,Y,n>.5?(q===0||q===L-1?4:5):q===0||q===L-1?53:17,x,Y,5,WET-1)}}}
  for(const g of st.glints){const [a,b]=wp(g.x,g.y,g.z+.4),X=Math.round(a-vx),Y=Math.round(b-vy);if(X<0||Y<0||X>=w||Y>=h)continue;const s=Math.round(Math.sin(g.p*Math.PI)*g.b),z=(g.z+12)*8+14;if(s<0||g.p<=0||g.p>=1)continue;put(X,Y,35,X,Y,5,z);for(let q=1;q<=s;q++){const c=q===s?34:35;put(X+q,Y,c,X,Y,5,z);put(X-q,Y,c,X,Y,5,z);put(X,Y+q,c,X,Y,5,z);put(X,Y-q,c,X,Y,5,z)}}
  /* the one light that comes down: a warm point with four rays. Too far off to be seen, it shows small at the edge of the picture, on the side where it is */
  if(st.star){const o=st.star,[a,b]=wp(o.x,o.y,o.z),x=Math.round(a-vx),y=Math.round(b-vy),dx=x-w/2,dy=y-h/2,k_=Math.min(1,(w/2-9)/Math.max(1,Math.abs(dx)),(h/2-9)/Math.max(1,Math.abs(dy))),out_=k_<1,X=Math.round(w/2+dx*k_),Y=Math.round(h/2+dy*k_),wet=o.z<SURF&&!out_,f=wet?5:0,z=(o.z+12)*8+18,r=out_?1.4+.5*Math.sin(t*2.1):o.r+.5*Math.sin(t*2.1)+.3*Math.sin(t*5.3),q=Math.ceil(r);
    for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++){const d=Math.hypot(i,j);if(d<=r)put(X+i,Y+j,d<r*.62?35:d<r*.86?34:33,X,Y,f,z)}
    for(let i=q;i<=Math.round(r*2.1);i++)if(!(i&1)||i<q+2)for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])put(X+u*i,Y+v*i,i<q+2?34:33,X,Y,f,z)}
  // fireflies: a point, and a small cross when they shine
  for(const s of st.sparks||[]){const [a,b]=wp(s.x,s.y,s.z),X=Math.round(a-vx),Y=Math.round(b-vy);if(X<0||Y<0||X>=w||Y>=h)continue;put(X,Y,s.b>.75?35:s.b>.3?34:32,0,0,0,0);if(s.b>.55)for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]])put(X+i,Y+j,s.b>.85?34:33,0,0,0,0)}
  /* smoke: it grows, thins out and is gone */
  for(const s of st.smoke||[]){const [a,b]=wp(s.x,s.y,s.z),u=s.age/s.life,r=(1.1+u*4.2)*s.s,X=Math.round(a-vx),Y=Math.round(b-vy),R=Math.ceil(r);for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const d=Math.hypot(i,j)/r;if(d>1)continue;const p_=X+i+vx&3,q_=Y+j+vy&3,a_=p_^q_,g=(((a_&1)<<3|(q_&1)<<2|a_&2|(q_&2)>>1)+.5)/16;if(g<(1-u)*(1.25-d*.55))put(X+i,Y+j,n>.5?(d<.5?10:9):d<.5?17:11,0,0,0,0)}}
  const first=k/8;
  // breath: a row of bubbles over the diver
  if(st.breath){const [a,b]=wp(st.breath.x,st.breath.y,st.breath.z),m=st.breath.max,j=st.breath.n,X0=Math.round(a-vx-m*3+1),Y0=Math.round(b-vy-(st.breath.up||25));for(let q=0;q<m;q++){const X=X0+q*6,Y=Y0-(q<j&&q===Math.ceil(j)-1&&st.breath.pulse?1:0),full=q<j,low=j<=3,c=full?(low?28:st.breath.warm?34:17):43;for(let e=0;e<16;e+=2)put(X+RING[e],Y+RING[e+1],c,0,0,0,0);if(full){const d=low?27:st.breath.warm?33:52;put(X+2,Y+1,d,0,0,0,0);put(X+1,Y+2,d,0,0,0,0);put(X+2,Y+2,d,0,0,0,0);put(X+1,Y+1,st.breath.warm?35:17,0,0,0,0)}}}
  return[first,k/8]},RING=[1,0,2,0,0,1,0,2,3,1,3,2,1,3,2,3];
/* where a sprite lies on the screen and which of its pictures shows */
const head=(a,n)=>((Math.round(a/TAU*n)%n)+n)%n,place=(D,wp,o,vx,vy,w,h)=>{const s=D.spr[o.k],a=o.x*SC+D.W/2,b=D.H/2-(o.y*SIN+(o.z??SURF)*COS)*SC;o.sx=Math.round(a-vx-s.w/2);o.sy=Math.round(b-vy-s.h/2);o.on=o.sx>-s.w-40&&o.sy>-s.h-60&&o.sx<w+20&&o.sy<h+20;o.oy=s.ay+(s.nh>1?head(o.a||0,s.nh)*s.h:0);o.ox=s.ax+((((o.f??Math.floor((o.p||0)*s.n))%s.n)+s.n)%s.n)*s.w;return o.on};
/* what floats is drawn from north to south, what lies flat on the water before the rest; s: the place that counts, for things of several parts */
const flat=o=>o.k==='leaf'||o.k==='lily',order=(a,b)=>flat(a)===flat(b)?(b.s??b.y)-(a.s??a.y):flat(a)?-1:1;
G.Drowned={Core,LEV,PLAIN,LIT,BL,blades,push,SC,SIN,COS,SURF,TAU,WET,h2,levelOf,CN,CT,CC,cells,RN,ripple,marks,MOON,place,order,flat};
})(typeof module!=='undefined'?module.exports:window);
