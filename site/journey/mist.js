/* The mist of the arrival: banks of it drift over the picture, in five steps of thickness, dithered like everything else. The lantern eats a warm hole in it.
   Two sheets of noise that repeat, 256 points wide, slide over each other; they keep their place in the world when the view moves. */
(function(G){const N=256,TAU=Math.PI*2,sheet=seed=>{const o=new Float32Array(N*N);let amp=1,sum=0;for(let c=4;c<=32;c*=2){const g=Float32Array.from({length:c*c},(_,i)=>{const v=Math.sin((i+seed*977)*12.9898+c*78.233)*43758.5453;return v-Math.floor(v)});sum+=amp;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x/N*c,Y=y/N*c,i=X|0,j=Y|0;let u=X-i,v=Y-j;u*=u*(3-2*u);v*=v*(3-2*v);const q=(a,b)=>g[(b%c)*c+a%c];o[y*N+x]+=amp*((q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v)}amp*=.55}for(let i=0;i<o.length;i++)o[i]/=sum;return o};
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);let A=null,B,cv=null,cx,img,out,w=0,h=0;
/* tones, dark to light, for the night and for the morning */const NIGHT=[[34,38,66],[52,58,92],[76,88,120],[108,124,150]],MILK=[[214,220,214],[226,230,223],[236,238,231],[243,242,235]],DAY=[[112,146,142],[158,184,172],[204,212,192],[236,230,212]],WARM=[[120,84,66],[190,136,84],[240,196,120],[252,232,176]];
const pack=(c,a)=>(a<<24|c[2]<<16|c[1]<<8|c[0])>>>0;
/* thick: 0 none, 1 nothing to be seen; day: 0 to 1; lamps: [x, y, how wide] on the screen */
G.Mist={get canvas(){return cv},off(){if(cv){cv.remove();cv=null;w=0}},
 draw(host,W,H,css,vx,vy,t,thick,day,lamps,milk=0){if(thick<=.004)return this.off();if(!A){A=sheet(1);B=sheet(2)}if(!cv){cv=document.createElement('canvas');cv.id='mist';host.append(cv);cx=cv.getContext('2d')}
  if(W!==w||H!==h){w=cv.width=W;h=cv.height=H;img=cx.createImageData(w,h);out=new Uint32Array(img.data.buffer)}cv.style.width=css[0];cv.style.height=css[1];
  const P=[0,1,2,3].map(i=>{const n=NIGHT[i],d=DAY[i],c=n.map((v,k)=>{v+=(d[k]-v)*day;return Math.round(v+(MILK[i][k]-v)*milk)});return [0,70,140,205,255].map(a=>a?pack(c,a):0)}),Q=WARM.map(c=>[0,46,92,140,175].map(a=>a?pack(c,a):0));
  const lit=1-milk,shut=Math.max(0,thick-.88)*6,ax=(vx+t*7)|0,ay=(vy*1+t*1.6)|0,bx=(vx*1.25-t*4.5+9999)|0,by=(vy*1.25+t*2.4)|0,m=N-1;
  for(let y=0,i=0;y<h;y++){const ra=((y*2+ay*2)&m)*N,rb=((y+by)&m)*N,by4=(y&3)*4;for(let x=0;x<w;x++,i++){const n=A[ra+((x+ax)&m)]*.55+B[rb+((x+bx)&m)]*.45,b=BAY[by4+(x&3)];let v=thick*2.05-1.02+(n-.5)*2.6*(1-Math.abs(thick*2-1)*.55)+.12+shut,warm=0;
    for(let k=0;k<lamps.length;k++){const L=lamps[k],dx=x-L[0],dy=(y-L[1])*1.12,d=(dx*dx+dy*dy)/(L[2]*L[2]);if(d<1){const g=(1-d)*(1-d)*lit;v-=g*.62*Math.min(1,2.4-thick*1.7);warm=Math.max(warm,g)}}
    if(v<=0){out[i]=0;continue}let a=v*4+b-.5|0;if(a>4)a=4;if(!a){out[i]=0;continue}let c=(n-.3)*5.2+b-.5|0;c=c<0?0:c>3?3:c;out[i]=warm*1.35>b+.12?Q[c][a]:P[c][a]}}
  cx.putImageData(img,0,0)}}})(window);
