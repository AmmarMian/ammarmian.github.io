/* The painter for machines without a usable graphics chip: the same picture, made pixel by pixel.
   Fetched only when sea-gl.js cannot start. */
(function(G){
const {SC,SIN,COS,SURF,TAU,WET,LEV,PLAIN,LIT,BL,blades,push,CN,CT,CC,cells,RN,ripple,marks,MOON,place,levelOf,order,flat}=G.Drowned,P=12.8;
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),M6=Uint8Array.from({length:96},(_,i)=>i%6);
G.Sea=G.Sea||{};G.Sea.cpu=(D,Wd,cv,atlas,mosaic)=>{
  const {W,H}=D,{wp}=Wd,N=W*H,cx=cv.getContext('2d',{alpha:false}),idx=new Uint8Array(N).fill(D.blank[0]),z=new Int16Array(N).fill(D.blank[1]),fl=new Uint8Array(N),lev=new Uint8Array(N).fill(8),near=new Uint8Array(N),lampL=new Uint8Array(N);
  const cd=document.createElement('canvas'),cg=cd.getContext('2d',{willReadFrequently:true}),read=im=>{cd.width=im.width;cd.height=im.height;cg.drawImage(im,0,0);return cg.getImageData(0,0,im.width,im.height).data};
  const at=(()=>{const a=read(atlas),o=new Uint8Array(a.length>>2);for(let i=0;i<o.length;i++)o[i]=a[i*4];return o})(),iw=atlas.width,mos=read(mosaic),lit=[];
  let laid=0;const lay=n=>{laid=n;for(let y=0;y<mosaic.height;y++)for(let x=0;x<mosaic.width;x++){const k=(y*mosaic.width+x)*4,r=mos[k+1];if(r&&r<=n)idx[(D.mos[1]+y)*W+D.mos[0]+x]=mos[k]}};
  function lampIn([lx,ly,lz,r],a0,b0,a1,b1){const R=r*SC|0,[px,py]=wp(lx,ly,lz);for(let y=Math.max(b0,py-R|0);y<Math.min(b1,py+R);y++)for(let x=Math.max(a0,px-R|0);x<Math.min(a1,px+R);x++){const i=y*W+x,pz=z[i]/8-12,wx=(x-W/2)/SC-lx,wy=(-(y-H/2)/SC-pz*COS)/SIN-ly,wz=(pz-lz)*1.1,d=Math.sqrt(wx*wx+wy*wy+wz*wz)/r+BAY[(y&3)*4+(x&3)]*.22,v=d<.55?2:d<1.08?1:0;if(v>lampL[i])lampL[i]=v}}
  const lamp=l=>{lit.push(l);lampIn(l,0,0,W,H)},dark=l=>{const k=lit.indexOf(l);if(k<0)return;lit.splice(k,1);const R=l[3]*SC+1|0,[a,b]=wp(l[0],l[1],l[2]),x0=Math.max(0,a-R|0),y0=Math.max(0,b-R|0),x1=Math.min(W,a+R|0),y1=Math.min(H,b+R|0);for(let y=y0;y<y1;y++)lampL.fill(0,y*W+x0,y*W+x1);for(const q of lit)lampIn(q,x0,y0,x1,y1)};
  function tile(im,X0,Y0){const a=read(im),tw=im.width,th=im.height,K=Uint8Array.from({length:96},(_,i)=>PLAIN(i/6|0)?1:0);
    for(let y=0;y<th;y++)for(let x=0,i=(Y0+y)*W+X0,k=y*tw*4;x<tw;x++,i++,k+=4){const c=a[k],v=a[k+1],f=a[k+2]>>5,g=a[k+2]&3;idx[i]=c;z[i]=g===1?v+256:g===2?v-256:v;fl[i]=f;lev[i]=g===1?0:LEV[(K[c]|(f&2))+(g===2?4:0)][v];lampL[i]=0}
    // foam distance: how many pixels to the nearest thing that stands out of the water
    for(let y=Math.max(3,Y0);y<Math.min(H-3,Y0+th);y++)for(let x=Math.max(3,X0),i=y*W+x;x<Math.min(W-3,X0+tw);x++,i++){if(z[i]<WET)continue;for(let q=1;q<4;q++)for(let e=0;e<4;e++){const j=e===0?i+q:e===1?i-q:e===2?i+q*W:i-q*W;if(z[j]<WET&&(!near[j]||near[j]>q))near[j]=q}}
    for(const l of lit)lampIn(l,X0,Y0,X0+tw,Y0+th);if(laid)lay(laid)}
  // the net of light: each of its 48 steps is worked out the first time it is wanted
  const nets=[],q0=CN/CC,netAt=t=>{if(nets[t])return nets[t];const p=t/CT*TAU,c=cells(t),o=nets[t]=new Uint8Array(CN*CN),X=new Float64Array(64),Y=new Float64Array(64);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const mi=(i+5)%CC,mj=(j+5)%CC,k=(mj*CC+mi)*2;X[j*8+i]=c[k]+(i-1-mi)*q0;Y[j*8+i]=c[k+1]+(j-1-mj)*q0}
    for(let y=0;y<CN;y++)for(let x=0;x<CN;x++){let wx=x+3.2*Math.sin(y/CN*TAU*2+p)+1.6*Math.sin(y/CN*TAU*5+x/CN*TAU*2-p),wy=y+3.2*Math.sin(x/CN*TAU*2-p)+1.6*Math.sin(x/CN*TAU*4-y/CN*TAU*3+p);wx=(wx+CN)%CN;wy=(wy+CN)%CN;const ci=wx/q0|0,cj=wy/q0|0;let a=1e9,b=1e9,e=1e9;
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){const k=(cj+j)*8+ci+i,u=X[k]-wx,v=(Y[k]-wy)*1.12,d=u*u+v*v;if(d<a){e=b;b=a;a=d}else if(d<b){e=b;b=d}else if(d<e)e=d}
      a=Math.sqrt(a);o[y*CN+x]=Math.min(255,Math.max(0,1-(Math.sqrt(b)-a)/4.2)*150+Math.max(0,1-(Math.sqrt(e)-a)/9)*105)}return o};
  const ref=ripple(),off=new Int8Array(RN*RN*3),WD=blades(D,wp);
  let w=0,h=0,col,lv,dep,shd,out,sf,rsB,oxB,oyB,img,ringed=false;
  function size(a,b){if(a===w&&b===h)return;w=a;h=b;cv.width=w;cv.height=h;const n=w*h;col=new Uint8Array(n);lv=new Uint8Array(n);dep=new Int16Array(n);shd=new Uint8Array(n);sf=new Uint8Array(n);rsB=new Float32Array(n);oxB=new Int8Array(n);oyB=new Int8Array(n);out=new Uint32Array(n);img=new ImageData(new Uint8ClampedArray(out.buffer),w,h)}
  const pal=new Uint32Array(96);D.pal.forEach((c,i)=>pal[i]=(255<<24|c[2]<<16|c[1]<<8|c[0])>>>0);
  const level=L=>{const o=new Uint8Array(12*128);L.forEach((r,l)=>o.set(r,l*128));return o},LD=level(D.lut[0]),LN=level(D.lut[1]),DAY=Uint32Array.from(LD,v=>pal[v]);
  function render(st){
    const vx=st.vx|0,vy=st.vy|0,t=st.t,n=st.night||0,S=D.spr;
    for(let y=0;y<h;y++){const a=(vy+y)*W+vx,b=y*w;col.set(idx.subarray(a,a+w),b);lv.set(lev.subarray(a,a+w),b);dep.set(z.subarray(a,a+w),b)}
    shd.fill(0);sf.fill(0);if(ringed){rsB.fill(0);oxB.fill(0);oyB.fill(0);ringed=false}
    const kx=.72*SC*.55,ky=(.48*SIN+COS)*SC*.55,shadow=(s,ox,oy,sx,sy,zz,soft)=>{const X0=sx|0,Y0=sy|0;
      for(let y=0;y<s.h;y++)for(let x=0,m=(oy+y)*iw+ox;x<s.w;x++,m++){if(!at[m])continue;let fz=0,qx=X0+x,qy=Y0+y;const px=qx,py=qy;
        for(let k=0;k<2;k++){if(qx<0||qy<0||qx>=w||qy>=h){fz=zz;break}fz=dep[qy*w+qx]/8-12;const dz=Math.min(4,zz-fz);qx=px+(dz*kx|0);qy=py+(dz*ky|0)}
        if(qx<0||qy<0||qx>=w||qy>=h||fz>=zz)continue;if(soft&&((qx+qy)&1))continue;shd[qy*w+qx]=1}};
    for(const o of st.top)if(place(D,wp,o,vx,vy,w,h))shadow(S[o.k],o.ox,o.oy,o.sx,o.sy,o.z?o.z+.4:SURF,flat(o));
    for(const o of st.swim)if(place(D,wp,o,vx,vy,w,h))shadow(S[o.k],o.ox,o.oy,o.sx,o.sy,o.z,false);
    for(const o of st.items)place(D,wp,o,vx,vy,w,h);
    for(const o of st.air){place(D,wp,o,vx,vy,w,h);const [a,b]=wp(o.x+(o.k==='leaf'?(o.z-SURF)*.3:5),o.y-(o.k==='leaf'?(o.z-SURF)*.24:4),SURF);if(a-vx>-60&&a-vx<w+60&&b-vy>-60&&b-vy<h+60)shadow(S[o.k],o.ox,o.oy,a-vx-S[o.k].w/2,b-vy-S[o.k].h/2,SURF,true)}
    // light on the bed
    const cau=netAt(Math.floor(((t/P*3)%1+1)%1*CT)%CT),dim=n>.5?46:0;
    for(let y=0,i=0;y<h;y++){const Y=vy+y;let m=Y*W+vx;for(let x=0;x<w;x++,i++,m++){if(!(fl[m]&1))continue;const c=col[i],s=M6[c];
      if(shd[i]){col[i]=c-Math.min(s,s>2?2:1);continue}
      const l=lv[i];if(l>0&&s<5){const zz=dep[i]>>2,q=cau[((Y+zz)&127)*CN+((vx+x+zz)&127)],th=LIT[l]+dim;if(q>th)col[i]=c+(q>th+86&&s<4?2:1)}}}
    // weeds
    const cyc=t/P*TAU,L0=st.lens;
    for(let by=(vy-10)>>7;by<=(vy+h+40)>>7;by++)for(let bx=(vx-20)>>7;bx<=(vx+w+20)>>7;bx++){const a=bx<0||by<0?null:WD.get(bx+by*64);if(!a)continue;for(let o=0;o<a.length;o+=BL){const X=a[o]-vx,Y=a[o+1]-vy;if(X<-24||Y<-13||X>w+24||Y>h+43)continue;
      const L=a[o+2],gz=a[o+3],p1=cyc*3+a[o+4],p2=cyc*2+a[o+5],lean=a[o+6],nn=a[o+7],base=a[o+8],j=a[o+9],thin=a[o+10],pu=L0?push(L0,a[o+11],a[o+12]):0,A=L*SC*.3,Hh=L*SC*COS*1.1;
      for(let q=0;q<=nn;q++){const u=q/nn,sw=((Math.sin(p1-u*2.6)*.75+Math.sin(p2-u*1.3)*.6+.75)*A+pu)*u*u,lx=Math.round(X+sw+lean*u),ly=Math.round(Y-u*Hh),zz=(gz+u*L+12)*8;if(ly<0||ly>=h)continue;
        for(let e=0;e<(u<.75&&!thin?2:1);e++){const xx=lx+e;if(xx<0||xx>=w)continue;const i=ly*w+xx;if(dep[i]>zz+5)continue;const s=(u<.3?1:u<.7?2:3)-e+(((q>>1)+j)%5===0?1:0);col[i]=base+(s<0?0:s>5?5:s);lv[i]=Math.min(11,Math.floor(levelOf(SURF-gz-u*L)));dep[i]=zz}}}}
    // things on the bed, then swimmers, deepest first
    const body=(o,zz,l,lit,hz)=>{const s=S[o.k],me=o.k==='swim';for(let y=Math.max(0,-o.sy);y<s.h&&o.sy+y<h;y++){const Y=o.sy+y;for(let x=Math.max(0,-o.sx);x<s.w&&o.sx+x<w;x++){const v=at[(o.oy+y)*iw+o.ox+x];if(!v)continue;const X=o.sx+x,i=Y*w+X;if(dep[i]>zz+4&&(!me||(X+Y)&1))continue;let q=v-1;if(o.flash&&M6[q]<4)q+=2;else if(lit){const cz=cau[((vy+Y+hz)&127)*CN+((vx+X+hz)&127)];if(cz>LIT[l]+30&&M6[q]<4)q+=1;else if(cz<18&&M6[q]>1&&!me)q-=1}col[i]=q;lv[i]=l;dep[i]=zz}}};
    for(const o of st.items)if(o.on)body(o,Math.round((o.z+12.25)*8)+6,Math.max(1,Math.min(6,Math.round(levelOf(SURF-o.z)*.7))),false,0);
    st.swim.sort((a,b)=>a.z-b.z);for(const o of st.swim)if(o.on)body(o,Math.round((o.z+12)*8),o.k==='swim'?(o.z>11?0:1):Math.max(1,Math.min(5,Math.round(levelOf(SURF-o.z)*.62))),true,(o.z+12)*2|0);
    // surface things, north to south; whatever stands in front of them (further south, above water) hides them
    st.top.sort(order);
    for(const o of st.top)if(o.on){const s=S[o.k],yb=(o.s??o.y)*SIN*SC,leaf=flat(o),ghost=o.s!=null;for(let y=Math.max(0,-o.sy);y<s.h&&o.sy+y<h;y++){const Y=o.sy+y;for(let x=Math.max(0,-o.sx);x<s.w&&o.sx+x<w;x++){const v=at[(o.oy+y)*iw+o.ox+x];if(!v)continue;const X=o.sx+x,q=z[(vy+Y)*W+vx+X];if(q>202&&(leaf||H/2-(vy+Y)-(q/8-12)*COS*SC<yb-3)&&!(ghost&&(X+Y&1)))continue;sf[Y*w+X]=v}}}
    // rings on the water
    for(const r of st.rip){const [wa,wb]=wp(r.x,r.y,SURF),X=wa-vx,Y=wb-vy,R=r.age*2.6*SC,A=(r.amp||1)*Math.max(0,1-r.age/(r.life||2.6));if(!(A>.05&&X>-R-20&&X<w+R+20&&Y>-R-20&&Y<h+R+20))continue;ringed=true;
      const rr=R+4,y0=Math.max(0,Y-rr*SIN|0),y1=Math.min(h-1,Y+rr*SIN|0),ri=Math.max(0,R-26),ri2=ri*ri,ro2=rr*rr;
      for(let y=y0;y<=y1;y++){const dy=(y-Y)/SIN,e2=ro2-dy*dy;if(e2<0)continue;const ex=Math.sqrt(e2),x1=Math.min(w-1,Math.floor(X+ex)),ix=ri2>dy*dy?Math.sqrt(ri2-dy*dy):0;for(let x=Math.max(0,Math.ceil(X-ex));x<=x1;x++){const dx=x-X;if(ix&&dx>-ix&&dx<ix){x=Math.max(x,Math.ceil(X+ix)-1);continue}const d=Math.sqrt(dx*dx+dy*dy)+.01,e=d-R,f=A*Math.exp(-Math.abs(e+8)/9)*1.6,s=Math.sin(e*.72),i=y*w+x,o=f*Math.cos(e*.72)*2.2;rsB[i]+=f*s;oxB[i]+=Math.round(o*dx/d);oyB[i]+=Math.round(o*dy/d);if(s>.9&&f>.62&&(-dx-dy*1.2)/d>-.25)rsB[i]=9;else if(s>.8&&f>.35)rsB[i]+=.8}}}
    const LT=st.lights.map(o=>{const [a,b]=wp(o.x,o.y,o.z??SURF);return[a,b,o.r]}).filter(o=>o[0]>vx-90&&o[0]<vx+w+90&&o[1]>vy-90&&o[1]<vy+h+90);
    let LX=0,LY=0,LR=0,LC=0;if(L0){[LX,LY]=wp(L0.x,L0.y,L0.z);LR=L0.r*SC;LC=L0.cut}
    const sx1=Math.floor(t/P*RN),glow=(X,Y,b)=>{let m=9;for(const o of LT){const u=X-o[0],v=(Y-o[1])/SIN,d=Math.sqrt(u*u+v*v)/SC/o[2]+b*.24;if(d<m)m=d}return m},gl=LT.length>0,f1=cyc*4,f2=cyc*3,l2=(LR*1.1)**2;
    // how the ripples bend the view, for one square of 64
    for(let y=0,k=0;y<RN;y++)for(let x=0;x<RN;x++,k+=3){const a=ref[((y+sx1)&63)*RN+x]+ref[((y-sx1+31)&63)*RN+((x+sx1)&63)],q=ref[((x+sx1)&63)*RN+((y+17)&63)];off[k]=a>78?1:a<-78?-1:0;off[k+1]=q>62?1:0;off[k+2]=a>-30&&a<30?1:0}
    for(let y=0,i=0;y<h;y++){const Y=vy+y,B4=(Y&3)*4,O=(Y&63)*RN,ly=LR?(Y-LY)/SIN:0,ly2=ly*ly,inY=LR&&ly2<l2;let mi=Y*W+vx;for(let x=0;x<w;x++,i++,mi++){const X=vx+x;
      if(sf[i]){const c=sf[i]-1,b=BAY[B4+(X&3)];out[i]=pal[(n>=1||n>b)&&!lampL[mi]&&glow(X,Y,b)>1?LN[c]:c];continue}
      if(z[mi]>=WET){const c=col[i];if(!n||n<=BAY[B4+(X&3)]){out[i]=pal[c];continue}const L=lampL[mi];out[i]=pal[L===2||fl[mi]&4&&L?c:L||glow(X,Y,BAY[B4+(X&3)])<1?Math.max(c-(M6[c]?1:0),0):LN[c]];continue}
      const k3=(O+(X&63))*3;let j=i,mj=mi,rs=0,cr=0,ox=off[k3],oy=off[k3+1];if(ringed){rs=rsB[i];ox+=oxB[i];oy+=oyB[i];if(rs>8){cr=off[k3+2];rs=1}}
      if(ox||oy){const xx=x+ox<0?0:x+ox>=w?w-1:x+ox,yy=y+oy<0?0:y+oy>=h?h-1:y+oy,J=yy*w+xx,mJ=(vy+yy)*W+vx+xx;if(z[mJ]<WET&&!sf[J]){j=J;mj=mJ}}
      let c=col[j],l=lv[j];const nb=near[mi];if(nb){const g=Math.sin(X*.55+Y*.4+f1)+Math.sin(X*.3-Y*.6-f2);if(nb===1+(g>.6?1:0)&&g>-.9)cr=1;else if(nb===1)rs=-1}
      if(rs){const s=M6[c];if(rs>1.25&&s<4)c+=2;else if(rs>.55&&s<5)c++;else if(rs<-.55&&s>0)c--}
      if(inY){const u=X-LX,d2=u*u+ly2;if(d2<l2){const k=LC*Math.min(1,(1-Math.sqrt(d2)/LR)*1.7)+BAY[B4+(X&3)]-.5;if(k>0)l=Math.max(l<3?l:3,l-Math.round(k))}}
      if(!n&&!gl){out[i]=cr?pal[l>3?53:59]:DAY[l*128+c];continue}
      const b=BAY[B4+(X&3)],nt=n>=1||n>b;let k;if(cr)k=nt?5:l>3?53:59;else{const L=lampL[mj],g=gl?glow(X,Y,b):9,s=M6[c];if(nt){if(L&&s>2&&fl[mj]&4)k=c>=30&&c<36?35-(s===4?1:0):LD[128+c];else if(L===2||g<.62)k=LD[(l>5?4:l<3?l:3)*128+c];else if(L===1||g<1.08)k=LD[l*128+(s?c-1:c)];else k=LN[l*128+c]}else k=LD[(g<.62?(l<3?l:3):g<1.08?(l<4?l:4):l)*128+c]}
      out[i]=pal[k]}}
    const [m1,m2]=marks(D,wp,st,w,h,Mk),dots=(a,b)=>{for(let k=a*8;k<b*8;k+=8){const f=Mk[k+5];if(f){const x=Mk[k+2],y=Mk[k+3],i=y*w+x,q=Mk[k+6];if(f&1&&sf[i]||f&2&&dep[i]>q||f&4&&z[(vy+y)*W+vx+x]>q||f&8&&sf[Mk[k+1]*w+Mk[k]])continue}const o_=Mk[k+1]*w+Mk[k],c_=Mk[k+4];if(c_>=MOON){const a=(c_-MOON)/7*.5,b=1-a*.8,v=out[o_];out[o_]=(255<<24|Math.min(255,(v>>16&255)*b+237*a)<<16|Math.min(255,(v>>8&255)*b+219*a)<<8|Math.min(255,(v&255)*b+194*a))>>>0}else out[o_]=pal[c_]}};
    dots(0,m1);for(const o of st.air)if(o.on){const s=S[o.k];for(let y=Math.max(0,-o.sy);y<s.h&&o.sy+y<h;y++)for(let x=Math.max(0,-o.sx);x<s.w&&o.sx+x<w;x++){const v=at[(o.oy+y)*iw+o.ox+x];if(v)out[(o.sy+y)*w+o.sx+x]=pal[n>.5?LN[v-1]:v-1]}}dots(m1,m2);
    cx.putImageData(img,0,0)}
  const Mk=new Int16Array(8*6000);
  return{kind:'cpu',size,render,lamp,dark,lay,tile}};
})(window);
