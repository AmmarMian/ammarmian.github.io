/* The painter that works on the graphics chip. The map lies there once; each frame only sends what moves.
   Same rules as sea-cpu.js: every value is a palette index, depth, dusk and light are lookups, nothing blends. */
(function(G){
const {SC,SIN,COS,SURF,TAU,WET,LEV,PLAIN,LIT,BL,blades,push,CN,CT,CC,cells,RN,ripple,marks,place}=G.Drowned,P=12.8;
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
#define F(s,p) ivec4(texelFetch(s,p,0)*255.+.5)
const float SC=${SC}.,SIN=${SIN},COS=${COS};const int WET=${WET};
`;
const FULL=`void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}`;
const BAY=`float bay(ivec2 p){int x=p.x&3,y=p.y&3,a=x^y;return (float(((a&1)<<3)|((y&1)<<2)|((a&2))|((y&2)>>1))+.5)/16.;}
`;
/* one quad a thing: where it lies, where its picture is on the sheet, four numbers of its own */
const QUAD=`uniform vec2 uS;uniform vec2 uGrow;uniform float uFlip;layout(location=0) in vec4 aR;layout(location=1) in vec4 aT;layout(location=2) in vec2 aM;
flat out ivec4 R;flat out ivec4 T;flat out vec2 M;
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1),p=aR.xy+c*(aR.zw+uGrow);R=ivec4(aR);T=ivec4(aT.xy,aT.zw);M=aM;p=p/uS*2.-1.;gl_Position=vec4(p.x,p.y*uFlip,0,1);}`;
const SH={
/* depth level and foam distance of a freshly arrived piece of the map */
derive:[FULL,`uniform sampler2D uMap,uLev;uniform ivec2 uW;out vec4 o;
void main(){ivec2 p=ivec2(gl_FragCoord.xy);ivec4 m=F(uMap,p);int r=m.r/6,k=(r==3||r==4||r==5||r==10||r==11?1:0)|(((m.b>>5)&2));int n=0;
for(int q=3;q>0;q--)for(int e=0;e<4;e++){ivec2 d=e==0?ivec2(q,0):e==1?ivec2(-q,0):e==2?ivec2(0,q):ivec2(0,-q),j=p+d;if(j.x<3||j.y<3||j.x>=uW.x-3||j.y>=uW.y-3)continue;if(F(uMap,j).g>=WET)n=q;}
o=vec4(float(F(uLev,ivec2(m.g,k)).r),float(n),0,0)/255.;}`],
lamp:[`uniform vec4 uL;uniform vec2 uC,uS;void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);float R=floor(uL.w*SC);vec2 a=max(vec2(0),trunc(uC-R)),b=min(uS,ceil(uC+R));gl_Position=vec4(mix(a,b,c)/uS*2.-1.,0,1);}`,
BAY+`uniform sampler2D uMap;uniform vec4 uL;uniform vec2 uS;out vec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy);float z=float(F(uMap,p).g)/8.-12.;vec2 q=vec2(p)-uS/2.,w=vec2(q.x/SC,(-q.y/SC-z*COS)/SIN);float d=length(vec3(w-uL.xy,(z-uL.z)*1.1))/uL.w+bay(p)*.22;o=vec4(0,0,d<.55?2./255.:d<1.08?1./255.:0.,0);}`],
lay:[FULL,`uniform sampler2D uMos;uniform ivec2 uO;uniform int uN;out vec4 o;void main(){ivec4 m=F(uMos,ivec2(gl_FragCoord.xy)-uO);if(m.g==0||m.g>uN)discard;o=vec4(float(m.r)/255.);}`],
/* the net of light, one step of 48 at a time */
net:[FULL,`uniform vec2 uP[${CC*CC}];uniform float uT;out vec4 o;const float T=${TAU},N=${CN}.;const int C=${CC};const float Q=${CN/CC};
void main(){vec2 f=floor(gl_FragCoord.xy),u=f/N*T;vec2 w=f+vec2(3.2*sin(u.y*2.+uT)+1.6*sin(u.y*5.+u.x*2.-uT),3.2*sin(u.x*2.-uT)+1.6*sin(u.x*4.-u.y*3.+uT));ivec2 c=ivec2(floor(w/Q));float a=1e9,b=1e9,e=1e9;
for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ivec2 g=c+ivec2(i,j),m=(g+C*4)%C;vec2 v=(uP[m.y*C+m.x]+vec2(g-m)*Q-w)*vec2(1,1.12);float d=dot(v,v);if(d<a){e=b;b=a;a=d;}else if(d<b){e=b;b=d;}else if(d<e)e=d;}
a=sqrt(a);b=sqrt(b);e=sqrt(e);o=vec4(min(255.,floor(max(0.,1.-(b-a)/4.2)*150.+max(0.,1.-(e-a)/9.)*105.))/255.);}`],
/* shadows fall down and to the south-east until they meet the ground */
shadow:[QUAD,`uniform sampler2D uMap,uAt;uniform ivec2 uV;flat in ivec4 R;flat in ivec4 T;flat in vec2 M;out vec4 o;
void main(){ivec2 q=ivec2(gl_FragCoord.xy);if(M.y>0.&&((q.x+q.y)&1)==1)discard;float f=float(F(uMap,q+uV).g)/8.-12.;if(f>=M.x)discard;float d=min(4.,M.x-f);ivec2 p=q-ivec2(d*${.72*SC*.55},d*${(.48*SIN+COS)*SC*.55})-R.xy;
if(p.x<0||p.y<0||p.x>=R.z||p.y>=R.w||F(uAt,p+T.xy).r==0)discard;o=vec4(1);}`],
/* what floats; the stones south of it that stand out of the water hide it */
top:[QUAD,`uniform sampler2D uMap,uAt;uniform ivec2 uV;uniform float uH;flat in ivec4 R;flat in ivec4 T;flat in vec2 M;out vec4 o;
void main(){ivec2 q=ivec2(gl_FragCoord.xy);int v=F(uAt,q-R.xy+T.xy).r;if(v==0)discard;int z=F(uMap,q+uV).g;if(z>202&&(M.y>0.||uH/2.-float(q.y+uV.y)-(float(z)/8.-12.)*COS*SC<M.x-3.))discard;o=vec4(float(v)/255.);}`],
bed:[FULL,`uniform sampler2D uMap,uDer,uNet,uSurf;uniform ivec2 uV;uniform int uDim;uniform int uTH[9];out vec4 o;
void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=p+uV;ivec4 a=F(uMap,m);int l=F(uDer,m).r,c=a.r,s=c%6;if(((a.b>>5)&1)==1){if(F(uSurf,p).r>0)c-=min(s,s>2?2:1);else if(l>0&&s<5){int z=a.g>>2,q=F(uNet,(m+z)&127).r,h=uTH[l]+uDim;if(q>h)c+=q>h+86&&s<4?2:1;}}
o=vec4(c,l,a.g,0)/255.;}`],
weed:[`uniform sampler2D uMap;uniform ivec2 uV;uniform vec2 uS,uC;layout(location=0) in vec4 aA;layout(location=1) in vec4 aB;layout(location=2) in vec4 aC;flat out vec4 K;
float lev(float d){return d<=0.?0.:d<2.?.9+d*.1:min(8.4,1.1+pow((d-2.)/19.,1.3)*7.);}
void main(){gl_PointSize=1.;gl_Position=vec4(9,9,0,1);K=vec4(0);int q=gl_VertexID>>1,e=gl_VertexID&1,n=int(aB.w),j=int(aC.y);if(q>n)return;float u=float(q)/float(n),L=aA.z,g=aA.w;if(e==1&&(u>=.75||aC.z>0.))return;
float w=(sin(uC.x-u*2.6+aB.x)*.75+sin(uC.y-u*1.3+aB.y)*.6+.75)*u*u*L*SC*.30+aC.w*u*u;ivec2 p=ivec2(floor(vec2(aA.x+w+aB.z*u,aA.y-u*L*SC*COS*1.1)+.5));p.x+=e;if(p.x<0||p.y<0||p.x>=int(uS.x)||p.y>=int(uS.y))return;
float z=(g+u*L+12.)*8.;if(float(F(uMap,p+uV).g)>z+5.)return;int s=(u<.3?1:u<.7?2:3)-e+(((q>>1)+j)%5==0?1:0);K=vec4(aC.x+float(clamp(s,0,5)),min(8.,floor(lev(${SURF}.-g-u*L))),floor(z),0)/255.;gl_Position=vec4((vec2(p)+.5)/uS*2.-1.,1.-K.z*2.,1);}`,
`flat in vec4 K;out vec4 o;void main(){o=K;}`],
/* swimmers and what lies on the bed. M: height, level; T.zw: kind, offset of the light */
body:[QUAD,`uniform sampler2D uMap,uAt,uNet;uniform ivec2 uV;uniform int uTH[9];flat in ivec4 R;flat in ivec4 T;flat in vec2 M;out vec4 o;
void main(){ivec2 p=ivec2(gl_FragCoord.xy);int v=F(uAt,p-R.xy+T.xy).r;if(v==0)discard;int z=int(M.x),l=int(M.y),k=T.z;if(F(uMap,p+uV).g>z+4)discard;int q=v-1,s=q%6;if((k&1)==1&&s<4)q+=2;else if((k&2)==2){int c=F(uNet,(p+uV+T.w)&127).r;if(c>uTH[l]+30&&s<4)q+=1;else if(c<18&&s>1&&(k&4)==0)q-=1;}
o=vec4(q,l,z,0)/255.;gl_FragDepth=1.-float(z+((k&8)==8?0:4))/255.;}`],
/* rings on the water: height, push x, push y, crest */
ring:[`uniform vec2 uS;layout(location=0) in vec4 aR;flat out vec4 K;void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float r=aR.z+4.;K=aR;gl_Position=vec4((aR.xy+c*(vec2(r,r*SIN)+1.))/uS*2.-1.,0,1);}`,
`flat in vec4 K;out vec4 o;void main(){vec2 v=(floor(gl_FragCoord.xy)-K.xy)/vec2(1,SIN);float R=K.z,d2=dot(v,v),i=max(0.,R-26.);if(d2>(R+4.)*(R+4.)||d2<i*i)discard;float d=sqrt(d2)+.01,e=d-R,f=K.w*exp(-abs(e+8.)/9.)*1.6,s=sin(e*.72),q=f*cos(e*.72)*2.2;bool c=s>.9&&f>.62&&(-v.x-v.y*1.2)/d>-.25;
o=vec4(f*s+(!c&&s>.8&&f>.35?.8:0.),floor(q*v/d+.5),c?1.:0.);}`],
/* the surface, seen through */
sea:[FULL,BAY+`uniform sampler2D uMap,uDer,uBed,uSurf,uRing,uRef,uLut,uPal;uniform ivec2 uV,uS,uW;uniform int uS1,uLN;uniform vec2 uFm;uniform float uN;uniform vec4 uLens;uniform vec3 uLi[2];uniform bool uRg;out vec4 o;
float glow(vec2 p,float b){float m=9.;for(int i=0;i<uLN;i++)m=min(m,length((p-uLi[i].xy)/vec2(1,SIN))/SC/uLi[i].z+b*.24);return m;}
int LD(int l,int c){return F(uLut,ivec2(c,l)).r;}int LN(int l,int c){return F(uLut,ivec2(c,l+9)).r;}int rf(int x,int y){return F(uRef,ivec2(x&63,y&63)).r-128;}
int paint(){ivec2 p=ivec2(gl_FragCoord.xy);p.y=uS.y-1-p.y;ivec2 m=p+uV;vec2 f=vec2(m);float b=bay(m);bool nt=uN>=1.||uN>b;ivec4 a=F(uMap,m),d=F(uDer,m);int v=F(uSurf,p).g;
if(v>0){int c=v-1;return nt&&d.b==0&&glow(f,b)>1.?LN(0,c):c;}
if(a.g>=WET){int c=F(uBed,p).r;if(!nt||d.b==2||(((a.b>>5)&4)==4&&d.b>0))return c;return d.b>0||glow(f,b)<1.?max(c-(c%6>0?1:0),0):LN(0,c);}
vec4 rg=uRg?texelFetch(uRing,p,0):vec4(0);float rs=rg.x;bool cr=false;int A=rf(m.x,m.y+uS1)+rf(m.x+uS1,m.y-uS1+31),q=rf(m.y+17,m.x+uS1);ivec2 of=ivec2(A>78?1:A<-78?-1:0,q>62?1:0)+ivec2(floor(rg.yz+.5)),j=p;if(rg.w>.5){cr=abs(A)<30;rs=1.;}
if(of!=ivec2(0)){ivec2 J=clamp(p+of,ivec2(0),uS-1);if(F(uMap,J+uV).g<WET&&F(uSurf,J).g==0)j=J;}
ivec4 e=F(uBed,j);int c=e.r,l=e.g;ivec2 mj=j+uV;
if(d.g>0){float g=sin(f.x*.55+f.y*.4+uFm.x)+sin(f.x*.3-f.y*.6-uFm.y);if(d.g==1+(g>.6?1:0)&&g>-.9)cr=true;else if(d.g==1)rs=-1.;}
int s=c%6;if(rs>1.25&&s<4)c+=2;else if(rs>.55&&s<5)c++;else if(rs<-.55&&s>0)c--;
if(uLens.z>0.){float D=length((f-uLens.xy)/vec2(1,SIN))/uLens.z;if(D<1.1){float k=uLens.w*min(1.,(1.-D)*1.7)+b-.5;if(k>0.)l=max(min(l,3),l-int(floor(k+.5)));}}
if(cr)return nt?5:l>3?53:59;if(!nt&&uLN==0)return LD(l,c);
float g=glow(f,b);if(!nt)return LD(g<.62?min(l,3):g<1.08?min(l,4):l,c);s=c%6;int L=F(uDer,mj).b;
if(L>0&&s>2&&((F(uMap,mj).b>>5)&4)==4)return c>=30&&c<36?35-(s==4?1:0):LD(1,c);if(L==2||g<.62)return LD(l>5?4:min(l,3),c);if(L==1||g<1.08)return LD(l,max(c-(s>0?1:0),0));return LN(l,c);}
void main(){o=texelFetch(uPal,ivec2(paint(),0),0);}`],
mark:[`uniform sampler2D uMap,uBed,uSurf,uPal;uniform ivec2 uV;uniform vec2 uS;layout(location=0) in vec4 aA;layout(location=1) in vec4 aB;flat out vec4 K;
void main(){gl_PointSize=1.;gl_Position=vec4(9,9,0,1);K=vec4(0);ivec2 l=ivec2(aA.zw);int f=int(aB.y),z=int(aB.z);if((f&1)==1&&F(uSurf,l).g>0||(f&2)==2&&F(uBed,l).b>z||(f&4)==4&&F(uMap,l+uV).g>z||(f&8)==8&&F(uSurf,ivec2(aA.xy)).g>0)return;
K=texelFetch(uPal,ivec2(aB.x,0),0);gl_Position=vec4((aA.xy+.5)/uS*2.-1.,0,1);gl_Position.y*=-1.;}`,`flat in vec4 K;out vec4 o;void main(){o=K;}`],
air:[QUAD,`uniform sampler2D uAt,uLut,uPal;uniform float uH;uniform int uK;flat in ivec4 R;flat in ivec4 T;flat in vec2 M;out vec4 o;
void main(){ivec2 p=ivec2(gl_FragCoord.xy);p.y=int(uH)-1-p.y;int v=F(uAt,p-R.xy+T.xy).r;if(v==0)discard;v--;if(uK==1)v=F(uLut,ivec2(v,9)).r;o=texelFetch(uPal,ivec2(v,0),0);}`],
/* the chart: the whole map made small */
chart:[FULL,`uniform sampler2D uMap,uDer,uLut,uPal;uniform float uK;uniform ivec2 uW;out vec4 o;
void main(){vec2 f=floor(gl_FragCoord.xy);vec3 s=vec3(0);for(int j=0;j<4;j++)for(int i=0;i<4;i++){ivec2 q=min(ivec2((f+vec2(i,j)/4.)*uK),uW-1);s+=texelFetch(uPal,ivec2(F(uLut,ivec2(F(uMap,q).r,F(uDer,q).r)).r,0),0).rgb*255.;}s/=16.;float b=1e9;int k=0;for(int q=0;q<84;q++){vec3 d=texelFetch(uPal,ivec2(q,0),0).rgb*255.-s;float e=dot(d*d,vec3(1,1.4,1));if(e<b){b=e;k=q;}}o=vec4(float(k)/255.);}`]};
G.Sea=G.Sea||{};G.Sea.gl=(D,W,cv,atlas,mosaic)=>{
  const gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,failIfMajorPerformanceCaveat:!G.__softgl});if(!gl)return null;
  // graphics worked out by the processor are slower than sea-cpu.js
  if(!G.__softgl){const x=gl.getExtension('WEBGL_debug_renderer_info');if(/swiftshader|llvmpipe|softpipe|software|basic render/i.test(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER)))return null}
  if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<Math.max(D.W,D.H,atlas.height)||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null;
  const {wp}=W;gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.disable(gl.DITHER);
  // programs: started together, looked at only when all are under way, so the browser can compile them side by side
  const pr={};for(const k in SH){const p=gl.createProgram();for(const [i,t] of [[0,gl.VERTEX_SHADER],[1,gl.FRAGMENT_SHADER]]){const s=gl.createShader(t);gl.shaderSource(s,HEAD+SH[k][i]);gl.compileShader(s);gl.attachShader(p,s)}gl.linkProgram(p);pr[k]={p}}
  // textures, each on its own unit for good
  const NAMES=['uMap','uDer','uBed','uSurf','uRing','uNet','uAt','uRef','uLut','uPal','uLev','uMos'],unit=n=>NAMES.indexOf(n),tx={};
  const tex=(n,f,w,h,fm,ty,data)=>{gl.activeTexture(gl.TEXTURE0+unit(n));if(tx[n])gl.deleteTexture(tx[n]);const t=tx[n]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,f,w,h);if(data)gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,fm,ty,data);for(const q of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.NEAREST);for(const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);return t};
  const fbo=(...t)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);t.forEach((x,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,x,0));return f};
  const U=gl.UNSIGNED_BYTE,fMap=fbo(tex('uMap',gl.RGBA8,D.W,D.H)),fDer=fbo(tex('uDer',gl.RGBA8,D.W,D.H)),fNet=fbo(tex('uNet',gl.R8,CN,CN));
  for(const f of [fMap,fDer]){gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.clearColor(f===fMap?D.blank[0]/255:8/255,f===fMap?D.blank[1]/255:0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
  tex('uAt',gl.R8,atlas.width,atlas.height);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RED,U,atlas);tex('uMos',gl.RGBA8,mosaic.width,mosaic.height);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,U,mosaic);
  tex('uRef',gl.R8,RN,RN,gl.RED,U,Uint8Array.from(ripple(),v=>v+128));{const a=new Uint8Array(96*18);D.lut.forEach((L,n)=>L.forEach((r,l)=>a.set(r,(n*9+l)*96)));tex('uLut',gl.R8,96,18,gl.RED,U,a)}
  {const a=new Uint8Array(96*4);D.pal.forEach((c,i)=>a.set([...c,255],i*4));tex('uPal',gl.RGBA8,96,1,gl.RGBA,U,a)}{const a=new Uint8Array(1024);LEV.forEach((r,i)=>a.set(r,i*256));tex('uLev',gl.R8,256,4,gl.RED,U,a)}
  const loc=(o,n)=>o[n]!==undefined?o[n]:o[n]=gl.getUniformLocation(o.p,n);
  for(const k in pr){const {p}=pr[k];if(!gl.getProgramParameter(p,gl.LINK_STATUS)){if(gl.isContextLost())return null;const m=gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)).join(' ')+gl.getProgramInfoLog(p);console.warn('sea-gl',k,m);return null}gl.useProgram(p);for(const n of NAMES){const l=gl.getUniformLocation(p,n);if(l)gl.uniform1i(l,unit(n))}const l=gl.getUniformLocation(p,'uTH');if(l)gl.uniform1iv(l,LIT)}
  const use=k=>{gl.useProgram(pr[k].p);return pr[k]};
  const none=gl.createVertexArray(),vq=gl.createVertexArray(),vb=gl.createVertexArray(),vm=gl.createVertexArray(),bq=gl.createBuffer(),bb=gl.createBuffer(),bm=gl.createBuffer();
  for(const [v,b,n] of [[vq,bq,3],[vb,bb,3],[vm,bm,2]]){gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);for(let i=0;i<n;i++){gl.enableVertexAttribArray(i);if(v!==vm)gl.vertexAttribDivisor(i,1)}if(v===vb)for(let i=0;i<3;i++)gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16);if(v===vm)for(let i=0;i<2;i++)gl.vertexAttribPointer(i,4,gl.SHORT,false,16,i*8)}
  const WD=blades(D,wp);let most=0;for(const a of WD.values())for(let i=0;i<a.length;i+=BL)most=Math.max(most,a[i+7]);
  let w=0,h=0,fBed,fSurf,fRing,dep=null,net=-1,ringed=true,rel=[];const lit=[];
  const drop=()=>{rel.forEach(f=>gl.deleteFramebuffer(f));if(dep)gl.deleteRenderbuffer(dep)};
  function size(a,b){if(a===w&&b===h)return;w=a;h=b;cv.width=w;cv.height=h;drop();fBed=fbo(tex('uBed',gl.RGBA8,w,h));dep=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,dep);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,dep);fSurf=fbo(tex('uSurf',gl.RG8,w,h));fRing=fbo(tex('uRing',gl.RGBA16F,w,h));rel=[fBed,fSurf,fRing];ringed=true}
  const lampOne=([x,y,z,r])=>{const o=use('lamp'),[a,b]=wp(x,y,z);gl.uniform4f(loc(o,'uL'),x,y,z,r);gl.uniform2f(loc(o,'uC'),a,b);gl.uniform2f(loc(o,'uS'),D.W,D.H);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
  const onDer=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,fDer);gl.viewport(0,0,D.W,D.H);gl.bindVertexArray(none);gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE)};
  const lamp=l=>{lit.push(l);onDer();lampOne(l);gl.disable(gl.BLEND)};
  function tile(im,x,y){const a=Math.max(0,x-3),b=Math.max(0,y-3);gl.activeTexture(gl.TEXTURE0);gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,gl.RGBA,U,im);gl.enable(gl.SCISSOR_TEST);gl.scissor(a,b,im.width+6,im.height+6);gl.bindFramebuffer(gl.FRAMEBUFFER,fDer);gl.viewport(0,0,D.W,D.H);gl.bindVertexArray(none);const o=use('derive');gl.uniform2i(loc(o,'uW'),D.W,D.H);gl.drawArrays(gl.TRIANGLES,0,3);onDer();for(const l of lit){const [X,Y]=wp(l[0],l[1],l[2]),R=l[3]*SC+4;if(X+R>a&&Y+R>b&&X-R<a+im.width+6&&Y-R<b+im.height+6)lampOne(l)}gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);if(laid)lay(laid)}
  let laid=0;function lay(n){laid=n;if(!n)return;gl.bindFramebuffer(gl.FRAMEBUFFER,fMap);gl.viewport(0,0,D.W,D.H);gl.enable(gl.SCISSOR_TEST);gl.scissor(D.mos[0],D.mos[1],mosaic.width,mosaic.height);gl.colorMask(true,false,false,false);gl.bindVertexArray(none);const o=use('lay');gl.uniform2i(loc(o,'uO'),D.mos[0],D.mos[1]);gl.uniform1i(loc(o,'uN'),n);gl.drawArrays(gl.TRIANGLES,0,3);gl.colorMask(true,true,true,true);gl.disable(gl.SCISSOR_TEST)}
  // what each frame sends
  let Q=new Float32Array(10*512),qn=0,B=new Float32Array(12*1024);const M=new Int16Array(8*6000);
  const add=(a,b,c,d,e,f,g,i,j,k)=>{if((qn+1)*10>Q.length){const q=new Float32Array(Q.length*2);q.set(Q);Q=q}const o=qn++*10;Q[o]=a;Q[o+1]=b;Q[o+2]=c;Q[o+3]=d;Q[o+4]=e;Q[o+5]=f;Q[o+6]=g;Q[o+7]=i;Q[o+8]=j;Q[o+9]=k};
  const quads=(a,b)=>{if(b<=a)return;const o=a*40;gl.vertexAttribPointer(0,4,gl.FLOAT,false,40,o);gl.vertexAttribPointer(1,4,gl.FLOAT,false,40,o+16);gl.vertexAttribPointer(2,2,gl.FLOAT,false,40,o+32);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,b-a)};
  function render(st){
    if(gl.isContextLost())return;const vx=st.vx|0,vy=st.vy|0,t=st.t,n=st.night||0,S=D.spr,cy=t/P*TAU,lv=G.Drowned.levelOf;
    // 1. lists
    qn=0;const cast=(o,x,y,z,soft)=>{const s=S[o.k];add(Math.trunc(x),Math.trunc(y),s.w,s.h,o.ox,o.oy,0,0,z,soft)};
    for(const o of st.top)if(place(D,wp,o,vx,vy,w,h))cast(o,o.sx,o.sy,SURF,o.k==='leaf'?1:0);
    for(const o of st.swim)if(place(D,wp,o,vx,vy,w,h))cast(o,o.sx,o.sy,o.z,0);
    for(const o of st.items)place(D,wp,o,vx,vy,w,h);
    for(const o of st.air){place(D,wp,o,vx,vy,w,h);const [a,b]=wp(o.x+5,o.y-4,SURF);if(a-vx>-60&&a-vx<w+60&&b-vy>-60&&b-vy<h+60)cast(o,a-vx-S[o.k].w/2,b-vy-S[o.k].h/2,SURF,1)}
    const q1=qn;st.top.sort((a,b)=>(a.k==='leaf')===(b.k==='leaf')?b.y-a.y:a.k==='leaf'?-1:1);for(const o of st.top)if(o.on)add(o.sx,o.sy,S[o.k].w,S[o.k].h,o.ox,o.oy,0,0,o.y*SIN*SC,o.k==='leaf'?1:0);
    const q2=qn;for(const o of st.items)if(o.on)add(o.sx,o.sy,S[o.k].w,S[o.k].h,o.ox,o.oy,8,0,Math.round((o.z+12.25)*8)+6,Math.max(1,Math.min(6,Math.round(lv(SURF-o.z)*.7))));
    const q3=qn;st.swim.sort((a,b)=>a.z-b.z);for(const o of st.swim)if(o.on)add(o.sx,o.sy,S[o.k].w,S[o.k].h,o.ox,o.oy,(o.flash?1:0)|2|(o.k==='swim'?4:0),(o.z+12)*2|0,Math.round((o.z+12)*8),o.k==='swim'?(o.z>11?0:1):Math.max(1,Math.min(5,Math.round(lv(SURF-o.z)*.62))));
    const q4=qn;for(const o of st.air)if(o.on)add(o.sx,o.sy,S[o.k].w,S[o.k].h,o.ox,o.oy,0,0,0,0);
    const q5=qn;for(const r of st.rip){const [a,b]=wp(r.x,r.y,SURF),R=r.age*2.6*SC,A=(r.amp||1)*Math.max(0,1-r.age/(r.life||2.6));if(A>.05&&a-vx>-R-20&&a-vx<w+R+20&&b-vy>-R-20&&b-vy<h+R+20)add(a-vx,b-vy,R,A,0,0,0,0,0,0)}
    const q6=qn;let bn=0;
    for(let ky=(vy-10)>>7;ky<=(vy+h+40)>>7;ky++)for(let kx=(vx-20)>>7;kx<=(vx+w+20)>>7;kx++){const a=kx<0||ky<0?null:WD.get(kx+ky*64);if(!a)continue;for(let i=0;i<a.length;i+=BL){const X=a[i]-vx,Y=a[i+1]-vy;if(X<-24||Y<-13||X>w+24||Y>h+43)continue;if((bn+1)*12>B.length){const q=new Float32Array(B.length*2);q.set(B);B=q}const o=bn++*12;B[o]=X;B[o+1]=Y;for(let q=2;q<11;q++)B[o+q]=a[i+q];B[o+11]=st.lens?push(st.lens,a[i+11],a[i+12]):0}}
    const [m1,m2]=marks(D,wp,st,w,h,M);
    gl.bindBuffer(gl.ARRAY_BUFFER,bq);gl.bufferData(gl.ARRAY_BUFFER,Q,gl.STREAM_DRAW,0,Math.max(10,qn*10));if(bn){gl.bindBuffer(gl.ARRAY_BUFFER,bb);gl.bufferData(gl.ARRAY_BUFFER,B,gl.STREAM_DRAW,0,bn*12)}if(m2){gl.bindBuffer(gl.ARRAY_BUFFER,bm);gl.bufferData(gl.ARRAY_BUFFER,M,gl.STREAM_DRAW,0,m2*8)}gl.bindBuffer(gl.ARRAY_BUFFER,bq);
    // 2. the net of light, when it takes its next step
    const ct=Math.floor(((t/P*3)%1+1)%1*CT)%CT;if(ct!==net){net=ct;gl.bindFramebuffer(gl.FRAMEBUFFER,fNet);gl.viewport(0,0,CN,CN);gl.bindVertexArray(none);const o=use('net');gl.uniform2fv(loc(o,'uP'),cells(ct));gl.uniform1f(loc(o,'uT'),ct/CT*TAU);gl.drawArrays(gl.TRIANGLES,0,3)}
    // 3. shadows (red) and what floats (green)
    const quad=(k,gx,gy,f)=>{const o=use(k);gl.uniform2f(loc(o,'uS'),w,h);gl.uniform2f(loc(o,'uGrow'),gx,gy);gl.uniform1f(loc(o,'uFlip'),f);gl.uniform2i(loc(o,'uV'),vx,vy);return o};
    gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.bindFramebuffer(gl.FRAMEBUFFER,fSurf);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindVertexArray(vq);
    if(q1){quad('shadow',21,25,1);gl.colorMask(true,false,false,false);quads(0,q1)}if(q2>q1){const o=quad('top',0,0,1);gl.uniform1f(loc(o,'uH'),D.H);gl.colorMask(false,true,false,false);quads(q1,q2)}gl.colorMask(true,true,true,true);
    // 4. rings
    if(q6>q5||ringed){gl.bindFramebuffer(gl.FRAMEBUFFER,fRing);gl.clear(gl.COLOR_BUFFER_BIT);if(q6>q5){const o=use('ring');gl.uniform2f(loc(o,'uS'),w,h);gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE);quads(q5,q6);gl.disable(gl.BLEND)}ringed=q6>q5}
    // 5. the bed, its weeds, who swims there
    gl.bindFramebuffer(gl.FRAMEBUFFER,fBed);gl.clear(gl.DEPTH_BUFFER_BIT);gl.bindVertexArray(none);let o=use('bed');gl.uniform2i(loc(o,'uV'),vx,vy);gl.uniform1i(loc(o,'uDim'),n>.5?46:0);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);
    if(bn){o=use('weed');gl.uniform2i(loc(o,'uV'),vx,vy);gl.uniform2f(loc(o,'uS'),w,h);gl.uniform2f(loc(o,'uC'),cy*3%TAU,cy*2%TAU);gl.bindVertexArray(vb);gl.drawArraysInstanced(gl.POINTS,0,2*(most+1),bn)}
    if(q4>q2){gl.bindVertexArray(vq);quad('body',0,0,1);quads(q2,q3);gl.depthMask(false);quads(q3,q4);gl.depthMask(true)}gl.disable(gl.DEPTH_TEST);
    // 6. through the surface, to the screen
    gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindVertexArray(none);o=use('sea');gl.uniform2i(loc(o,'uV'),vx,vy);gl.uniform2i(loc(o,'uS'),w,h);gl.uniform1i(loc(o,'uS1'),((Math.floor(t/P*RN)%RN)+RN)%RN);gl.uniform2f(loc(o,'uFm'),cy*4%TAU,cy*3%TAU);gl.uniform1f(loc(o,'uN'),n);gl.uniform1i(loc(o,'uRg'),ringed?1:0);
    if(st.lens){const [a,b]=wp(st.lens.x,st.lens.y,st.lens.z);gl.uniform4f(loc(o,'uLens'),a,b,st.lens.r*SC,st.lens.cut)}else gl.uniform4f(loc(o,'uLens'),0,0,0,0);
    let ln=0;for(const q of st.lights){const [a,b]=wp(q.x,q.y,q.z??SURF);if(ln<2&&a>vx-90&&a<vx+w+90&&b>vy-90&&b<vy+h+90)gl.uniform3f(loc(o,'uLi['+ln+++']'),a,b,q.r)}gl.uniform1i(loc(o,'uLN'),ln);gl.drawArrays(gl.TRIANGLES,0,3);
    const dots=(a,b)=>{if(b<=a)return;o=use('mark');gl.uniform2i(loc(o,'uV'),vx,vy);gl.uniform2f(loc(o,'uS'),w,h);gl.bindVertexArray(vm);gl.drawArrays(gl.POINTS,a,b-a)};
    dots(0,m1);if(q5>q4){gl.bindVertexArray(vq);o=quad('air',0,0,-1);gl.uniform1f(loc(o,'uH'),h);gl.uniform1i(loc(o,'uK'),n>.5?1:0);quads(q4,q5)}dots(m1,m2)}
  function chart(cw,ch){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,cw,ch);const f=fbo(t),o=use('chart'),a=new Uint8Array(cw*ch*4),r=new Uint8Array(cw*ch);gl.viewport(0,0,cw,ch);gl.bindVertexArray(none);gl.uniform1f(loc(o,'uK'),D.W/cw);gl.uniform2i(loc(o,'uW'),D.W,D.H);gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,0,cw,ch,gl.RGBA,U,a);for(let i=0;i<r.length;i++)r[i]=a[i*4];gl.deleteFramebuffer(f);gl.deleteTexture(t);return r}
  return{kind:'gl',gl,size,render,lamp,lay,tile,chart}};
})(window);
