/* What the old computer on the lawn can change: how the scene is drawn, and what goes on in it. Kept on this device only.
   new Desk(form,{T,sky,anime,stats}) ; .v holds the choices, .on(name,f) is told when one changes */
(()=>{
const DEF={detail:'auto',rate:'30',blur:3,px:'1',sky:'annecy',speed:'1',life:'1',flies:'64'},KEY='tower-set';
window.Desk=class{
 constructor(form){this.f=form;this.v={...DEF};this.l={};try{const s=JSON.parse(localStorage.getItem(KEY));/* once every choice was kept, touched or not: an untouched blur was 4 then */if(s&&'rate'in s&&'flies'in s&&s.blur===4&&!s.only)delete s.blur;for(const k in DEF)if(s&&typeof s[k]===typeof DEF[k])this.v[k]=s[k]}catch(e){}
  for(const k in DEF)if(!this.fits(k,this.v[k]))this.v[k]=DEF[k];this.show();
  form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('input',e=>{const n=e.target.name;if(!(n in DEF))return;this.v[n]=e.target.type==='range'?+e.target.value:e.target.value;this.say(n);this.keep()});
  form.querySelector('[data-reset]').onclick=()=>{this.v={...DEF};this.show();for(const k in DEF)this.say(k);try{localStorage.removeItem(KEY)}catch(e){}}}
 fits(k,v){return typeof v==='number'?v>=0&&v<=9:[...this.f.elements].some(e=>e.name===k&&e.value===v)}
 show(){for(const e of this.f.elements)if(e.name in DEF)if(e.type==='range')e.value=this.v[e.name];else e.checked=e.value===this.v[e.name]}
 keep(){try{const o={only:1};for(const k in DEF)if(this.v[k]!==DEF[k])o[k]=this.v[k];localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
 on(k,f){this.l[k]=f;f(this.v[k])}
 say(k){this.l[k]?.(this.v[k])}
}})();
