/* Welcome (onboarding), home (daily plan), and "me" (progress, settings, backup) */
(function(){
const {h,E,rich} = T;
const GOALS = [
  {id:'talk',ic:'💬',ar:'أتحدث بثقة في حياتي اليومية'},
  {id:'exam',ic:'🎓',ar:'أستعد لـ IELTS أو TOEFL'},
  {id:'study',ic:'🏛️',ar:'أدرس أو أعمل بالإنجليزية'},
  {id:'travel',ic:'✈️',ar:'أسافر وأتعامل مع الناس'}];
const MINS = [5,10,15,20];

/* a segmented control that updates in place (no re-render, no scroll jump) */
function seg(options, get, set){
  const wrap = h('div',{class:'seg',role:'group'});
  const paint = () => wrap.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed', String(options[i][0]===get())));
  options.forEach(([v,l])=>wrap.append(h('button',{type:'button',onclick:()=>{ set(v); paint(); }}, l)));
  paint(); return wrap;
}
function sw(label, sub, get, set){
  const inp = h('input',{type:'checkbox',checked:!!get(),onchange:e=>set(e.target.checked),'aria-label':label});
  return h('label',{class:'switch'}, h('div',null,h('div',{class:'b'},label),sub?h('div',{class:'xs muted'},sub):null), inp);
}
const pref = (k,v) => { T.S.set[k]=v; T.applyPrefs(); T.save(); };

/* ---------- welcome ---------- */
let W = null;
T.routes.welcome = () => {
  if(!W) W = {step:0, name:T.S.profile.name||'', goal:T.S.profile.goal||'talk', mins:T.S.profile.mins||10};
  const save = () => { Object.assign(T.S.profile,{name:W.name.trim(),goal:W.goal,mins:W.mins}); T.save(); };
  const dots = h('div',{class:'dots',style:{margin:'4px 0 8px'}}, [0,1,2,3].map(i=>h('i',{class:i<W.step?'on':i===W.step?'cur':''})));
  const go = n => { W.step=n; T.go('welcome'); };
  let body;
  if(W.step===0){
    const pt = (ic,t,s)=>h('div',{class:'row',style:{alignItems:'flex-start'}}, h('div',{style:{fontSize:'1.6rem'}},ic), h('div',null,h('div',{class:'b'},t),h('div',{class:'sm muted'},s)));
    body = [ h('div',{class:'center',style:{marginTop:'12px'}}, h('div',{class:'logo-lg'},T.logo()), h('h1',{class:'mt16'},'طلاقة'), h('p',{class:'lg muted mt8'},'تكلّم الإنجليزية أسرع، بخطوات قصيرة تناسب تركيزك.')),
      h('div',{class:'ablaq'}),
      h('div',{class:'col gap16'},
        pt('⏱️','سبرينتات من 3 دقائق','كل درس قصير ومحدد، ويُنهى بمكافأة. مناسب لمن يتشتت بسهولة.'),
        pt('🗣️','المحادثة أولاً','تتعلم عبارات حقيقية من مواقف حياتية، وتنطقها بصوتك من أول يوم.'),
        pt('🔁','لا أقفال ولا ضغط','لو غبت يوماً لا تنهار سلسلتك: عندك «يوم راحة» مجاني.'),
        pt('🎓','طريق إلى IELTS وTOEFL','اختبار مستوى تكيّفي على معيار CEFR، وقسم أكاديمي يحضّرك للجامعة.')),
      h('button',{class:'btn primary block',onclick:()=>go(1)},'هيا نبدأ') ];
  } else if(W.step===1){
    const name = h('input',{class:'field',type:'text',value:W.name,placeholder:'اسمك (اختياري)',maxlength:'24',autocomplete:'off',oninput:e=>{ W.name=e.target.value; }});
    const cards = h('div',{class:'col gap8'}, GOALS.map(g=>h('button',{class:'opt',type:'button',onclick:e=>{ W.goal=g.id; cards.querySelectorAll('.opt').forEach(x=>x.classList.remove('sel')); e.currentTarget.classList.add('sel'); }}, h('span',{style:{fontSize:'1.5rem'}},g.ic), h('span',{class:'grow'},g.ar))));
    [...cards.children].forEach((b,i)=>{ if(GOALS[i].id===W.goal) b.classList.add('sel'); });
    body = [ h('div',null,h('h1',null,'كيف نناديك؟'),h('p',{class:'muted mt8'},'نستخدم الاسم للتحية فقط. يبقى على جهازك.')), name,
      h('h2',{class:'mt16'},'ما هدفك الأول؟'), cards,
      h('button',{class:'btn primary block',onclick:()=>{ save(); go(2); }},'التالي') ];
  } else if(W.step===2){
    const desc = h('div',{class:'note'});
    const upd = () => { desc.textContent = W.mins<=5?'ممتاز للبداية. 5 دقائق كل يوم تغلب ساعة في الأسبوع.' : W.mins<=10?'خيار متوازن. سبرينت أو سبرينتان ومراجعة.' : W.mins<=15?'جيد لمن يريد تقدّماً أسرع.' : 'طموح! تذكّر أن تأخذ استراحات قصيرة.'; };
    body = [ h('div',null,h('h1',null,'كم دقيقة يومياً؟'),h('p',{class:'muted mt8'},'اختر رقماً تقدر تلتزم به حتى في أسوأ أيامك. الأقل المنتظم أفضل من الأكثر المتقطع.')),
      seg(MINS.map(m=>[m,m+' د']), ()=>W.mins, v=>{ W.mins=v; upd(); }), desc,
      h('div',{class:'card soft col'},h('div',{class:'b'},'نصائح لتركيز أفضل'),h('ul',{class:'ul sm'},h('li',null,'التطبيق يعطيك استراحة قصيرة بعد كل سبرينت.'),h('li',null,'في «تقدّمي» يمكنك تفعيل «وضع التركيز» لإخفاء كل ما هو ثانوي.'),h('li',null,'إن تعبت اضغط «دقيقتان فقط» من الرئيسية.'))),
      h('button',{class:'btn primary block',onclick:()=>{ save(); go(3); }},'التالي') ];
    upd();
  } else {
    body = [ h('div',null,h('h1',null,'نعرف مستواك أولاً؟'),h('p',{class:'muted mt8'},'اختبار تكيّفي يحدد مستواك من A1 إلى C2، ويقدّر ما يقابله في IELTS وTOEFL، ثم يختار لك نقطة البداية المناسبة. لا تقلق من الأخطاء، فاختيار «لا أعرف» أفضل من التخمين.')),
      h('button',{class:'btn primary block',onclick:()=>{ save(); T.S.onboarded=true; T.save(); W=null; T.go('placement'); }},'ابدأ اختبار المستوى'),
      h('button',{class:'btn ghost block',onclick:()=>{ save(); T.S.onboarded=true; T.save(); W=null; T.go('learn'); }},'تخطَّ، وابدأ من الصفر') ];
  }
  T.mount(h('div',{class:'sess'}, h('div',{class:'wrap sess-body',style:{paddingTop:'20px'}}, dots, h('div',{class:'col gap16'},body),
    W.step>0 ? h('button',{class:'btn ghost',style:{alignSelf:'flex-start'},onclick:()=>go(W.step-1)},T.icon('back','flip'),' رجوع') : null)));
};

/* ---------- home ---------- */
const greet = () => { const hr=new Date().getHours(); return hr<5?'مساء النور':hr<12?'صباح الخير':hr<18?'نهارك سعيد':'مساء الخير'; };
function weekChart(){
  const t=T.todayNum(); const names=['ح','ن','ث','ر','خ','ج','س'];
  const days=[]; for(let k=6;k>=0;k--){ const ds=T.dayStr(t-k), rec=T.S.days[ds]; days.push({ds,xp:rec?rec.xp:0,min:rec?rec.min:0,d:new Date(ds+'T00:00:00').getDay(),today:k===0}); }
  const mx=Math.max(T.goalXp(),...days.map(d=>d.xp));
  return h('div',{class:'week',role:'img','aria-label':'نقاط آخر 7 أيام: '+days.map(d=>d.xp).join('، ')}, days.map(d=>h('div',{class:'d'+(d.today?' today':'')}, h('b',null,d.xp||''), h('i',{style:{height:Math.max(3,Math.round(92*d.xp/mx))+'%'}}), h('span',null,names[d.d]))));
}
T.routes.home = () => {
  if(!T.S.onboarded && !T.S.placement) return T.go('welcome');
  const p=T.S.profile, d=T.dailyState(), due=T.srs.count(), cur=T.learn.current(), nsp=T.learn.nextSprint(cur);
  const rec=T.dayRec(), goal=T.goalXp(), pct=Math.round(100*T.clamp(rec.xp/goal,0,1));
  const lv=T.level(T.S.xp), hasSrs=Object.keys(T.S.srs).length>0;
  const steps=[];
  if(due>0||d.review) steps.push({t:due>0?'راجع '+due+' بطاقة':'المراجعة اليوم', m:due>0?'حوالي '+Math.max(1,Math.round(due*.25))+' دقيقة':'أحسنت، لا شيء مستحق', done:d.review, fn:()=>due>0?T.review.start():T.go('review')});
  steps.push({t:'سبرينت: '+cur.ar, m:'السبرينت '+(nsp+1)+' من 3 · حوالي 3 دقائق', done:d.learn, fn:()=>T.learn.run(cur,nsp)});
  steps.push({t:'تحدّث 3 دقائق', m:T.ai.on()?'محادثة مع المعلّم الذكي':'ردود ونطق من مهامك', done:d.talk, fn:()=>T.ai.on()?T.go('talk'):T.talk.drill()});
  const mode=T.energy();
  if(mode!=='normal'){ steps.length=0;
    if(mode==='low'){ steps.push({t:'مراجعة سريعة (دقيقتان)', m:'بطاقات قليلة، بدون ضغط', done:d.review, fn:()=>T.review.quick()}); }
    steps.push({t:'استمع وردّد', m:mode==='audio'?'بدون شاشة تقريباً: استمع وكرّر بصوتك':'جلسة استماع هادئة من مهمتك', done:d.listen, fn:()=>T.go('listen')}); }
  const nextIdx=steps.findIndex(s=>!s.done), allDone=nextIdx<0;
  const setMode=(m)=>{ T.S.energy={date:T.today(),mode:m}; T.save(); T.refresh(); };
  const energyRow=h('div',{class:'col',style:{gap:'6px'}}, h('div',{class:'xs muted'},'كيف طاقتك اليوم؟'),
    h('div',{class:'chips',role:'group','aria-label':'طاقة اليوم'}, [['normal','💪 عادي'],['low','🌿 يوم هادئ'],['audio','🎧 صوت فقط']].map(([k,l])=>h('button',{class:'chip'+(mode===k?' on':''),'aria-pressed':mode===k?'true':'false',onclick:()=>setMode(k)},l))),
    mode!=='normal'?h('div',{class:'xs muted'},mode==='low'?'هدف اليوم نصف المعتاد. القليل يكفي وسلسلتك محفوظة.':'اليوم بلا كتابة: استماع وترديد فقط. هدف اليوم نصف المعتاد.'):null);
  const part=T.S.ptPartial&&T.S.ptPartial.part;
  T.page('home', h('div',{class:'col gap16'},
    h('div',{class:'hello'}, h('h1',null,((T.S.shop&&T.S.shop.avatar)?T.S.shop.avatar+' ':'')+greet()+(p.name?'، '+p.name:'')), h('div',{class:'muted'},'المستوى '+lv.n+' · '+T.levelName(lv.n))),
    h('div',{class:'card col'},
      h('div',{class:'row'}, h('div',{class:'ring',style:{'--p':pct}},h('span',null,pct+'%')),
        h('div',{class:'grow'}, h('div',{class:'b'},rec.xp>=goal?'حققت هدف اليوم! '+rec.xp+' نقطة':'هدف اليوم: '+rec.xp+' من '+goal+' نقطة'), h('div',{class:'sm muted'},allDone?'أنجزت خطة اليوم. كل دقيقة إضافية مكسب.':'ابدأ بأصغر خطوة وسيتبعها الباقي.'))),
      h('div',{class:'row sm'}, T.flame(), h('span',null,'سلسلة '+T.S.streak.n+' يوم'), h('span',{class:'muted'},'· أيام راحة مجانية: '+T.S.streak.freeze))),
    energyRow,
    T.rewards.chestCard(),
    T.plan.card(),
    T.errs.card(),
    T.remind.offerCard(),
    T.shopCard(),
    (!T.S.placement||part) ? h('div',{class:'card goldsoft col'}, h('h3',null,part?'عندك اختبار غير مكتمل':'حدّد مستواك'), h('p',{class:'sm'},part?'تكمل من حيث وقفت.':'اختبار تكيّفي يحدد مستواك ويقدّر ما يقابله في IELTS وTOEFL.'), h('button',{class:'btn primary',onclick:()=>T.go('placement')},part?'أكمل الاختبار':'ابدأ الاختبار')) : null,
    h('div',{class:'sectitle',style:{margin:'8px 0 0'}},h('h2',null,'خطة اليوم'),h('span',{class:'xs muted',dir:'ltr'},steps.filter(s=>s.done).length+' / '+steps.length)),
    h('div',{class:'plan'}, steps.map((s,i)=>h('button',{class:'step'+(s.done?' done':(i===nextIdx?' next':'')),onclick:s.fn}, h('div',{class:'num'}, s.done?T.icon('check'):(i+1)), h('div',{class:'grow'},h('div',{class:'b'},s.t),h('div',{class:'meta'},s.m)), i===nextIdx?T.icon('arrow','flip'):null))),
    allDone ? h('div',{class:'card goldsoft center'},'🎉 أنجزت اليوم. استمتع بالراحة، أو خذ جولة إضافية.') : null,
    h('button',{class:'btn secondary block',onclick:()=>T.review.quick()}, T.icon('bolt'),' دقيقتان فقط'),
    h('div',{class:'optional col gap16'},
      h('div',{class:'sectitle',style:{margin:'12px 0 0'}},h('h2',null,'آخر 7 أيام')),
      h('div',{class:'card'},weekChart()),
      !hasSrs ? h('div',{class:'note'},'نصيحة: بعد إنهاء أول مهمتين تبدأ بطاقات المراجعة بالظهور هنا.') : null)));
};

/* ---------- AI tutor setup (free Gemini key) ---------- */
T.routes.aisetup = () => {
  const hosted = T.ai.provider==='claude';
  const input = h('input',{class:'field',dir:'ltr',type:'text',autocomplete:'off',autocapitalize:'off',spellcheck:'false',placeholder:'AQ.… أو AIza…',value:T.ai.provider==='gemini'?T.ai.key():''});
  const out = h('div',{class:'hint',style:{display:'none'}});
  const say = (txt, bad) => { out.style.display='block'; out.style.color=bad?'var(--bad)':'var(--good)'; out.textContent=txt; };
  const save = h('button',{class:'btn primary block',onclick:async()=>{
    const k=input.value.replace(/[\s"']/g,''); input.value=k;
    if(!/^(AIza|AQ\.)/.test(k)){ say('المفتاح يبدأ بـ AQ. أو AIza. انسخه من Google AI Studio.',true); return; }
    if(!/^[\w.\-~+\/=]{30,}$/.test(k)){ say('المفتاح يبدو ناقصاً. اضغط أيقونة النسخ بجانب المفتاح في AI Studio بدل تحديده يدوياً، ثم الصقه هنا.',true); return; }
    save.disabled=true; save.textContent='جارٍ الاختبار…'; T.ai.setKey(k); await T.ai.init();
    try{ const r=await T.ai.test(); if(r.ok){ say('يعمل! النموذج المستخدم: '+r.model,false); T.sfx('done'); T.confetti(30); } else say('وصل الرد لكنه غير متوقع. جرّب مرة ثانية.',true); }
    catch(e){ say(T.ai.err(e)+(e&&e.status?' (رمز '+e.status+')':''),true); T.sfx('no'); if(e&&(e.code==='bad_key'||e.code==='key_type')){ T.ai.setKey(''); await T.ai.init(); } }
    save.disabled=false; save.textContent='احفظ واختبر';
  }},'احفظ واختبر');
  const open = () => { const url='https://aistudio.google.com/apikey'; const B=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Browser; try{ if(B) B.open({url}); else window.open(url,'_blank'); }catch(e){} };
  T.page('me', h('div',{class:'col gap16'},
    h('div',{class:'row'},h('button',{class:'iconbtn','aria-label':'رجوع',onclick:()=>T.go(T.cur.params&&T.cur.params.from||'me')},T.icon('back')),h('h2',null,'المعلّم الذكي (مجاني)')),
    hosted ? h('div',{class:'card goldsoft'},'المعلّم الذكي مفعّل تلقائياً هنا عبر Claude، ولا تحتاج مفتاحاً.') : [
    h('div',{class:'card col'},
      h('div',{class:'b'},T.ai.on()?'✅ المعلّم الذكي مفعّل'+(T.ai.model()?' · '+T.ai.model():''):'يعمل بمفتاح مجاني من Google. خطوات لمرة واحدة:'),
      h('ol',{class:'sm col',style:{paddingInlineStart:'20px',gap:'6px',margin:0}},
        h('li',null,'اضغط «افتح Google AI Studio» وسجّل الدخول بحساب Google.'),
        h('li',null,'اختر Create API key ثم انسخ المفتاح.'),
        h('li',null,'ارجع هنا والصقه في الخانة ثم «احفظ واختبر».')),
      h('button',{class:'btn secondary block',onclick:open},'افتح Google AI Studio'),
      input, save, out,
      T.ai.on() ? h('button',{class:'btn ghost',onclick:async()=>{ T.ai.setKey(''); await T.ai.init(); T.refresh(); }},'احذف المفتاح من هذا الجهاز') : null),
    h('div',{class:'note'},'خصوصية: المفتاح يُحفظ على جهازك فقط ولا يدخل في النسخة الاحتياطية. نصوصك التي ترسلها للمعلّم تذهب إلى Google لمعالجتها، والاستخدام المجاني قد يستخدمه Google لتحسين منتجاته، فلا تكتب معلومات شخصية حساسة. الحد المجاني محدود يومياً وفي الدقيقة، وإن انتهى ينتظر التطبيق حتى يتجدد.')]));
};

/* ---------- audio diagnostics ---------- */
T.routes.diag = () => {
  const rows=h('div',{class:'col'}), out=h('div',{class:'card flat en',dir:'ltr',style:{minHeight:'64px'}},h('span',{class:'muted'},'…'));
  const row=(k,v,ok)=>h('div',{class:'diag-row'},h('span',null,k),h('b',{style:{color:ok===true?'var(--good)':ok===false?'var(--bad)':'var(--ink)'}},v));
  const refresh=async()=>{ const d=await T.stt.diag(); const vs=T.tts.voices.length;
    rows.replaceChildren(
      row('نوع التعرّف على الصوت', d.native?'أندرويد (أصلي)':d.web?'المتصفح':'غير متوفر', d.native||d.web),
      d.native ? row('خدمة التعرّف على الجهاز', d.available?'متوفرة':'غير متوفرة', !!d.available) : null,
      d.native ? row('إذن الميكروفون', ({granted:'ممنوح','prompt':'لم يُطلب بعد','prompt-with-rationale':'لم يُطلب بعد',denied:'مرفوض'})[d.perm]||String(d.perm), d.perm==='granted') : null,
      row('تسجيلات الحوارات المدمجة', T.clips.set?String(T.clips.set.size)+' مقطع':'غير موجودة', !!T.clips.set),
      row('محرك صوت المعلّم الذكي', T.tts.synthOk()?'متوفر':'غير متوفر', !!T.tts.synthOk()),
      row('أصوات النطق الإنجليزية في الجهاز', vs?String(vs):'لا يوجد', vs?true:null),
      row('المؤثرات الصوتية', T.S.set.sfx?'مفعّلة':'متوقفة', !!T.S.set.sfx)); };
  const testMic=h('button',{class:'btn primary block',onclick:()=>{
      if(!T.stt.supported()){ T.toast(T.stt.errMsg('no-service'),5000); return; }
      out.replaceChildren(h('span',{class:'muted'},'Say a sentence in English…')); T.sfx('rec'); testMic.disabled=true;
      T.stt.start({ onInterim:t=>{ out.textContent=t||'…'; }, onError:c=>{ out.replaceChildren(h('span',{style:{color:'var(--bad)'},dir:'rtl'},T.stt.errMsg(c))); },
        onEnd:t=>{ testMic.disabled=false; T.sfx('stop'); if(t) out.textContent=t; else if(!out.querySelector('span')) out.replaceChildren(h('span',{class:'muted',dir:'rtl'},'لم يُلتقط كلام.')); refresh(); } }); }},T.icon('mic'),' اختبر الميكروفون وتحدّث بالإنجليزية');
  T.page('me', h('div',{class:'col gap16'},
    h('div',{class:'row'},h('button',{class:'iconbtn','aria-label':'رجوع',onclick:()=>T.go('me')},T.icon('back')),h('h2',null,'تشخيص الميكروفون والصوت')),
    h('div',{class:'card col'},rows),
    h('div',{class:'card col'},h('h3',null,'جرّب الميكروفون'),testMic,out,h('div',{class:'xs muted'},'إن ظهر النص هنا فالتعرّف يعمل. إن لم يظهر، أرسل لي ما كُتب في الجدول أعلاه.')),
    h('div',{class:'card col'},h('h3',null,'التسجيل بدون إنترنت'),h('div',{class:'sm'},'التعرّف على الصوت يتم عبر خدمة Google على هاتفك، وتحتاج إنترنت افتراضياً. لتشغيله بدون إنترنت حمّل حزمة الإنجليزية: إعدادات الهاتف ← Google ← إعدادات تطبيقات Google ← البحث والصوت ← الصوت ← التعرّف على الكلام دون اتصال ← حمّل English (US). الأسماء قد تختلف قليلاً حسب نوع الهاتف.')),
    h('div',{class:'card col'},h('h3',null,'جرّب المؤثرات'),
      h('div',{class:'row wrap'},[['ok','صح'],['no','خطأ'],['done','إنجاز'],['star','نجمة'],['streak','سلسلة'],['coin','نقاط'],['go','انطلق']].map(([k,l])=>h('button',{class:'btn secondary',onclick:()=>{ T.sfx(k); }},l))),
      h('button',{class:'btn secondary',onclick:()=>T.tts.speak('Hello! Your speakers are working.')},T.icon('speaker'),' جرّب صوت النطق'))));
  refresh();
};

/* ---------- me ---------- */
T.routes.me = () => {
  const S=T.S, lv=T.level(S.xp), plc=S.placement;
  const totalMin=Math.round(T.sum(Object.values(S.days).map(x=>x.min||0)));
  const doneM=T.data.missions.filter(m=>S.missions[m.id]&&S.missions[m.id].done.every(Boolean)).length;
  const code=h('textarea',{class:'field en',dir:'ltr',readonly:true,style:{minHeight:'90px',fontSize:'.8rem'}}); const imp=h('textarea',{class:'field en',dir:'ltr',placeholder:'الصق رمز النسخة الاحتياطية هنا',style:{minHeight:'90px',fontSize:'.8rem'}});
  const voices=T.tts.voices;
  const stat=(b,s)=>h('div',{class:'stat'},h('b',null,b),h('span',null,s));
  const grp=(title,...kids)=>h('div',{class:'card col'},h('h2',null,title),...kids);
  const voiceSel = voices.length ? h('select',{class:'field',onchange:e=>{ pref('voice',e.target.value); }}, h('option',{value:''},'تلقائي'), voices.map(v=>h('option',{value:v.name,selected:S.set.voice===v.name},v.name+' ('+v.lang+')'))) : null;
  T.page('me', h('div',{class:'col gap16'},
    h('div',{class:'card brand col'}, h('div',{class:'row between'}, h('div',null,h('div',{class:'xs',style:{opacity:.85}},'مستواك في التطبيق'),h('div',{style:{fontSize:'2rem',fontWeight:700}},lv.n+' · '+T.levelName(lv.n))), h('div',{style:{width:'44px'},html:'<svg viewBox="0 0 24 24"><path fill="var(--gold)" d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3L12 17l-5.6 3.2 1.2-6.3L3 9.6l6.3-.8z"/></svg>'})),
      T.progress(100*(S.xp-lv.from)/(lv.to-lv.from),'gold'), h('div',{class:'xs',style:{opacity:.9}},S.xp+' نقطة · '+(lv.to-S.xp)+' للمستوى التالي')),
    h('div',{class:'stats'}, stat(S.streak.n,'سلسلة الأيام'),stat(S.streak.best,'أطول سلسلة'),stat(totalMin+' د','وقت التعلّم')),
    h('div',{class:'stats'}, stat(doneM+'/'+T.data.missions.length,'مهام مكتملة'),stat(T.srs.mastered(),'عبارات متقنة'),stat(Object.keys(S.srs).length,'عبارات في المراجعة')),
    T.rewards.shelf(),
    h('div',{class:'card'},h('h3',{style:{marginBottom:'8px'}},'آخر 7 أيام'),weekChart()),
    plc ? h('div',{class:'card col'}, h('div',{class:'row between'},h('h3',null,'نتيجة اختبار المستوى'),h('span',{class:'lvl'},plc.cefr)), h('div',{class:'sm muted'},'بتاريخ '+plc.date+(plc.quick?' (نسخة سريعة)':'')), h('div',{class:'row'},h('button',{class:'btn secondary grow',onclick:()=>T.go('ptresult')},'عرض النتيجة'),h('button',{class:'btn ghost grow',onclick:()=>T.go('placement')},'أعد الاختبار')))
        : h('div',{class:'card goldsoft col'},h('b',null,'لم تجرِ اختبار المستوى بعد'),h('button',{class:'btn primary',onclick:()=>T.go('placement')},'ابدأ الاختبار')),
    grp('تعلّمي',
      h('div',{class:'col gap8'},h('label',{class:'b sm'},'الاسم'),h('input',{class:'field',type:'text',value:S.profile.name,maxlength:'24',placeholder:'اسمك',oninput:e=>{ S.profile.name=e.target.value.trim(); T.save(); }})),
      h('div',{class:'col gap8'},h('label',{class:'b sm'},'الوقت اليومي'),seg(MINS.map(m=>[m,m+' د']),()=>S.profile.mins,v=>{ S.profile.mins=v; T.save(); })),
      h('div',{class:'col gap8'},h('label',{class:'b sm'},'الترجمة العربية في الحوارات'),seg([['tap','عند الضغط'],['always','دائماً'],['never','أبداً']],()=>S.set.gloss,v=>pref('gloss',v)))),
    T.remind.supported() ? grp('التذكير اليومي',
      sw('ذكّرني كل يوم','إشعار لطيف على هذا الهاتف بالوقت الذي تختاره. لا يحتاج إنترنت.',()=>T.remind.on(),async v=>{ if(v){ const r=await T.remind.enable(); if(r.ok) T.sfx('done'); else T.toast(r.why==='denied'?T.remind.msgDenied:'تعذّر تفعيل التذكير الآن.',6000); } else await T.remind.disable(); T.refresh(); }),
      T.remind.on() ? h('div',{class:'row'},h('label',{class:'b sm grow'},'وقت التذكير'),h('input',{class:'field',style:{maxWidth:'140px'},type:'time',value:(S.set.remind&&S.set.remind.time)||'20:00',dir:'ltr',onchange:e=>{ if(e.target.value) T.remind.setTime(e.target.value).then(()=>T.toast('تم تحديث وقت التذكير')); }})) : null) : null,
    grp('الصوت',
      h('div',{class:'col gap8'},h('label',{class:'b sm'},'سرعة النطق'),seg([[.75,'بطيئة'],[.92,'عادية'],[1.1,'سريعة']],()=>S.set.rate,v=>pref('rate',v))),
      T.clips.set ? h('div',{class:'xs muted'},'الحوارات والعبارات والاستماع تُشغَّل من تسجيلات صوتية مدمجة في التطبيق (امرأة ورجل)، فلا تحتاج أصواتاً مثبّتة على الهاتف.') : null,
      T.tts.native() ? (()=>{ const sel=h('select',{class:'field','aria-label':'صوت المعلّم'}); const say=()=>T.tts.speak('Hi! I am your English tutor. Let us practise together.');
        T.tts.loadNative().then(vs=>{ const nm={ 'en-US':'أمريكي','en-GB':'بريطاني','en-AU':'أسترالي','en-IN':'هندي','en-CA':'كندي' }, cnt={}; sel.replaceChildren(h('option',{value:''},'تلقائي'), vs.map(v=>{ cnt[v.lang]=(cnt[v.lang]||0)+1; return h('option',{value:v.name,selected:S.set.nvoice===v.name},(v.net?'جودة عالية · ':'')+(nm[v.lang]||v.lang)+' · صوت '+cnt[v.lang]); })); if(!vs.length) sel.disabled=true; });
        sel.onchange=()=>{ pref('nvoice',sel.value); say(); };
        return h('div',{class:'col gap8'},h('label',{class:'b sm'},'صوت المعلّم الذكي'),h('div',{class:'row'},sel,h('button',{class:'btn secondary',onclick:say},T.icon('speaker'),' جرّب')),h('div',{class:'xs muted'},'جرّب عدة أصوات واختر الأوضح لك. المتوفر يعتمد على محرك الصوت في هاتفك.')); })() : null,
      T.stt.supported() ? sw('التعرّف على الصوت دون إنترنت (تجريبي)','قد لا يعمل على بعض الهواتف. إن توقّف الميكروفون أو لم يلتقط كلامك أبقِه مطفأً.',()=>S.set.offlineStt===true,v=>{ pref('offlineStt',v); }) : null,
      voiceSel ? h('div',{class:'col gap8'},h('label',{class:'b sm'},'صوت الجهاز (للنصوص غير المسجّلة)'),voiceSel) : (T.clips.set ? null : h('div',{class:'xs muted'},'لا توجد أصوات إنجليزية مثبّتة على هذا الجهاز.')),
      h('button',{class:'btn secondary',onclick:()=>T.tts.speak('Hello! I am ready to practice English with you.')},T.icon('speaker'),' جرّب الصوت'),
      sw('المؤثرات الصوتية','نغمات حماسية عند الصح والخطأ والإنجاز',()=>S.set.sfx,v=>{ pref('sfx',v); if(v) T.sfx('done'); }),
      h('div',{class:'col gap8'},h('label',{class:'b sm'},'مستوى المؤثرات'),h('input',{class:'vol',type:'range',min:'0.2',max:'1',step:'0.05',value:String(typeof S.set.vol==='number'?S.set.vol:.8),'aria-label':'مستوى المؤثرات',oninput:e=>{ S.set.vol=+e.target.value; T.save(); },onchange:()=>T.sfx('ok')})),
      sw('الاهتزاز','اهتزاز خفيف مع الإجابات والإنجازات',()=>S.set.vib!==false,v=>{ pref('vib',v); if(v) T.haptic('done'); }),
      h('button',{class:'btn secondary',onclick:()=>T.go('aisetup')},T.ai.on()?'✨ المعلّم الذكي: مفعّل':'✨ فعّل المعلّم الذكي (مجاني)'),
      h('button',{class:'btn secondary',onclick:()=>T.go('diag')},T.icon('mic'),' تشخيص الميكروفون والصوت')),
    grp('الراحة والتركيز',
      h('div',{class:'col gap8'},h('label',{class:'b sm'},'المظهر'),seg([['auto','تلقائي'],['light','فاتح'],['dark','داكن']],()=>S.set.theme,v=>pref('theme',v))),
      h('div',{class:'col gap8'},h('label',{class:'b sm'},'حجم الخط'),seg([[.9,'صغير'],[1,'عادي'],[1.15,'كبير'],[1.3,'أكبر']],()=>S.set.fs,v=>pref('fs',v))),
      sw('وضع التركيز','يخفي العناصر الثانوية في الشاشة الرئيسية',()=>S.set.focus,v=>pref('focus',v)),
      sw('تقليل الحركة','يوقف الرسوم والتأثيرات المتحركة',()=>S.set.motion==='off',v=>pref('motion',v?'off':'auto')),
      sw('مؤقت الجلسة','يظهر الوقت المنقضي أثناء التمارين',()=>S.set.timer,v=>pref('timer',v))),
    grp('نسخة احتياطية',
      h('p',{class:'sm muted'},'بياناتك محفوظة على هذا الجهاز. انسخ الرمز لتنقلها إلى جهاز آخر أو لتحفظها.'),
      h('button',{class:'btn secondary',onclick:()=>{ code.value=T.exportCode(); code.select(); try{ navigator.clipboard.writeText(code.value).then(()=>T.toast('نُسخ الرمز'),()=>T.toast('حدّد الرمز وانسخه يدوياً')); }catch(e){ T.toast('حدّد الرمز وانسخه يدوياً'); } }},'إنشاء رمز النسخة الاحتياطية'), code,
      imp, h('button',{class:'btn secondary',onclick:async()=>{ if(!imp.value.trim()) return; if(!await T.confirm('سيستبدل هذا الرمز بياناتك الحالية. تتابع؟','استعادة','danger')) return; if(T.importCode(imp.value)){ T.applyPrefs(); T.toast('تمت الاستعادة'); T.go('home'); } else T.toast('الرمز غير صالح'); }},'استعادة من رمز')),
    grp('عن التطبيق',
      h('button',{class:'btn secondary',onclick:()=>T.go('privacy')},'🔒 الخصوصية وبياناتي'),
      h('p',{class:'sm'},'«طلاقة» يعتمد منهج «تكلّم أولاً»: مواقف حقيقية، جلسات من 3 دقائق، تكرار متباعد، ونطق بصوتك. بنك الأسئلة والمواد كتبت خصيصاً للتطبيق.'),
      h('p',{class:'sm muted'},'نتائج المستوى وما يقابلها في IELTS وTOEFL تقديرات تعليمية مبنية على إطار CEFR وجداول ETS المنشورة، وليست علامات رسمية. التطبيق مستقل وغير تابع لـ ETS أو IELTS أو أي جامعة.')),
    h('button',{class:'btn danger block',onclick:async()=>{ if(await T.confirm('سيُحذف كل تقدّمك ومفتاح المعلّم الذكي والتذكيرات من هذا الجهاز ولا يمكن التراجع. تأكيد؟','احذف كل شيء','danger')){ await T.wipe(); T.applyPrefs(); T.toast('تم الحذف'); T.go('welcome'); } }},'حذف كل بياناتي')));
};

/* Privacy & data: what is stored, what leaves the phone, which permissions, and how to delete it */
T.wipe = async () => { try{ localStorage.removeItem('talaqa.aikey'); localStorage.removeItem('talaqa.aimodel'); }catch(e){} try{ await T.remind.cancelAll(); }catch(e){} try{ T.tts.stop(); }catch(e){} T.reset(); };
T.routes.privacy = () => {
  const item = (t,b) => h('div',{class:'col gap8'},h('div',{class:'b'},t),h('div',{class:'sm'},b));
  T.page('me', h('div',{class:'col gap16'},
    h('div',{class:'row'}, h('button',{class:'iconbtn','aria-label':'رجوع',onclick:()=>T.go('me')},T.icon('back')), h('h1',{class:'grow'},'الخصوصية وبياناتي')),
    h('div',{class:'card soft sm'},'باختصار: تقدّمك وإعداداتك على هاتفك فقط، ولا نملك حساباً ولا خادماً لجمع بياناتك. لا يحفظ التطبيق أي تسجيل صوتي. الأجزاء التي تمرّ عبر خدمات Google مذكورة بوضوح أدناه.'),
    h('div',{class:'card col'},
      item('📱 أين تُحفظ بياناتك','التقدّم والنقاط والبطاقات والإعدادات تُحفظ في تخزين التطبيق على هذا الجهاز. لا تُرسل إلى أي مكان. النسخة الاحتياطية رمز تنسخه أنت بنفسك.'),
      item('🎙️ الميكروفون والتعرّف على نطقك','عند الضغط على الميكروفون يلتقط التطبيق صوتك ليحوّله إلى نص عبر خدمة التعرّف على الكلام في Google الموجودة على هاتفك، وقد يُرسل الصوت إلى خوادم Google لمعالجته. لا يخزّن طلاقة أي تسجيل. الخيار التجريبي «دون إنترنت» يفضّل المعالجة على الهاتف إن كانت حزمة الإنجليزية محمّلة.'),
      item('🤖 المعلّم الذكي (اختياري)','لا يعمل إلا إذا أضفت مفتاح Gemini الخاص بك. عندها تُرسل نصوصك (المحادثة وتقييم الكتابة والكلام المحوّل إلى نص) إلى Google Gemini. الاستخدام المجاني قد تستخدمه Google لتحسين منتجاتها، فلا تكتب معلومات شخصية حساسة. المفتاح يُحفظ على جهازك فقط ولا يدخل في النسخة الاحتياطية، ويمكنك حذفه في أي وقت.'),
      item('🔊 صوت النطق','الحوارات مسجّلة مسبقاً داخل التطبيق وتعمل دون إنترنت. أما ردود المعلّم الذكي فتُنطق بمحرك الصوت في أندرويد، وقد يستخدم خدمة Google إذا اخترت صوتاً عالي الجودة يعمل عبر الإنترنت.'),
      item('🔔 التذكير اليومي','إشعار محلي يُجدوَل على هاتفك ولا يرسل أي بيانات. تُطلب صلاحية الإشعارات فقط عند تفعيله، ويمكن إيقافه في أي وقت.')),
    h('div',{class:'card col'}, h('h2',null,'الأذونات التي يطلبها التطبيق'),
      h('ul',{class:'sm',style:{paddingInlineStart:'18px',margin:0,lineHeight:'1.9'}},
        h('li',null,'الميكروفون: لتدريب النطق والمحادثة الصوتية.'),
        h('li',null,'الإنترنت: للمعلّم الذكي وللتعرّف على الصوت.'),
        h('li',null,'الإشعارات: للتذكير اليومي (اختياري).'),
        h('li',null,'الاهتزاز: لاستجابة اللمس (يمكن إيقافه).'),
        h('li',null,'التشغيل بعد إعادة تشغيل الهاتف: ليبقى التذكير اليومي فعّالاً.'))),
    h('div',{class:'card col'}, h('h2',null,'بياناتك بيدك'),
      h('button',{class:'btn secondary',onclick:()=>T.go('me')},'إنشاء نسخة احتياطية'),
      T.ai.key()?h('button',{class:'btn secondary',onclick:async()=>{ if(await T.confirm('حذف مفتاح المعلّم الذكي من هذا الجهاز؟','احذف المفتاح','danger')){ T.ai.setKey(''); T.toast('حُذف المفتاح'); T.refresh(); } }},'حذف مفتاح المعلّم الذكي'):null,
      h('button',{class:'btn danger',onclick:async()=>{ if(await T.confirm('سيُحذف كل تقدّمك ومفتاح المعلّم الذكي والتذكيرات من هذا الجهاز ولا يمكن التراجع. تأكيد؟','احذف كل شيء','danger')){ await T.wipe(); T.applyPrefs(); T.toast('تم الحذف'); T.go('welcome'); } }},'حذف كل بياناتي')),
    h('div',{class:'xs muted'},'«طلاقة» تطبيق تعليمي مستقل. نتائج المستوى وتقديرات IELTS وTOEFL داخله تقديرية لأغراض التدريب وليست درجات رسمية.')));
};
})();
