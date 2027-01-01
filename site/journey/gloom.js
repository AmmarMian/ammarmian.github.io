/* The dark. It lies over the picture in banks, dithered like everything else; every burning lamp keeps a round hole open in it.
   How thick it is, is worked out on a coarse net of points and drawn between them. Something long goes through it now and then. */
(function(G){const N=256,C=8,sheet=seed=>{const o=new Float32Array(N*N);let amp=1,sum=0;for(let c=4;c<=32;c*=2){const g=Float32Array.from({length:c*c},(_,i)=>{const v=Math.sin((i+seed*977)*12.9898+c*78.233)*43758.5453;return v-Math.floor(v)});sum+=amp;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x/N*c,Y=y/N*c,i=X|0,j=Y|0;let u=X-i,v=Y-j;u*=u*(3-2*u);v*=v*(3-2*v);const q=(a,b)=>g[(b%c)*c+a%c];o[y*N+x]+=amp*((q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v)}amp*=.55}for(let i=0;i<o.length;i++)o[i]/=sum;return o};
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),pack=(c,a)=>(a<<24|c[2]<<16|c[1]<<8|c[0])>>>0;
const TONE=[[9,8,20],[17,14,34],[30,24,52],[50,38,78]],P=TONE.map(c=>[0,84,150,206,244].map(a=>a?pack(c,a):0)),EDGE=[0,90,120,120,90].map((a,i)=>a?pack([104,62,58],a):0);
let A=null,B,cv=null,cx,img,out,w=0,h=0,net=null,gw,gh;
/* thick(x, y): how thick at a point of the picture, 0 to 1; holes: [x, y, radius, how strong] in the picture; coil: [x, y, r] of what passes */
G.Gloom={get canvas(){return cv},off(){if(cv){cv.remove();cv=null;w=0}},
 draw(host,after,W,H,css,vx,vy,t,thick,holes,coil){if(!A){A=sheet(5);B=sheet(9)}if(!cv){cv=document.createElement('canvas');cv.id='gloom';cv.style.cssText='position:absolute;left:0;top:0;pointer-events:none';after.after(cv);cx=cv.getContext('2d')}
  if(W!==w||H!==h){w=cv.width=W;h=cv.height=H;img=cx.createImageData(w,h);out=new Uint32Array(img.data.buffer);gw=Math.ceil(w/C)+2;gh=Math.ceil(h/C)+2;net=[new Float32Array(gw*gh),new Float32Array(gw*gh)]}cv.style.width=css[0];cv.style.height=css[1];
  const T=net[0],M=net[1];let any=0;for(let j=0,k=0;j<gh;j++)for(let i=0;i<gw;i++,k++){let v=thick(i*C,j*C),m=0;for(const q of coil){const dx=i*C-q[0],dy=(j*C-q[1])*1.1,d=(dx*dx+dy*dy)/(q[2]*q[2]);if(d<1)v=Math.max(v,.62+.38*(1-d))}
    for(const L of holes){const dx=i*C-L[0],dy=(j*C-L[1])*1.1,d=(dx*dx+dy*dy)/(L[2]*L[2]);if(d<1){const g=(1-d)*(1-d)*L[3];v-=g*2.6;m=Math.max(m,g)}}T[k]=v;M[k]=m;if(v>.02)any=1}
  if(!any){if(cv.style.display!=='none'){cv.style.display='none'}return}cv.style.display='block';
  const ax=(vx+t*5)|0,ay=(vy+t*2.2)|0,bx=(vx*1.2-t*7+9999)|0,by=(vy*1.2-t*1.3+9999)|0,m=N-1;
  for(let y=0,i=0;y<h;y++){const ra=((y*2+ay*2)&m)*N,rb=((y+by)&m)*N,b4=(y&3)*4,gy=y/C|0,fy=y/C-gy,K=gy*gw;for(let x=0;x<w;x++,i++){const gx=x>>3,fx=(x&7)/C,k=K+gx,a=(T[k]*(1-fx)+T[k+1]*fx)*(1-fy)+(T[k+gw]*(1-fx)+T[k+gw+1]*fx)*fy;if(a<=.01){out[i]=0;continue}
    const n=A[ra+((x+ax)&m)]*.55+B[rb+((x+bx)&m)]*.45,b=BAY[b4+(x&3)],v=a*1.9-.72+(n-.5)*2.1*(1-a*.45);let q=v*4+b-.5|0;if(v<=0||q<1){out[i]=0;continue}if(q>4)q=4;let c=(n-.34)*5+b-.5|0;c=c<0?0:c>3?3:c;const wm=(M[k]*(1-fx)+M[k+1]*fx)*(1-fy)+(M[k+gw]*(1-fx)+M[k+gw+1]*fx)*fy;out[i]=wm*1.5>b+.1?EDGE[q]:P[c][q]}}
  cx.putImageData(img,0,0)}}})(window);
