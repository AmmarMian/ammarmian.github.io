/* Leader lines, as in a plate of a science book: from the end of a line of text to the thing it names, ending in a small circle.
   new Leaders(svg).draw([{el,to:[x,y],side:'right'|'left',k:0..1}]) : el = text element, k = how much of the line is drawn. */
window.Leaders=class{
 constructor(svg){this.s=svg;this.p=[]}
 /* where the text itself ends, not its box */
 end(el,side){const r=document.createRange();r.selectNodeContents(el);const L=[...r.getClientRects()].filter(q=>q.width>2);if(!L.length)return null;const q=side==='left'?L[0]:L.filter(a=>Math.abs(a.bottom-L[0].bottom)<L[0].height*.7).reduce((a,b)=>b.right>a.right?b:a);return side==='left'?[(el.classList.contains('i')?el.getBoundingClientRect().left:q.left)-12,q.top+q.height*.55]:side==='up'?[Math.min(q.left+q.width*.5,q.left+60),q.top-2]:side==='down'?[q.left+q.width*.5,q.bottom+4]:[q.right+12,q.top+q.height*.55]}
 draw(list){while(this.p.length<list.length){const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML='<path class="h"/><path class="l"/><circle class="a" r="4.5"/>';this.s.append(g);this.p.push(g)}
  this.p.forEach((g,i)=>{const o=list[i],a=o&&o.k>0&&(o.from||this.end(o.el,o.side));if(!a){g.style.display='none';return}g.style.display='';const[x,y]=a,[X,Y]=o.to;let mx;if(o.side==='up'||o.side==='down')mx=x;else{const d=Math.abs(X-x),run=Math.max(14,d-Math.max(26,Math.min(d*.6,Math.abs(Y-y)*.9)));mx=x+Math.sign(X-x)*Math.min(run,d)}const l1=Math.abs(mx-x),dx=X-mx,dy=Y-y,l2=Math.hypot(dx,dy)||1,T=l1+l2,t=T*o.k,ux=dx/l2,uy=dy/l2,q=Math.max(0,t-l1),ex=t<l1?x+Math.sign(mx-x)*t:mx+ux*q,ey=t<l1?y:y+uy*q,vx=t<l1?Math.sign(mx-x):ux,vy=t<l1?0:uy;
   const d=`M${x} ${y}${t>=l1?`L${mx} ${y}`:''}L${ex-vx*4.5} ${ey-vy*4.5}`;g.children[0].setAttribute('d',d);g.children[1].setAttribute('d',d);g.children[2].setAttribute('cx',ex);g.children[2].setAttribute('cy',ey)})}
};
