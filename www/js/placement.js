/* Adaptive placement test: grammar+vocabulary, reading, listening, writing, speaking */
(function(){
const {h,E,rich} = T; const D = T.data;
const GV_N = 20, GV_QUICK = 12, LISTEN_N = 6;
let P = null, timerIv = 0;

/* ---------- psychometrics ---------- */
const A = 1.7;
function pCorrect(theta, r){ const c = r.idk ? 0 : r.c; return c + (1-c)/(1+Math.exp(-A*(theta-(r.b-0.3)))); }
function estimate(resps, prior){
  let z=0,m1=0,m2=0; const pts=[];
  for(let t=0.5;t<=6.8;t+=0.05){ let l=-0.5*Math.pow((t-prior[0])/prior[1],2); for(const r of resps){ const p=pCorrect(t,r); l+=Math.log(r.ok?p:1-p); } pts.push([t,l]); }
  const mx=Math.max(...pts.map(p=>p[1]));
  for(const [t,l] of pts){ const w=Math.exp(l-mx); z+=w; m1+=w*t; m2+=w*t*t; }
  const mean=m1/z; return { theta:T.clamp(mean,1,6), sd:Math.sqrt(Math.max(0,m2/z-mean*mean)) };
}
T.estimateTheta = estimate;

/* ---------- state ---------- */
function fresh(quick){ return { quick, part:'gv', gv:{used:[],resp:[],theta:3.0,sd:1.6}, read:{order:[],idx:0,qi:0,resp:[]}, listen:{used:[],resp:[],theta:3,sd:1.5,skipped:false}, write:{text:'',skipped:false}, speak:{text:'',typed:false,skipped:false} }; }
function persist(){ T.S.ptPartial = P; T.save(); }
function leaveBar(label, doneN, totalN, part){
  return h('div',{class:'sess-top'}, h('div',{class:'wrap'},
    h('button',{class:'iconbtn','aria-label':'حفظ والخروج', onclick:async()=>{ if(await T.confirm('نحفظ تقدّمك وتكمل لاحقاً من نفس المكان؟','احفظ واخرج')){ clearInterval(timerIv); T.tts.stop(); persist(); T.go('home'); } }}, T.icon('close')),
    h('div',{class:'grow col',style:{gap:'4px'}}, h('div',{class:'row between xs muted'}, h('span',null,label), h('span',{class:'en'}, doneN+' / '+totalN)), T.progress(100*doneN/totalN,'thin')),
    h('span',{class:'tag gray'}, part)));
}
function page(top, body, bar){ T.mount(h('div',{class:'sess'}, top, h('div',{class:'wrap sess-body'}, body), bar?h('div',{class:'sess-bar'},h('div',{class:'wrap'},bar)):null)); }

/* ---------- intro ---------- */
T.routes.placement = () => {
  if(T.S.ptPartial && T.S.ptPartial.part){
    const part = {gv:'القواعد والمفردات',read:'القراءة',listen:'الاستماع',prod:'الكتابة والتحدث'}[T.S.ptPartial.part]||'';
    return T.page('home', h('div',{class:'col gap16'},
      h('h1',null,'عندك اختبار غير مكتمل'), h('p',{class:'muted'},'وصلت إلى جزء «'+part+'». تكمل من حيث وقفت؟'),
      h('button',{class:'btn primary block',onclick:()=>{ P=T.S.ptPartial; route(); }},'أكمل الاختبار'),
      h('button',{class:'btn secondary block',onclick:()=>{ T.S.ptPartial=null; T.save(); intro(); }},'ابدأ من جديد')));
  }
  intro();
};
function intro(){
  const row = (n,t,s)=>h('div',{class:'row',style:{alignItems:'flex-start'}}, h('span',{class:'lvl'},n), h('div',null,h('div',{class:'b'},t),h('div',{class:'sm muted'},s)));
  T.page('home', h('div',{class:'col gap16'},
    h('div',null, h('span',{class:'kicker'},'اختبار تحديد المستوى'), h('h1',{class:'mt8'},'نعرف وين أنت بالضبط'), h('p',{class:'muted mt8'},'اختبار تكيّفي: الأسئلة تصعب أو تسهل حسب إجاباتك، فلا تضيع وقتك بأسئلة سهلة جداً أو صعبة جداً. المعيار المستخدم هو الإطار الأوروبي CEFR من A1 إلى C2، وهو نفس الأساس الذي تُقارن به الجامعات نتائج IELTS وTOEFL.')),
    h('div',{class:'card col'},
      row('1','القواعد والمفردات','حتى 20 سؤالاً، حوالي 5 دقائق'),
      row('2','القراءة الأكاديمية','نصّان قصيران، حوالي 4 دقائق'),
      row('3','الاستماع','6 مقاطع صوتية قصيرة، حوالي 4 دقائق'),
      row('4','الكتابة والتحدث','اختياري لكنه مفيد. حوالي 4 دقائق')),
    h('div',{class:'note'},'إذا ما عرفت الجواب اضغط «لا أعرف». التخمين العشوائي يشوّش النتيجة، و«لا أعرف» ما فيه أي عيب. تقدر تحفظ وتكمل لاحقاً بأي وقت.'),
    h('button',{class:'btn primary block',onclick:()=>{ P=fresh(false); persist(); route(); }},'ابدأ الاختبار الكامل (حوالي 15 دقيقة)'),
    h('button',{class:'btn secondary block',onclick:()=>{ P=fresh(true); persist(); route(); }},'نسخة سريعة (5 دقائق، القواعد والمفردات فقط)'),
    h('button',{class:'btn ghost block',onclick:()=>T.go('home')},'لاحقاً')));
}
function route(){ ({gv:gvNext, read:readStart, listen:listenStart, prod:prodStart, result:finish})[P.part](); }

/* ---------- part 1: grammar & vocabulary ---------- */
function pickGV(){
  const g=P.gv; const pool=D.gv.map((it,i)=>({it,i})).filter(x=>!g.used.includes(x.i));
  const last = g.used.length ? D.gv[g.used[g.used.length-1]][4] : null;
  pool.sort((a,b)=>Math.abs(a.it[0]-g.theta)-Math.abs(b.it[0]-g.theta));
  let cand = pool.filter(x=>x.it[4]!==last).slice(0,3); if(!cand.length) cand=pool.slice(0,3);
  return T.sample(cand,1)[0].i;
}
function gvNext(){
  const g=P.gv, total=P.quick?GV_QUICK:GV_N, n=g.resp.length;
  if(n>=total || (!P.quick && n>=14 && g.sd<0.33)){ return partBreak('الجزء 1: القواعد والمفردات', 'انتهى الجزء الأول. شكراً لتركيزك!', ()=>{ if(P.quick){ P.part='result'; finish(); } else { P.part='read'; persist(); route(); } }); }
  const i=pickGV(); const it=D.gv[i]; g.cur=i;
  const parts = it[1].split('___');
  const opts = T.shuffle([it[2], ...it[3]]);
  const answer = (txt, idk)=>{ const ok = !idk && txt===it[2]; g.used.push(i); g.resp.push({i,ok,idk:!!idk}); const est=estimate(g.resp.map(r=>({b:D.gv[r.i][0],c:.25,ok:r.ok,idk:r.idk})),[3,1.6]); g.theta=est.theta; g.sd=est.sd; persist(); T.sfx('tap'); setTimeout(gvNext,160); };
  const body = h('div',{class:'col gap16'},
    h('span',{class:'kicker'},'اختر الإجابة الصحيحة'),
    h('div',{class:'prompt en block-en',dir:'ltr'}, parts[0], h('span',{class:'blank'},'      '), parts[1]||''),
    h('div',{class:'opts mt8'}, opts.map(o=>h('button',{class:'opt en',onclick:e=>{ e.currentTarget.classList.add('sel'); answer(o,false); }}, o))),
    h('button',{class:'btn ghost',onclick:()=>answer('',true)},'لا أعرف'));
  page(leaveBar('القواعد والمفردات', n, total, '1/4'), body);
}

/* ---------- breaks ---------- */
function partBreak(title, msg, next){
  page(null, h('div',{class:'col gap16 center',style:{margin:'auto 0'}},
    h('div',{style:{fontSize:'3rem'}},'✅'), h('h1',null,title), h('p',{class:'muted'},msg),
    h('button',{class:'btn secondary block',onclick:()=>T.breather(next)},'استراحة تنفّس 30 ثانية'),
    h('button',{class:'btn primary block',onclick:next},'تابع')));
  T.sfx('done');
}
T.breather = done => {
  let k=0; const label=h('div',{class:'lg b center'},'شهيق…'), circle=h('div',{class:'breath'});
  const iv=setInterval(()=>{ k++; label.textContent = k%10<4?'شهيق… '+(4-k%10): 'زفير… '+(10-k%10); if(k>=30){ clearInterval(iv); done(); } },1000);
  page(null, h('div',{class:'col gap16',style:{margin:'auto 0'}}, circle, label, h('p',{class:'muted center'},'أرِح عينيك عن الشاشة، وأنزل كتفيك.'), h('button',{class:'btn ghost',onclick:()=>{ clearInterval(iv); done(); }},'تخطّي')));
};

/* ---------- part 2: reading ---------- */
function readStart(){
  const R=P.read; if(!R.order.length){ const th=P.gv.theta; R.order=[ th<2.5?0 : th<3.5?1 : th<4.5?2 : 3 ]; R.idx=0; R.qi=0; }
  readQ();
}
function readQ(){
  const R=P.read, pi=R.order[R.idx], psg=D.reading[pi], q=psg.q[R.qi];
  const done = R.resp.length, total=6;
  const optsRaw = q[3]==='tfng' ? q[1].map((t,i)=>({t,i})) : T.shuffle(q[1].map((t,i)=>({t,i})));
  const ar = {'True':'صحيح','False':'خطأ','Not Given':'غير مذكور'};
  const body = h('div',{class:'col gap16'},
    h('div',{class:'passage'}, h('h4',null,psg.title), psg.text.map(p=>h('p',null,p))),
    h('div',{class:'xs muted'},'نص تدريبي كُتب لهذا الاختبار.'),
    h('div',{class:'prompt en block-en',dir:'ltr'}, q[3]==='tfng' ? 'Is this statement True, False or Not Given?' : q[0]),
    q[3]==='tfng' && h('div',{class:'q en block-en',dir:'ltr'}, q[0]),
    h('div',{class:'opts'}, optsRaw.map(o=>h('button',{class:'opt en',onclick:e=>{ e.currentTarget.classList.add('sel'); answerRead(o.i===q[2], psg.lvl, q[3]); }}, o.t, q[3]==='tfng'?h('span',{class:'xs muted',style:{marginInlineStart:'auto'}},ar[o.t]):null))));
  page(leaveBar('القراءة', done, total, '2/4'), body);
}
function answerRead(ok, lvl, kind){
  const R=P.read; R.resp.push({b:lvl,c:kind==='tfng'?.33:.25,ok,pi:R.order[R.idx]}); persist(); T.sfx('tap');
  const psg=D.reading[R.order[R.idx]];
  if(R.qi < psg.q.length-1){ R.qi++; return setTimeout(readQ,160); }
  const score = R.resp.filter(r=>r.pi===R.order[R.idx]).filter(r=>r.ok).length;
  if(R.order.length<2){
    const cur=R.order[0]; const nxt = score>=2 ? (cur<3?cur+1:cur-1) : (cur>0?cur-1:cur+1);
    R.order.push(nxt); R.idx=1; R.qi=0; persist(); return setTimeout(readQ,160);
  }
  partBreak('الجزء 2: القراءة','أحسنت! بقي الاستماع والكتابة.',()=>{ P.part='listen'; persist(); route(); });
}

/* ---------- part 3: listening ---------- */
function listenStart(){
  const L=P.listen;
  if(!T.tts.supported() || T.tts.broken){ return noAudio(); }
  if(!L.started){ L.theta = T.clamp(P.gv.theta,1.5,4.5); L.started=true; }
  listenQ();
}
function noAudio(){
  page(null, h('div',{class:'col gap16 center',style:{margin:'auto 0'}},
    h('div',{style:{fontSize:'3rem'}},'🔇'), h('h2',null,'الصوت غير متاح على هذا الجهاز'),
    h('p',{class:'muted'},'المتصفح لا يوفّر قراءة صوتية بالإنجليزية هنا، فلا نستطيع قياس الاستماع بشكل عادل. نتخطّى هذا الجزء، وتقدر تجرّب لاحقاً من جهاز آخر.'),
    h('button',{class:'btn primary block',onclick:()=>{ P.listen.skipped=true; P.part='prod'; persist(); route(); }},'تخطَّ الاستماع')));
}
function listenQ(){
  const L=P.listen, n=L.resp.length;
  if(n>=LISTEN_N){ return partBreak('الجزء 3: الاستماع','ممتاز! بقي جزء الكتابة والتحدث (اختياري).',()=>{ P.part='prod'; persist(); route(); }); }
  const pool=D.listening.map((it,i)=>({it,i})).filter(x=>!L.used.includes(x.i)).sort((a,b)=>Math.abs(a.it.lvl-L.theta)-Math.abs(b.it.lvl-L.theta));
  const pick=T.sample(pool.slice(0,2),1)[0]; const it=pick.it; L.used.push(pick.i);
  let plays=2, played=false, busy=false;
  const lines = it.sp.map(([sp,t])=>({sp,t}));
  const opts = T.shuffle(it.o.map((t,i)=>({t,i})));
  const btnLabel = h('span',null,'اضغط للاستماع (مرتان كحد أقصى)');
  const lb = h('button',{class:'listen-btn',onclick:async()=>{
      if(plays<=0||busy) return; busy=true; plays--; lb.classList.add('playing'); btnLabel.textContent='يُشغَّل الآن…';
      const ok = await T.tts.script(lines,{rate:T.clamp(T.S.set.rate+0.03,.8,1)});
      busy=false; lb.classList.remove('playing');
      if(!ok && T.tts.broken){ return noAudio(); }
      played=true; list.classList.remove('dim'); list.querySelectorAll('button').forEach(b=>b.disabled=false);
      btnLabel.textContent = plays>0 ? 'استمع مرة أخرى ('+plays+' متبقية)' : 'انتهت مرات الاستماع';
      if(plays<=0) lb.disabled=true;
  }}, T.icon('speaker'), btnLabel);
  const list = h('div',{class:'opts dim',style:{opacity:.9}}, opts.map(o=>h('button',{class:'opt en',disabled:true,onclick:e=>{
      e.currentTarget.classList.add('sel'); T.tts.stop(); const ok=o.i===it.a;
      L.resp.push({b:it.lvl,c:.25,ok}); const est=estimate(L.resp,[P.gv.theta,1.4]); L.theta=est.theta; L.sd=est.sd; persist(); T.sfx('tap'); setTimeout(listenQ,160);
  }}, o.t)));
  const body = h('div',{class:'col gap16'}, h('span',{class:'kicker'},'استمع ثم اختر الإجابة'), lb, h('div',{class:'prompt en block-en',dir:'ltr'}, it.q), list);
  page(leaveBar('الاستماع', n, LISTEN_N, '3/4'), body);
}

/* ---------- part 4: writing & speaking ---------- */
function prodStart(){ writeScreen(); }
function writeScreen(){
  const W=D.writePrompt; const ta=h('textarea',{class:'field en',dir:'ltr',placeholder:'Write your answer here…',value:P.write.text||''});
  const wc=h('span',{class:'en b'},'0'); const btn=h('button',{class:'btn primary block',disabled:true,onclick:()=>{ P.write.text=ta.value; persist(); speakScreen(); }},'التالي');
  const upd=()=>{ const n=(ta.value.match(/[A-Za-z']+/g)||[]).length; wc.textContent=n; btn.disabled=n<W.min; }; ta.addEventListener('input',upd);
  page(leaveBar('الكتابة', 0, 2, '4/4'), h('div',{class:'col gap16'},
    h('span',{class:'kicker'},'مهمة كتابة قصيرة'),
    h('div',{class:'prompt en block-en',dir:'ltr'}, W.en),
    h('div',{class:'hint'},'اكتب حوالي '+W.target+' كلمة بالإنجليزية. لا تهتم بالكمال، المهم أن تعبّر عن أفكارك.'), ta,
    h('div',{class:'row between sm muted'}, h('span',null,'عدد الكلمات: ',wc), h('span',null,'الحد الأدنى '+W.min+' كلمة'))),
    h('div',{class:'col gap8'}, btn, h('button',{class:'btn ghost',onclick:()=>{ P.write.skipped=true; P.write.text=''; speakScreen(); }},'تخطَّ الكتابة')));
  upd();
}
function speakScreen(){
  const S=D.speakPrompt; let rec=null, text='', left=S.sec, iv=0, busy=false; const canMic=T.stt.supported();
  const wc=t=>t.trim()?t.trim().split(/\s+/).length:0;
  const tr=h('div',{class:'card flat en block-en',dir:'ltr',style:{minHeight:'96px'}}, h('span',{class:'muted'},canMic?'Your words will appear here…':''));
  const ta=h('textarea',{class:'field en',dir:'ltr',placeholder:canMic?'اضغط الميكروفون وتحدّث، وصحّح النص هنا إن أخطأ التعرّف…':'Type what you would say…'});
  const timer=h('div',{class:'timer center'},T.fmtTime(left)); const cnt=h('div',{class:'countin center'});
  const submit=h('button',{class:'btn primary block',disabled:true,onclick:()=>{ clearInterval(iv); P.speak.text = ta.value; P.speak.typed=!canMic||!text; P.part='result'; persist(); finish(); }},'أنهِ الاختبار وشاهد النتيجة');
  const upd=()=>{ submit.disabled = wc(ta.value)<8; };
  ta.addEventListener('input',()=>{ text=ta.value; upd(); });
  const stopRec=()=>{ clearInterval(iv); if(rec){ T.sfx('stop'); rec.stop(); } };
  T.leave=()=>{ clearInterval(iv); if(cnt.cancel) cnt.cancel(); };
  const mic=h('button',{class:'iconbtn big','aria-label':'ابدأ التسجيل',onclick:async()=>{
      if(rec){ stopRec(); return; } if(busy) return; busy=true;
      if(!await T.stt.ensure()){ busy=false; T.toast(T.stt.errMsg('not-allowed'),6000); return; }
      mic.classList.add('rec'); left=S.sec; text=''; ta.value=''; tr.textContent='…'; timer.textContent=T.fmtTime(left);
      const go = await T.countIn(cnt); if(!go){ busy=false; return; } setTimeout(()=>{ cnt.textContent=''; },700);
      T.sfx('rec');
      rec=T.stt.start({continuous:true,onInterim:t=>{ text=t; tr.textContent=t||'…'; ta.value=t; upd(); },
        onError:c=>{ T.toast(T.stt.errMsg(c),6000); },
        onEnd:t=>{ clearInterval(iv); rec=null; busy=false; mic.classList.remove('rec'); if(t){ text=t; ta.value=t; tr.textContent=t; } upd();
          if(!T.stt.supported()){ speakScreen(); } else if(!t){ T.toast('لم يُلتقط كلام. اضغط الميكروفون وحاول مرة ثانية، أو اكتب إجابتك في الصندوق.',4500); } }});
      iv=setInterval(()=>{ left--; timer.textContent=T.fmtTime(Math.max(0,left)); if(left>0&&left<=5) T.sfx('tick'); if(left<=0){ stopRec(); } },1000);
  }}, T.icon('mic'));
  upd();
  page(leaveBar('التحدث', 1, 2, '4/4'), h('div',{class:'col gap16'},
    h('span',{class:'kicker'},'مهمة تحدّث قصيرة'),
    h('div',{class:'prompt en block-en',dir:'ltr'}, S.en),
    canMic ? [h('div',{class:'hint'},'اضغط الميكروفون، وبعد عدّ 3-2-1 تحدّث حوالي '+S.sec+' ثانية بالإنجليزية، ثم اضغط مرة ثانية للإيقاف. تستطيع تصحيح النص بعدها.'), timer, cnt, h('div',{class:'row',style:{justifyContent:'center'}},mic), ta]
           : [h('div',{class:'hint'},'التعرّف على الصوت غير متاح هنا. اكتب ما كنت ستقوله بصوت مرتفع (جملتان أو ثلاث على الأقل). النتيجة ستكون تقديرية أكثر.'), ta]),
    h('div',{class:'col gap8'}, submit, h('button',{class:'btn ghost',onclick:()=>{ clearInterval(iv); P.speak.skipped=true; P.part='result'; persist(); finish(); }},'تخطَّ التحدث وأنهِ الاختبار')));
}

/* ---------- scoring ---------- */
function finish(){
  const gvR=P.gv.resp.map(r=>({b:D.gv[r.i][0],c:.25,ok:r.ok,idk:r.idk}));
  const gv=estimate(gvR,[3,1.6]);
  const read = P.read.resp.length ? estimate(P.read.resp,[gv.theta,1.3]) : null;
  const listen = (!P.listen.skipped && P.listen.resp.length>=3) ? estimate(P.listen.resp,[gv.theta,1.4]) : null;
  const heur = txt => { const a=T.analyzeText(txt); return { theta:T.clamp(a.theta,gv.theta-1,gv.theta+1), stats:a, heuristic:true }; };
  const write = (!P.write.skipped && (P.write.text||'').trim().split(/\s+/).length>=D.writePrompt.min) ? heur(P.write.text) : null;
  const speak = (!P.speak.skipped && (P.speak.text||'').trim().split(/\s+/).length>=8) ? Object.assign(heur(P.speak.text),{typed:P.speak.typed}) : null;
  const parts=[[gv.theta,.35],[read&&read.theta,.25],[listen&&listen.theta,.25],[write&&write.theta,.15]].filter(p=>p[0]);
  const theta = T.clamp(T.sum(parts.map(p=>p[0]*p[1]))/T.sum(parts.map(p=>p[1])),1,6);
  const topics={}; P.gv.resp.forEach(r=>{ const tp=D.gv[r.i][4]; topics[tp]=topics[tp]||{w:0,n:0}; topics[tp].n++; if(!r.ok) topics[tp].w++; });
  const res = { date:T.today(), quick:P.quick, theta, sd:gv.sd, cefr:T.cefrOf(theta), fine:T.cefrFine(theta).part,
    skills:{ gv:gv.theta, read:read&&read.theta, listen:listen&&listen.theta, write:write&&write.theta, speak:speak&&speak.theta },
    flags:{ writeHeur:!!write, speakHeur:!!speak, speakTyped:!!(speak&&speak.typed) },
    topics, wrong:P.gv.resp.filter(r=>!r.ok).map(r=>r.i).slice(0,24), writeText:(P.write.text||'').slice(0,1500), speakText:(P.speak.text||'').slice(0,1500) };
  T.S.placement=res; T.S.ptPartial=null; T.S.onboarded=true; T.addXp(100); P=null; T.save();
  T.go('ptresult',{fresh:true});
}

/* ---------- result ---------- */
const PART_AR={low:'بداية المستوى',mid:'منتصف المستوى',high:'نهاية المستوى'};
const SK_AR={gv:'القواعد والمفردات',read:'القراءة',listen:'الاستماع',write:'الكتابة (تقدير)',speak:'التحدث (تقدير)'};
T.routes.ptresult = (params={}) => {
  const r=T.S.placement; if(!r) return T.go('placement');
  const ielts=T.ieltsOf(r.theta), lo=Math.max(0,T.halfBand(ielts-0.5)), hi=T.halfBand(ielts+0.5), band=T.toeflBand(r.theta);
  if(params.fresh) setTimeout(()=>{ T.confetti(48); T.sfx('done'); },200);
  const pct = x => 100*T.clamp((x-0.5)/6,0,1);
  const bars = h('div',{class:'bars'}, h('div',{class:'cefr-axis'}, h('span'), T.CEFR.map(c=>h('span',null,c)), h('span')),
    Object.keys(SK_AR).filter(k=>r.skills[k]).map(k=>h('div',{class:'hbar'}, h('span',null,SK_AR[k]), h('div',{class:'scale'},h('i',{style:{width:pct(r.skills[k])+'%'}})), h('span',{class:'val en'},T.cefrOf(r.skills[k])))),
    h('div',{class:'xs muted'},'الشريط يمتلئ بقدر مستواك. كل مربع كبير = مستوى CEFR واحد.'));
  const missing = ['read','listen'].filter(k=>!r.skills[k]);
  const tierRows = D.tiers.map(t=>{ const gap=t.ielts-ielts; const ok=gap<=0.25;
    return h('div',{class:'row',style:{alignItems:'flex-start'}}, h('span',{class:'tag '+(ok?'good':'gray')}, ok?'جاهز':'قريباً'),
      h('div',{class:'grow'}, h('div',{class:'b'},t.ar), h('div',{class:'sm muted'},E('IELTS ≈ '+t.ielts+' · TOEFL ≈ '+t.band),' — ',rich(t.note)),
        !ok && h('div',{class:'sm',style:{marginTop:'4px'}},'الفجوة التقديرية: '+Math.max(.5,T.halfBand(gap))+' نقطة IELTS تقريباً'))); });
  const weak = Object.entries(r.topics).filter(([k,v])=>v.w>0).sort((a,b)=>b[1].w/b[1].n-a[1].w/a[1].n||b[1].w-a[1].w).slice(0,4);
  const startId = D.startMission[Math.round(T.clamp(r.theta,1,6))];
  const miss = (T.data.missions||[]).find(m=>m.id===startId);
  const wrongList = r.wrong.map(i=>D.gv[i]).filter(Boolean);
  if(params.fresh && T.errs) wrongList.forEach(it=>T.errs.add({id:'gv:'+it[1],q:it[1],o:[it[2]].concat(it[3]),a:0,topic:it[4],src:'placement'}));
  const aiBox = h('div');
  const content = h('div',{class:'col gap16'},
    h('div',{class:'card brand col',style:{textAlign:'center',gap:'6px'}},
      h('span',{class:'xs',style:{opacity:.85}},'مستواك التقديري'),
      h('div',{class:'en',style:{fontSize:'4rem',fontWeight:700,lineHeight:1}}, r.cefr),
      h('div',null, PART_AR[r.fine]+(r.quick?' (نسخة سريعة)':'')),
      h('div',{class:'sm',style:{opacity:.9}},'دقة تقريبية ± نصف مستوى')),
    h('div',{class:'card col'}, h('h2',null,'ملفك حسب المهارة'), bars,
      missing.length ? h('div',{class:'hint'},'لم نقِس: '+missing.map(k=>SK_AR[k]).join('، ')+'. أعد الاختبار الكامل لنتيجة أدق.') : null,
      (r.flags.writeHeur||r.flags.speakHeur) ? h('div',{class:'xs muted'},'الكتابة والتحدث مقدَّران بمؤشرات آلية بسيطة (طول الجمل، تنوّع المفردات، أدوات الربط) ولا يكشفان الأخطاء النحوية. تقييم المعلّم الذكي أدق، وهو متوفر في تبويب «تحدّث» و«أكاديمي».') : null),
    (()=>{ if(params.fresh||!T.S.plan){ T.plan.build(); params.fresh=false; } return T.plan.card(true); })(),
    h('div',{class:'card col'}, h('h2',null,'ما يقابله في الاختبارات'),
      h('div',{class:'stats'},
        h('div',{class:'stat'},h('b',{class:'en'},lo+'–'+hi),h('span',null,'IELTS')),
        h('div',{class:'stat'},h('b',{class:'en'},band.toFixed(1)),h('span',null,'TOEFL 1–6')),
        h('div',{class:'stat'},h('b',{class:'en'},'≈ '+T.toeflOld(band)+'+'),h('span',null,'TOEFL 0–120'))),
      h('div',{class:'xs muted'},'مقارنة تقريبية مبنية على جداول ETS (TOEFL الجديد 1–6 المرتبط بـ CEFR، ومطابقة IELTS). هي ليست علامة رسمية، ولا بديل عن الاختبار الحقيقي.'), T.disclaimer()),
    h('div',{class:'card col'}, h('h2',null,'أين أنت من أبواب الجامعات؟'), tierRows,
      h('div',{class:'xs muted'},'أمثلة رسمية وقت إعداد التطبيق: أكسفورد (حسب البرنامج) IELTS 7.0 إلى 7.5، وMIT للدراسات العليا يوصي بـ IELTS 7 أو TOEFL 100، وHarvard GSAS يطلب 6.5 أو 80 كحد أدنى. المتطلبات تتغير، وبعض الجامعات راجعت قبول TOEFL الجديد، فتحقّق دائماً من صفحة برنامجك.')),
    weak.length ? h('div',{class:'card col'}, h('h2',null,'نقاط نركّز عليها'), h('div',{class:'row wrap'}, weak.map(([k,v])=>h('span',{class:'tag bad'},D.topics[k]+' ('+v.w+'/'+v.n+')'))), h('div',{class:'sm muted'},'ستظهر هذه النقاط داخل مهام المحادثة كملاحظات قصيرة.')) : null,
    aiBox,
    h('div',{class:'card soft col'}, h('h2',null,'خطتك المقترحة'),
      h('ul',{class:'ul'}, h('li',null,'ابدأ بمهمة «'+(miss?miss.ar:'التعارف')+'» ثم تقدّم بالترتيب. ما في أقفال، تقدر تقفز.'), h('li',null,'10 دقائق يومياً أفضل من ساعة مرة بالأسبوع.'), r.theta>=3.5 ? h('li',null,'مستواك يسمح بالبدء بقسم «أكاديمي» بالتوازي مع المحادثة.') : h('li',null,'ركّز على المحادثة أولاً، والتحضير الأكاديمي يصير أسهل بعد B1.')),
      h('button',{class:'btn primary block',onclick:()=>{ T.go('learn'); }},'ابدأ رحلتي'),
      h('button',{class:'btn secondary block',onclick:()=>T.go('home')},'الرئيسية')),
    wrongList.length ? h('details',{class:'card flat'}, h('summary',{class:'b',style:{cursor:'pointer'}},'راجع الأسئلة التي أخطأت فيها ('+wrongList.length+')'),
      h('div',{class:'col mt16'}, wrongList.map(it=>h('div',{class:'q en block-en',dir:'ltr'}, it[1].replace('___', '['+it[2]+']'))))) : null,
    h('button',{class:'btn ghost',onclick:()=>{ T.S.ptPartial=null; T.go('placement'); }},'أعد الاختبار'));
  T.page('home', content);
  if(T.ai.on() && r.writeText && r.writeText.trim().split(/\s+/).length>=D.writePrompt.min && T.feedback){
    aiBox.append(h('div',{class:'card col'}, h('h2',null,'تقييم المعلّم الذكي لكتابتك'), h('div',{class:'muted sm'},'اضغط ليحلل المعلّم نصّك ويعطيك ملاحظات بالعربية.'), h('button',{class:'btn secondary',onclick:e=>{ const b=e.currentTarget; T.feedback.writingInto(b.parentNode, { text:r.writeText, task:D.writePrompt.en, mode:'cefr' }); b.remove(); }},'قيّم كتابتي')));
  }
};
})();
