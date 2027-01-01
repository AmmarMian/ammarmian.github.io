/* The road before the pier. Nobody says who he is: he walks at night, what lives in the dark knows him, and he carries something wrapped in a cloth.
   Every point of the picture is one of the 84 colours of the map; the lantern decides which of its tones. Road.run({Snd,hand}) ends when the mist has closed */
const Road=(()=>{
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=u=>{u=clamp(u);return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),LEN=29.5;
let M=null,R,SH,BT,TON,PAL,NZ,cv,g,im,px32,w,h,p,t=0,on=false,done=null,raf=0,last=0,O={},cx=0,fx=0,foot=0,beat={},birds=[],nz=(x,y)=>0;
const ix=(r,k)=>r*6+k,NI=0,ST=1,PA=2,WO=3,FO=4,GO=5,LE=6,PI_=7,SE=8,SK=9,AR=10,RO=11,MO=12;
const bits=async n=>{const b=await createImageBitmap(await(await fetch(n)).blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),c=document.createElement('canvas');c.width=b.width;c.height=b.height;const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(b,0,0);const d=q.getImageData(0,0,c.width,c.height).data,o=new Uint8Array(c.width*c.height);for(let i=0;i<o.length;i++)o[i]=d[i*4];return{d:o,W:c.width}};
async function load(){if(M)return;const js=n=>fetch(n).then(r=>r.json());const[m,r,sj,s,bj,b,D]=await Promise.all([js('road.json?v=4'),bits('road.webp?v=4'),js('shades.json'),bits('shades.webp'),js('battle.json'),bits('battle.webp'),js('data.json')]);R=r;SH={palm:{...sj.palm,s},ink:{...sj.ink,s},king:{...sj.king,s},mask:{...bj.demon,ch:bj.demon.h/2,s:b}};
  PAL=new Uint32Array(84);bj.pal.forEach((c,i)=>PAL[i]=255<<24|c[2]<<16|c[1]<<8|c[0]);
  // five steps from the night to the lantern
  const N=D.lut[1][0];TON=new Uint8Array(84*5);for(let i=0;i<84;i++){const n=N[i],d=v=>v%6?v-1:v;TON[i]=i<6&&i<2?0:n%6>1?1:0;TON[84+i]=d(d(n));TON[168+i]=n;TON[252+i]=d(i);TON[336+i]=i}
  NZ=new Float32Array(256*64);const q=new Float32Array(33*9);for(let i=0;i<q.length;i++)q[i]=Math.abs(Math.sin(i*127.1+3.7)*43758.5)%1;const at=(x,y,s,o)=>{const X=x*s,Y=y*s,i=Math.floor(X),j=Math.floor(Y),u=sm(X-i),v=sm(Y-j),P=32*s*8|0,f=(a,b)=>q[((b+o)%8)*33+((a+o*5)%(P||32))%32];return mix(mix(f(i,j),f(i+1,j),u),mix(f(i,j+1),f(i+1,j+1),u),v)};for(let y=0;y<64;y++)for(let x=0;x<256;x++)NZ[y*256+x]=.62*at(x,y,1/8,0)+.38*at(x,y,1/4,3);nz=(x,y)=>NZ[(y&63)*256+(x&255)];M=m}
function fit(){const W=innerWidth,H=innerHeight;p=Math.max(2,Math.round(Math.min(W/300,H/185)));w=Math.ceil(W/p);h=Math.ceil(H/p);cv.width=w;cv.height=h;cv.style.width=w*p+'px';cv.style.height=h*p+'px';g=cv.getContext('2d');im=g.createImageData(w,h);px32=new Uint32Array(im.data.buffer)}
// ---- the picture
let lx=0,ly=0,LR=60,glow=1,sx=0,sy=0,sg=0,GY=0,wall=0;
const lamp=(x,y)=>{const a=(x-lx)/1.35,b=(y-ly),d=Math.sqrt(a*a+b*b)/LR;let v=d<1?4.4*glow*(1-d*d*.82):0;if(sg>0){const q=Math.hypot(x-sx,y-sy)/46;if(q<1)v=Math.max(v,4.2*sg*(1-q))}return v};
/* one layer: amb, how much it shows by itself; fog, how much of it the mist has taken; lit, how much of the lantern reaches it */
function lay(m,X,Y,amb,fog,lit,o={}){const W=m.w,S=R;X=Math.round(X);Y=Math.round(Y);const x0=Math.max(0,o.wrap?0:X),x1=o.wrap?w:Math.min(w,X+(o.cw||W)),fy=o.fy;for(let j=0;j<m.h;j++){const y=Y+j;if(y<0||y>=h)continue;for(let x=x0;x<x1;x++){let u=x-X;if(o.wrap)u=((u%W)+W)%W;if(o.cut&&(u<o.cut[0]||u>=o.cut[1]))continue;const c=S.d[(m.y+j)*S.W+m.x+(o.sx||0)+u];if(!c)continue;put(x,y,c-1,amb,fy?clamp(fog+(j/m.h-fy)*o.fk):fog,lit)}}}
const put=(x,y,c,amb,fog,lit)=>{const b=BY[(y&3)*4+(x&3)];if(fog>0){const f=fog*(.55+.9*nz(x*.7+t*7+y*.4|0,y*1.3|0));if(f>b){px32[y*w+x]=PAL[ix(SE,1)];return}}const v=Math.min(4,amb+(lit?lamp(x,y)*lit:0)),k=Math.min(4,Math.floor(v+b));px32[y*w+x]=PAL[TON[k*84+c]]};
const dot=(x,y,c)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<w&&y<h)px32[y*w+x]=PAL[c]};
const SKY=[ix(NI,0),ix(AR,0),ix(SE,0),ix(SE,1),ix(SE,1),ix(PI_,2),ix(SE,2)];
function sky(mx,my,mr,k){for(let y=0;y<h;y++)for(let x=0;x<w;x++){const b=BY[(y&3)*4+(x&3)],d=Math.hypot(x-mx,y-my),n=nz(x*.5+t*2|0,y*1.4|0);let v=.2+3.9*clamp(y/GY)**1.5+(n-.5)*1.5;const q=d/mr;if(q<1){const s=nz((x-mx)*2.1+90|0,(y-my)*2.1+20|0);px32[y*w+x]=PAL[q>.94?ix(SK,4):s>.60-b*.1?ix(SK,5):ix(PA,5)];if(n>.60+b*.14&&y>my)px32[y*w+x]=PAL[ix(SE,3)];continue}v+=3.1*Math.exp(-(q-1)*1.25);const c=Math.floor(v+b);px32[y*w+x]=PAL[c>6?c>7?ix(SK,3):ix(SE,3):SKY[Math.max(0,c)]]}
  if(!k)return;for(let i=0;i<34;i++){const x=(Math.sin(i*91.7)*9999%1+1)%1*w,y=(Math.sin(i*37.3)*7777%1+1)%1*GY*.6;if(Math.hypot(x-mx,y-my)>mr*2.2&&(i+(t*2|0))%9)dot(x,y,i%4?ix(SK,2):ix(PA,4))}}
/* the mist itself, in banks that go at their own pace */
function mist(y0,y1,k,sp,c,lit=1){for(let y=Math.max(0,y0|0);y<Math.min(h,y1);y++){const e=Math.sin(Math.PI*clamp((y-y0)/(y1-y0)));for(let x=0;x<w;x++){const b=BY[(y&3)*4+(x&3)],f=k*e*(.25+1.25*nz(x*.55+t*sp+y|0,y*1.7+sp*3|0));const l=lit&&f>b?lamp(x,y):0;if(f*(1-.24*l)>b){const q=c+(l>2.6+b?2:l>1.2+b*.8?1:0);px32[y*w+x]=PAL[Math.min(q,c-c%6+5)]}}}}
/* what stands in the dark. Of its body only a little shows; its eye opens, and shuts */
function thing(k,f,X,Y,open,amb,flip){const m=SH[k],cw=172,ch=m.ch,S=m.s;let a=1e9,z=-1;for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){const c=S.d[(m.y+(f>>3)*ch+j)*S.W+m.x+(f%8)*cw+i],r=c?(c-1)/6|0:-1;if(r===GO||r===FO||r===PA){a=Math.min(a,j);z=Math.max(z,j)}}const mid=(a+z)/2,half=(z-a)/2+1;for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){const c=S.d[(m.y+(f>>3)*ch+j)*S.W+m.x+(f%8)*cw+i];if(!c)continue;const x=Math.round(X+(flip?cw-i:i)-cw/2),y=Math.round(Y+j-ch);if(x<0||y<0||x>=w||y>=h)continue;const r=(c-1)/6|0,eye=r===GO||r===FO||r===PA;if(eye&&Math.abs(j-mid)<half*open)px32[y*w+x]=PAL[c-1];else put(x,y,eye?0:c-1,amb,.30,.3)}}
/* a round window, thrown on the mist. One pane of it gives no light */
const PANE=[[RO,GO,RO,GO,RO,GO,RO,GO,RO,GO,RO,GO],[SK,AR,SE,SK,AR,SE,SK,AR,SE,SK,AR,SE,SK,AR,SE,SK,AR,SE,SK,AR,SE,SK,AR,SE]];
function window_(X,Y,r,k){if(k<=0)return;for(let y=Math.max(0,Y-r|0);y<Math.min(h,Y+r);y++)for(let x=Math.max(0,X-r|0);x<Math.min(w,X+r);x++){const a=x-X+1.3*Math.sin(y*.21+t*1.7),b=y-Y,d=Math.hypot(a,b)/r;if(d>1)continue;const an=(Math.atan2(b,a)/TAU+1)%1,by=BY[(y&3)*4+(x&3)];let c=-1,s;if(d<.2)c=ix(GO,4);else if(d>.25&&d<.62){s=an*12;const e=s%1,pet=.62-.16*Math.abs(e-.5)**1.5*2.8;if(e>.07&&e<.93&&d<pet&&(s|0)!==10)c=ix(PANE[0][s|0],3+((s|0)%3===0))}else if(d>.66&&d<.95){s=an*24;const e=s%1;if(e>.09&&e<.91)c=ix(PANE[1][s|0],3)}if(c<0)continue;const q=k*(.5+.9*nz(x*.8+t*6|0,y*1.2|0))*(1.1-.35*d);if(q>by){const u=c%6+(q>by+.62?1:0);px32[y*w+x]=PAL[c-c%6+Math.min(5,u)]}}}
function shard(X,Y,k){const S=['..1..','.121.','.1321','.1231','..121','..11.','...1.'],C=[0,ix(RO,3),ix(RO,5),ix(PA,5)];if(k<=0)return;S.forEach((r,j)=>{for(let i=0;i<5;i++){const c=+r[i];if(c)dot(X-2+i,Y-6+j,c===1&&(t*3+j|0)%5===0?ix(GO,5):C[c])}});for(let i=0;i<14;i++){const a=i*2.4+t*.4,q=5+((t*9+i*7)%17);if((i+(t*6|0))%3)dot(X+Math.cos(a)*q,Y-3+Math.sin(a)*q*.8,[ix(GO,5),ix(RO,4),ix(SK,5)][i%3])}}
// ---- what happens. Seconds
const A=10.2,B_=19.2;      // the hills; the stones; he kneels
const PEEK=[['palm',-118,0,12.0,1],['ink',-62,-4,12.9,0],['mask',74,-2,13.5,1],['king',-176,-2,14.0,0],['palm',128,2,14.3,0]];
function film(dt){t+=dt;const S=O.Snd,once=(k,f)=>{if(!beat[k]){beat[k]=1;f()}},first=t<A,kn=t>B_;
  const stop=t>6.9&&t<8.7||t>14.9&&t<16.9||kn,walk=!stop&&t<B_;if(t>=A&&!beat.cut){beat.cut=1;cx=fx=0}
  if(walk){const q=foot;fx+=dt*17;foot+=dt*1.18;if((q*2|0)!==(foot*2|0)){S&&S.step&&S.step()}}cx=fx;
  let f=walk?(foot%1)*8|0:8;if(t>15.2&&t<16.6)f=9;if(kn){const u=t-B_;f=u<.5?8:u<1.5?10:u<2.3?11:u<5.4?12:u<6.6?13:u<7.4?11:14}
  GY=Math.round(Math.max(h*.66,h-88));const px_=Math.round(w*(w<h?.5:first?.40:.52)),py=GY+36,at=M.big.at[f],X0=px_-42+(f>9&&f<14?0:0),Y0=Math.round(py-at.foot[1]);
  lx=X0+at.lamp[0];ly=Y0+at.lamp[1];const gut=kn?sm((t-B_-2.2)/1.2)*(1-sm((t-B_-5.6)/.8)):0;glow=(1+.05*Math.sin(t*9)+.04*Math.sin(t*23))*(1-.62*gut);if(t>14.0&&t<15.4)glow*=.72+.2*Math.sin(t*31);LR=first?50:58;
  sg=kn?sm((t-B_-2.1)/.6)*(1-sm((t-B_-6.4)/.5)):0;sx=X0+at.hand[0];sy=Y0+at.hand[1];
  const sink=sm((t-6.6)/2.6);
  if(first){const mx=w*.60-cx*.03,my=GY*.42;sky(mx,my,Math.min(w,h)*.25,1);const H=M.hills,hx=w*.60-H.w*.5-cx*.06+6,hy=GY-H.h+16;/* one of them is not where it was */
    for(const[a,b,d]of[[0,92,0],[92,135,0],[135,171,0],[171,206,0],[206,290,1]])lay(H,hx,hy+(d?sink*26:0),1.3,.05,0,{cut:[a,b],fy:.66,fk:3});mist(GY-44,GY+12,.95,9,ix(SE,1),0);
    if(t>6.6&&!beat.b){beat.b=1;S&&S.low&&S.low();for(let i=0;i<16;i++)birds.push({x:hx+225+Math.random()*18,y:hy+34+Math.random()*16,v:[14+Math.random()*30,-9-Math.random()*16],p:Math.random()*9})}
    for(const b of birds){b.x+=b.v[0]*dt;b.y+=b.v[1]*dt;b.v[1]+=dt*2;const q=Math.sin(t*13+b.p)>0?1:0;for(const[i,j]of[[0,0],[-1,-q],[1,-q],[-2,-2*q+1],[2,-2*q+1]])dot(b.x+i,b.y+j,0)}
    lay(M.stones,-cx*.8-620,GY-128,.8,.14,.9,{wrap:1})}
  else{sky(w*.24-cx*.02,GY*.3,Math.min(w,h)*.10,1);mist(GY*.25,GY+4,.8,5,ix(SE,1),0);lay(M.hills,w*.72-145-cx*.05,GY-118,.9,.3,0,{fy:.4,fk:2});mist(GY-70,GY+16,1,-7,ix(SE,1),1);
    const look=t>15.3&&t<17.4;for(const[k,x,y,a,fl]of PEEK){let o=sm((t-a)/.35);if(t>15.1)o*=1-sm((t-15.1-(a%.3))/.16);if(t>17.5&&k!=='mask')o=Math.max(o,sm((t-17.5-(a%1)*.9)/.4)*(1-sm((t-21.3)/.25)));const bl=Math.sin(t*1.9+a*7)>.985?0:1;const away=sm((t-21.3)/1.6)*60*(x<0?-1:1);if(t<23.2)thing(k,(t*4+a|0)%3,px_+x-(fx-26)*.8+away,GY+46+y,o*bl,.15+.45*sm((t-a+1)/1),fl)}
    lay(M.stones,-cx*.8-330,GY-128,.8,.14,.9,{wrap:1});window_(px_+6,GY-Math.min(50,GY*.42),Math.min(62,w*.42),kn?sm((t-B_-2.5)/1.5)*(1-sm((t-B_-6.1)/.7))*.92:0)}
  lay(M.ground,-cx,GY,.9,0,1,{wrap:1});for(let y=GY+M.ground.h;y<h;y++)for(let x=0;x<w;x++)px32[y*w+x]=PAL[0];
  for(let i=-13;i<=13;i++)for(let j=-2;j<=2;j++)if((i/13)**2+(j/2.6)**2<1&&(i+j)&1)dot(px_+i-2,py+2+j,0);
  lay({...M.big,x:f*84,w:84},X0,Y0,1.1,0,1);if(sg>0&&f===12||f===13&&sg>0)shard(sx,sy-3,sg);
  mist(GY+2,GY+74,first?.62:.72,14,ix(SE,1),1);lay(M.near,first?-cx*1.5-155:-cx*1.9-260,h-112,.25,.10,.25,{wrap:1});
  if(kn){const u=t-B_;if(at&&u>2.1)once('ting',()=>{S&&S.hum&&S.hum(2)});if(u>.55)once('kneel',()=>S&&S.creak&&S.creak(.1));if(u>7)once('hilt',()=>S&&S.low&&S.low())}if(t>14)once('felt',()=>S&&S.low&&S.low());
  // out of the black, through the mist between, and into the white
  const bk=1-sm((t-.5)/3),wh=Math.max(1-Math.abs(t-A)/.9,0),end=sm((t-27.2)/2.1);if(bk>0||wh>0||end>0)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const b=BY[(y&3)*4+(x&3)],n=.3*nz(x+t*20|0,y*2|0);if(bk>0&&bk*1.3-n>b&&Math.hypot(x-lx,y-ly)>(1-bk)*w*.9)px32[y*w+x]=PAL[0];if(wh>0&&wh*1.6-.5*n>b)px32[y*w+x]=PAL[ix(SE,1)];if(end>0){const v=end*6.6-n*2+b-.5;if(v>.6)px32[y*w+x]=v>5.6?0xffe8f0f1:PAL[v>4.6?ix(PA,4):v>3.6?ix(SK,4):v>2.6?ix(SE,4):v>1.6?ix(SE,3):ix(SE,2)]}}}
function step(dt){if(!on)return;film(dt);{const z=calm?0:sm((t-B_-.4)/3.2)*(1-sm((t-26.8)/1.6)),k=1+.3*z;cv.style.transformOrigin=`${w*(w<h?.5:.52)*p}px ${(GY+20)*p}px`;cv.style.transform=z?`scale(${k.toFixed(4)})`:''}g.putImageData(im,0,0);if(t>=LEN)finish()}
function finish(){if(!on)return;on=false;cancelAnimationFrame(raf);const d=done;done=null;d&&d()}
return{load,get on(){return on},get t(){return t},set t(v){t=v},step,skip:finish,fit(){on&&fit()},hide(){if(cv)cv.style.display='none'},
  async run(o={}){O=o;await load();if(!cv){cv=document.createElement('canvas');cv.id='road';cv.setAttribute('role','img');cv.setAttribute('aria-label','A fox walks along a road at night with a lantern and a sword on his back.');document.body.append(cv);addEventListener('resize',()=>on&&fit())}cv.style.display='block';t=0;cx=fx=foot=0;beat={};birds=[];fit();on=true;last=performance.now();return new Promise(r=>{done=r;const go=n=>{if(!on)return;raf=requestAnimationFrame(go);const dt=Math.min(.05,(n-last)/1000);last=n;if(!window.__still)step(dt)};raf=requestAnimationFrame(go)})}}})();
