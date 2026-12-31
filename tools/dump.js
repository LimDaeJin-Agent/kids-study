// 검수용: 단원 내용을 글로 펼쳐 본다. node tools/dump.js <파일> [quiz|book]
const path=require('path');globalThis.window=globalThis;require('../www/common/visual.js');globalThis.UNITS=[];
const F=V.f;for(const k of Object.keys(V)){if(typeof V[k]!=='function'||['box','passage','table','fig','f','dialog','row'].includes(k))continue;V[k]=(...a)=>`«${k} ${a.map(x=>JSON.stringify(x)).join(',').replace(/</g,'＜')}»`;}
V.f=(n,d,w)=>`[${w?w+'와':''}${n}/${d}]`;V.box=(k,t,h)=>`{${k}:${t}| ${h}}`;V.dialog=r=>r.map(x=>x.join(':')).join(' / ');V.row=a=>a.map(x=>x.join('=')).join(', ');
const s=h=>String(h).replace(/<\/(td|th|li|p)>/g,' ⏐ ').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
require(path.resolve(process.argv[2]));const m=process.argv[3];
for(const u of UNITS){console.log(`\n### ${u.id} ${u.title}`);if(m!=='quiz'){console.log('목표',u.goals.join(' / '));u.sections.forEach(x=>console.log('■',x.h,':',s(x.b)));console.log('낱말',u.words.map(w=>w.join('=')).join('; '));console.log('요약',u.summary.map(s).join(' / '));}
if(m!=='book')u.quiz.forEach((q,i)=>console.log(`${i+1}. ${s(q.q)}\n   ${q.c?q.c.map((c,k)=>(k===q.a?'★':'')+s(c)).join(' | '):'답='+q.a.join(',')+(q.unit||'')}\n   ▷${s(q.ex)}`));}
