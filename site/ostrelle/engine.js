/* The drowned city: palette compositor. Every value is a palette index (ramp*6+step); depth, dusk, light and shadow are lookups, nothing blends.
   Grown from the sunken city's core.js. Motion rules after Codixel's SKILL.md (MIT, github.com/mankidev/codixel). */
(function(G){
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),SIN=.8988,COS=.4384,SC=13,SURF=13,TAU=Math.PI*2,WET=200;
const h2=(x,y)=>{const s=Math.sin(x*12.9898+y*78.233)*43758.5453;return s-Math.floor(s)};
const levelOf=d=>d<=0?0:d<2?.9+d*.1:Math.min(8.4,1.1+Math.pow((d-2)/19,1.3)*7);
function World(D){
  const {W,H,idx,z,fl,pal}=D,N=W*H,lev=new Uint8Array(N),near=new Uint8Array(N),lampL=new Uint8Array(N);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;const d=SURF-(z[i]/8-12);let l=Math.floor(levelOf(d)+.3);if(d>.9&&l<3){const r=idx[i]/6|0;l=d<7.6&&(r===3||r===4||r===5||r===10||r===11)?2:3}if(fl[i]&2&&l>0)l=Math.max(d>1.3?2:1,l-2);lev[i]=l>8?8:l}
  // foam distance: how many pixels to the nearest thing that stands out of the water
  for(let y=3;y<H-3;y++)for(let x=3;x<W-3;x++){const i=y*W+x;if(z[i]<WET)continue;for(let q=1;q<4;q++)for(const j of [i+q,i-q,i+q*W,i-q*W])if(z[j]<WET&&(!near[j]||near[j]>q))near[j]=q}
  const wp=(x,y,zz)=>[x*SC+W/2,H/2-(y*SIN+zz*COS)*SC];
  function lamp([lx,ly,lz,r]){const R=r*SC|0,[px,py]=wp(lx,ly,lz);for(let y=Math.max(0,py-R|0);y<Math.min(H,py+R);y++)for(let x=Math.max(0,px-R|0);x<Math.min(W,px+R);x++){const i=y*W+x,pz=z[i]/8-12,wx=(x-W/2)/SC,wy=(-(y-H/2)/SC-pz*COS)/SIN,d=Math.hypot(wx-lx,wy-ly,(pz-lz)*1.1)/r,b=BAY[(y&3)*4+(x&3)]*.22,v=d+b<.55?2:d+b<1.08?1:0;if(v>lampL[i])lampL[i]=v}}
  // the relief at the water line, as distance to the nearest obstacle (world grid, 4 cells a unit)
  const GX=93,GY=80,GR=4,gw=GX*2*GR,gh=GY*2*GR,dist=new Float32Array(gw*gh).fill(99);const top=new Uint8Array(gw*gh);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=z[y*W+x],a=Math.floor(((x-W/2)/SC+GX)*GR),b=Math.floor(((-(y-H/2)/SC-(v/8-12)*COS)/SIN+GY)*GR);if(a>=0&&b>=0&&a<gw&&b<gh){const k=b*gw+a;if(v>=196)dist[k]=0;if(v+1>top[k])top[k]=v+1}}
  // ground hidden behind tall things takes the height of the first open ground beyond it
  for(let a=0;a<gw;a++){let v=0;for(let b=gh-1;b>=0;b--){const k=b*gw+a;if(top[k])v=top[k];else top[k]=v||1}}
  {const s2=1.4142;for(let b=0;b<gh;b++)for(let a=0;a<gw;a++){const i=b*gw+a;let v=dist[i];if(a)v=Math.min(v,dist[i-1]+1);if(b){v=Math.min(v,dist[i-gw]+1);if(a)v=Math.min(v,dist[i-gw-1]+s2);if(a<gw-1)v=Math.min(v,dist[i-gw+1]+s2)}dist[i]=v}
   for(let b=gh-1;b>=0;b--)for(let a=gw-1;a>=0;a--){const i=b*gw+a;let v=dist[i];if(a<gw-1)v=Math.min(v,dist[i+1]+1);if(b<gh-1){v=Math.min(v,dist[i+gw]+1);if(a<gw-1)v=Math.min(v,dist[i+gw+1]+s2);if(a)v=Math.min(v,dist[i+gw-1]+s2)}dist[i]=v}}
  const clear=(x,y)=>{const a=(x+GX)*GR-.5,b=(y+GY)*GR-.5,i=Math.floor(a),j=Math.floor(b);if(i<0||j<0||i>=gw-1||j>=gh-1)return 0;const u=a-i,v=b-j,k=j*gw+i;return ((dist[k]*(1-u)+dist[k+1]*u)*(1-v)+(dist[k+gw]*(1-u)+dist[k+gw+1]*u)*v)/GR};
  const slope=(x,y)=>{const e=.3,a=clear(x+e,y)-clear(x-e,y),b=clear(x,y+e)-clear(x,y-e),m=Math.hypot(a,b)||1;return [a/m,b/m]};
  // caustic net
  const CN=128,CT=48,CC=6,cau=new Uint8Array(CN*CN*CT);{const q=CN/CC;
    for(let t=0;t<CT;t++){const p=t/CT*TAU,px=[],py=[];for(let j=0;j<CC;j++)for(let i=0;i<CC;i++){const s=h2(i,j+3)<.5?1:-1;px.push((i+.5+.36*Math.cos(s*p+h2(i,j)*TAU)+.12*Math.cos(2*p+h2(j,i+5)*TAU))*q);py.push((j+.5+.36*Math.sin(s*p+h2(i+9,j)*TAU)+.12*Math.sin(-2*p+h2(j+2,i)*TAU))*q)}
      for(let y=0;y<CN;y++)for(let x=0;x<CN;x++){const wx=x+3.2*Math.sin(y/CN*TAU*2+p)+1.6*Math.sin(y/CN*TAU*5+x/CN*TAU*2-p),wy=y+3.2*Math.sin(x/CN*TAU*2-p)+1.6*Math.sin(x/CN*TAU*4-y/CN*TAU*3+p),ci=Math.floor(wx/q),cj=Math.floor(wy/q);let a=1e9,b=1e9,c=1e9;
        for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const ii=ci+i,jj=cj+j,mi=((ii%CC)+CC)%CC,mj=((jj%CC)+CC)%CC,k=mj*CC+mi,X=px[k]+(ii-mi)*q-wx,Y=(py[k]+(jj-mj)*q-wy)*1.12,d=X*X+Y*Y;if(d<a){c=b;b=a;a=d}else if(d<b){c=b;b=d}else if(d<c)c=d}
        a=Math.sqrt(a);b=Math.sqrt(b);c=Math.sqrt(c);const e=Math.max(0,1-(b-a)/4.2),nd=Math.max(0,1-(c-a)/9);cau[(t*CN+y)*CN+x]=Math.min(255,e*150+nd*105)}}}
  const RN=64,ref=new Int8Array(RN*RN);for(let y=0;y<RN;y++)for(let x=0;x<RN;x++){const u=x/RN*TAU,v=y/RN*TAU;ref[y*RN+x]=Math.round(50*(Math.sin(v*3+Math.sin(u)*1.3)+Math.sin(v*2-u+Math.sin(u*2+v)*.9)))}
  const WB=new Map();for(const g of D.weeds){const [a,b]=wp(g[0],g[1],g[2]),k=(a>>7)+','+(b>>7);WB.has(k)||WB.set(k,[]);WB.get(k).push(g)}
  let w=0,h=0,col,lv,dep,shd,out,sf,rsB,oxB,oyB;
  function size(a,b){w=a;h=b;const n=w*h;col=new Uint8Array(n);lv=new Uint8Array(n);dep=new Uint8Array(n);shd=new Uint8Array(n);sf=new Uint8Array(n);rsB=new Float32Array(n);oxB=new Int8Array(n);oyB=new Int8Array(n);out=new Uint32Array(n)}
  const pal32=new Uint32Array(85);pal.forEach((c,i)=>pal32[i]=(255<<24|c[2]<<16|c[1]<<8|c[0])>>>0);
  const LD=D.lut[0].map(r=>Uint8Array.from(r)),LN=D.lut[1].map(r=>Uint8Array.from(r)),TH=[60,62,72,84,98,120,150,190,256];
  const head=(a,n)=>((Math.round(a/TAU*n)%n)+n)%n;
  /* st: vx,vy,t,night, swim:[{k,x,y,z,a,p}], items:[{k:'find'|'tes',f,x,y,z}], top:[{k,x,y,a,f,z?}] surface sprites, air:[...], rip, lens:{x,y,z,r,cut}|null, lights:[{x,y,z,r}], bubbles:[{x,y,z,s}], glints:[{x,y,z,p,b}], foam:[{x,y,c}] */
  function render(st){
    const vx=st.vx|0,vy=st.vy|0,t=st.t,P=12.8,n=st.night||0;
    for(let y=0;y<h;y++){const a=(vy+y)*W+vx,b=y*w;col.set(idx.subarray(a,a+w),b);lv.set(lev.subarray(a,a+w),b);dep.set(z.subarray(a,a+w),b)}
    shd.fill(0);sf.fill(0);rsB.fill(0);oxB.fill(0);oyB.fill(0);
    const shadow=(s,ox,oy,sx,sy,zz,soft)=>{const X0=sx|0,Y0=sy|0,im=s.px,iw=im.W;
      for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){if(!im[(oy+y)*iw+ox+x])continue;let fz=0,qx=X0+x,qy=Y0+y;const px=qx,py=qy;
        for(let k=0;k<2;k++){if(qx<0||qy<0||qx>=w||qy>=h){fz=zz;break}fz=dep[qy*w+qx]/8-12;const dz=Math.min(4,zz-fz);qx=px+(dz*.72*SC*.55|0);qy=py+(dz*(.48*SIN+COS)*SC*.55|0)}
        if(qx<0||qy<0||qx>=w||qy>=h||fz>=zz)continue;if(soft&&((qx+qy)&1))continue;shd[qy*w+qx]=1}};
    const place=o=>{const s=D.spr[o.k],[a,b]=wp(o.x,o.y,o.z??SURF);o.sx=Math.round(a-vx-s.w/2);o.sy=Math.round(b-vy-s.h/2);o.on=o.sx>-s.w-40&&o.sy>-s.h-60&&o.sx<w+20&&o.sy<h+20;if(s.nh>1){o.oy=head(o.a||0,s.nh)*s.h}else o.oy=0;o.ox=((((o.f??Math.floor((o.p||0)*s.n))%s.n)+s.n)%s.n)*s.w;return o.on};
    for(const o of st.top)if(place(o))shadow(D.spr[o.k],o.ox,o.oy,o.sx,o.sy,SURF,o.k==='leaf');
    for(const o of st.swim)if(place(o))shadow(D.spr[o.k],o.ox,o.oy,o.sx,o.sy,o.z,false);
    for(const o of st.items)place(o);
    for(const o of st.air){place(o);const [a,b]=wp(o.x+5,o.y-4,SURF);if(a-vx>-60&&a-vx<w+60&&b-vy>-60&&b-vy<h+60)shadow(D.spr[o.k],o.ox,o.oy,a-vx-D.spr[o.k].w/2,b-vy-D.spr[o.k].h/2,SURF,true)}
    // light on the bed
    const ct=Math.floor(((t/P*3)%1+1)%1*CT)%CT*CN*CN,dim=n>.5?46:0;
    for(let y=0;y<h;y++){const mr=(vy+y)*W+vx,Y=vy+y;for(let x=0;x<w;x++){const i=y*w+x,f=fl[mr+x];if(!(f&1))continue;const c=col[i],s=c%6;
      if(shd[i]){col[i]=c-Math.min(s,s>2?2:1);continue}
      const l=lv[i];if(l>0&&s<5){const zz=dep[i]>>2,q=cau[ct+((Y+zz)&127)*CN+((vx+x+zz)&127)],th=TH[l]+dim;if(q>th)col[i]=c+(q>th+86&&s<4?2:1)}}}
    // weeds
    const cyc=t/P*TAU;
    for(let ky=(vy-10)>>7;ky<=(vy+h+40)>>7;ky++)for(let kx=(vx-20)>>7;kx<=(vx+w+20)>>7;kx++){const B=WB.get(kx+','+ky);if(B)for(const g of B){const [gx,gy,gz,gh,k,sd]=g,[a,b]=wp(gx,gy,gz),X=a-vx,Y=b-vy;if(X<-20||Y<-10||X>w+20||Y>h+40)continue;const nb=k===2?5:4+(sd*4|0);
      let push=0;if(st.lens){const dx=gx-st.lens.x,dy=gy-st.lens.y,d=Math.hypot(dx,dy);if(d<2.2)push=dx/(d+.2)*(2.2-d)*7}
      for(let j=0;j<nb;j++){const r1=h2(sd*91+j,3),r2=h2(sd*57+j,8),L=gh*(.55+.6*r1),bx=X+(r2-.5)*7,by=Y+(h2(j,sd*31)-.5)*5,ph=sd*6+j*.9,base=[72,42,66,30][k],nn=Math.ceil(L*SC*.9);
        for(let q=0;q<=nn;q++){const u=q/nn,sw=(Math.sin(cyc*3-u*2.6+ph+gx*.35)*.75+Math.sin(cyc*2-u*1.3+gx*.2+gy*.3)*.6+.75)*u*u*L*SC*.30+push*u*u,lx=Math.round(bx+sw+(r2-.5)*u*6),ly=Math.round(by-u*L*SC*COS*1.1),zz=(gz+u*L+12)*8;
          for(let e=0;e<(u<.75&&k!==2?2:1);e++){const xx=lx+e;if(xx<0||ly<0||xx>=w||ly>=h)continue;const i=ly*w+xx;if(dep[i]>zz+5)continue;const s=(u<.3?1:u<.7?2:3)+(e?-1:0)+(((q>>1)+j)%5===0?1:0);col[i]=base+Math.min(5,Math.max(0,s));lv[i]=Math.min(8,Math.floor(levelOf(SURF-gz-u*L)));dep[i]=zz}}}}}
    // things on the bed, then swimmers, deepest first
    const body=(o,l,lit)=>{const s=D.spr[o.k],im=s.px,iw=im.W,zz=Math.round(((o.z??0)+12)*8)+(o.dz||0),hz=(o.z+12)*2|0;for(let y=0;y<s.h;y++){const Y=o.sy+y;if(Y<0||Y>=h)continue;for(let x=0;x<s.w;x++){const v=im[(o.oy+y)*iw+o.ox+x];if(!v)continue;const X=o.sx+x;if(X<0||X>=w)continue;const i=Y*w+X;if(dep[i]>zz+4)continue;let q=v-1;if(o.flash&&q%6<4)q+=2;else if(lit){const cz=cau[ct+((vy+Y+hz)&127)*CN+((vx+X+hz)&127)];if(cz>TH[l]+30&&q%6<4)q+=1;else if(cz<18&&q%6>1&&o.k!=='swim')q-=1}col[i]=q;lv[i]=l;dep[i]=zz}}};
    for(const o of st.items)if(o.on)body({...o,z:o.z+.25,dz:6},Math.max(1,Math.min(6,Math.round(levelOf(SURF-o.z)*.7))),false);
    st.swim.sort((a,b)=>a.z-b.z);for(const o of st.swim)if(o.on)body(o,o.k==='swim'?(o.z>11?0:1):Math.max(1,Math.min(5,Math.round(levelOf(SURF-o.z)*.62))),true);
    // surface things, north to south; whatever stands in front of them (further south, above water) hides them
    st.top.sort((a,b)=>(a.k==='leaf')===(b.k==='leaf')?b.y-a.y:a.k==='leaf'?-1:1);
    for(const o of st.top)if(o.on){const s=D.spr[o.k],im=s.px,iw=im.W,yb=o.y*SIN*SC;for(let y=0;y<s.h;y++){const Y=o.sy+y;if(Y<0||Y>=h)continue;for(let x=0;x<s.w;x++){const v=im[(o.oy+y)*iw+o.ox+x];if(!v)continue;const X=o.sx+x;if(X<0||X>=w)continue;const i=Y*w+X,q=z[(vy+Y)*W+vx+X];if(q>202&&(o.k==='leaf'||H/2-(vy+Y)-(q/8-12)*COS*SC<yb-3))continue;sf[i]=v}}}
    // rings on the water
    const ring=(cx,cy,R,A)=>{const rr=R+4,x0=Math.max(0,cx-rr|0),x1=Math.min(w-1,cx+rr|0),y0=Math.max(0,cy-rr*SIN|0),y1=Math.min(h-1,cy+rr*SIN|0),ri=Math.max(0,R-26),ri2=ri*ri,ro2=rr*rr;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const dx=x-cx,dy=(y-cy)/SIN,d2=dx*dx+dy*dy;if(d2>ro2||d2<ri2)continue;const d=Math.sqrt(d2)+.01,e=d-R,f=A*Math.exp(-Math.abs(e+8)/9)*1.6,s=Math.sin(e*.72),i=y*w+x,o=f*Math.cos(e*.72)*2.2;rsB[i]+=f*s;oxB[i]+=Math.round(o*dx/d);oyB[i]+=Math.round(o*dy/d);if(s>.9&&f>.62&&(-dx-dy*1.2)/d>-.25)rsB[i]=9;else if(s>.8&&f>.35)rsB[i]+=.8}};
    for(const r of st.rip){const [a,b]=wp(r.x,r.y,SURF),R=r.age*2.6*SC,A=(r.amp||1)*Math.max(0,1-r.age/(r.life||2.6));if(A>.05&&a-vx>-R-20&&a-vx<w+R+20&&b-vy>-R-20&&b-vy<h+R+20)ring(a-vx,b-vy,R,A)}
    const LT=st.lights.map(o=>{const [a,b]=wp(o.x,o.y,o.z??SURF);return [a,b,o.r]}).filter(o=>o[0]>vx-90&&o[0]<vx+w+90&&o[1]>vy-90&&o[1]<vy+h+90);
    let LX=0,LY=0,LR=0,LC=0;if(st.lens){[LX,LY]=wp(st.lens.x,st.lens.y,st.lens.z);LR=st.lens.r*SC;LC=st.lens.cut}
    const sx1=Math.floor(t/P*RN),glow=(X,Y,b)=>{let m=9;for(const o of LT){const d=Math.hypot(X-o[0],(Y-o[1])/SIN)/SC/o[2]+b*.24;if(d<m)m=d}return m};
    for(let y=0;y<h;y++){const Y=vy+y;for(let x=0;x<w;x++){const i=y*w+x,X=vx+x,b=BAY[(Y&3)*4+(X&3)],nt=n>=1||n>b,mi=Y*W+X;
      if(sf[i]){const c=sf[i]-1;out[i]=pal32[nt&&glow(X,Y,b)>1&&!lampL[mi]?LN[0][c]:c];continue}
      if(z[mi]>=WET){const c=col[i];out[i]=pal32[nt?(lampL[mi]===2||fl[mi]&4&&lampL[mi]?c:lampL[mi]||glow(X,Y,b)<1?Math.max(c-(c%6?1:0),0):LN[0][c]):c];continue}
      let j=i,rs=rsB[i],cr=0;{const a=ref[((Y+sx1)&63)*RN+(X&63)]+ref[((Y-sx1+31)&63)*RN+((X+sx1)&63)],q=ref[((X+sx1)&63)*RN+((Y+17)&63)];let ox=(a>78?1:a<-78?-1:0)+oxB[i],oy=(q>62?1:0)+oyB[i];if(rs>8){if(Math.abs(a)<30)cr=1;rs=1}
        if(ox||oy){const xx=x+ox<0?0:x+ox>=w?w-1:x+ox,yy=y+oy<0?0:y+oy>=h?h-1:y+oy,J=yy*w+xx;if(z[(vy+yy)*W+vx+xx]<WET&&!sf[J])j=J}}
      let c=col[j],l=lv[j];const mj=(vy+(j/w|0))*W+vx+j%w;
      const nb=near[mi];if(nb){const g=Math.sin((X*.55+Y*.4)+t/P*TAU*4)+Math.sin(X*.3-Y*.6-t/P*TAU*3);if(nb===1+(g>.6?1:0)&&g>-.9)cr=1;else if(nb===1)rs=-1}
      if(rs>1.25&&c%6<4)c+=2;else if(rs>.55&&c%6<5)c++;else if(rs<-.55&&c%6>0)c--;
      if(LR){const d=Math.hypot(X-LX,(Y-LY)/SIN)/LR;if(d<1.1){const k=LC*Math.min(1,(1-d)*1.7)+b-.5;if(k>0)l=Math.max(Math.min(l,3),l-Math.round(k))}}
      let k;if(nt||LT.length){const L=lampL[mj],g=glow(X,Y,b);if(nt){if(fl[mj]&4&&L&&c%6>2)k=c>=30&&c<36?35-(c%6===4?1:0):LD[1][c];else if(L===2||g<.62)k=LD[l>5?4:Math.min(l,3)][c];else if(L===1||g<1.08)k=LD[l][Math.max(c-(c%6?1:0),0)];else k=LN[l][c]}else k=g<.62?LD[Math.min(l,3)][c]:g<1.08?LD[Math.min(l,4)][c]:LD[l][c]}else k=LD[l][c];
      if(cr)k=nt?5:l>3?53:59;out[i]=pal32[k]}}
    // lanterns that burn under water
    if(n>.5)D.lamps.forEach(([lx,ly,lz],q)=>{if(!D.lit[q])return;const [a,b]=wp(lx,ly,lz),X=Math.round(a-vx),Y=Math.round(b-vy);if(X<3||Y<3||X>=w-3||Y>=h-3||dep[Y*w+X]>(lz+12)*8+8||sf[Y*w+X])return;const big=Math.sin(t*4.4+q*2)>-.3;for(let j=-3;j<4;j++)for(let i=-3;i<4;i++){const d=Math.abs(i)+Math.abs(j)*1.1;if(d<(big?3.4:2.4))out[(Y+j)*w+X+i]=pal32[d<1.2?35:d<2.3?34:33]}});
    const dot=(X,Y,c)=>{if(X>=0&&Y>=0&&X<w&&Y<h)out[Y*w+X]=pal32[c]};
    // foam, bubbles, glints
    for(const f of st.foam){const [a,b]=wp(f.x,f.y,SURF),X=Math.round(a-vx),Y=Math.round(b-vy);if(X<1||Y<0||X>=w-1||Y>=h||sf[Y*w+X]||z[(vy+Y)*W+vx+X]>=WET)continue;const c=n>.5?5:f.c;dot(X,Y,c);if(f.r>1&&!sf[Y*w+X+1])dot(X+1,Y,c)}
    for(const o of st.bubbles){const [a,b]=wp(o.x,o.y,o.z),X=Math.round(a-vx),Y=Math.round(b-vy);if(X<3||Y<3||X>=w-3||Y>=h-3||dep[Y*w+X]>(o.z+12)*8+6||sf[Y*w+X])continue;const c=o.z>9?59:o.z>3?53:52;if(o.s<1.5)dot(X,Y,c);else if(o.s<2.5){dot(X,Y-1,c);dot(X-1,Y,c);dot(X+1,Y,c-1);dot(X,Y+1,c-1)}else{for(const [p,q] of [[-1,-2],[0,-2],[-2,-1],[-2,0]])dot(X+p,Y+q,c);for(const [p,q] of [[1,-1],[1,0],[0,1],[-1,1]])dot(X+p,Y+q,c-1);dot(X-1,Y-1,59)}}
    if(!st.under)for(let gy=Math.floor(vy/9);gy<(vy+h)/9+1;gy++)for(let gx=Math.floor(vx/14);gx<(vx+w)/14+1;gx++){const T=t/P,r=h2(gx,gy+7),r3=h2(gy,gx+3);if(r3<.35)continue;const sw=Math.sin(gx*.33-gy*.21+TAU*T)+Math.sin(gx*.13+gy*.37-TAU*T*2+1.4)+.6*Math.sin(gx*.5+gy*.11+TAU*T),v=sw*.5+Math.sin(((T*(4+(r3*3|0))+r)%1)*TAU)*.75;if(v<1.32)continue;const L=v>1.75?4:v>1.5?3:1,X=Math.round(gx*14+r*13)-vx,Y=Math.round(gy*9+r3*8)-vy;for(let q=0;q<L;q++){const xx=X+q-(L>>1);if(xx<0||Y<0||xx>=w||Y>=h||sf[Y*w+xx]||z[(vy+Y)*W+vx+xx]>=WET)continue;dot(xx,Y,n>.5?(q===0||q===L-1?4:5):q===0||q===L-1?53:17)}}
    for(const g of st.glints){const [a,b]=wp(g.x,g.y,g.z+.4),X=Math.round(a-vx),Y=Math.round(b-vy);if(X<0||Y<0||X>=w||Y>=h||sf[Y*w+X]||z[(vy+Y)*W+vx+X]>(g.z+12)*8+14)continue;const s=Math.round(Math.sin(g.p*Math.PI)*g.b);if(s<0||g.p<=0||g.p>=1)continue;dot(X,Y,35);for(let q=1;q<=s;q++){const c=q===s?34:35;dot(X+q,Y,c);dot(X-q,Y,c);dot(X,Y+q,c);dot(X,Y-q,c)}}
    for(const o of st.air){if(!o.on)continue;const s=D.spr[o.k],im=s.px,iw=im.W;for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){const v=im[(o.oy+y)*iw+o.ox+x];if(v)dot(o.sx+x,o.sy+y,n>.5?LN[0][v-1]:v-1)}}
    // breath: a row of bubbles over the diver
    if(st.breath){const [a,b]=wp(st.breath.x,st.breath.y,st.breath.z),m=st.breath.max,k=st.breath.n,X0=Math.round(a-vx-m*3+1),Y0=Math.round(b-vy-25);for(let q=0;q<m;q++){const X=X0+q*6,Y=Y0-(q<k&&q===Math.ceil(k)-1&&st.breath.pulse?1:0),full=q<k,low=k<=3;for(const [i,j] of [[1,0],[2,0],[0,1],[0,2],[3,1],[3,2],[1,3],[2,3]])dot(X+i,Y+j,full?(low?28:17):43);if(full){for(const [i,j] of [[1,1],[2,1],[1,2],[2,2]])dot(X+i,Y+j,low?27:52);dot(X+1,Y+1,17)}}}
    return out}
  return {render,size,wp,W,H,lamp,clear,slope,lev,GX,GY,get out(){return out},floor:(x,y)=>{const a=Math.floor((x+GX)*GR),b=Math.floor((y+GY)*GR);return a<0||b<0||a>=gw||b>=gh?-12:(top[b*gw+a]-1)/8-12}}}
G.Drowned={World,SC,SIN,COS,SURF,TAU,h2,levelOf};
})(typeof module!=='undefined'?module.exports:window);
