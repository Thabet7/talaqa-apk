/* Exercise generators, session engine, mission screens (the "Talk-First" method) */
(function(){
const {h,E,rich} = T;
const PRAISE = ['ممتاز!','أحسنت!','صح!','رائع!','تمام!','برافو!'];
const BREAKS = ['قم وتمدّد 20 ثانية.','اشرب كوب ماء.','انظر من النافذة إلى شيء بعيد 20 ثانية.','خذ خمسة أنفاس عميقة.','حرّك كتفيك ورقبتك قليلاً.'];
const STOP = new Set('the and you for are was this that with from have has not can all but your our his her its what when where how who why will would could should did does do is in on at to of a an it i my me we he she they them be been am if so or as by up no yes please thanks thank'.split(' '));
const ex = T.ex = {};
const allItems = () => Object.values(T.items);
const audioDead = () => !T.tts.supported() || T.tts.broken;

/* ---------- generators ---------- */
function distract(it, n, key){
  const base = allItems().filter(x=>x.id!==it.id && x.kind===it.kind && x[key] && x[key]!==it[key]);
  const same = T.shuffle(base.filter(x=>x.group===it.group)), rest = T.shuffle(base.filter(x=>x.group!==it.group));
  const out=[], seen=new Set([it[key]]);
  for(const d of same.concat(rest)){ if(!seen.has(d[key])){ seen.add(d[key]); out.push(d); if(out.length===n) break; } }
  return out;
}
ex.mcq = (it, mode) => { const key = mode==='ar2en' ? 'en' : 'ar'; const ds = distract(it,3,key);
  return { type:'mcq', it, mode, lang:key, opts:T.shuffle([{t:it[key],ok:true}, ...ds.map(d=>({t:d[key],ok:false}))]) }; };
ex.build = it => {
  const toks = it.en.split(/\s+/); let extra=[];
  if(toks.length>=4){
    const used = new Set(toks.map(w=>w.toLowerCase().replace(/[^a-z']/g,'')));
    const pool = allItems().filter(x=>x.group===it.group && x.id!==it.id).flatMap(x=>x.en.split(/\s+/)).map(w=>w.replace(/[.,!?]/g,'')).filter(w=>w.length>2 && !used.has(w.toLowerCase()));
    extra = T.sample([...new Set(pool)], toks.length>=6 ? 2 : 1);
  }
  return { type:'build', it, toks, extra };
};
const wordsOf = list => list.flatMap(x=>x.en.split(/\s+/)).map(t=>t.replace(/[^A-Za-z']/g,'')).filter(w=>w.length>=3 && !STOP.has(w.toLowerCase()));
ex.cloze = it => {
  const toks = it.en.split(/\s+/);
  const cand = toks.map((t,i)=>({w:t.replace(/[^A-Za-z']/g,''),i,t})).filter(x=>x.w.length>=3 && !STOP.has(x.w.toLowerCase()));
  if(!cand.length) return null;
  const pick = T.sample(cand,1)[0], low = pick.w.toLowerCase();
  const uniq = a => [...new Set(a.map(w=>w.toLowerCase()))].filter(w=>w!==low);
  let ds = T.sample(uniq(wordsOf(allItems().filter(x=>x.group===it.group&&x.id!==it.id))),2);
  if(ds.length<2) ds = ds.concat(T.sample(uniq(wordsOf(allItems().filter(x=>x.id!==it.id&&x.kind==='phrase'))).filter(w=>!ds.includes(w)),2-ds.length));
  if(ds.length<2) return null;
  const fix = w => pick.i===0 ? w[0].toUpperCase()+w.slice(1) : w;
  return { type:'cloze', it, toks, i:pick.i, ans:pick.w, trail:pick.t.replace(/^[A-Za-z']+/,''), opts:T.shuffle([pick.w, ...ds.map(fix)]) };
};
ex.wcloze = it => {
  if(!it.ex) return null; const base = it.en.replace(/[^a-z]/gi,'');
  const toks = it.ex.split(/\s+/); const i = toks.findIndex(t=>t.replace(/[^A-Za-z]/g,'').toLowerCase().startsWith(base.toLowerCase()));
  if(i<0) return null;
  const ds = T.sample(allItems().filter(x=>x.kind==='word'&&x.id!==it.id).map(x=>x.en),2); if(ds.length<2) return null;
  const ans = toks[i].replace(/[^A-Za-z']/g,'');
  return { type:'cloze', it, toks, i, ans, trail:toks[i].replace(/^[A-Za-z']+/,''), opts:T.shuffle([ans,...ds]), word:true };
};
ex.dictate = it => ({ type:'dictate', it });
ex.shadow = it => ({ type:'shadow', it, noRetry:true });
ex.forItem = (it, box=1) => {
  const w = it.kind==='word', r = Math.random(); let s=null;
  if(box<=2) s = ex.mcq(it, T.sample(['en2ar','ar2en','hear'],1)[0]);
  else if(box<=4) s = w ? ex.wcloze(it) : (r<.5 ? ex.cloze(it) : ex.build(it));
  else s = w ? (r<.6 ? ex.dictate(it) : ex.wcloze(it)) : (r<.5 ? ex.dictate(it) : ex.build(it));
  return s || ex.mcq(it,'ar2en');
};
ex.safe = s => { if(!audioDead()) return s;
  if(s.type==='mcq' && s.mode==='hear') return ex.mcq(s.it,'en2ar');
  if(s.type==='dictate') return s.it.kind==='word' ? ex.mcq(s.it,'ar2en') : ex.build(s.it);
  return s; };

/* ---------- small UI parts ---------- */
const speakBtn = (text, cls='iconbtn') => h('button',{class:cls,'aria-label':'استمع',onclick:()=>T.tts.speak(text)}, T.icon('speaker'));
const slowBtn = text => h('button',{class:'btn ghost sm',onclick:()=>T.tts.speak(text,{rate:.62})},'أبطأ');
const glossOf = () => T.S.set.gloss;
function bubble(line, you, idx){
  const gl = h('div',{class:'gloss'}, line[1]); const mode = glossOf();
  gl.style.display = mode==='always' ? '' : 'none';
  const b = h('div',{class:'bubble '+(you?'you':'them'), role:'button', tabindex:'0', onclick:()=>{ T.tts.speak(line[0], {voice: you?1:0}); if(mode==='tap') gl.style.display = gl.style.display==='none' ? '' : 'none'; }},
    h('span',{class:'who'}, you?'أنت':'الطرف الآخر'), h('div',{class:'t en',dir:'ltr'}, line[0]), mode==='never'?null:gl);
  return b;
}

/* ---------- views ---------- */
const V = {};
V.card = (s, api) => { const it=s.it;
  setTimeout(()=>T.tts.speak(it.en),300);
  api.bar('فهمتها، التالي', api.next);
  return h('div',{class:'col gap16'}, h('span',{class:'kicker'}, s.label||'عبارة جديدة'),
    h('div',{class:'card col'}, h('div',{class:'say'}, speakBtn(it.en,'iconbtn big'), h('div',{class:'big-en en grow',dir:'ltr'}, it.en)),
      h('div',{class:'lg b'}, it.ar), it.note ? h('div',{class:'note'}, rich(it.note)) : null,
      h('div',{class:'row'}, slowBtn(it.en))),
    h('div',{class:'hint'},'قلها بصوت عالٍ مرة واحدة الآن. الحركة والصوت يثبّتان العبارة أسرع من القراءة الصامتة.'));
};
V.dialog = (s, api) => { const m=s.m; let shown=0; const box=h('div',{class:'chat'});
  const reveal = () => { const ln=m.dlg[shown]; const b=bubble(ln, shown%2===1, shown); box.append(b); b.scrollIntoView({block:'center',behavior:'smooth'}); T.tts.speak(ln[0],{voice:shown%2}); shown++;
    if(shown>=m.dlg.length) api.bar('ابدأ تعلّم العبارات', api.next); else api.bar('السطر التالي', reveal); };
  reveal();
  return h('div',{class:'col gap16'}, h('span',{class:'kicker'},'اسمع الحوار'), h('h2',null,m.en), h('p',{class:'muted'},m.goal), box,
    h('div',{class:'row'}, h('button',{class:'btn secondary sm',onclick:()=>T.tts.script(m.dlg.map((l,i)=>({t:l[0],sp:i%2})))},'استمع للحوار كاملاً'), h('span',{class:'xs muted'},'اضغط أي فقاعة لتسمعها وترى ترجمتها')));
};
V.pattern = (s, api) => { const m=s.m, p=m.pat; api.bar('فهمت القاعدة', api.next);
  const plc = T.S.placement; const weak = plc && (m.tp||[]).filter(t=>plc.topics[t] && plc.topics[t].w>0).map(t=>T.data.topics[t]);
  return h('div',{class:'col gap16'}, h('span',{class:'kicker'},'قاعدة اليوم'),
    h('div',{class:'card col'}, h('h2',null,rich(p.t)), h('div',{class:'card soft',style:{padding:'10px 14px'}}, rich(p.f)),
      p.ex.map(e=>h('div',{class:'row'}, speakBtn(e[0]), h('div',null, h('div',{class:'en b',dir:'ltr'}, e[0]), h('div',{class:'sm muted'}, e[1])))),
      h('div',{class:'note'}, rich(p.tip))),
    weak && weak.length ? h('div',{class:'hint'},'ملاحظة شخصية: أخطأت في «'+weak.join('، ')+'» في اختبار المستوى، فانتبه لهذه النقطة هنا.') : null);
};
V.mcq = (s, api) => { const it=s.it; let done=false;
  const promptNode = s.mode==='hear'
    ? [h('div',{class:'prompt'},'ماذا تسمع؟ اختر المعنى'), h('button',{class:'listen-btn',onclick:()=>T.tts.speak(it.en)}, T.icon('speaker'), h('span',null,'اضغط للاستماع')), h('div',null,slowBtn(it.en))]
    : s.mode==='en2ar' ? [h('div',{class:'prompt'},'ما معنى:'), h('div',{class:'say'}, speakBtn(it.en), h('div',{class:'big-en en',dir:'ltr'}, it.en))]
    : [h('div',{class:'prompt'},'كيف نقول بالإنجليزية:'), h('div',{class:'big-en',style:{fontSize:'1.45rem'}}, it.ar)];
  if(s.mode==='hear') setTimeout(()=>T.tts.speak(it.en),300);
  const list = h('div',{class:'opts'});
  s.opts.forEach(o=>{ const b=h('button',{class:'opt'+(s.lang==='en'?' en':''),dir:s.lang==='en'?'ltr':'rtl',onclick:()=>{ if(done) return; done=true;
      list.querySelectorAll('button').forEach((x,i)=>{ x.disabled=true; if(s.opts[i].ok) x.classList.add('ok'); else if(x===b) x.classList.add('no'); });
      api.grade(o.ok,{ correct:h('span',{class:s.lang==='en'?'en':'',dir:s.lang==='en'?'ltr':'rtl'}, it[s.lang]), say:it.en, explain:it.note }); }}, o.t); list.append(b); });
  return h('div',{class:'col gap16'}, promptNode, list);
};
V.build = (s, api) => { const it=s.it; let line=[], done=false;
  const tiles = T.shuffle([...s.toks, ...s.extra].map((w,i)=>({id:i,w}))); const tray=h('div',{class:'tiles tray'}), lineEl=h('div',{class:'tiles line'});
  const draw=()=>{ tray.replaceChildren(...tiles.map(t=>h('button',{class:'tile'+(line.includes(t)?' ghost':''),disabled:done||line.includes(t),onclick:()=>{ line.push(t); T.sfx('tap'); draw(); }}, t.w)));
    lineEl.replaceChildren(...line.map(t=>h('button',{class:'tile',disabled:done,onclick:()=>{ line=line.filter(x=>x!==t); draw(); }}, t.w)));
    api.bar('تحقق', check, {disabled:!line.length}); };
  const check=()=>{ if(done) return; done=true; const got=line.map(t=>t.w).join(' '); const ok=T.norm(got)===T.norm(it.en); draw(); lineEl.style.borderColor = ok?'var(--good)':'var(--bad)'; api.grade(ok,{ correct:h('span',{class:'en',dir:'ltr'},it.en), say:it.en, explain:it.note }); };
  draw();
  return h('div',{class:'col gap16'}, h('div',{class:'prompt'},'رتّب الكلمات لتكوّن الجملة:'), h('div',{class:'lg b'}, it.ar), lineEl, tray);
};
V.cloze = (s, api) => { const it=s.it; let done=false;
  const sent = h('div',{class:'prompt en block-en',dir:'ltr'}, s.toks.map((t,i)=> i===s.i ? [h('span',{class:'blank'},'      '), s.trail+' '] : t+' '));
  const list=h('div',{class:'opts'});
  s.opts.forEach(o=>{ const b=h('button',{class:'opt en',onclick:()=>{ if(done) return; done=true; const ok=T.norm(o)===T.norm(s.ans);
      list.querySelectorAll('button').forEach(x=>{ x.disabled=true; if(T.norm(x.textContent)===T.norm(s.ans)) x.classList.add('ok'); else if(x===b) x.classList.add('no'); });
      api.grade(ok,{ correct:h('span',{class:'en',dir:'ltr'}, s.word?it.ex:it.en), say:s.word?it.ex:it.en, explain:s.word?null:it.note }); }}, o); list.append(b); });
  return h('div',{class:'col gap16'}, h('div',{class:'prompt'},'اختر الكلمة الناقصة:'), h('div',{class:'lg b'}, s.word ? (it.ar+' ('+it.en+')') : it.ar), sent, list);
};
V.dictate = (s, api) => { const it=s.it; let done=false; setTimeout(()=>T.tts.speak(it.en),300);
  const inp=h('input',{class:'field en',dir:'ltr',type:'text',autocomplete:'off',autocapitalize:'off',spellcheck:'false',placeholder:'اكتب ما سمعته…'});
  const check=()=>{ if(done||!inp.value.trim()) return; done=true; inp.disabled=true; const c=T.compare(it.en, inp.value); const ok = it.kind==='word' ? (T.norm(inp.value)===T.norm(it.en) || (it.alt && T.norm(inp.value)===T.norm(it.alt))) : c.score>=.85;
    api.grade(ok,{ correct:h('span',{class:'en',dir:'ltr'},it.en), say:it.en, explain:null, extra: !ok && it.kind!=='word' ? h('div',{class:'en',dir:'ltr'}, c.marks.map(m=>h('span',{class:'mk '+(m.ok?'ok':'no')}, m.w+' '))) : null }); };
  api.bar('تحقق', check);
  inp.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.stopPropagation(); check(); } });
  return h('div',{class:'col gap16'}, h('div',{class:'prompt'},'اكتب ما تسمعه:'), h('button',{class:'listen-btn',onclick:()=>T.tts.speak(it.en)}, T.icon('speaker'), h('span',null,'اضغط للاستماع')), h('div',null, slowBtn(it.en)), inp,
    it.kind==='word' ? h('div',{class:'hint'},'المعنى: '+it.ar) : null);
};
V.rp = (s, api) => { let done=false; setTimeout(()=>T.tts.speak(s.prompt,{voice:0}),300);
  const list=h('div',{class:'opts'});
  s.opts.forEach(o=>{ const b=h('button',{class:'opt en',onclick:()=>{ if(done) return; done=true; list.querySelectorAll('button').forEach((x,i)=>{ x.disabled=true; if(s.opts[i].ok) x.classList.add('ok'); else if(x===b) x.classList.add('no'); });
      api.grade(o.ok,{ correct:h('span',{class:'en',dir:'ltr'}, s.opts.find(x=>x.ok).t), say:s.opts.find(x=>x.ok).t, extra:h('div',{class:'sm',style:{color:'var(--ink)'}},'قل الرد بصوت عالٍ الآن.') }); }}, o.t); list.append(b); });
  return h('div',{class:'col gap16'}, h('span',{class:'kicker'},'محادثة'), h('div',{class:'chat'}, h('div',{class:'bubble them',onclick:()=>T.tts.speak(s.prompt,{voice:0})}, h('span',{class:'who'},'الطرف الآخر'), h('div',{class:'t en',dir:'ltr'}, s.prompt))), h('div',{class:'prompt'},'اختر الرد الأنسب:'), list);
};
V.shadow = (s, api) => { const it=s.it; let tries=0, rec=null, graded=false; setTimeout(()=>T.tts.speak(it.en),300);
  const out=h('div',{class:'col gap8'}); const canMic=T.stt.supported();
  const finish=(ok)=>{ if(graded) return; graded=true; api.grade(ok,{ correct:h('span',{class:'en',dir:'ltr'},it.en), say:null }); };
  let micBtn=null;
  if(canMic){
    micBtn=h('button',{class:'iconbtn big','aria-label':'ابدأ التحدث',onclick:()=>{
      if(rec){ rec.stop(); return; }
      T.tts.stop(); micBtn.classList.add('rec'); out.replaceChildren(h('div',{class:'muted center'},'تحدّث الآن…'));
      T.sfx('rec'); rec=T.stt.start({ onInterim:t=>{ out.replaceChildren(h('div',{class:'en center',dir:'ltr',style:{fontSize:'1.15rem'}},t||'…')); }, onError:c=>{ T.toast(T.stt.errMsg(c),5000); }, onEnd:(txt)=>{ rec=null; micBtn.classList.remove('rec'); T.sfx('stop'); if(!T.stt.supported()){ api.rerender(); return; }
        if(!txt){ out.replaceChildren(h('div',{class:'muted center'},'لم أسمع شيئاً. جرّب مرة ثانية.')); return; }
        const c=T.compare(it.en,txt); tries++;
        out.replaceChildren(h('div',{class:'en center',dir:'ltr',style:{fontSize:'1.2rem'}}, c.marks.map(m=>h('span',{class:'mk '+(m.ok?'ok':'no')}, m.w+' '))), h('div',{class:'center b'}, 'التطابق: '+Math.round(c.score*100)+'%'));
        if(c.score>=.75) finish(true); else if(tries>=2) finish(false); else out.append(h('div',{class:'center sm muted'},'قريب! استمع مرة أخرى وأعد المحاولة.')); }});
    }}, T.icon('mic'));
  } else {
    api.bar('', ()=>{});
    out.append(h('div',{class:'hint'},'التعرّف على الصوت غير متاح هنا، فسنعتمد على تقييمك الصادق: استمع، قلها بصوت عالٍ، ثم قيّم نفسك.'),
      h('div',{class:'row'}, h('button',{class:'btn primary grow',onclick:()=>finish(true)},'نطقتها بثقة'), h('button',{class:'btn secondary grow',onclick:()=>{ tries++; T.tts.speak(it.en); if(tries>=2) finish(false); else T.toast('استمع وأعد المحاولة'); }},'أحتاج تكرار')));
  }
  return h('div',{class:'col gap16'}, h('span',{class:'kicker'},'انطق مثل الأصل'), h('div',{class:'card col'}, h('div',{class:'say'}, speakBtn(it.en,'iconbtn big'), h('div',{class:'big-en en grow',dir:'ltr'}, it.en)), h('div',{class:'lg b'}, it.ar), h('div',null, slowBtn(it.en))),
    canMic ? h('div',{class:'row',style:{justifyContent:'center'}}, micBtn) : null, out);
};
V.talk = (s, api) => { const m=s.m, sp=m.sp; let rec=null, text='';
  const canMic=T.stt.supported();
  const tr=h('div',{class:'card flat en block-en',dir:'ltr',style:{minHeight:'88px'}}, h('span',{class:'muted'}, canMic?'ستظهر كلماتك هنا…':''));
  const ta=h('textarea',{class:'field en',dir:'ltr',placeholder:'اكتب ما كنت ستقوله بصوت مرتفع…',style:{minHeight:'110px'}});
  const fbBox=h('div'); const evalBtn=h('button',{class:'btn secondary hide',onclick:()=>{ evalBtn.classList.add('hide'); T.feedback.speakingInto(fbBox,{ text:(canMic?text:ta.value), prompt:sp.q+' ('+sp.model.split('.')[0]+'…)', mode:'mission' }); }},'قيّم كلامي بالمعلّم الذكي');
  const upd=()=>{ const t=(canMic?text:ta.value).trim(); const n=t? t.split(/\s+/).length:0; api.bar('أنهيت المهمة', ()=>{ api.grade(true,{ correct:null, say:null, noFeedbackAnswer:true, xp:15, extra:h('div',null,'أحسنت. المحاولة نفسها هي أهم خطوة، وكل مرة تصير أسلس.') }); }, {disabled:n<5, second:{label:'تخطَّ هذه المهمة', fn:()=>{ api.skip(); }}}); if(T.ai.on() && n>=8) evalBtn.classList.remove('hide'); };
  ta.addEventListener('input',upd);
  const micBtn = canMic ? h('button',{class:'iconbtn big','aria-label':'ابدأ التسجيل',onclick:()=>{
      if(rec){ rec.stop(); return; } T.tts.stop(); micBtn.classList.add('rec'); text='';
      T.sfx('rec'); rec=T.stt.start({continuous:true,onInterim:t=>{ text=t; tr.textContent=t||'…'; upd(); }, onError:c=>T.toast(T.stt.errMsg(c),5000), onEnd:t=>{ rec=null; micBtn.classList.remove('rec'); T.sfx('stop'); if(t) text=t; tr.textContent=text||'…'; upd(); if(!T.stt.supported()) api.rerender(); }});
  }}, T.icon('mic')) : null;
  upd();
  return h('div',{class:'col gap16'}, h('span',{class:'kicker'},'مهمة التحدث'), h('div',{class:'prompt'}, sp.q),
    h('div',{class:'card soft col'}, h('div',{class:'b sm'},'استخدم هذه الإطارات:'), sp.frame.map(f=>h('div',{class:'en',dir:'ltr'}, '• '+f)), h('div',null, h('button',{class:'btn secondary sm',onclick:()=>T.tts.speak(sp.model)},'اسمع نموذجاً'))),
    canMic ? [h('div',{class:'row',style:{justifyContent:'center'}}, micBtn), tr] : [h('div',{class:'hint'},'التعرّف على الصوت غير متاح هنا. قل جملك بصوت عالٍ ثم اكتبها هنا.'), ta],
    evalBtn, fbBox);
};

/* ---------- session engine ---------- */
T.runSession = cfg => {
  const S = { steps:cfg.steps.map(s=>Object.assign({},s)), i:0, xp:0, first:{ok:0,bad:0}, n:0, t0:Date.now(), tShow:Date.now(), cfg };
  let iv=0; const cur={primary:null};
  const key = e => { if(e.key==='Enter' && cur.primary && !(e.target && e.target.tagName==='TEXTAREA')){ e.preventDefault(); cur.primary(); } };
  document.addEventListener('keydown', key);
  const cleanup = () => { clearInterval(iv); document.removeEventListener('keydown', key); T.tts.stop(); };
  T.leave = cleanup;
  const flushTime = () => { T.addActivity(Math.min(1800,(Date.now()-S.tShow)/1000), S.n); S.tShow=Date.now(); S.n=0; };
  const finish = () => { cleanup(); T.leave=null; flushTime(); cfg.onFinish(S); };
  const exit = () => { cleanup(); T.leave=null; flushTime(); (cfg.onExit||(()=>T.go('home')))(S); };
  iv = setInterval(()=>{ const el=document.getElementById('stimer'); if(el) el.textContent=T.fmtTime((Date.now()-S.t0)/1000); },1000);
  function show(){
    let step=S.steps[S.i]; if(!step) return finish();
    step=ex.safe(step); S.steps[S.i]=step; let graded=false; cur.primary=null;
    const body=h('div',{class:'col gap16'}); const barBox=h('div',{class:'col gap8'});
    const api = {
      next:()=>{ S.i++; show(); },
      skip:()=>{ S.i++; show(); },
      rerender:()=>show(),
      bar:(label,fn,opt={})=>{ cur.primary = (!label||opt.disabled) ? null : fn;
        barBox.replaceChildren(label ? h('button',{class:'btn block '+(opt.kind||'primary'),disabled:!!opt.disabled,onclick:fn}, label) : null, opt.second ? h('button',{class:'btn ghost block',onclick:opt.second.fn},opt.second.label) : null); },
      grade:(ok,info={})=>{ if(graded) return; graded=true; S.n++;
        if(!step.retry){ if(ok) S.first.ok++; else S.first.bad++; }
        if(ok){ const g=info.xp||(step.retry?5:10); S.xp+=g; T.addXp(g); T.sfx('ok'); } else { T.sfx('no');
          if(!step.retry && !step.noRetry){ let end=S.i+1; while(end<S.steps.length && S.steps[end].sp===step.sp) end++; S.steps.splice(Math.min(S.i+4,end),0,Object.assign({},step,{retry:true})); } }
        if(cfg.srs && step.it) T.srs.grade(step.it.id, ok);
        const box=h('div',{class:'fb '+(ok?'ok':'no')}, h('div',{class:'b'}, ok ? PRAISE[Math.floor(Math.random()*PRAISE.length)]+' +'+(info.xp||(step.retry?5:10))+(T.combo>=3?'   🔥 '+T.combo+' متتالية':'') : 'ولا يهمّك، هيك نتعلّم.'),
          (!ok && info.correct) ? h('div',{style:{color:'var(--ink)'}}, 'الجواب الصحيح: ', h('span',{class:'ans'}, info.correct)) : null,
          info.explain ? h('div',{class:'sm',style:{color:'var(--ink)'}}, rich(info.explain)) : null, info.extra||null);
        body.append(box); box.scrollIntoView({block:'nearest',behavior:'smooth'});
        if(info.say && ok===false) setTimeout(()=>T.tts.speak(info.say),200);
        if(info.say && ok) setTimeout(()=>T.tts.speak(info.say),200);
        api.bar('متابعة', api.next); }
    };
    body.append((V[step.type]||V.card)(step, api));
    const pct=100*S.i/Math.max(1,S.steps.length);
    const top=h('div',{class:'sess-top'}, h('div',{class:'wrap'},
      h('button',{class:'iconbtn','aria-label':'خروج',onclick:async()=>{ if(await T.confirm(cfg.exitMsg||'تخرج الآن؟ ما أنجزته يُحفظ، والسبرينت الحالي يُعاد لاحقاً.','اخرج','danger')) exit(); }}, T.icon('close')),
      h('div',{class:'grow'}, T.progress(pct)),
      cfg.tag ? h('span',{class:'tag gray'},cfg.tag) : null,
      T.S.set.timer ? h('span',{class:'chip',id:'stimer'}, T.fmtTime((Date.now()-S.t0)/1000)) : null));
    T.mount(h('div',{class:'sess'}, top, h('div',{class:'wrap sess-body'}, body), h('div',{class:'sess-bar'}, h('div',{class:'wrap'}, barBox))));
  }
  show();
  return S;
};

/* ---------- missions ---------- */
const SPRINTS = [
  { n:'اسمع وتعرّف', d:'حوار، 6 عبارات، وقاعدة' },
  { n:'ثبّت', d:'تمارين سريعة متنوعة' },
  { n:'تكلّم', d:'ردود، نطق، ومهمة تحدث' }
];
const learn = T.learn = {};
learn.state = id => T.S.missions[id] || (T.S.missions[id]={done:[0,0,0],stars:0,acc:0,accs:[0,0,0],runs:0});
learn.startIndex = () => { const ms=T.data.missions; const id=T.S.placement ? T.data.startMission[Math.round(T.clamp(T.S.placement.theta,1,6))] : 'hello'; return Math.max(0,ms.findIndex(m=>m.id===id)); };
learn.current = () => { const ms=T.data.missions, st=learn.startIndex();
  for(let k=0;k<ms.length;k++){ const m=ms[(st+k)%ms.length]; const s=T.S.missions[m.id]; if(!s||s.done.some(d=>!d)) return m; } return ms[st]; };
learn.nextSprint = m => { const s=T.S.missions[m.id]; if(!s) return 0; const i=s.done.findIndex(d=>!d); return i<0?0:i; };
learn.steps = (m, sp) => {
  const out=[]; const items=m.items;
  if(sp===0){
    out.push({type:'dialog',m});
    items.forEach((it,i)=>out.push({type:'card',it,label:'عبارة جديدة '+(i+1)+' من '+items.length}));
    out.push({type:'pattern',m});
  } else if(sp===1){
    const A=T.shuffle(items).map(it=>ex.mcq(it, T.sample(['hear','en2ar'],1)[0]));
    const B=T.shuffle(items).map(it=>{ const r=Math.random(); return (r<.4?ex.cloze(it):r<.75?ex.build(it):null) || ex.mcq(it,'ar2en'); });
    T.sample(items,2).forEach(it=>B.push(ex.dictate(it)));
    out.push(...A,...B);
  } else {
    m.rp.forEach(r=>out.push({type:'rp',prompt:r[0],opts:T.shuffle([{t:r[1],ok:true},{t:r[2],ok:false},{t:r[3],ok:false}])}));
    T.sample(items,2).forEach(it=>out.push(ex.shadow(it)));
    out.push({type:'talk',m,noRetry:true});
  }
  return out.map(s=>Object.assign(s,{sp}));
};
learn.run = (m, sp) => {
  const steps = learn.steps(m, sp);
  T.runSession({ steps, tag:'سبرينت '+(sp+1)+'/3', exitMsg:'تخرج الآن؟ نقاطك تُحفظ، وتقدر تعيد هذا السبرينت لاحقاً.', onExit:()=>T.go('mission',{id:m.id}), onFinish:S=>learn.sprintDone(m,sp,S) });
};
learn.sprintDone = (m, sp, S) => {
  const st=learn.state(m.id); const graded=S.first.ok+S.first.bad; const acc=graded?S.first.ok/graded:1; if(graded>=5 && acc===1){ T.S.flags=T.S.flags||{}; T.S.flags.perfect=true; }
  const was=st.done.every(Boolean); st.done[sp]=1; st.accs[sp]=acc; st.runs++;
  const vals=st.accs.filter((x,i)=>i>0&&st.done[i]); st.acc=vals.length?T.avg(vals):1;
  const all=st.done.every(Boolean); if(all) st.stars = st.acc>=.9?3:st.acc>=.75?2:1;
  if(sp>=1) m.items.forEach(it=>T.srs.add(it.id));
  let bonus=30; const chest = Math.random()<.3; if(chest) bonus+=15; if(all&&!was) bonus+=50;
  T.addXp(bonus); T.dailyState().learn=true; T.save();
  T.confetti(all&&!was?60:24); T.sfx('done');
  const mins=Math.max(1,Math.round((Date.now()-S.t0)/60000));
  const nextSp = st.done.findIndex(d=>!d);
  const stat=(b,s)=>h('div',{class:'stat'},h('b',null,b),h('span',null,s));
  T.mount(h('div',{class:'sess'}, h('div',{class:'wrap sess-body',style:{justifyContent:'center'}},
    h('div',{class:'col gap16 center'},
      h('div',{style:{fontSize:'3.2rem'}}, all?'🏆':'🎉'),
      h('h1',null, all ? 'أنهيت المهمة كاملة!' : 'انتهى سبرينت «'+SPRINTS[sp].n+'»'),
      all ? h('div',{class:'lg'}, '★'.repeat(st.stars)+'☆'.repeat(3-st.stars)) : h('p',{class:'muted'},'تقدّمك محفوظ. تقدر تكمل الآن أو ترجع لاحقاً.'),
      h('div',{class:'stats'}, (graded?stat(Math.round(acc*100)+'%','دقة الإجابات'):stat('✓','اكتمل')), stat('+'+(S.xp+bonus),'نقاط'), stat(mins+' د','الوقت')),
      chest ? h('div',{class:'card goldsoft'},'🎁 صندوق مفاجأة! +15 نقطة إضافية.') : null,
      sp>=1 ? h('div',{class:'note'}, 'أضفنا '+m.items.length+' عبارات إلى بطاقات المراجعة. أول مراجعة غداً، وهذا هو سرّ التثبيت طويل المدى.') : null,
      !all ? h('div',{class:'hint'},'استراحة قصيرة: '+BREAKS[Math.floor(Math.random()*BREAKS.length)]) : null,
      !all && nextSp>=0 ? h('button',{class:'btn primary block',onclick:()=>learn.run(m,nextSp)},'تابع: «'+SPRINTS[nextSp].n+'»') : null,
      all ? (()=>{ const ms=T.data.missions; const nxt=learn.current(); return h('button',{class:'btn primary block',onclick:()=>T.go('mission',{id:nxt.id})},'المهمة التالية: '+nxt.ar); })() : null,
      h('button',{class:'btn secondary block',onclick:()=>T.go('learn')},'كفاية الآن')))));
};

/* ---------- screens ---------- */
T.routes.learn = () => {
  const cur=learn.current(), nsp=learn.nextSprint(cur), si=learn.startIndex();
  const ms=T.data.missions; const startId=ms[si].id;
  const doneCount=ms.filter(m=>T.S.missions[m.id]&&T.S.missions[m.id].done.every(Boolean)).length;
  // winding path: one node per mission, no locks. x positions (in %) zigzag down the page.
  const XS=[50,24,50,76], PITCH=128, NODE=68;
  const node=(m,i,stDone)=>{ const st=T.S.missions[m.id]; const d=st?st.done:[0,0,0]; const full=d.every(Boolean); const part=d.some(Boolean); const isCur=m.id===cur.id;
    return h('button',{class:'jnode'+(full?' done':part?' part':'')+(isCur?' current':''),style:{left:XS[i%4]+'%',top:(i*PITCH)+'px'},'aria-label':m.ar+(full?' — مكتملة':''),onclick:()=>T.go('mission',{id:m.id})},
      h('span',{class:'jc'}, h('span',{class:'ji'},m.ic), full?h('span',{class:'jstar'},'★'.repeat(st.stars||1)):null, isCur?h('span',{class:'jhere'},'هنا'):null),
      h('span',{class:'jl'},m.ar), h('span',{class:'jp'},d.map(x=>h('i',{class:x?'on':''})))); };
  const stageBlock=stg=>{ const l=ms.filter(m=>m.st===stg.id); const done=l.filter(m=>{ const s=T.S.missions[m.id]; return s&&s.done&&s.done.every(Boolean); }).length;
    const H=l.length*PITCH+8; let d='';
    l.forEach((m,i)=>{ const x=XS[i%4], y=i*PITCH+NODE/2; if(i===0) d+='M'+x+' '+y; else { const px=XS[(i-1)%4], py=(i-1)*PITCH+NODE/2, my=(py+y)/2; d+=' C'+px+' '+my+' '+x+' '+my+' '+x+' '+y; } });
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'); svg.setAttribute('class','jsvg'); svg.setAttribute('viewBox','0 0 100 '+H); svg.setAttribute('preserveAspectRatio','none'); svg.setAttribute('aria-hidden','true');
    const pth=document.createElementNS('http://www.w3.org/2000/svg','path'); pth.setAttribute('d',d); pth.setAttribute('fill','none'); pth.setAttribute('vector-effect','non-scaling-stroke'); svg.appendChild(pth);
    return h('section',{class:'stage'}, h('header',null, h('span',{class:'lvl'},stg.id), h('div',{class:'grow'},h('div',{class:'b'},stg.ar),h('div',{class:'xs muted'},stg.sub)), h('span',{class:'tag'+(done===l.length?' good':''),dir:'ltr'},done+' / '+l.length)),
      h('div',{class:'jmap',style:{height:H+'px'}}, svg, l.map((m,i)=>node(m,i)))); };
  T.page('learn', h('div',{class:'col gap16'},
    h('div',null, h('h1',null,'رحلة المحادثة'), h('p',{class:'muted'},'كل مهمة = موقف حقيقي. ثلاثة سبرينتات قصيرة (حوالي 3 دقائق لكل واحد). تقدر توقف بعد أي سبرينت. ما في أقفال.')),
    h('div',{class:'card soft col'}, h('div',{class:'kicker'},'تابع من حيث وقفت'), h('div',{class:'row'}, h('div',{style:{fontSize:'2rem'}},cur.ic), h('div',{class:'grow'}, h('div',{class:'b'},cur.ar), h('div',{class:'sm muted'},'السبرينت '+(nsp+1)+': '+SPRINTS[nsp].n))),
      h('button',{class:'btn primary block',onclick:()=>learn.run(cur,nsp)},'ابدأ الآن')),
    h('div',{class:'xs muted'},'أنجزت '+doneCount+' من '+ms.length+' مهمة'),
    T.data.stages.map(stageBlock)));
};
T.routes.mission = ({id}) => {
  const m=T.mission(id); const st=learn.state(m.id); const nsp=learn.nextSprint(m);
  T.page('learn', h('div',{class:'col gap16'},
    h('button',{class:'btn ghost sm',style:{alignSelf:'flex-start'},onclick:()=>T.go('learn')}, T.icon('back','flip'),' كل المهام'),
    h('div',{class:'row'}, h('div',{style:{fontSize:'2.6rem'}},m.ic), h('div',null, h('span',{class:'lvl'},m.st), h('h1',{class:'mt8'},m.ar), h('div',{class:'muted en',dir:'ltr'},m.en))),
    h('p',null,m.goal),
    SPRINTS.map((s,i)=>h('button',{class:'step'+(st.done[i]?' done':(i===nsp?' next':'')),onclick:()=>learn.run(m,i)}, h('div',{class:'num'}, st.done[i]?T.icon('check'):(i+1)), h('div',{class:'grow'}, h('div',{class:'b'},s.n), h('div',{class:'meta'},s.d+' · حوالي 3 دقائق')), st.done[i]&&st.accs[i]?h('span',{class:'tag good'},Math.round(st.accs[i]*100)+'%'):null)),
    h('button',{class:'btn primary block',onclick:()=>learn.run(m,nsp)}, st.done.every(Boolean)?'أعد السبرينت الأول':'ابدأ السبرينت '+(nsp+1)),
    h('details',{class:'card flat'}, h('summary',{class:'b',style:{cursor:'pointer'}},'عبارات هذه المهمة'), h('div',{class:'col mt16'}, m.items.map(it=>h('div',{class:'row'}, speakBtn(it.en), h('div',null,h('div',{class:'en b',dir:'ltr'},it.en),h('div',{class:'sm muted'},it.ar))))))));
};
})();
