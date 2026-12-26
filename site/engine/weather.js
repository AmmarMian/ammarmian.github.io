/* The weather over the tower is the weather over Annecy, as Open-Meteo has it (open-meteo.com, CC BY 4.0). The question holds the place and nothing else.
   It is asked again every twenty minutes at most, and what changes, changes slowly. Without an answer the sky makes up its own, one for every four hours.
   To look at one kind: add ?sky=rain, storm, snow, wind, fog, cloud or clear to the address. */
(()=>{
const URL_='https://api.open-meteo.com/v1/forecast?latitude=45.9&longitude=6.13&current=weather_code,cloud_cover,wind_speed_10m,wind_gusts_10m',AGE=12e5,cl=(a,b,v)=>Math.max(a,Math.min(b,v));
const KIND={clear:{},cloud:{cloud:.8},fog:{cloud:.7,fog:.8,wind:.05},rain:{cloud:.9,rain:.5,wind:.3},storm:{cloud:1,rain:.95,wind:.95},snow:{cloud:.75,snow:.65,cover:.85,wind:.15},wind:{cloud:.25,wind:1}};
const full=o=>({rain:0,snow:0,wind:.2,fog:0,cloud:0,cover:0,...o});
const read=c=>{const k=c.weather_code,snow=k>=71&&k<=77||k===85||k===86,wet=k>=51&&k<=67||k>=80&&k<=82||k>=95,hard=[0,.35,.6,.95],n=cl(1,3,k>=95?3:k>=80?k%80%5+1:k%10>5?(k%10===7?3:1):Math.ceil((k%10+1)/2)),fog=k===45||k===48;
 return{is:snow?'snow':k>=95?'a storm':wet?(k<60?'drizzle':'rain'):fog?'fog':c.wind_gusts_10m>45?'wind':c.cloud_cover>70?'clouds':c.cloud_cover>30?'some clouds':'a clear sky',to:full({rain:wet?hard[n]*(k<60?.5:1):0,snow:snow?hard[n]:0,cover:snow?.55+n*.12:0,wind:cl(.05,1,Math.max(c.wind_speed_10m/38,c.wind_gusts_10m/65)),fog:fog?.8:0,cloud:cl(0,1,c.cloud_cover/100*(wet||snow?1:.75))})}};
/* no answer: a sky for the season, the same for everybody for four hours */
const dream=()=>{const n=Math.floor(Date.now()/144e5),h=Math.abs(Math.sin(n*12.9898)*43758.5453)%1,m=new Date().getMonth(),cold=m===11||m<2;return{to:full(KIND[h<.45?'clear':h<.65?'cloud':h<.77?'wind':h<.93?(cold?'snow':'rain'):'fog'])}};
window.Weather=class{
 /* a sky chosen by hand; 'annecy' goes back to the real one */
 choose(n){const f=KIND[n]?{to:full(KIND[n])}:null;if(!f&&!this.fix)return;this.fix=f;this.at=0;this.next=0}
 constructor(say){this.say=say;this.to=null;this.at=0;this.next=0;const q=new URLSearchParams(location.search).get('sky');this.fix=KIND[q]?{to:full(KIND[q])}:null}
 set(w){if(!w)return;this.to=w.to;this.say?.(w.is)}
 async ask(){if(this.fix)return this.set(this.fix);let o=null;try{o=JSON.parse(localStorage.getItem('tower-sky'))}catch(e){}if(o&&Date.now()-o.t<AGE)return this.set(read(o.c));
  try{const r=await fetch(URL_,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout?.(6000)});if(!r.ok)throw 0;const q=(await r.json()).current,c={};for(const k of['weather_code','cloud_cover','wind_speed_10m','wind_gusts_10m'])c[k]=Number.isFinite(q?.[k])?q[k]:NaN;if(Object.values(c).some(Number.isNaN))throw 0;try{localStorage.setItem('tower-sky',JSON.stringify({t:Date.now(),c}))}catch(e){}this.set(read(c))}catch(e){this.set(dream())}}
 /* at every step: a little nearer to what it should be. The first time in a few seconds, later in about a minute; lying snow takes longer */
 tick(dt,x,still){const n=performance.now();if(n>this.next){this.next=n+AGE;this.ask()}if(this.to){if(!this.at)this.at=n;const v=still?1:n-this.at<9000?dt*.6:dt*.05;for(const k in this.to){const d=this.to[k]-x[k];x[k]=Math.abs(d)<.003?this.to[k]:x[k]+d*Math.min(1,k==='cover'&&v<.03?v*.4:v)}}if(!still)x.blown+=dt*x.wind*62}
}})();
