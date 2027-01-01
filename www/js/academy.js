/* Academic bridge: IELTS / TOEFL readiness, vocabulary, reading, listening, speaking and writing labs, exam guide and planner */
(function(){
const {h,E,rich} = T; const A = T.data.academy;
const AC = () => T.S.academy;
const TARGETS = T.TARGETS = [
  {id:'ielts55',ielts:5.5,toefl:3.5},{id:'ielts6',ielts:6,toefl:4},{id:'ielts65',ielts:6.5,toefl:4.5},{id:'ielts7',ielts:7,toefl:5},{id:'ielts75',ielts:7.5,toefl:5.5}];
T.targetOf = id => TARGETS.find(t=>t.id===id) || TARGETS[2];
const tLabel = t => 'IELTS '+t.ielts.toFixed(1)+' · TOEFL '+t.toefl.toFixed(1)+' (≈'+T.toeflOld(t.toefl)+'+)';
const ANCH = [[1,2.0],[2,3.5],[3,4.5],[4,6.0],[5,7.5],[6,8.5]];
T.thetaOfIelts = b => { if(b<=ANCH[0][1]) return 1; for(let i=0;i<ANCH.length-1;i++){ const [a,x]=ANCH[i],[c,y]=ANCH[i+1]; if(b<=y) return a+(c-a)*(b-x)/(y-x); } return 6; };
const back = (to, label, params) => h('button',{class:'btn ghost sm',style:{alignSelf:'flex-start'},onclick:()=>T.go(to||'academy',params)}, T.icon('back','flip'),' '+(label||'الأكاديمي'));
const spk = (t,cls='iconbtn') => h('button',{class:cls,'aria-label':'استمع',onclick:()=>T.tts.speak(t)}, T.icon('speaker'));
const audioDead = () => !T.tts.supported() || T.tts.broken;
const TFAR = {'True':'صحيح','False':'خطأ','Not Given':'غير مذكور'};
const clean = s => T.norm(s).replace(/\s+/g,' ');

/* ---------- shared finish screen ---------- */
function doneScreen({title, emoji, stats=[], extra=[], buttons=[]}){
  T.confetti(24); T.sfx('done');
  T.mount(h('div',{class:'sess'}, h('div',{class:'wrap sess-body',style:{justifyContent:'flex-start',paddingTop:'28px'}}, h('div',{class:'col gap16'},
    h('div',{class:'center',style:{fontSize:'3rem'}},emoji||'✅'), h('h1',{class:'center'},title),
    stats.length ? h('div',{class:'stats'}, stats.map(([b,s])=>h('div',{class:'stat'},h('b',null,b),h('span',null,s)))) : null,
    ...extra, ...buttons.map(b=>h('button',{class:'btn block '+(b.kind||'secondary'),onclick:b.fn},b.label))))));
}

/* ---------- question flow (reading and listening) ---------- */
function qFlow(cfg){
  const qs = cfg.qs.map(q=>{
    if(q.t==='fill') return q;
    if(q.t==='tfng') return Object.assign({},q,{_o:q.o.map((t,i)=>({t,i}))});
    return Object.assign({},q,{t:'mcq',_o:T.shuffle(q.o.map((t,i)=>({t,i})))});
  });
  let i=0; const res=[]; const t0=Date.now();
  const cleanup = () => { T.tts.stop(); T.leave=null; };
  T.leave = cleanup;
  const exit = async () => { if(await T.confirm('تخرج الآن؟ لن تُحفظ نتيجة هذه المحاولة.','اخرج','danger')){ cleanup(); T.go(cfg.backTo||'academy'); } };
  const topNode = cfg.top ? cfg.top() : null;
  function show(){
    const q=qs[i]; let done=false; const fbBox=h('div'), bar=h('div',{class:'col gap8'});
    const next = () => { i++; if(i<qs.length) show(); else finish(); };
    const grade = (ok, correctText) => { if(done) return; done=true; res.push({q,ok,correct:correctText}); if(!ok && cfg.id==='upgrade' && T.errs) T.errs.add({id:'up:'+q.q,q:q.q,o:q.o,a:q.a,why:q.why,topic:'',src:'style'}); T.sfx(ok?'ok':'no');
      fbBox.replaceChildren(h('div',{class:'fb '+(ok?'ok':'no')}, h('div',{class:'b'},ok?'صحيح':'غير صحيح'),
        !ok ? h('div',{style:{color:'var(--ink)'}},'الجواب: ',h('span',{class:'ans en',dir:'ltr'},correctText)) : null,
        q.why ? h('div',{class:'sm',style:{color:'var(--ink)'}},rich(q.why)) : null));
      fbBox.scrollIntoView({block:'nearest',behavior:'smooth'});
      bar.replaceChildren(h('button',{class:'btn primary block',onclick:next}, i<qs.length-1?'السؤال التالي':'أنهِ وشاهد النتيجة')); };
    let qNode;
    if(q.t==='fill'){
      const inp=h('input',{class:'field en',dir:'ltr',type:'text',autocomplete:'off',autocapitalize:'off',spellcheck:'false',placeholder:'اكتب الكلمة…'});
      const check=()=>{ if(done||!inp.value.trim()) return; inp.disabled=true; const ok=q.a.some(a=>clean(a)===clean(inp.value)); grade(ok,q.a[0]); };
      inp.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); check(); } });
      qNode=h('div',{class:'col gap16'}, h('div',{class:'prompt'},'أكمل بكلمة واحدة من النص:'), h('div',{class:'q en block-en',dir:'ltr'},q.q), inp);
      bar.append(h('button',{class:'btn primary block',onclick:check},'تحقق'));
    } else {
      const list=h('div',{class:'opts'});
      q._o.forEach(o=>{ const b=h('button',{class:'opt en',onclick:()=>{ if(done) return;
        list.querySelectorAll('button').forEach((x,k)=>{ x.disabled=true; if(q._o[k].i===q.a) x.classList.add('ok'); else if(x===b) x.classList.add('no'); });
        grade(o.i===q.a, q.o[q.a]); }}, o.t, q.t==='tfng'?h('span',{class:'xs muted',style:{marginInlineStart:'auto'}},TFAR[o.t]):null); list.append(b); });
      qNode=h('div',{class:'col gap16'},
        h('div',{class:'prompt en block-en',dir:'ltr'}, q.t==='tfng' ? 'Is this statement True, False or Not Given?' : q.q),
        q.t==='tfng' ? h('div',{class:'q en block-en',dir:'ltr'},q.q) : null, list);
    }
    const top=h('div',{class:'sess-top'}, h('div',{class:'wrap'}, h('button',{class:'iconbtn','aria-label':'خروج',onclick:exit},T.icon('close')),
      h('div',{class:'grow col',style:{gap:'4px'}}, h('div',{class:'row between xs muted'},h('span',null,cfg.title),h('span',{class:'en'},(i+1)+' / '+qs.length)), T.progress(100*i/qs.length,'thin'))));
    T.mount(h('div',{class:'sess'}, top, h('div',{class:'wrap sess-body'}, topNode, qNode, fbBox), h('div',{class:'sess-bar'},h('div',{class:'wrap'},bar))));
  }
  function finish(){
    cleanup(); const score=res.filter(r=>r.ok).length, n=res.length, pct=Math.round(100*score/n);
    const rec=AC()[cfg.kind][cfg.id]||{best:0,tries:0}; rec.best=Math.max(rec.best||0,score); rec.last=score; rec.n=n; rec.tries=(rec.tries||0)+1; rec.date=T.today(); AC()[cfg.kind][cfg.id]=rec;
    T.addXp(8*score+15); T.addActivity((Date.now()-t0)/1000, n); T.save();
    doneScreen({ title:score===n?'ممتاز! كل الإجابات صحيحة':'انتهى التمرين', emoji:pct>=80?'🏆':'👏',
      stats:[[score+'/'+n,'الإجابات الصحيحة'],[pct+'%','النسبة'],[T.fmtTime((Date.now()-t0)/1000),'الوقت']],
      extra:[ h('div',{class:'xs muted center'},'عدد الأسئلة قليل، فالنتيجة مؤشر للتدريب وليست تقديراً لدرجة الاختبار.'),
        cfg.after ? cfg.after() : null,
        h('div',{class:'card col'}, h('h3',null,'مراجعة الأسئلة'), res.map(r=>h('div',{class:'q col',style:{gap:'2px'}}, h('div',{class:'row'}, h('span',{class:'tag '+(r.ok?'good':'bad')}, r.ok?'صح':'خطأ'), h('div',{class:'en grow sm',dir:'ltr'},r.q.q)), !r.ok?h('div',{class:'en sm b',dir:'ltr'},'→ '+r.correct):null, r.q.why?h('div',{class:'xs muted'},rich(r.q.why)):null))) ],
      buttons:[{label:'أعد التمرين',kind:'primary',fn:()=>cfg.retry()},{label:'العودة',fn:()=>T.go(cfg.backTo||'academy')}] });
  }
  show();
}

/* ---------- offline text statistics ---------- */
function statsCard(text, o={}){
  const a=T.analyzeText(text); const rows=[['الكلمات',a.words],['الجمل',a.sentences],['متوسط طول الجملة',a.avgSent.toFixed(1)+' كلمة'],['أدوات الربط',a.conn],['كلمات طويلة (7 حروف فأكثر)',a.long]];
  if(o.secs && o.secs>5) rows.push(['سرعة الكلام',Math.round(a.words/(o.secs/60))+' كلمة بالدقيقة']);
  const tips=[];
  if(o.min && a.words<o.min) tips.push('النص أقصر من الهدف ('+o.min+' كلمة). الاختبار يعاقب النص القصير.');
  if(a.sentences>1 && a.avgSent<9) tips.push('جملك قصيرة جداً. اربط فكرتين بـ because أو although أو which.');
  if(a.words>=40 && a.conn<2) tips.push('أضف أدوات ربط مثل However وFor example وAs a result.');
  if(a.words>=40 && a.long/a.words<.08) tips.push('نوّع مفرداتك: استبدل الكلمات البسيطة بمرادفات أكاديمية (انظر تبويب الارتقاء).');
  if(o.wpm && a.words/(o.secs/60)<80 && o.secs>20) tips.push('سرعتك أقل من المعتاد. الطلاقة تتحسن بالتكرار، فأعد المحاولة بنفس الموضوع.');
  return h('div',{class:'card col'}, h('h3',null,'قراءة سريعة لنصّك (دون معلّم ذكي)'),
    h('div',{class:'col gap8'}, rows.map(r=>h('div',{class:'row between sm'},h('span',{class:'muted'},r[0]),h('b',{class:'en'},String(r[1]))))),
    tips.length ? h('ul',{class:'ul sm'},tips.map(t=>h('li',null,t))) : h('div',{class:'sm'},'مؤشراتك جيدة. جرّب الآن تحسين الدقة النحوية يدوياً أو بتقييم المعلّم الذكي.'),
    h('div',{class:'xs muted'},'هذه مؤشرات شكلية فقط: لا تكشف الأخطاء النحوية ولا تقيّم الأفكار.'));
}

/* ---------- hub ---------- */
T.routes.academy = () => {
  const plc=T.S.placement, tg=T.targetOf(T.S.profile.target), ac=AC();
  const est = plc ? T.ieltsOf(plc.theta) : null;
  const gap = plc ? Math.max(0, tg.ielts-est) : null;
  const ready = plc ? h('div',{class:'card col'},
      h('div',{class:'row between'}, h('h2',null,'جاهزيتك للهدف'), h('span',{class:'tag gold en'},tLabel(tg))),
      h('div',{class:'row between'}, h('span',{class:'muted'},'تقديرك الحالي'), h('b',{class:'en',dir:'ltr'},'IELTS '+Math.max(0,T.halfBand(est-0.5)).toFixed(1)+'–'+T.halfBand(est+0.5).toFixed(1)+' · '+plc.cefr)),
      T.progress(100*T.clamp(est/tg.ielts,0,1),'gold'),
      h('div',{class:'sm'}, gap<=0.25 ? 'مستواك التقديري يلامس الهدف. الآن ركّز على أسلوب الاختبار والتوقيت.' : 'الفجوة التقديرية حوالي '+T.halfBand(Math.max(.5,gap)).toFixed(1)+' نقطة IELTS. خطتك الزمنية في «دليل الاختبار».'),
      h('div',{class:'tabs wrap'}, TARGETS.map(t=>h('button',{'aria-pressed':t.id===tg.id,onclick:()=>{ T.S.profile.target=t.id; T.save(); T.refresh(); }}, 'IELTS '+t.ielts.toFixed(1)))),
      h('div',{class:'xs muted'},'تقدير تدريبي من اختبار المستوى ('+plc.date+')، والثقة فيه متوسطة لأنه مبني على عيّنة قصيرة.'), T.disclaimer())
    : h('div',{class:'card goldsoft col'}, h('h2',null,'ابدأ باختبار تحديد المستوى'), h('p',{class:'sm'},'نحتاجه لنقدّر قربك من هدفك في IELTS وTOEFL ونحدد خطتك.'), h('button',{class:'btn primary',onclick:()=>T.go('placement')},'ابدأ الاختبار'));
  const nW=A.words.filter(w=>T.S.srs[w.id]).length;
  const cnt = o => Object.keys(o).length;
  const item = (ic,title,sub,to,tag) => h('button',{class:'mission',onclick:()=>T.go(to)}, h('div',{class:'ico'},ic), h('div',{class:'grow'},h('div',{class:'b'},title),h('div',{class:'sm muted'},sub)), tag?h('span',{class:'tag'},tag):null);
  T.page('academy', h('div',{class:'col gap16'},
    h('div',null, h('h1',null,'الجسر الأكاديمي'), h('p',{class:'muted'},'تدريب مركّز على نمط IELTS وTOEFL، بمواد كتبناها خصيصاً لهذا التطبيق، وبدون نسخ من اختبارات رسمية.')),
    ready,
    h('div',{class:'card col'}, h('div',{class:'b'},'مسار IELTS'), h('div',{class:'tabs'},[['academic','Academic'],['gt','General Training']].map(([k,l])=>h('button',{'aria-pressed':T.extra.track()===k,onclick:()=>{ T.extra.setTrack(k); T.refresh(); }},l))),
      h('div',{class:'xs muted'},T.extra.track()==='gt'?'في General Training يختلف Reading وWriting عن Academic. متوفر لك هنا: رسائل المهمة 1 في معمل الكتابة. نصوص القراءة الخاصة بـ GT لم تُبنَ بعد، فتدريب القراءة هنا أكاديمي.':'Academic: مهمة 1 (وصف رسم أو جدول) ومهمة 2 (مقال) في معمل الكتابة.')),
    T.errs&&T.errs.count()?T.errs.card():null,
    plc && plc.theta<3 ? h('div',{class:'hint'},'نصيحة: الأفضل أن تثبّت المحادثة أولاً حتى B1، لكن تقدر تجرّب أي قسم هنا من الآن.') : null,
    item('📚','المفردات الأكاديمية','40 كلمة في 4 مجموعات، مع تعريف ومثال',"acad-words", nW+'/40'),
    item('📖','معمل القراءة','نصوص أكاديمية بأسئلة صح/خطأ/غير مذكور وإكمال','acad-reading', cnt(ac.reading)+'/'+A.reading.length),
    item('🎧','معمل الاستماع','إعلان ومحاضرة ومحادثة جامعية','acad-listening', cnt(ac.listening)+'/'+A.listening.length),
    item('🎤','معمل التحدث','IELTS الأجزاء 1 و2، ومقابلة TOEFL، واستمع وكرّر','acad-speaking', ac.speaking.length? String(ac.speaking.length):''),
    item('✍️','معمل الكتابة','مقال IELTS، نقاش TOEFL، بريد، وتمارين بناء الجملة','acad-writing', ac.writing.length? String(ac.writing.length):''),
    item('⏱️','محاكاة مصغّرة IELTS / TOEFL','قراءة واستماع وقواعد بمؤقّت صارم، مع تحليل أخطائك حسب نوع السؤال','acad-mock', (ac.mocks&&ac.mocks.length)?String(ac.mocks.length):''),
    item('🧭','دليل الاختبار والخطة الزمنية','مقارنة IELTS وTOEFL، جدول التحويل، ومتى تكون جاهزاً','acad-exam','')));
};

/* ---------- vocabulary ---------- */
T.routes['acad-words'] = () => {
  const sets=[0,1,2,3].map(si=>{ const ws=A.words.filter(w=>w.set===si); const learned=ws.filter(w=>T.S.srs[w.id]).length; return {si,ws,learned}; });
  T.page('academy', h('div',{class:'col gap16'}, back(),
    h('div',null,h('h1',null,'المفردات الأكاديمية'),h('p',{class:'muted'},'كلمات تتكرر في نصوص الجامعة والاختبارات. كل مجموعة حوالي 7 دقائق، وتنتقل بعدها إلى بطاقات المراجعة تلقائياً.')),
    sets.map(s=>h('button',{class:'mission',onclick:()=>wordSet(s.si)}, h('div',{class:'ico'},['🔬','⚖️','💡','🏛️'][s.si]), h('div',{class:'grow'},h('div',{class:'b'},A.setNames[s.si]),h('div',{class:'sm muted en',dir:'ltr',style:{textAlign:'start'}},s.ws.slice(0,4).map(w=>w.en).join(', ')+'…'),T.progress(100*s.learned/s.ws.length,'thin')), h('span',{class:'tag '+(s.learned===10?'good':'')},s.learned+'/10')))));
};
function wordSet(si){
  const ws=A.words.filter(w=>w.set===si); const steps=[];
  [ws.slice(0,5),ws.slice(5)].forEach((g,gi)=>{
    g.forEach(w=>steps.push({type:'card',it:w,label:'كلمة أكاديمية',sp:gi}));
    T.shuffle(g).forEach(w=>steps.push(Object.assign(T.ex.mcq(w,T.sample(['en2ar','ar2en','hear'],1)[0]),{sp:gi})));
    T.shuffle(g).forEach(w=>steps.push(Object.assign(T.ex.forItem(w,3),{sp:gi})));
  });
  T.runSession({ steps, srs:false, tag:'مفردات', onExit:()=>T.go('acad-words'), onFinish:S=>{
    ws.forEach(w=>T.srs.add(w.id)); AC().words[si]=1; T.addXp(40); T.save();
    doneScreen({title:'أنهيت «'+A.setNames[si].split(': ')[1]+'»',emoji:'📚',stats:[[Math.round(100*S.first.ok/Math.max(1,S.first.ok+S.first.bad))+'%','دقة الإجابات'],['+'+(S.xp+40),'نقاط'],['10','كلمات جديدة']],
      extra:[h('div',{class:'note'},'أُضيفت الكلمات العشر إلى بطاقات المراجعة. أول مراجعة غداً.')],
      buttons:[si<3?{label:'المجموعة التالية',kind:'primary',fn:()=>wordSet(si+1)}:null,{label:'المفردات',fn:()=>T.go('acad-words')}].filter(Boolean)}); } });
}

/* ---------- reading ---------- */
T.routes['acad-reading'] = () => {
  const rec=AC().reading;
  T.page('academy', h('div',{class:'col gap16'}, back(),
    h('div',null,h('h1',null,'معمل القراءة'),h('p',{class:'muted'},'اقرأ النص مرة واحدة بتركيز، ثم أجب. في صح/خطأ/غير مذكور: «غير مذكور» تعني أن النص لا يقول ذلك لا بالنفي ولا بالإثبات.')),
    A.reading.map(p=>{ const r=rec[p.id]; return h('button',{class:'mission',onclick:()=>readLab(p.id)}, h('div',{class:'ico'},'📖'), h('div',{class:'grow'},h('div',{class:'b en',dir:'ltr',style:{textAlign:'start'}},p.title),h('div',{class:'sm muted'},p.q.length+' أسئلة · حوالي '+p.min+' دقيقة')), r?h('span',{class:'tag good'},r.best+'/'+r.n):null); }),
    h('div',{class:'card soft col'}, h('div',{class:'b'},'طريقة القراءة السريعة'), h('ul',{class:'ul sm'},h('li',null,'اقرأ السؤال أولاً، ثم ابحث عن الكلمات المفتاحية في النص.'),h('li',null,'الجواب يتبع الترتيب غالباً: أسئلة البداية من بداية النص.'),h('li',null,'لا تتوقف عند كلمة صعبة: خمّن المعنى من السياق وأكمل.')))));
};
function readLab(id){
  const p=A.reading.find(x=>x.id===id);
  qFlow({ kind:'reading', id, title:'القراءة', backTo:'acad-reading', qs:p.q, retry:()=>readLab(id),
    top:()=>h('div',{class:'passage'}, h('h4',null,p.title), p.text.map(t=>h('p',null,t))) });
}

/* ---------- listening ---------- */
T.routes['acad-listening'] = () => {
  const rec=AC().listening;
  T.page('academy', h('div',{class:'col gap16'}, back(),
    h('div',null,h('h1',null,'معمل الاستماع'),h('p',{class:'muted'},'نقرأ لك النص بصوت اصطناعي من المتصفح. في الاختبار الحقيقي تسمع مرة واحدة، فجرّب أن تقلّل التكرار تدريجياً.')),
    audioDead() ? h('div',{class:'hint'},'الصوت غير متاح في هذا المتصفح، لذلك سيظهر لك النص مكتوباً مع الأسئلة. هذا أقل فائدة كتدريب استماع، لكنه يدرّب الفهم.') : null,
    A.listening.map(l=>{ const r=rec[l.id]; return h('button',{class:'mission',onclick:()=>listenLab(l.id)}, h('div',{class:'ico'},'🎧'), h('div',{class:'grow'},h('div',{class:'b en',dir:'ltr',style:{textAlign:'start'}},l.title),h('div',{class:'sm muted'},l.q.length+' أسئلة')), r?h('span',{class:'tag good'},r.best+'/'+r.n):null); })));
};
function listenLab(id){
  const l=A.listening.find(x=>x.id===id); const lines=l.sp.map(s=>({t:s[1],sp:s[0]}));
  const transcript=()=>h('details',{class:'card flat',open:true}, h('summary',{class:'b',style:{cursor:'pointer'}},'النص المكتوب (اقرأه بعد الإجابة)'), h('div',{class:'col mt16 en block-en',dir:'ltr'}, l.sp.map(s=>h('p',{style:{margin:0}}, l.sp.some(x=>x[0]===1)?h('b',null,(s[0]?'B: ':'A: ')):null, s[1]))));
  qFlow({ kind:'listening', id, title:'الاستماع', backTo:'acad-listening', qs:l.q, retry:()=>listenLab(id), after:transcript,
    top:()=>{ if(audioDead()) return transcript(); let plays=0, playing=false;
      const info=h('div',{class:'xs muted center'},'اضغط للاستماع. لكل سؤال تحتاج غالباً سماعاً واحداً.');
      const btn=h('button',{class:'listen-btn',onclick:async()=>{ if(playing){ T.tts.stop(); return; } playing=true; plays++; btn.classList.add('playing'); info.textContent='استمعت '+plays+' '+(plays===1?'مرة':'مرات')+'. اضغط مرة أخرى للإيقاف.'; await T.tts.script(lines,{rate:T.S.set.rate}); playing=false; btn.classList.remove('playing'); }}, T.icon('speaker'), h('span',null,'استمع'));
      return h('div',{class:'col gap8'},btn,info); } });
}

/* ---------- speaking ---------- */
T.routes['acad-speaking'] = (params={}) => {
  const tab=params.tab||'ielts1'; const S=A.speaking;
  const tabs=[['ielts1','IELTS الجزء 1'],['ielts2','IELTS الجزء 2'],['ielts3','IELTS الجزء 3'],['toefl','TOEFL مقابلة'],['repeat','استمع وكرّر']];
  const list = tab==='ielts1' ? S.ielts1.map(t=>h('button',{class:'mission',onclick:()=>speakIelts1(t)}, h('div',{class:'ico'},'💬'),h('div',{class:'grow'},h('div',{class:'b en',dir:'ltr',style:{textAlign:'start'}},t.t),h('div',{class:'sm muted'},'3 أسئلة قصيرة'))))
    : tab==='ielts2' ? S.ielts2.map((c,i)=>h('button',{class:'mission',onclick:()=>speakIelts2(i)}, h('div',{class:'ico'},'🗒️'),h('div',{class:'grow'},h('div',{class:'b en',dir:'ltr',style:{textAlign:'start'}},c.t),h('div',{class:'sm muted'},'دقيقة تحضير ودقيقتا حديث'))))
    : tab==='ielts3' ? T.extra.p3List()
    : tab==='toefl' ? S.toefl.map((q,i)=>h('button',{class:'mission',onclick:()=>speakToefl(i)}, h('div',{class:'ico'},'🎙️'),h('div',{class:'grow en block-en',dir:'ltr'},h('div',{class:'b'},q))))
    : [h('button',{class:'btn primary block',onclick:repeatDrill},'ابدأ تمرين «استمع وكرّر» (8 جمل)'), h('div',{class:'note'},'تسمع جملة ثم تعيدها بصوتك. إن كان التعرف على الصوت متاحاً نقارن كلامك بالجملة، وإلا نعتمد على تقييمك الصادق.')];
  T.page('academy', h('div',{class:'col gap16'}, back(),
    h('div',null,h('h1',null,'معمل التحدث'),h('p',{class:'muted'},'تحدّث بصوت عالٍ حتى لو كنت وحدك. الطلاقة عضلة تتدرّب بالكلام وليس بالقراءة.')),
    h('div',{class:'tabs'},tabs.map(([k,l])=>h('button',{'aria-pressed':k===tab,onclick:()=>T.go('acad-speaking',{tab:k})},l))),
    list));
};
function speakIelts1(t){
  let i=0; const next=()=>{ speakPractice({ title:'IELTS الجزء 1: '+t.t, kicker:'سؤال '+(i+1)+' من '+t.q.length, promptText:t.q[i], promptNode:h('div',{class:'prompt en block-en',dir:'ltr'},t.q[i]), prep:0, secs:30, mode:'ielts', backTo:'acad-speaking', backParams:{tab:'ielts1'},
    nextLabel: i<t.q.length-1?'السؤال التالي':'', onNext:()=>{ i++; next(); }, tipAr:'أجب بجملتين أو ثلاث: الجواب + السبب + مثال قصير. لا تكتفِ بكلمة واحدة.' }); }; next();
}
function speakIelts2(k){
  const c=A.speaking.ielts2[k];
  speakPractice({ title:'IELTS الجزء 2', kicker:'بطاقة الحديث', promptText:c.t+'. You should say: '+c.say.join('; ')+'; '+c.end,
    promptNode:h('div',{class:'card col en block-en',dir:'ltr'}, h('div',{class:'b'},'Describe: '+c.t), h('div',null,'You should say:'), h('ul',{class:'ul'},c.say.map(s=>h('li',null,s))), h('div',null,c.end)),
    prep:60, secs:120, mode:'ielts', backTo:'acad-speaking', backParams:{tab:'ielts2'}, tipAr:'خذ دقيقة التحضير لتكتب كلمات مفتاحية فقط، ثم تحدّث بلا توقف. إن نسيت كلمة اشرح بكلمات أخرى.' });
}
function speakToefl(k){
  const q=A.speaking.toefl[k];
  speakPractice({ title:'TOEFL: مقابلة', kicker:'سؤال المقابلة', promptText:q, promptNode:h('div',{class:'prompt en block-en',dir:'ltr'},q), prep:0, secs:45, mode:'toefl', backTo:'acad-speaking', backParams:{tab:'toefl'}, tipAr:'ابدأ برأيك مباشرة، ثم سببان، ثم جملة ختام قصيرة. (الوقت هنا تدريبي).' });
}
function repeatDrill(){
  const items=T.sample(A.speaking.repeat,8).map((r,i)=>({id:'rep.'+i,en:r[0],ar:r[1],kind:'phrase'}));
  T.runSession({ steps:items.map(it=>Object.assign(T.ex.shadow(it),{sp:0})), tag:'استمع وكرّر', onExit:()=>T.go('acad-speaking',{tab:'repeat'}), onFinish:S=>{
    AC().speaking.push({d:T.today(),type:'repeat',words:0}); T.addXp(25); T.save();
    doneScreen({title:'أحسنت!',emoji:'🎙️',stats:[[Math.round(100*S.first.ok/Math.max(1,S.first.ok+S.first.bad))+'%','دقة النطق'],['+'+(S.xp+25),'نقاط'],[items.length,'جمل']],buttons:[{label:'جولة جديدة',kind:'primary',fn:repeatDrill},{label:'العودة',fn:()=>T.go('acad-speaking',{tab:'repeat'})}]}); } });
}
function speakPractice(cfg){
  let phase='ready', left=0, iv=0, rec=null, text='', used=0;
  const canMic=T.stt.supported();
  const cleanup=()=>{ clearInterval(iv); try{rec&&rec.abort();}catch(e){} rec=null; T.tts.stop(); T.leave=null; };
  T.leave=cleanup;
  const body=h('div',{class:'col gap16'});
  const timer=h('div',{class:'timer center'}), live=h('div',{class:'card flat en block-en',dir:'ltr',style:{minHeight:'80px'}}), actions=h('div',{class:'col gap8'}), out=h('div');
  const exit=()=>{ cleanup(); T.go(cfg.backTo,cfg.backParams); };
  const render=()=>{ body.replaceChildren(
    h('span',{class:'kicker'},cfg.kicker||'تحدّث'), cfg.promptNode,
    cfg.tipAr ? h('div',{class:'hint'},cfg.tipAr) : null,
    phase==='prep'||phase==='speak' ? [h('div',{class:'xs muted center'},phase==='prep'?'وقت التحضير':'تحدّث الآن'), timer] : null,
    phase==='speak' ? (canMic ? live : h('div',{class:'hint'},'التعرّف على الصوت غير متاح. تحدّث بصوت عالٍ، وبعدها اكتب ما قلته.')) : null,
    actions, out); };
  const setActions=(...btns)=>actions.replaceChildren(...btns.filter(Boolean));
  const tick=(onEnd)=>{ clearInterval(iv); timer.textContent=T.fmtTime(left); iv=setInterval(()=>{ left--; used++; timer.textContent=T.fmtTime(Math.max(0,left)); if(left>0&&left<=5) T.sfx('tick'); if(left<=0){ clearInterval(iv); onEnd(); } },1000); };
  const startSpeak=()=>{ phase='speak'; left=cfg.secs; used=0; text=''; live.textContent='…'; render();
    T.sfx('rec'); if(canMic) rec=T.stt.start({continuous:true,onInterim:t=>{ text=t; live.textContent=t||'…'; }, onError:c=>T.toast(T.stt.errMsg(c),5000), onEnd:t=>{ if(t) text=t; }});
    setActions(h('button',{class:'btn primary block',onclick:stopSpeak},'أنهيت الحديث')); tick(stopSpeak); };
  const startPrep=()=>{ phase='prep'; left=cfg.prep; render(); setActions(h('button',{class:'btn primary block',onclick:()=>{ clearInterval(iv); startSpeak(); }},'جاهز، ابدأ الآن')); tick(startSpeak); };
  const stopSpeak=()=>{ clearInterval(iv); const secs=used; T.sfx('stop'); try{rec&&rec.stop();}catch(e){}; phase='done'; setTimeout(()=>review(secs),canMic?600:0); };
  const review=secs=>{ render(); const ta=h('textarea',{class:'field en',dir:'ltr',placeholder:'اكتب أو صحّح ما قلته…'}); ta.value=text||'';
    out.replaceChildren(h('div',{class:'col gap16'}, h('div',{class:'b'},canMic?'هذا ما فهمناه من كلامك (صحّحه إن أخطأ التعرّف):':'اكتب ما قلته كما تتذكره:'), ta,
      h('div',{class:'row'}, h('button',{class:'btn primary grow',onclick:()=>evaluate(ta.value,secs,ta)},'قيّم كلامي'), h('button',{class:'btn secondary grow',onclick:()=>{ phase='ready'; text=''; out.replaceChildren(); setReady(); render(); }},'أعد المحاولة')),
      cfg.nextLabel ? h('button',{class:'btn ghost block',onclick:()=>{ cleanup(); cfg.onNext(); }},cfg.nextLabel) : null,
      h('div',{id:'spk-eval'}))); setActions(); };
  const evaluate=(val,secs,ta)=>{ val=val.trim(); const n=val?val.split(/\s+/).length:0; const box=out.querySelector('#spk-eval');
    if(n<5){ box.replaceChildren(h('div',{class:'hint'},'النص قصير جداً للتقييم. حاول أن تقول جملتين على الأقل.')); return; }
    AC().speaking.push({d:T.today(),type:cfg.mode,words:n}); T.addXp(20); T.dailyState().talk=true; T.save();
    if(T.ai.on()) T.feedback.speakingInto(box,{text:val,prompt:cfg.promptText,mode:cfg.mode}); else box.replaceChildren(statsCard(val,{secs:secs||cfg.secs,wpm:true})); };
  const setReady=()=>{ phase='ready'; setActions(h('button',{class:'btn primary block',onclick:cfg.prep?startPrep:startSpeak}, cfg.prep?'ابدأ التحضير ('+cfg.prep+' ثانية)':'ابدأ التحدث ('+cfg.secs+' ثانية)')); };
  setReady(); render();
  T.mount(h('div',{class:'sess'}, h('div',{class:'sess-top'},h('div',{class:'wrap'},h('button',{class:'iconbtn','aria-label':'خروج',onclick:exit},T.icon('close')),h('div',{class:'grow b'},cfg.title))), h('div',{class:'wrap sess-body'},body)));
}

/* ---------- writing ---------- */
T.routes['acad-writing'] = (params={}) => {
  const tab=params.tab||(T.extra.track()==='gt'?'gt':'ielts'); const W=A.writing;
  const tabs=[['ielts','مقال IELTS'],['task1','IELTS مهمة 1'],['gt','رسالة GT'],['disc','نقاش TOEFL'],['email','بريد TOEFL'],['build','بناء جملة'],['up','ارتقِ بأسلوبك'],['guide','أدوات ومراجع']];
  let c;
  if(tab==='ielts') c=[h('div',{class:'note'},'المهمة 2 في IELTS: 250 كلمة على الأقل في حوالي 40 دقيقة. اختر موضوعاً:'), W.ielts2.map((p,i)=>h('button',{class:'mission',onclick:()=>writeIelts(i)}, h('div',{class:'ico'},'📝'),h('div',{class:'grow'},h('div',{class:'b en',dir:'ltr',style:{textAlign:'start'}},p.type),h('div',{class:'sm muted en',dir:'ltr',style:{textAlign:'start'}},p.q.slice(0,70)+'…'))))];
  else if(tab==='task1') c=[h('div',{class:'note'},'Academic Task 1: تصف رسماً أو جدولاً في 150 كلمة على الأقل وحوالي 20 دقيقة. نظرة عامة أولاً ثم السمات الرئيسية.'), T.extra.t1List()];
  else if(tab==='gt') c=[h('div',{class:'note'},'General Training Task 1: رسالة من 150 كلمة على الأقل في حوالي 20 دقيقة، وتغطي نقاطها الثلاث.'), h('div',{class:'card col'}, h('div',{class:'b'},'التحية والخاتمة حسب الرسمية'), T.extra.REG_GUIDE.map(g=>h('div',null,h('div',{class:'b sm'},g[0]),h('div',{class:'sm en',dir:'ltr',style:{textAlign:'start'}},g[1])))), T.extra.gtList()];
  else if(tab==='disc') c=[h('div',{class:'note'},'في TOEFL الجديد: تقرأ سؤال أستاذ ورأيين لطالبين، ثم تكتب مشاركتك بسرعة وبوضوح.'), W.toeflDisc.map((p,i)=>h('button',{class:'mission',onclick:()=>writeDisc(i)}, h('div',{class:'ico'},'💬'),h('div',{class:'grow en block-en',dir:'ltr'},h('div',{class:'b'},p.prof))))];
  else if(tab==='email') c=[h('div',{class:'note'},'كتابة بريد إلكتروني قصير: ضع التحية، ثم المشكلة، ثم الطلب، ثم الشكر.'), W.toeflEmail.map((p,i)=>h('button',{class:'mission',onclick:()=>writeEmail(i)}, h('div',{class:'ico'},'✉️'),h('div',{class:'grow en block-en',dir:'ltr'},h('div',{class:'sm'},p.slice(0,110)+'…'))))];
  else if(tab==='build') c=[h('div',{class:'note'},'ترتيب كلمات لتكوين جملة أكاديمية سليمة. هذا يشبه مهمة «Build a Sentence» في TOEFL.'), h('button',{class:'btn primary block',onclick:buildDrill},'ابدأ 8 جمل')];
  else if(tab==='up') c=[h('div',{class:'note'},'اختر الصياغة الأكاديمية الأفضل. تدريب سريع على الأسلوب والدقة.'), h('button',{class:'btn primary block',onclick:upgradeDrill},'ابدأ 6 أسئلة')];
  else c=[ h('div',{class:'card col'},h('h2',null,'هيكل مقال IELTS'), W.guide.map(g=>h('div',null,h('div',{class:'b'},g[0]),h('div',{class:'sm'},g[1])))),
    h('div',{class:'card col'},h('h2',null,'أدوات الربط'), W.linkers.map(l=>h('div',{class:'col',style:{gap:'4px'}},h('div',{class:'b sm'},l.t),h('div',{class:'row wrap en',dir:'ltr'},l.w.map(w=>h('button',{class:'tag',style:{border:0,cursor:'pointer'},onclick:()=>T.tts.speak(w.replace(/…/g,''))},w))))), h('div',{class:'xs muted'},'اضغط على أي أداة لتسمعها.'))];
  T.page('academy', h('div',{class:'col gap16'}, back(),
    h('div',null,h('h1',null,'معمل الكتابة'),h('p',{class:'muted'},'الكتابة مهارة الإنتاج الأصعب. اكتب تحت وقت، ثم قيّم، ثم أعد الصياغة.')),
    h('div',{class:'tabs'},tabs.map(([k,l])=>h('button',{'aria-pressed':k===tab,onclick:()=>T.go('acad-writing',{tab:k})},l))), c));
};
function writeIelts(i){ const p=A.writing.ielts2[i]; writeScreen({title:'IELTS Writing Task 2',type:'ielts',mode:'ielts',min:250,secs:2400,task:p.q,tab:'ielts',promptNode:h('div',{class:'card col en block-en',dir:'ltr'},h('div',{class:'kicker'},p.type),h('div',{class:'lg'},p.q),h('div',{class:'sm muted'},'Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.'))}); }
function writeDisc(i){ const p=A.writing.toeflDisc[i]; writeScreen({title:'TOEFL: نقاش أكاديمي',type:'toefl-disc',mode:'toefl',min:100,secs:600,task:p.prof+' / '+p.a[0]+': '+p.a[1]+' / '+p.b[0]+': '+p.b[1],tab:'disc',promptNode:h('div',{class:'col gap8 en block-en',dir:'ltr'},h('div',{class:'card col'},h('div',{class:'kicker'},'Professor'),h('div',{class:'b'},p.prof)),h('div',{class:'card flat'},h('b',null,p.a[0]+': '),p.a[1]),h('div',{class:'card flat'},h('b',null,p.b[0]+': '),p.b[1]),h('div',{class:'sm muted'},'Add your own contribution to the discussion. (الحد الأدنى هنا للتدريب: 100 كلمة)'))}); }
function writeEmail(i){ const p=A.writing.toeflEmail[i]; writeScreen({title:'TOEFL: كتابة بريد',type:'toefl-email',mode:'toefl',min:80,secs:420,task:p,tab:'email',promptNode:h('div',{class:'card col en block-en',dir:'ltr'},h('div',{class:'kicker'},'Write an email'),h('div',null,p),h('div',{class:'sm muted'},'(الحد الأدنى هنا للتدريب: 80 كلمة)'))}); }
function writeScreen(cfg){
  let t0=0, iv=0;
  const cleanup=()=>{ clearInterval(iv); T.leave=null; }; T.leave=cleanup;
  const ta=h('textarea',{class:'field en',dir:'ltr',placeholder:'Start writing here…',style:{minHeight:'260px'}});
  const wc=h('span',{class:'chip en'},'0 / '+cfg.min), tm=h('span',{class:'chip en'},'0:00'); const out=h('div');
  const count=()=>{ const n=ta.value.trim()?ta.value.trim().split(/\s+/).length:0; wc.textContent=n+' / '+cfg.min; wc.style.background=n>=cfg.min?'var(--good-soft)':''; if(!t0){ t0=Date.now(); iv=setInterval(()=>{ const s=(Date.now()-t0)/1000; tm.textContent=T.fmtTime(s); tm.style.background=s>cfg.secs?'var(--bad-soft)':''; },1000); } return n; };
  ta.addEventListener('input',count);
  const submit=()=>{ const n=count(); if(n<20){ T.toast('اكتب 20 كلمة على الأقل ليتم التقييم'); return; } clearInterval(iv); const secs=t0?(Date.now()-t0)/1000:0; ta.disabled=true; sub.disabled=true;
    AC().writing.push({d:T.today(),type:cfg.type,words:n,secs:Math.round(secs)}); T.addXp(30); T.addActivity(secs,0); T.save();
    out.replaceChildren(h('div',{class:'hint'},n<cfg.min?'كتبت '+n+' كلمة، والهدف '+cfg.min+'. في الاختبار الحقيقي النقص في الطول يكلّفك درجات.':'الطول جيد. الآن الجودة.'));
    const box=h('div'); out.append(box);
    if(T.ai.on()) T.feedback.writingInto(box,{text:ta.value,task:cfg.task,mode:cfg.mode}); else box.append(statsCard(ta.value,{min:cfg.min,secs}));
    if(cfg.after) out.append(cfg.after());
    out.append(h('div',{class:'row'},h('button',{class:'btn secondary grow',onclick:()=>T.go('acad-writing',{tab:cfg.tab})},'موضوع آخر'),h('button',{class:'btn ghost grow',onclick:()=>{ ta.disabled=false; sub.disabled=false; out.replaceChildren(); }},'عدّل نصّي'))); };
  const sub=h('button',{class:'btn primary block',onclick:submit},'انتهيت، قيّم كتابتي');
  T.mount(h('div',{class:'sess'}, h('div',{class:'sess-top'},h('div',{class:'wrap'},h('button',{class:'iconbtn','aria-label':'خروج',onclick:async()=>{ if(!ta.value.trim()||await T.confirm('تخرج الآن؟ النص الذي كتبته لن يُحفظ.','اخرج','danger')){ cleanup(); T.go('acad-writing',{tab:cfg.tab}); } }},T.icon('close')),h('div',{class:'grow b'},cfg.title),tm,wc)),
    h('div',{class:'wrap sess-body'}, cfg.promptNode, h('div',{class:'xs muted'},'الوقت الموصى به: '+Math.round(cfg.secs/60)+' دقيقة. يبدأ المؤقت عند أول حرف. ليس فيه إجبار.'), ta, sub, out)));
}
function buildDrill(){
  const items=T.sample(A.writing.build,8).map((r,i)=>({id:'bld.'+i,en:r[0],ar:r[1],kind:'phrase'}));
  T.runSession({ steps:items.map(it=>Object.assign(T.ex.build(it),{sp:0})), tag:'بناء جملة', onExit:()=>T.go('acad-writing',{tab:'build'}), onFinish:S=>{
    AC().writing.push({d:T.today(),type:'build',words:0}); T.addXp(25); T.save();
    doneScreen({title:'أحسنت!',emoji:'🧩',stats:[[Math.round(100*S.first.ok/Math.max(1,S.first.ok+S.first.bad))+'%','الدقة'],['+'+(S.xp+25),'نقاط'],[items.length,'جمل']],buttons:[{label:'جولة جديدة',kind:'primary',fn:buildDrill},{label:'العودة',fn:()=>T.go('acad-writing',{tab:'build'})}]}); } });
}
function upgradeDrill(){
  const qs=T.shuffle(A.writing.upgrade).map(u=>({t:'mcq',q:'Which is the best version of: “'+u[0]+'”?',o:u[1],a:u[2],why:'الصياغة الصحيحة: [['+u[1][u[2]]+']]'}));
  qFlow({ kind:'tasks', id:'upgrade', title:'ارتقِ بأسلوبك', backTo:'acad-writing', qs, retry:upgradeDrill });
}

/* ---------- exam guide & planner ---------- */
T.routes['acad-exam'] = () => {
  const plc=T.S.placement, tg=T.targetOf(T.S.profile.target), E_=A.exam;
  const planCard = () => {
    if(!plc) return h('div',{class:'card goldsoft col'},h('b',null,'الخطة الزمنية'),h('p',{class:'sm'},'نحتاج نتيجة اختبار المستوى أولاً لنقدّر المدة.'),h('button',{class:'btn primary',onclick:()=>T.go('placement')},'ابدأ اختبار المستوى'));
    const need=T.thetaOfIelts(tg.ielts), gap=Math.max(0,need-plc.theta), hrs=Math.round(gap*200), mins=T.S.profile.mins;
    const months = m => { const h_=hrs/(m/60); return Math.max(1,Math.round(h_/30)); };
    const days = T.S.profile.testDate ? Math.round(T.dayNum(T.S.profile.testDate)-T.todayNum()) : null;
    const dateInp=h('input',{class:'field',type:'date',value:T.S.profile.testDate||'',onchange:e=>{ T.S.profile.testDate=e.target.value; T.save(); T.refresh(); }});
    return h('div',{class:'card col'}, h('h2',null,'الخطة الزمنية لهدف '+tLabel(tg)),
      gap<=0.2 ? h('p',null,'تقديرك الحالي يقارب الهدف. خصّص وقتك لنمط الأسئلة والتوقيت وتقييم كتابتك وتحدثك.')
      : [ h('p',null,'الفجوة التقديرية: ',h('b',null,gap.toFixed(1)+' مستوى CEFR'),'، أي حوالي ',h('b',null,hrs+' ساعة'),' تعلّم موجّه حسب قاعدة كامبريدج التقريبية (نحو 200 ساعة للمستوى الواحد).'),
        h('table',{class:'t'}, h('thead',null,h('tr',null,h('th',null,'وقتك اليومي'),h('th',null,'المدة التقريبية'))), h('tbody',null,[mins,30,60,120].filter((m,i,a)=>a.indexOf(m)===i).sort((a,b)=>a-b).map(m=>h('tr',null,h('td',null,m+' دقيقة'+(m===mins?' (خطتك)':'')),h('td',null,months(m)<24?months(m)+' شهراً تقريباً':(months(m)/12).toFixed(1)+' سنوات'))))),
        h('div',{class:'xs muted'},'هذه قاعدة عامة وليست وعداً: التقدّم الفعلي يختلف كثيراً بين الأشخاص، ويتسارع مع الانغماس (قراءة، أفلام، محادثة حقيقية) ومع الجلسات القصيرة اليومية.') ],
      h('div',{class:'col gap8'},h('label',{class:'b sm'},'موعد اختبارك (اختياري)'),dateInp),
      days!==null ? (days<=0 ? h('div',{class:'hint'},'الموعد قد مضى أو هو اليوم. اختر تاريخاً جديداً.') : (gap>0.2 ? h('div',{class:'hint'},'باقي '+days+' يوماً. لبلوغ الهدف خلالها تحتاج تقريباً '+Math.round(hrs*60/days)+' دقيقة يومياً'+(hrs*60/days>240?'، وهذا كثير جداً: فكّر في تأجيل الموعد أو خفض الهدف.':'.')) : h('div',{class:'hint'},'باقي '+days+' يوماً. ركّز على تدريب الاختبار.'))) : null); };
  T.page('academy', h('div',{class:'col gap16'}, back(),
    h('div',null,h('h1',null,'دليل الاختبار والخطة'),h('p',{class:'muted'},'ملخص لما تحتاج معرفته قبل أن تختار IELTS أو TOEFL.')),
    planCard(), T.disclaimer(),
    h('div',{class:'card col'},h('h2',null,'IELTS Academic مقابل TOEFL iBT'),
      h('div',{class:'scroll-x'},h('table',{class:'t'},h('thead',null,h('tr',null,h('th',null,'الجانب'),h('th',{class:'en'},'IELTS Academic'),h('th',{class:'en'},'TOEFL iBT (من يناير 2026)'))),h('tbody',null,E_.rows.map(r=>h('tr',null,h('td',{class:'b'},r[0]),h('td',null,rich(r[1])),h('td',null,rich(r[2]))))))),
      h('div',{class:'xs muted'},'المصادر: ielts.org وets.org. التفاصيل قد تتغير، فتحقق من الموقع الرسمي قبل الحجز.')),
    h('div',{class:'card col'},h('h2',null,'جدول المقارنة التقريبي'),
      h('div',{class:'scroll-x'},h('table',{class:'t'},h('thead',null,h('tr',null,h('th',null,'IELTS'),h('th',null,'TOEFL (1–6)'),h('th',null,'CEFR'),h('th',null,'TOEFL (0–120)'))),h('tbody',null,E_.conv.map(r=>h('tr',null,r.map(c=>h('td',{class:'en'},c))))))),
      h('div',{class:'xs muted'},'مبني على جدول مطابقة ETS بين IELTS وTOEFL الجديد (1–6)، ومقابل 0–120 متاح لمن تقدّم حتى يناير 2028. قد لا تقبل جامعتك المقياس الجديد بعد، فاسأل برنامجك.')),
    h('div',{class:'card soft col'},h('h3',null,'كيف تختار؟'),h('ul',{class:'ul sm'},
      h('li',null,'IELTS: تحدث مع ممتحن حقيقي وأسئلة متنوعة. مناسب إذا كنت تفضّل الحوار البشري وتقبل مهام كتابة أطول.'),
      h('li',null,'TOEFL الجديد: أقصر وكله على الحاسوب، والأسئلة تتكيّف مع مستواك. مناسب إذا كنت مرتاحاً مع الكتابة على الحاسوب.'),
      h('li',null,'القاعدة الأهم: افتح صفحة قبول برنامجك واعرف أي اختبار ودرجة تقبل، ثم اختر.')))));
};
T.acad = { writeScreen, speakPractice, qFlow, statsCard, doneScreen };
})();
