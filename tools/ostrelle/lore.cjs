/* All the text of the game in one readable list: node tools/ostrelle/lore.cjs > tools/ostrelle/lore.md */
const fs=require('fs'),D=__dirname+'/../../site/ostrelle/',W=fs.readFileSync(D+'words.js','utf8'),G=fs.readFileSync(D+'game.js','utf8'),H=fs.readFileSync(D+'index.html','utf8');
const {T0,PLACES,READ,FOLK}=new Function(W+';return {T0,PLACES,READ,FOLK}')(),o=[],p=(...a)=>o.push(...a,'');
p('# What Ostrelle Left Below: all the text','Made from the game by `tools/ostrelle/lore.cjs`. Change the words in `site/ostrelle/words.js`.');
p('## What is true',W.slice(W.indexOf('What is true'),W.indexOf('*/')).replace(/\s+/g,' ').replace('What is true, for whoever adds to it: ','').trim().replace(/^./,c=>c.toUpperCase()));
p('## The opening',H.match(/<h1>.*?<\/h1><p>(.*?)<\/p>/)[1]);
p('## Places, and what lies there');for(const P of PLACES){p('### '+P.name,P.line);p(P.has.map(k=>`- **${T0[k][0]}**: ${T0[k][1]}`).join('\n'))}
p('## People met');for(const f of FOLK){p('### '+f.name);const src=f.lines.map(l=>[...l.toString().matchAll(/'((?:[^'\\]|\\.)*)'/g)].map(m=>m[1]).filter(s=>s.includes(' ')));p(src.map((v,i)=>v.length>1?`${i+1}. One of these, by what has been found:\n${v.map(s=>'   - '+s).join('\n')}`:`${i+1}. ${v[0]}`).join('\n'))}
p('## What can be read');for(const k in READ){p('### '+READ[k][0]);READ[k].slice(1).forEach((q,i)=>p(`*Page ${i+1}*`,'',q.join('\n\n')))}
p('## Messages');const seen=new Set;for(const l of G.split('\n'))if(/hint\(|card\(|x\.push\(/.test(l))for(const m of l.matchAll(/'((?:[^'\\]|\\.)*)'|`([^`]*)`/g)){const s=(m[1]??m[2]);if(/^[A-Z$].* .*[.\w}]$/.test(s)&&s.length>14)seen.add(s)}
p([...seen].map(s=>'- '+s).join('\n'));console.log(o.join('\n').replace(/\$\{P\.name[^}]*\}/g,'(place)').replace(/\$\{name\?.*?chose'\}/g,'(place)').replace(/\$\{[^}]*\}/g,'(number)').replace(/\n{3,}/g,'\n\n').trim());
