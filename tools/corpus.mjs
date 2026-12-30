// Builds audio/corpus.json: every English sentence the app speaks, with its voice (0 = woman, 1 = man).
// ids come from the same hash the app uses at runtime (T.clips.id in js/core.js).
import fs from 'fs'; import vm from 'vm';
const src = process.argv[2] || '/home/claude/talaqa/js', out = process.argv[3] || 'audio/corpus.json';
const T = { data:{}, registerItems(){}, registerCustom(){} };
const ctx = vm.createContext({ T, window:{}, console, Math, Date, JSON });
for (const f of ['data-placement','data-missions','data-academy']) vm.runInContext(fs.readFileSync(`${src}/${f}.js`,'utf8'), ctx, { filename:f });
const D = T.data;
export function cyrb53(str, seed=0){ let h1=0xdeadbeef^seed, h2=0x41c6ce57^seed; for(let i=0;i<str.length;i++){ const ch=str.charCodeAt(i); h1=Math.imul(h1^ch,2654435761); h2=Math.imul(h2^ch,1597334677); }
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909); h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909); return 4294967296*(2097151&h2)+(h1>>>0); }
const norm = t => String(t).replace(/\s+/g,' ').trim();
export const clipId = (t,v) => cyrb53(norm(t)+'|'+(v?1:0)).toString(36);
const map = new Map(); const add = (t,v=0,src='') => { if(typeof t!=='string') return; t=norm(t); if(!t || /[\u0600-\u06FF]/.test(t) || !/[A-Za-z]/.test(t)) return; const id=clipId(t,v); if(!map.has(id)) map.set(id,{id,text:t,voice:v?1:0,src}); };
for (const m of D.missions) {
  m.dlg.forEach((l,i)=>add(l[0], i%2, 'dlg'));
  (m.items||[]).forEach(it=>add(it.en,0,'item'));
  (m.pat&&m.pat.ex||[]).forEach(e=>add(e[0],0,'pat'));
  if (m.sp) add(m.sp.model,0,'model');
  (m.rp||[]).forEach(r=>{ add(r[0],0,'rp'); add(r[1],0,'rp'); });
}
for (const it of D.listening) it.sp.forEach(([s,t])=>add(t,s,'plc-listen'));
const A = D.academy;
A.words.forEach(w=>{ add(w.en,0,'word'); add(w.ex,0,'word-ex'); });
(A.listening||[]).forEach(l=>(l.sp||[]).forEach(([s,t])=>add(t,s,'acad-listen')));
((A.speaking&&A.speaking.repeat)||[]).forEach(r=>add(r[0],0,'repeat'));
((A.writing&&A.writing.linkers)||[]).forEach(g=>(g.w||[]).forEach(w=>add(w.replace(/…/g,''),0,'linker')));
add('Hello! I am ready to practice English with you.',0,'misc'); add('Hello! Your speakers are working.',0,'misc');
const list=[...map.values()]; fs.mkdirSync(out.replace(/[^/]+$/,'')||'.',{recursive:true}); fs.writeFileSync(out, JSON.stringify(list));
const by={}; list.forEach(x=>{ by[x.src]=(by[x.src]||0)+1; });
console.log('clips:',list.length,'chars:',list.reduce((a,x)=>a+x.text.length,0),'words:',list.reduce((a,x)=>a+x.text.split(' ').length,0), JSON.stringify(by));
console.log('longest:', list.sort((a,b)=>b.text.length-a.text.length).slice(0,2).map(x=>x.text.length+': '+x.text.slice(0,80)));
