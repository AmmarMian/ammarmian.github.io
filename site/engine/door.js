/* The tower door. Behind it are seven places; the words of the page stay where they are and only the picture changes.
   new TowerDoor(host,{base,door,fx}) : host is an empty positioned element, door() gives the door in css px, fx() where the
   middle of a place should sit (0..1). open('moon'), close(). Loads a place only when somebody goes there. */
(()=>{
const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,H=270;
const img={};const get=u=>img[u]=img[u]||(async()=>{const i=new Image;i.src=u;await i.decode();return i})();
/* a painted place: layers far to near, each a strip of frames, moved by its share of the camera */
class Place{
 constructor(def,base){this.d=def;this.base=base;this.t=Math.random()*20;this.pan=0;this.fx=.69}
 async load(){this.im=await Promise.all(this.d.layers.map(l=>get(this.base+l.f+'.png')));return this}
 fit(cv){const d=Math.min(3,devicePixelRatio||1),w=cv.parentNode.clientWidth*d,h=cv.parentNode.clientHeight*d,z=Math.max(1,Math.ceil(h/H-.02),Math.ceil(w/(this.d.layers.some(l=>!l.rep&&l.w>=640)?640:760)));this.cv=cv;this.z=z/d;cv.width=Math.max(1,Math.ceil(w/z));cv.height=Math.max(1,Math.min(H,Math.ceil(h/z)));cv.style.height=cv.height*z/d+'px';cv.style.width=cv.width*z/d+'px';this.g=cv.getContext('2d')}
 step(dt){this.t+=dt}
 /* rows are kept from the ground up: a low window loses sky, not feet */
 draw(){const g=this.g,w=this.cv.width,h=this.cv.height,t=this.t,F=this.d.focus||400,oy=Math.min(0,(h-H)*(h<200?.8:1))|0;let L=F-w*this.fx;const fixed=this.d.layers.some(l=>!l.rep&&l.w>=640);if(fixed)L=Math.min(640-w,L);L=Math.max(0,Math.round(L));const pan=fixed?Math.max(-L,Math.min(640-w-L,this.pan)):this.pan;this.L=L;this.oy=oy;g.clearRect(0,0,w,h);
  this.d.layers.forEach((l,i)=>{const f=l.n>1?Math.floor(t*l.fps)%l.n:0;let x=l.x-L-Math.round(pan*l.s),y=l.y+oy;if(l.go){const p=(t/l.go[2])%1;x+=Math.round(l.go[0]+(l.go[1]-l.go[0])*p);if(l.vy)y+=Math.round(Math.abs(l.go[1]-l.go[0])*p*l.vy)-120}if(l.bob)y+=Math.round(Math.sin(t*.9)*l.bob);
   const sx=l.hz?f*l.w:0,sy=l.hz?0:f*l.h,im=this.im[i];if(l.rep){x=((x%l.w)+l.w)%l.w-l.w;for(;x<w;x+=l.w)g.drawImage(im,sx,sy,l.w,l.h,x,y,l.w,l.h)}else if(x<w&&x+l.w>0){if(l.flip){g.save();g.translate(x+l.w,y);g.scale(-1,1);g.drawImage(im,sx,sy,l.w,l.h,0,0,l.w,l.h);g.restore()}else g.drawImage(im,sx,sy,l.w,l.h,x,y,l.w,l.h)}})}}
/* the abandoned city is the sunken one, with the fox rowing over it */
class City{constructor(base,night){this.base=base;this.night=night}
 async load(){if(!window.Sunken)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=this.base+'sunken/row.js';s.onload=ok;s.onerror=no;document.head.append(s)});this.trip=await Sunken.open(this.base+'sunken/');return this}
 fit(cv){this.cv=cv;cv.style.width=cv.style.height='100%';const p=innerWidth>1900?3:2;this.trip.fx=this.fx;this.trip.fy=.5;this.trip.fit(cv,p);this.g=cv.getContext('2d')}
 step(dt){if(this.night)this.trip.night=this.night();this.trip.step(dt)}draw(){this.trip.draw(1)}touch(x,y){this.trip.touch(x,y)}}
/* the opening has the outline of the tower's own doorway; its edge breaks into an ordered dither */
const mk=document.createElement('canvas'),mg=mk.getContext('2d');let md;
function cut(cv,cx,cy,r){const w=cv.width,h=cv.height;if(mk.width!==w||mk.height!==h||!md){mk.width=w;mk.height=h;md=mg.createImageData(w,h)}const a=new Uint32Array(md.data.buffer);for(let y=0,i=0;y<h;y++){const dy=y-cy;for(let x=0;x<w;x++,i++){const dx=x-cx,q=dy<0?Math.sqrt(dx*dx+dy*dy):Math.max(Math.abs(dx),dy*.62);a[i]=q<r*(1-.3*B[(y&3)*4+(x&3)])?0xff000000:0}}mg.putImageData(md,0,0);const g=cv.getContext('2d');g.globalCompositeOperation='destination-in';g.drawImage(mk,0,0);g.globalCompositeOperation='source-over'}
class TowerDoor{
 constructor(host,o){this.host=host;this.o=o;this.on=[];this.key='';this.want='';this.m=0;this.pan=0;host.hidden=true;addEventListener('pointermove',e=>{this.m=(e.clientX/innerWidth-.5)*26},{passive:true});addEventListener('resize',()=>this.fit());this.loop=this.loop.bind(this)}
 fit(){for(const p of this.on){p.s.fx=this.o.fx?this.o.fx():.69;p.s.fit(p.cv);p.s.draw();p.dirty=1}}
 async open(key){this.want=key;const s=key==='city'?new City(this.o.base,this.o.night):new Place(WORLDS[key],this.o.base+'worlds/');await s.load();if(this.want!==key)return false;
  this.host.hidden=false;const cv=document.createElement('canvas');this.host.append(cv);const p={s,cv,r:0,dir:1};this.on.push(p);p.s.fx=this.o.fx?this.o.fx():.69;s.fit(cv);p.at=this.o.door();if(this.o.still||still())p.r=1;this.key=key;this.run();return true}
 close(){this.want='';this.key='';const p=this.on.at(-1);while(this.on.length>1)this.on.shift().cv.remove();if(p){p.dir=-1;p.at=this.o.door();if(still())p.r=0;this.run()}}
 touch(x,y){const p=this.on.at(-1);if(p&&p.s.touch)p.s.touch(x,y)}
 get full(){return this.on.length>0&&this.on[0].r>=1}
 run(){if(!this.go){this.go=1;this.last=0;requestAnimationFrame(this.loop)}}
 loop(now){if(!this.on.length){this.go=0;this.host.hidden=true;return}requestAnimationFrame(this.loop);if(document.hidden)return;const top=this.on.at(-1),moving=top.r<1||top.dir<0,q=still();if(now-this.last<(moving?30:q?1500:80))return;const dt=this.last?Math.min(.12,(now-this.last)/1000):.03;this.last=now;this.pan+=((q?0:this.m)-this.pan)*Math.min(1,dt*3);
  top.r=Math.max(0,Math.min(1,top.r+top.dir*dt/(top.dir>0?1.25:.7)));if(top.dir<0&&top.r<=0){top.cv.remove();this.on.pop();return}if(top.r>=1)while(this.on.length>1)this.on.shift().cv.remove();
  for(const p of this.on){p.s.pan=this.pan;if(!q)p.s.step(dt);p.s.draw();if(p===top&&p.r<1){const k=p.cv.width/p.cv.clientWidth,[x,y]=p.at,cx=x*k,cy=y*k,R=Math.hypot(Math.max(cx,p.cv.width-cx),Math.max(cy,p.cv.height-cy))*1.5,e=p.r*p.r*(3-2*p.r);cut(p.cv,cx,cy,4+R*e*e)}}}
}
/* a list of buttons [data-world]; pressing the open one, or "Back to the tower", closes the door */
TowerDoor.list=(door,box)=>{const bs=[...box.querySelectorAll('[data-world]')],show=()=>bs.forEach(b=>{b.dataset.world?b.setAttribute('aria-pressed',b.dataset.world===door.want):b.hidden=!door.want});bs.forEach(b=>b.onclick=async()=>{const k=b.dataset.world;if(!k||k===door.want)door.close();else{const p=door.open(k);show();b.setAttribute('aria-busy','true');try{await p}catch(e){console.error(e);door.want='';}b.removeAttribute('aria-busy')}show()});show();return show};
TowerDoor.Place=Place;window.TowerDoor=TowerDoor})();
