/* Mini IELTS / TOEFL-style mock: timed sections (reading, listening played once, grammar & vocabulary), no feedback until the end,
   then an error analysis by question type. Built only from this app's own banks; it is a practice simulation, not a band predictor. */
(function(){
const {h,rich} = T; const A = T.data.academy, D = T.data;
const AC = () => T.S.academy;
const TFAR = {'True':'صحيح','False':'خطأ','Not Given':'غير مذكور'};
const TYPE_AR = { tfng:'صح / خطأ / غير مذكور', mcq:'اختيار من متعدد (قراءة)', fill:'إكمال الفراغ', lmcq:'أسئلة الاستماع', gram:'القواعد والمفردات' };
const SEC_AR = { reading:'القراءة', listening:'الاستماع', gram:'القواعد والمفردات' };
const LIMIT = { reading:12*60, listening:9*60, gram:6*60 };
const norm = s => T.norm(String(s)).replace(/\s+/g,' ');
const lev = (a,b) => { const m=[]; for(let i=0;i<=a.length;i++){ m[i]=[i]; } for(let j=1;j<=b.length;j++) m[0][j]=j;
  for(let i=1;i<=a.length;i++) for(let j=1;j<=b.length;j++) m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]===b[j-1]?0:1)); return m[a.length][b.length]; };
const mocks = () => (AC().mocks = AC().mocks || []);

function leastUsed(list, key){ const used={}; mocks().forEach(m=>{ const id=m.ids&&m.ids[key]; if(id) used[id]=(used[id]||0)+1; });
  return T.shuffle(list).sort((a,b)=>(used[a.id]||0)-(used[b.id]||0))[0]; }

function buildExam(){
  const rp=leastUsed(A.reading,'reading'), lp=leastUsed(A.listening,'listening');
  const th=T.S.placement?Math.round(T.clamp(T.S.placement.theta,1,6)):3, lo=T.clamp(th-1,1,4), lv=[lo,lo+1,lo+2];
  const gram=[]; lv.forEach(L=>T.sample(D.gv.filter(x=>x[0]===L),4).forEach(x=>gram.push(x)));
  return {
    ids:{ reading:rp.id, listening:lp.id },
    reading:{ p:rp, qs:rp.q.map(q=>({ type:q.t==='fill'?'fill':(q.t==='tfng'?'tfng':'mcq'), q:q.q, o:q.o, a:q.a, why:q.why })) },
    listening:{ l:lp, qs:lp.q.map(q=>({ type:'lmcq', q:q.q, o:q.o, a:q.a })) },
    gram:{ qs:gram.map(x=>({ type:'gram', q:x[1], o:[x[2]].concat(x[3]), a:0, topic:x[4], blank:true })) }
  };
}

/* ---------- small screens ---------- */
const screen = (children) => new Promise(res=>{ T.mount(h('div',{class:'sess'}, h('div',{class:'wrap sess-body',style:{justifyContent:'center'}}, h('div',{class:'col gap16'}, children(res))))); });

/* ---------- one timed section ---------- */
function runSection(cfg){
  return new Promise(res=>{
    const out=cfg.qs.map(q=>({ q, type:q.type, topic:q.topic, ok:false, answered:false, chosen:null, shown:null }));
    let i=0, left=cfg.limit, done=false, iv=0; const t0=Date.now();
    const stop = () => { clearInterval(iv); T.tts.stop(); };
    const end = (timeout) => { if(done) return; done=true; stop(); T.leave=null; res({ out, used:Math.round((Date.now()-t0)/1000), limit:cfg.limit, timeout }); };
    T.leave = () => { done=true; stop(); };
    const timer = h('span',{class:'en',dir:'ltr',style:{fontWeight:700,fontVariantNumeric:'tabular-nums'}},T.fmtTime(left));
    iv=setInterval(()=>{ left--; timer.textContent=T.fmtTime(left); if(left===60){ T.sfx('tick'); T.toast('باقي دقيقة واحدة',2000); } if(left<=0) end(true); },1000);
    const topNode = cfg.top ? cfg.top() : null;
    function show(){
      const o=out[i], q=o.q; const fixed=q.type==='tfng';
      const opts = q.type==='fill' ? null : (o.shown = o.shown || (fixed ? q.o.map((t,k)=>({t,k})) : T.shuffle(q.o.map((t,k)=>({t,k})))));
      const nextBtn=h('button',{class:'btn primary block',onclick:()=>{ if(i<out.length-1){ i++; show(); } else end(false); }}, i<out.length-1?'التالي':'أنهِ القسم');
      let node;
      if(q.type==='fill'){
        const inp=h('input',{class:'field en',dir:'ltr',type:'text',autocomplete:'off',autocapitalize:'off',spellcheck:'false',placeholder:'اكتب الكلمة…',value:o.chosen||''});
        inp.addEventListener('input',()=>{ o.chosen=inp.value; o.answered=!!inp.value.trim(); o.ok=q.a.some(a=>norm(a)===norm(inp.value)); });
        node=h('div',{class:'col gap16'}, h('div',{class:'prompt'},'أكمل بكلمة واحدة من النص:'), h('div',{class:'q en block-en',dir:'ltr'},q.q), inp);
      } else {
        const list=h('div',{class:'opts'});
        opts.forEach(x=>{ const b=h('button',{class:'opt en'+(o.chosen===x.k?' sel':''),onclick:()=>{ list.querySelectorAll('button').forEach(y=>y.classList.remove('sel')); b.classList.add('sel'); o.chosen=x.k; o.answered=true; o.ok=(x.k===q.a); T.sfx('tick'); }}, x.t, q.type==='tfng'?h('span',{class:'xs muted',style:{marginInlineStart:'auto'}},TFAR[x.t]):null); list.append(b); });
        node=h('div',{class:'col gap16'},
          h('div',{class:'prompt en block-en',dir:'ltr'}, q.type==='tfng'?'Is this statement True, False or Not Given?':(q.blank?'Choose the correct word or phrase.':q.q)),
          (q.type==='tfng'||q.blank) ? h('div',{class:'q en block-en',dir:'ltr'},q.q) : null, list);
      }
      const top=h('div',{class:'sess-top'}, h('div',{class:'wrap'}, h('button',{class:'iconbtn','aria-label':'خروج',onclick:async()=>{ if(await T.confirm('تخرج من المحاكاة؟ لن تُحفظ نتيجتها.','اخرج','danger')){ done=true; stop(); T.leave=null; T.go('academy'); } }},T.icon('close')),
        h('div',{class:'grow col',style:{gap:'4px'}}, h('div',{class:'row between xs muted'},h('span',null,cfg.title),h('span',{class:'row',style:{gap:'10px'}},timer,h('span',{class:'en',dir:'ltr'},(i+1)+' / '+out.length))), T.progress(100*i/out.length,'thin'))));
      T.mount(h('div',{class:'sess'}, top, h('div',{class:'wrap sess-body'}, topNode, node), h('div',{class:'sess-bar'},h('div',{class:'wrap'},nextBtn))));
    }
    show();
  });
}

/* ---------- the three sections ---------- */
async function doSection(key, ex, n){
  const lim=LIMIT[key];
  const intro = { reading:'اقرأ النص ثم أجب. لا ترى الجواب الصحيح حتى نهاية المحاكاة.', listening:'سيُشغَّل التسجيل مرة واحدة فقط. اضغط «شغّل» عندما تكون جاهزاً، ثم أجب.', gram:'اختر الكلمة أو العبارة الصحيحة. لا يوجد شرح حتى النهاية.' }[key];
  await screen(res=>[ h('div',{class:'center',style:{fontSize:'2.6rem'}},{reading:'📖',listening:'🎧',gram:'🧩'}[key]), h('h1',{class:'center'},'القسم '+n+': '+SEC_AR[key]),
    h('div',{class:'card col'}, h('div',{class:'row between'},h('span',{class:'muted'},'الوقت'),h('b',{class:'en'},T.fmtTime(lim))), h('div',{class:'row between'},h('span',{class:'muted'},'الأسئلة'),h('b',{class:'en'},String(ex[key].qs.length))), h('div',{class:'sm'},intro)),
    h('button',{class:'btn primary block',onclick:()=>res()},'ابدأ القسم والمؤقّت')]);
  let top=null;
  if(key==='reading'){ const p=ex.reading.p; top=()=>h('div',{class:'passage'}, h('h4',null,p.title), p.text.map(t=>h('p',null,t))); }
  if(key==='listening'){ const l=ex.listening.l; top=()=>{ let played=false, playing=false; const info=h('div',{class:'xs muted center'},'يُشغَّل مرة واحدة فقط.');
      const btn=h('button',{class:'listen-btn',onclick:async()=>{ if(played||playing) return; playing=true; btn.classList.add('playing'); info.textContent='جارٍ التشغيل…'; const t=Date.now();
        try{ await T.tts.script(l.sp.map(s=>({t:s[1],sp:s[0]}))); }catch(e){} playing=false; btn.classList.remove('playing');
        if(Date.now()-t<1500){ info.textContent='لم يعمل الصوت. اضغط مرة أخرى.'; return; } played=true; btn.disabled=true; info.textContent='انتهى التسجيل (لا إعادة في الاختبار الحقيقي).'; }}); return h('div',{class:'col gap8'},btn,info); }; }
  return runSection({ title:SEC_AR[key], limit:lim, qs:ex[key].qs, top });
}

/* ---------- analysis ---------- */
const TFADV = {
  ng_as_tf:'اخترت «صح» أو «خطأ» لعبارة «غير مذكور». القاعدة: إذا لم تجد في النص جملة تثبت العبارة أو تنفيها بوضوح فالجواب Not Given، حتى لو كانت العبارة منطقية في الواقع.',
  tf_as_ng:'اخترت «غير مذكور» لعبارة يتناولها النص فعلاً. ابحث عن الجملة المقابلة بالكلمات المفتاحية ومرادفاتها: إن وجدتها فاحكم بـ True أو False، وإذا لم تجد الموضوع أصلاً فهو Not Given.',
  t_f:'بدّلت بين «صح» و«خطأ». انتبه للنفي وللكلمات الحدّية (all, most, only, never) فهي تقلب المعنى.'
};
const ADVICE = {
  mcq:'في أسئلة الاختيار من متعدد: حدّد مكان الجواب في النص أولاً ثم طابق الخيارات. استبعد الخيار الذي يقول أكثر أو أقل مما يقوله النص.',
  fill:'في إكمال الفراغ: انقل الكلمة كما وردت في النص، وانتبه للإملاء وللمفرد والجمع.',
  lmcq:'في أسئلة الاستماع: ركّز على الأرقام والأوقات وكلمات التحويل (but, however, actually)، فالجواب يأتي غالباً بصياغة مختلفة عن المسموع.',
  gram:'القواعد والمفردات: راجع المهام المرتبطة بالمواضيع الضعيفة أدناه ثم أعد المحاكاة.'
};
function analyse(secs){
  const all=[].concat(secs.reading.out, secs.listening?secs.listening.out:[], secs.gram.out);
  const types={}, topics={}, tf={ng_as_tf:0,tf_as_ng:0,t_f:0}, spell=[]; let unanswered=0;
  all.forEach(o=>{ const t=types[o.type]=types[o.type]||[0,0]; t[1]++; if(o.ok) t[0]++; if(!o.answered) unanswered++;
    if(o.ok) return;
    if(o.type==='gram'){ topics[o.topic]=(topics[o.topic]||0)+1; }
    if(o.type==='tfng' && o.answered){ const c=o.q.o[o.chosen], a=o.q.o[o.q.a]; if(a==='Not Given') tf.ng_as_tf++; else if(c==='Not Given') tf.tf_as_ng++; else tf.t_f++; }
    if(o.type==='fill' && o.answered && o.q.a.some(a=>lev(norm(a),norm(o.chosen))<=2)) spell.push(o); });
  return { types, topics, tf, spell, unanswered, total:all.length, score:all.filter(o=>o.ok).length };
}
const pct = (a,b) => b?Math.round(100*a/b):0;
const correctText = o => o.type==='fill' ? o.q.a[0] : o.q.o[o.q.a];
const chosenText = o => !o.answered ? 'بلا إجابة' : (o.type==='fill' ? o.chosen : o.q.o[o.chosen]);

function report(rec, fresh){
  const prev = mocks().length>1 ? mocks()[mocks().length-2] : null;
  const sec = Object.keys(rec.secs).map(k=>{ const s=rec.secs[k], p=pct(s[0],s[1]); return h('div',{class:'hbar'}, h('span',null,SEC_AR[k]), h('div',{class:'scale'},h('i',{style:{width:p+'%'}})), h('span',{class:'val en'},s[0]+'/'+s[1])); });
  const tps = Object.keys(rec.types).sort((a,b)=>pct(rec.types[a][0],rec.types[a][1])-pct(rec.types[b][0],rec.types[b][1]));
  const tRows = tps.map(k=>{ const [a,n]=rec.types[k], p=pct(a,n); return h('div',{class:'row',style:{alignItems:'flex-start'}}, h('span',{class:'tag '+(p>=75?'good':(p>=50?'gold':'bad')),dir:'ltr'},p+'%'), h('div',{class:'grow'}, h('div',{class:'b'},TYPE_AR[k]+' ('+a+'/'+n+')'), p<75?h('div',{class:'sm muted'},ADVICE[k]):null)); });
  const tfNotes = [];
  if(rec.tf){ if(rec.tf.ng_as_tf) tfNotes.push(TFADV.ng_as_tf); if(rec.tf.tf_as_ng) tfNotes.push(TFADV.tf_as_ng); if(rec.tf.t_f) tfNotes.push(TFADV.t_f); }
  const topicKeys = Object.keys(rec.topics||{}).sort((a,b)=>rec.topics[b]-rec.topics[a]).slice(0,3);
  const miss = k => (D.missions||[]).find(m=>(m.tp||[]).includes(k));
  const timeNotes = [];
  Object.keys(rec.secs).forEach(k=>{ const s=rec.secs[k]; if(s[3]) timeNotes.push('نفد وقت «'+SEC_AR[k]+'» قبل أن تنهي كل الأسئلة. تدرّب على إنهاء السؤال خلال دقيقة تقريباً وانتقل عند التعثّر.'); else if(s[2]<s[4]*0.35 && s[0]/s[1]<0.7) timeNotes.push('أنهيت «'+SEC_AR[k]+'» بسرعة كبيرة مقارنة بالوقت وأخطأت في عدد من الأسئلة. استعمل الوقت الزائد للمراجعة.'); });
  const total=rec.score, n=rec.total, p=pct(total,n);
  return h('div',{class:'col gap16'},
    h('div',{class:'card brand col',style:{textAlign:'center',gap:'6px'}}, h('span',{class:'xs',style:{opacity:.85}},'نتيجة المحاكاة المصغّرة · '+rec.date),
      h('div',{class:'en',style:{fontSize:'3.2rem',fontWeight:700,lineHeight:1}},total+' / '+n), h('div',null,p+'% إجابات صحيحة'+(prev?(' · الفرق عن المرة السابقة: '+(p-pct(prev.score,prev.total)>=0?'+':'')+(p-pct(prev.score,prev.total))+'%'):'')),
      rec.unanswered?h('div',{class:'sm',style:{opacity:.9}},'بلا إجابة: '+rec.unanswered):null),
    h('div',{class:'card col'}, h('h2',null,'حسب القسم'), h('div',{class:'bars'},sec), h('div',{class:'xs muted'},'نسبة الفرق بين الأقسام أهم من الرقم الكلي. هذه عيّنة صغيرة، لا تعطي علامة IELTS أو TOEFL رسمية ولا تقديراً دقيقاً لها.')),
    h('div',{class:'card col'}, h('h2',null,'تحليل الأخطاء حسب نوع السؤال'), tRows,
      tfNotes.length?h('div',{class:'hint col',style:{gap:'6px'}}, tfNotes.map(t=>h('div',null,t))):null,
      rec.spell&&rec.spell>0?h('div',{class:'hint'},'أخطأت في '+rec.spell+' إجابة بفارق حرفين أو أقل عن الصحيحة، أي أنها غالباً أخطاء إملاء. راجع الكتابة بعد الانتهاء.'):null),
    (topicKeys.length)?h('div',{class:'card col'}, h('h2',null,'مواضيع القواعد التي تحتاج مراجعة'), topicKeys.map(k=>{ const m=miss(k); return h('div',{class:'col',style:{gap:'6px'}}, h('div',{class:'row'}, h('span',{class:'tag bad',style:{flex:'none'}},rec.topics[k]+' '+(rec.topics[k]===1?'خطأ':'أخطاء')), h('div',{class:'grow b'},D.topics[k]||k)), m?h('button',{class:'btn secondary sm',style:{alignSelf:'flex-start'},onclick:()=>T.go('learn')},'مهمة مناسبة: '+m.ar):null); })):null,
    timeNotes.length?h('div',{class:'card col'}, h('h2',null,'الوقت'), h('ul',{class:'ul sm'},timeNotes.map(t=>h('li',null,t)))):null,
    fresh && fresh.length ? h('details',{class:'card flat'}, h('summary',{class:'b',style:{cursor:'pointer'}},'راجع أسئلتك وإجاباتك ('+fresh.filter(o=>!o.ok).length+' خطأ)'),
      h('div',{class:'col mt16'}, fresh.map(o=>h('div',{class:'q col',style:{gap:'2px'}}, h('div',{class:'row'},h('span',{class:'tag '+(o.ok?'good':'bad')},o.ok?'صح':'خطأ'),h('div',{class:'en grow sm',dir:'ltr'},o.q.q.replace('___','[ … ]'))),
        !o.ok?h('div',{class:'en sm',dir:'ltr'},'إجابتك: '+chosenText(o)+' · الصحيح: '+correctText(o)):null, (!o.ok&&o.q.why)?h('div',{class:'sm'},rich(o.q.why)):null)))) : null,
    T.disclaimer(),
    h('div',{class:'card soft col'}, h('div',{class:'b'},'الخطوة التالية'), h('div',{class:'sm'},'اختر نوع السؤال الأضعف أعلاه وتدرّب عليه في المعمل المناسب، ثم أعد المحاكاة بعد أسبوع لتقارن. الكتابة والتحدث لهما معملان بمؤقت في الأكاديمي.'),
      h('div',{class:'row wrap'}, h('button',{class:'btn primary grow',onclick:()=>T.go('acad-mock',{go:1})},'محاكاة جديدة'), h('button',{class:'btn secondary grow',onclick:()=>T.go('academy')},'الأكاديمي'))));
}

/* ---------- routes ---------- */
T.routes['acad-mock'] = async (params={}) => {
  const list=mocks();
  if(!params.go){
    const last=list[list.length-1];
    const hist = list.length ? h('div',{class:'card col'}, h('h3',null,'محاولاتك السابقة'), list.slice(-5).reverse().map(m=>h('div',{class:'row between sm'},h('span',{class:'muted'},m.date),h('b',{class:'en',dir:'ltr'},m.score+'/'+m.total+' · '+pct(m.score,m.total)+'%')))) : null;
    return T.page('academy', h('div',{class:'col gap16'},
      h('button',{class:'btn ghost sm',style:{alignSelf:'flex-start'},onclick:()=>T.go('academy')},T.icon('back','flip'),' الأكاديمي'),
      h('div',null,h('h1',null,'محاكاة مصغّرة'),h('p',{class:'muted'},'نسخة قصيرة بظروف قريبة من الاختبار: مؤقّت صارم، استماع مرة واحدة، وبلا تصحيح أثناء الحل. في النهاية تحصل على تحليل لأخطائك حسب نوع السؤال.')),
      h('div',{class:'card col'}, h('div',{class:'row between'},h('span',null,'📖 القراءة'),h('b',{class:'en'},'12:00')), h('div',{class:'row between'},h('span',null,'🎧 الاستماع'),h('b',{class:'en'},'09:00')), h('div',{class:'row between'},h('span',null,'🧩 القواعد والمفردات'),h('b',{class:'en'},'06:00')),
        h('div',{class:'xs muted'},'المدة حوالي 30 دقيقة. المواد من بنك التطبيق المحدود، لذلك تتكرر مع الوقت. هذه ليست علامة رسمية. لقياس دقيق استعمل اختبارات التدريب الرسمية من IELTS أو ETS.')),
      T.tts.supported()&&!T.tts.broken?null:h('div',{class:'hint'},'الصوت غير متاح الآن، لذلك سنتخطى قسم الاستماع.'),
      h('button',{class:'btn primary block',onclick:()=>T.go('acad-mock',{go:1})},'ابدأ المحاكاة'),
      last?h('button',{class:'btn secondary block',onclick:()=>T.go('acad-mock-report')},'عرض آخر تقرير'):null, hist));
  }
  const ex=buildExam(); const secs={}; const audioOK=T.tts.supported()&&!T.tts.broken;
  const t0=Date.now();
  secs.reading=await doSection('reading',ex,1); if(T.cur.name!=='acad-mock') return;
  if(audioOK){ secs.listening=await doSection('listening',ex,2); if(T.cur.name!=='acad-mock') return; }
  secs.gram=await doSection('gram',ex,audioOK?3:2); if(T.cur.name!=='acad-mock') return;
  const an=analyse(secs);
  if(T.errs) secs.gram.out.filter(o=>!o.ok).forEach(o=>T.errs.add({id:'gv:'+o.q.q,q:o.q.q,o:o.q.o,a:0,topic:o.topic,src:'mock'}));
  const rec={ date:T.today(), ids:ex.ids, score:an.score, total:an.total, unanswered:an.unanswered, types:an.types, topics:an.topics, tf:an.tf, spell:an.spell.length,
    secs:{} };
  Object.keys(secs).forEach(k=>{ const s=secs[k]; rec.secs[k]=[s.out.filter(o=>o.ok).length, s.out.length, s.used, s.timeout?1:0, s.limit]; });
  list.push(rec); if(list.length>12) list.splice(0,list.length-12);
  T.addXp(30+3*an.score); T.addActivity((Date.now()-t0)/1000, an.total); T.save();
  T.go('acad-mock-report',{fresh:true,all:[].concat(secs.reading.out,secs.listening?secs.listening.out:[],secs.gram.out)});
};

T.routes['acad-mock-report'] = (params={}) => {
  const list=mocks(); if(!list.length) return T.go('acad-mock');
  const rec=list[list.length-1]; if(params.fresh){ T.confetti(30); T.sfx('done'); }
  const cum={}; list.forEach(m=>Object.keys(m.types||{}).forEach(k=>{ const c=cum[k]=cum[k]||[0,0]; c[0]+=m.types[k][0]; c[1]+=m.types[k][1]; }));
  T.page('academy', h('div',{class:'col gap16'},
    h('button',{class:'btn ghost sm',style:{alignSelf:'flex-start'},onclick:()=>T.go('academy')},T.icon('back','flip'),' الأكاديمي'),
    report(rec, params.all),
    list.length>1 ? h('div',{class:'card col'}, h('h3',null,'كل محاولاتك ('+list.length+')'), Object.keys(cum).map(k=>h('div',{class:'row between sm'},h('span',null,TYPE_AR[k]),h('b',{class:'en',dir:'ltr'},pct(cum[k][0],cum[k][1])+'% ('+cum[k][0]+'/'+cum[k][1]+')')))) : null));
};
})();
