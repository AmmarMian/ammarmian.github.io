/* The bag, and the menu of every fight. Things found stay; plants are used up. Kept between fights in this browser.
   Nothing here says when a thing is useful: what it is, and no more. The fight itself has to make him think of it. */
const Bag=(()=>{
const C={k:'#16101c',w:'#fff6dc',g:'#f6b73c',o:'#e86518',r:'#d8402f',b:'#2f6f96',c:'#8fe6f2',n:'#3f7d45',l:'#9ccf5a',p:'#7a4fb0',m:'#ec92a6',s:'#b9c4d6',d:'#7d4a2a',y:'#ffe08a',e:'#b98250'};
const I={
cut:'..........kk/.........ksk/........kswk/.......kswk/......kswk/.....kswk/.kk.kswk/.kgkswk/..kgkk/.kdkgk/kdk.kk/kk',
lunge:'/./kk/kgk.....kk/kgkkkkkksk/dgksssssswkk/dgkwwwwwwwwk/dgksssssswkk/kgkkkkkksk/kgk.....kk/kk',
guard:'.kkkkkkkkkk/.kgggggggwk/.kgbbwwbbgk/.kgbbwwbbgk/.kgwwwwwwgk/.kgwwwwwwgk/.kgbbwwbbgk/..kgbwwbgk/..kgbwwbgk/...kgbbgk/....kggk/.....kk',
rest:'/.kkk..kkk/krrrkkrrrk/krwrrrrrrrk/krwrrrrrrrk/krrrrrrrrrk/.krrrrrrrk/..krrrrrk/...krrrk/....krk/.....k',
bag:'....kkkk/...kg..gk/...kgkkgk/..kkggggkk/..kddddddk/.kdeedddddk/kdeeddddddk/kdedddgdddk/kdedddgdddk/kddddddddddk/.kddddddddk/..kkkkkkkk',
pull:'....kkkk/....k..k/....kkkk/.....ksk/.....ksk/.....ksk/.....ksk/kk...ksk/ksk..ksk/kssk.ksk/.kwssswk/..kkkkk',
leave:'/....kk/...kwk/..kwwk/.kwwwkkkkkk/kwwwwwwwwwwk/kwwwwwwwwwwk/.kwwwkkkkkk/..kwwk/...kwk/....kk',
lamp:'....kkkk/...k....k/..kkkkkkkk/..kggggggk/..kyyyyyyk/.koywwwwyok/.koywwwwyok/.koyywwyyok/..kyyyyyyk/..kggggggk/..kkkkkkkk',
mirror:'...kkkkk/..kgggggk/.kgswwssgk/kgswwsssbgk/kgswsssbbgk/kgsssssbbgk/.kgsssbbgk/..kgggggk/...kkgkk/....kgk/....kgk/....kkk',
jar:'...kkkkkk/...kccwck/....kggk/...kbbbbk/..kbcbbbbk/.kbccbbbbbk/.kbcbbbbbbk/.kggggggggk/.kbbbbbbbbk/..kbbbbbbk/...kkkkkk',
bell:'.....kk/....kggk/....kggk/...kyggok/...kyggok/..kyygggok/..kyygggok/..kyygggok/.kyygggggok/.kkkkkkkkkk/.....kgk/.....kk',
persimmon:'....knk.kk/..kknnknnk/.knnlnnnk/.kkoonnook/kooyooooook/koyyooooook/koyoooooook/kooooooorok/koooooorrok/.koooorrok/..kkkkkkk',
ginger:'......kkk/.kk..keek/keekkeyek/keyeeeeek/.keeyeeekkk/..keeeeeeeek/..keyeeekkek/.keeeeek..k/keyeekeek/keeek.keek/.kkk...kk',
poppy:'..kkk.kkk/.krrrkrrrk/krrmrrrrrrk/krmrrkkrrrk/krrrkykkrrk/.krrrkkrrk/..krrrrrk/...kknkk/.....nk.kk/.kkk.nkkllk/.kllknnlkk/..kkkkn',
willow:'.....k/....klk.kk/.kk.klkkllk/kllkklkllk/.kllklklk/..kllnlk/.kkknnkkk/klllndlllk/.kkknnkkk/...kddk/...kddk/....kk',
wrack:'..k....kk/.knk..knlk/.knlkknlk/..knnknk.kk/..kcwknkknlk/..kcckknnlk/...kknnnkk/.kk.knnk/kcwkknk/kcckknnk/.kk..knk/.....kk'};
const KEYS={lamp:['Lantern','Still lit, after worse wind than this.'],mirror:['Mirror','Old bronze. Light does not stay in it.'],jar:['Cold flask','Filled under the island. Still cold.'],bell:['Bell','Rung at the door, when the dog would not stop barking.']};
const PLANTS={persimmon:['Persimmon','Sweet, and soft with cold. Three hearts.'],ginger:['Ginger','It burns all the way down. His next two turns come fast.'],poppy:['Poppy','Its smoke is heavy. The other moves half as fast for a while.'],willow:['Willow bark','Bitter. The next blow will not be felt.'],wrack:['Bladder wrack','The beads are full of air. Gives back a whole breath under water.']};
/* the journey keeps its own bag, apart from the trials */const KEY=(window.PLAY=/i-journey/.test(location.pathname)?'ostrelle-journey':'ostrelle-battle')+'-bag';let B;const fresh=()=>({keys:['lamp'],n:{persimmon:1,willow:1},got:[]});try{B=JSON.parse(localStorage.getItem(KEY))}catch{}if(!B||!B.n)B=fresh();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(B))}catch{}},name=k=>(KEYS[k]||PLANTS[k]||[k])[0],about=k=>(KEYS[k]||PLANTS[k]||['',''])[1];
const icon=(k,s=1)=>{const c=document.createElement('canvas');c.width=c.height=12*s;const g=c.getContext('2d');(I[k]||I.bag).split('/').forEach((r,y)=>[...r].forEach((q,x)=>{if(C[q]){g.fillStyle=C[q];g.fillRect(x*s,y*s,s,s)}}));return c};
const st=document.createElement('style');st.textContent=`@font-face{font-family:"Jersey 10";src:url(jersey-10-latin.woff2) format("woff2")}
.pxm button.pxb{all:unset;box-sizing:border-box;cursor:pointer;position:relative;display:flex;align-items:center;gap:12px;min-height:44px;padding:3px 14px 3px 0;font:400 40px/1 "Jersey 10",monospace;letter-spacing:.02em;color:#e9dfc8;text-shadow:2px 0 #16101c,-2px 0 #16101c,0 2px #16101c,0 -2px #16101c,2px 2px #16101c,-2px 2px #16101c,2px -2px #16101c,-2px -2px #16101c,0 5px #16101c;opacity:1;transition:none;transform:none}
.pxm button.pxb canvas{width:36px;height:36px;image-rendering:pixelated;flex:none}.pxm button.pxb small{display:inline;font:inherit;color:#ffd27a;margin-left:2px}
.pxm button.pxb.on{color:#ffe08a;transform:translateX(12px)}.pxm button.pxb.on canvas{animation:pxhop .5s steps(2) infinite}.pxm button.pxb::before{display:none!important}@keyframes pxglint{0%,100%{opacity:0;transform:scale(.3)}50%{opacity:1;transform:scale(1)}}.stir .pxm button.pxb[data-k=bag]::after{content:"";position:absolute;left:20px;top:10px;width:9px;height:9px;background:#fff3c4;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);filter:drop-shadow(0 0 3px #ffd27a);animation:pxglint .85s ease-in-out both}@keyframes pxhop{50%{transform:translateY(-4px)}}
@media(max-height:560px){.pxm button.pxb{font-size:30px;min-height:34px;padding-block:0}.pxm button.pxb canvas{width:24px;height:24px}}@media(prefers-reduced-motion:reduce){.pxm button.pxb.on canvas{animation:none}}
.tally{display:flex;gap:5px;justify-content:center;align-items:center;height:20px}.tally u{display:block;width:4px;height:18px;background:#ffb06a;transform:rotate(14deg);box-shadow:0 0 4px #000;text-decoration:none}.tally em{font:700 32px/20px Cormorant,serif;color:#ffb06a;text-shadow:0 0 4px #000,0 0 8px #000}
body .bline{top:max(14px,env(safe-area-inset-top));left:50%;right:auto;bottom:auto;width:min(680px,80vw);height:84px;transform:translateX(-50%)}.bline .rule{top:57px}.bline .rule.red::after{display:none}.bline .cue{display:none}
.bline .who.me,.bline .who.it{top:0;bottom:auto;height:58px;font:500 25px/1 Cormorant,serif;color:#faf7ec}.bline .who::before{display:none}.bline .who span,.bline .who.there span{position:absolute;bottom:26px;left:0;font-size:25px}.bline .who canvas{position:absolute;left:0;bottom:-19px;width:40px;height:40px;transform:translateX(-50%);image-rendering:pixelated}.bline .who.it canvas{width:44px;height:44px;bottom:-21px;border-radius:50%;box-shadow:0 0 0 2px #16101c}.bline .who.it.hot canvas{box-shadow:0 0 0 2px #ff7a5c,0 0 14px #ff7a5c}.bline .tally{position:absolute;left:0;top:84px}
body .bsay{top:calc(max(14px,env(safe-area-inset-top)) + 134px);left:8vw!important;right:8vw!important}
.pxm.many button.pxb{font-size:32px;min-height:40px;padding-block:1px}.pxm.many button.pxb canvas{width:24px;height:24px}.gift{position:fixed;left:50%;top:40%;z-index:5;display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none;font:400 40px/1 "Jersey 10",monospace;color:#ffe08a;text-shadow:2px 0 #16101c,-2px 0 #16101c,0 2px #16101c,0 -2px #16101c,0 5px #16101c;transform:translate(-50%,-50%);animation:giftup .7s cubic-bezier(.2,1.5,.4,1) both}.gift p{margin:0;width:min(460px,84vw);text-align:center;font:500 24px/1.25 Cormorant,serif;color:#faf7ec;text-shadow:0 1px 3px #000,0 0 12px #000}.gift canvas{width:96px;height:96px;image-rendering:pixelated;filter:drop-shadow(0 0 18px #ffc45a)}@keyframes giftup{from{transform:translate(-50%,10%) scale(.3);opacity:0}}`;document.head.append(st);
return{KEYS,PLANTS,icon,name,about,keep:()=>JSON.stringify(B),back(s){B=JSON.parse(s);save()},
  has:k=>k in KEYS?B.keys.includes(k):(B.n[k]||0)>0,count:k=>B.n[k]||0,
  add(k,n=1){if(k in KEYS){if(!B.keys.includes(k))B.keys.push(k)}else B.n[k]=(B.n[k]||0)+n;save()},
  take(k){if(!(k in PLANTS))return;B.n[k]=Math.max(0,(B.n[k]||0)-1);save()},
  got:i=>B.got.includes(i),mark(i){B.got.push(i);save()},
  reset(){B=fresh();save()},
  /* for trying the last fight by itself: everything the journey would have given */
  trial(){for(const k in KEYS)this.add(k);for(const k in PLANTS)if(k!=='wrack')B.n[k]=Math.max(B.n[k]||0,k==='persimmon'?2:1);save()},
  get left(){return[...B.keys,...Object.keys(PLANTS).filter(k=>B.n[k]>0)]},
  /* rows for the menu: things, then plants, then back */
  rows(no=[]){return[...this.left.filter(k=>!no.includes(k)).map(k=>[k,name(k),about(k)]),['back','Back','']]},
  /* something in the bag catches the light */
  stir(on){if(on!==this.on_){this.on_=on;document.body.classList.toggle('stir',on)}},
  label(b,k,n){b.className='pxb';b.dataset.k=k;b.textContent='';b.append(icon(k==='back'?'leave':k));const s=document.createElement('span');s.textContent=n;b.append(s);if(k in PLANTS){const q=document.createElement('small');q.textContent='×'+(B.n[k]||0);b.append(q)}if(b.parentNode){b.parentNode.classList.add('pxm');b.parentNode.classList.toggle('many',b.parentNode.children.length>6&&innerWidth<700)}},
  tally(e,n,hid){const v=hid?'?':String(n);if(e.v===v)return;e.v=v;e.className='tally';e.textContent='';if(hid){const q=document.createElement('em');q.textContent='?';e.append(q)}else for(let i=0;i<n;i++)e.append(document.createElement('u'))},
  /* a thing given, shown large for a moment */
  gift(k){const d=document.createElement('div');d.className='gift';d.append(icon(k));const s=document.createElement('span');s.textContent=name(k);d.append(s);const e=document.createElement('p');e.textContent=about(k);d.append(e);document.body.append(d);return()=>d.remove()}}})();
