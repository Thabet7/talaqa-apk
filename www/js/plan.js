/* 14-day plan built from the placement profile, plus the gentle-day / audio-only modes ("listen & repeat"). No dates, no penalties: the plan follows a sequence. */
(function(){
const {h} = T;
const SK = { gv:'القواعد والمفردات', read:'القراءة', listen:'الاستماع', write:'الكتابة', speak:'التحدث' };
const LAB = { gv:'acad-words', read:'acad-reading', listen:'acad-listening', write:'acad-writing', speak:'acad-speaking' };
const WHY = {
  gv:'القواعد والمفردات هي الأساس لباقي المهارات، فنركّز عليها بجرعات قصيرة.',
  read:'القراءة أضعف نقطة عندك الآن، وهي تغذّي المفردات والكتابة معاً.',
  listen:'الاستماع أضعف نقطة عندك الآن. لذلك تكرّر الخطة التدريب عليه بدرجات متدرجة.',
  write:'الكتابة أضعف نقطة عندك الآن. سنبدأ بجمل وفقرات قصيرة ثم ننتقل لإجابات أطول.',
  speak:'التحدث أضعف نقطة عندك الآن. سنكرّر نطق الجمل ثم نمرّ إلى إجابات حرة قصيرة.'
};
T.energy = () => (T.S.energy && T.S.energy.date===T.today()) ? T.S.energy.mode : 'normal';

const plan = T.plan = {
  weak(){ const r=T.S.placement, sk=(r&&r.skills)||{}; const ks=Object.keys(sk).filter(k=>sk[k]); if(!ks.length) return { first:'listen', second:'read' };
    ks.sort((a,b)=>sk[a]-sk[b]); const other=['read','listen','write','speak'].filter(k=>k!==ks[0]); return { first:ks[0], second:(ks.find(k=>k!==ks[0]&&k!=='gv')||other[0]) }; },
  days(){
    const w=(plan.get()&&plan.get().weak)||plan.weak().first, s2=(plan.get()&&plan.get().second)||plan.weak().second, w2=w==='gv'?'read':w;
    const cur=()=>T.learn.current(), lab=(k)=>({ go:()=>T.go(LAB[k]), t:'تدريب: '+SK[k], sub:'جلسة قصيرة في معمل '+SK[k] });
    return [
      { ic:'💬', t:'أول محادثة', sub:'سبرينت من مهمتك الحالية', go:()=>{ const c=cur(); T.learn.run(c,T.learn.nextSprint(c)); } },
      { ic:'🧠', t:'ثبّت ما تعلّمته', sub:'مراجعة بطاقات (دقيقتان)', go:()=>T.review.quick() },
      Object.assign({ ic:'🎯' }, lab(w)),
      { ic:'💬', t:'سبرينت جديد', sub:'تابع مهمتك', go:()=>{ const c=cur(); T.learn.run(c,T.learn.nextSprint(c)); } },
      { ic:'🎤', t:'تحدّث 3 دقائق', sub:T.ai.on()?'محادثة مع المعلّم الذكي':'تدريب ردود ونطق', go:()=>T.ai.on()?T.go('talk'):T.talk.drill() },
      Object.assign({ ic:'🎯' }, lab(w)),
      { ic:'🎧', t:'يوم خفيف: استمع وردّد', sub:'بدون ضغط، حوالي 3 دقائق', go:()=>T.go('listen') },
      { ic:'💬', t:'سبرينت جديد', sub:'أكمل مهمتك', go:()=>{ const c=cur(); T.learn.run(c,T.learn.nextSprint(c)); } },
      Object.assign({ ic:'🧩' }, lab(s2)),
      Object.assign({ ic:'🎯' }, lab(w2)),
      Object.assign({ ic:'✍️' }, lab(w==='write'?'speak':'write')),
      { ic:'💬', t:'سبرينت جديد', sub:'مهمة جديدة أو متابعة', go:()=>{ const c=cur(); T.learn.run(c,T.learn.nextSprint(c)); } },
      Object.assign({ ic:'🎯' }, lab(w)),
      { ic:'📈', t:'قِس تقدّمك', sub:'أعد اختبار المستوى وقارن', go:()=>T.go('placement') }
    ];
  },
  get(){ return T.S.plan || null; },
  build(){ const wk=plan.weak(); T.S.plan={ made:T.today(), weak:wk.first, second:wk.second, done:new Array(14).fill(false), armed:null }; T.save(); return T.S.plan; },
  next(){ const p=plan.get(); if(!p) return -1; return p.done.findIndex(x=>!x); },
  run(i){ const p=plan.get(); if(!p) return; p.armed={ i, xp0:T.S.xp }; T.save(); plan.days()[i].go(); },
  check(){ const p=plan.get(); if(!p||!p.armed) return; if(T.S.xp-p.armed.xp0<10) return; const i=p.armed.i; p.armed=null; if(!p.done[i]){ p.done[i]=true; T.save();
    const left=p.done.filter(x=>!x).length; setTimeout(()=>{ T.sfx('star'); T.toast(left?'✅ أنجزت اليوم '+(i+1)+' من خطتك. باقي '+left:'🏆 أنهيت خطة الـ14 يوماً!',3600); if(!left) T.confetti(50); },1400); } },
  card(onResult){
    const p=plan.get(), r=T.S.placement;
    if(!p){ if(!r) return null;
      return h('div',{class:'card goldsoft col'}, h('h3',null,'🗺️ خطتك لأول 14 يوماً'), h('p',{class:'sm'},'مبنية على نتيجة اختبارك: جلسة واحدة كل يوم (3 إلى 7 دقائق) وهدف واحد، بدون عقوبة إذا تأخرت.'),
        h('button',{class:'btn primary',onclick:()=>{ plan.build(); T.go('plan'); }},'ابدأ الخطة')); }
    const n=plan.next(), days=plan.days();
    const dots=h('div',{class:'pdots','aria-hidden':'true'}, p.done.map((x,i)=>h('i',{class:x?'on':(i===n?'cur':'')})));
    if(n<0) return h('div',{class:'card goldsoft col'}, h('h3',null,'🏆 أنهيت خطة الـ14 يوماً'), dots, h('p',{class:'sm'},'أعد اختبار المستوى لترى تقدّمك، ثم ابدأ خطة جديدة تناسب نتيجتك.'),
      h('div',{class:'row'}, h('button',{class:'btn primary grow',onclick:()=>T.go('placement')},'قِس تقدّمك'), h('button',{class:'btn secondary',onclick:()=>{ plan.build(); T.go('plan'); }},'خطة جديدة')));
    const d=days[n];
    return h('div',{class:'card col'}, h('div',{class:'row between'}, h('h3',null,'🗺️ خطة 14 يوماً: اليوم '+(n+1)), h('button',{class:'btn secondary sm',onclick:()=>T.go('plan')},'كل الأيام')), dots,
      h('button',{class:'step next',onclick:()=>plan.run(n)}, h('div',{class:'num'},d.ic), h('div',{class:'grow'},h('div',{class:'b'},d.t),h('div',{class:'meta'},d.sub)), T.icon('back','flip')));
  }
};

T.routes.plan = () => {
  let p=plan.get(); if(!p){ if(!T.S.placement) return T.go('placement'); p=plan.build(); }
  const days=plan.days(), n=plan.next();
  T.page('home', h('div',{class:'col gap16'},
    h('div',{class:'row'}, h('button',{class:'iconbtn','aria-label':'رجوع',onclick:()=>T.go('home')},T.icon('back')), h('h1',{class:'grow'},'خطة 14 يوماً')),
    h('div',{class:'card soft col'}, h('div',{class:'b'},'لماذا هذه الخطة؟'), h('div',{class:'sm'},WHY[p.weak]||WHY.listen), h('div',{class:'sm muted'},'أولوية خطتك: '+SK[p.weak]+'. بعدها '+SK[p.second]+'. كل يوم هدف واحد وجلسة قصيرة. الخطة تتبع التسلسل لا التاريخ، فلا شيء يضيع إذا غبت يوماً.')),
    h('div',{class:'plan'}, days.map((d,i)=>h('button',{class:'step'+(p.done[i]?' done':(i===n?' next':'')),onclick:()=>plan.run(i)},
      h('div',{class:'num'}, p.done[i]?T.icon('check'):(i+1)), h('div',{class:'grow'},h('div',{class:'b'},d.ic+' '+d.t),h('div',{class:'meta'},d.sub)), T.icon('back','flip')))),
    h('div',{class:'xs muted'},'يُحتسب اليوم منجزاً عندما تكسب 10 نقاط على الأقل أثناء جلسته. تقدّر تعيد أي يوم وقتما تشاء.'),
    h('button',{class:'btn secondary',onclick:async()=>{ if(await T.confirm('بناء خطة جديدة من نتيجة اختبارك الحالية؟ ستبدأ التقدّم من اليوم الأول.','ابنِ خطة جديدة')){ plan.build(); T.refresh(); } }},'إعادة بناء الخطة')));
};

/* ---------- listen & repeat: audio-first, no typing, good for low-energy days and ears-only practice ---------- */
T.routes.listen = (params={}) => {
  const m=(params.id&&T.data.missions.find(x=>x.id===params.id))||T.learn.current(), items=m.items||[], audioOnly=T.energy()==='audio';
  let tok=0, running=false;
  const en=h('div',{class:'en',dir:'ltr',style:{fontSize:'1.6rem',fontWeight:700,minHeight:'2.4em'}},'…'), ar=h('div',{class:'muted'},''), cnt=h('div',{class:'xs muted'},''), bar=h('i',{style:{width:'0%'}});
  const go=h('button',{class:'btn primary block'},'▶ ابدأ');
  const show=(i)=>{ en.textContent=audioOnly?'🎧':items[i].en; ar.textContent=audioOnly?'استمع ثم ردّد بصوتك':items[i].ar; cnt.textContent=(i+1)+' / '+items.length; };
  const stop=()=>{ tok++; running=false; T.tts.stop(); bar.style.transition='none'; go.textContent='▶ ابدأ'; };
  T.leave = ()=>{ tok++; };
  async function run(){
    const my=++tok; running=true; go.textContent='⏹ إيقاف';
    for(let i=0;i<items.length&&my===tok;i++){
      show(i); await T.tts.speak(items[i].en); if(my!==tok) return;
      const ms=1800+items[i].en.length*55; bar.style.transition='none'; bar.style.width='0%'; void bar.offsetWidth; bar.style.transition='width '+ms+'ms linear'; bar.style.width='100%';
      ar.textContent='ردّد الآن 🎙️'; await T.wait(ms); if(my!==tok) return; ar.textContent=audioOnly?'':items[i].ar; bar.style.transition='none'; bar.style.width='0%';
    }
    if(my!==tok) return;
    if(m.dlg){ en.textContent='🎧'; ar.textContent='الآن استمع إلى الحوار كاملاً'; cnt.textContent=''; await T.tts.script(m.dlg.map((l,i)=>({ t:l[0], sp:i%2 }))); if(my!==tok) return; }
    running=false; T.addXp(15); const d=T.dailyState(); d.listen=true; T.save(); T.sfx('done'); T.confetti(24); T.toast('أحسنت! أنهيت جلسة الاستماع والترديد.',3200); T.go('home');
  }
  go.onclick=()=>{ if(running) stop(); else run(); };
  const dead=!T.tts.supported();
  T.page('home', h('div',{class:'col gap16'},
    h('div',{class:'row'}, h('button',{class:'iconbtn','aria-label':'رجوع',onclick:()=>{ stop(); T.go('home'); }},T.icon('back')), h('h1',{class:'grow'},'استمع وردّد')),
    h('div',{class:'card center col',style:{gap:'10px',padding:'28px 16px'}}, h('div',{class:'sm muted'},m.ic+' '+m.ar), en, ar, cnt, h('div',{class:'track'},bar)),
    dead ? h('div',{class:'hint'},'لا يتوفر صوت على هذا الجهاز الآن. افتح «تشخيص الميكروفون والصوت» من الإعدادات.') : go,
    h('div',{class:'xs muted'},'كل جملة تُسمع مرة، ثم تأخذ وقتاً لتردّدها بصوتك. لا كتابة ولا أسئلة. تنتهي بالحوار كاملاً.')));
};
})();
