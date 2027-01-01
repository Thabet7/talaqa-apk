/* AI tutor (sample capability) with scripted fallbacks; writing and speaking feedback */
(function(){
const {h,E,rich} = T;
const arr = x => Array.isArray(x) ? x : [];
const str = x => typeof x==='string' ? x : '';
const num = x => typeof x==='number' && isFinite(x) ? x : null;
const myLevel = () => (T.S.placement && T.S.placement.cefr) || 'A2';

/* ---------- feedback renderers ---------- */
function spinner(msg){ return h('div',{class:'row muted'}, h('span',{class:'spin'}), h('span',null,msg||'المعلّم يقرأ نصّك…')); }
function section(title, ...kids){ return h('div',{class:'col gap8'}, h('div',{class:'b'},title), ...kids); }
function renderFeedback(box, r, kind){
  const crit = arr(r.criteria).map(c=>({name:str(c.name),score:num(c.score),c:str(c.comment_ar)}));
  const issues = arr(r.issues).slice(0,6), ups = arr(r.upgrades).slice(0,5);
  box.replaceChildren(h('div',{class:'card col'},
    h('div',{class:'row between'}, h('h2',null,'تقييم المعلّم الذكي'), h('div',{class:'row'}, r.level?h('span',{class:'lvl'},str(r.level)):null, num(r.band)!==null?h('span',{class:'tag gold'},(kind==='toefl'?'TOEFL ':'IELTS ')+num(r.band)):null)),
    crit.length ? h('div',{class:'col gap8'}, crit.map(c=>h('div',{class:'row',style:{alignItems:'flex-start'}}, h('span',{class:'tag'}, (c.score!==null?c.score:'')), h('div',{class:'grow sm'}, h('span',{class:'en b',dir:'ltr'},c.name+': '), c.c)))) : null,
    arr(r.strengths_ar).length ? section('نقاط قوتك', h('ul',{class:'ul'}, arr(r.strengths_ar).slice(0,3).map(s=>h('li',null,str(s))))) : null,
    issues.length ? section('أهم الأخطاء', issues.map(i=>h('div',{class:'q col',style:{gap:'2px'}}, h('div',{class:'en',dir:'ltr',style:{textDecoration:'line-through',opacity:.7}},str(i.quote)), h('div',{class:'en b',dir:'ltr'},str(i.fix)), h('div',{class:'sm muted'},str(i.why_ar))))) : null,
    str(r.improved) ? section('نسخة محسّنة بنفس أفكارك', h('div',{class:'card flat en block-en',dir:'ltr'},str(r.improved)), h('button',{class:'btn secondary sm',style:{alignSelf:'flex-start'},onclick:()=>T.tts.speak(str(r.improved).slice(0,600))},'استمع إليها')) : null,
    ups.length ? section('ارتقِ بمفرداتك', ups.map(u=>h('div',{class:'row en',dir:'ltr'}, h('span',{class:'muted'},str(u.basic)), h('span',null,'→'), h('span',{class:'b'},str(u.better))))) : null,
    str(r.next_ar) ? h('div',{class:'note'},'الخطوة التالية: '+str(r.next_ar)) : null,
    h('div',{class:'xs muted'},'تقدير تدريبي من الذكاء الاصطناعي، ولا يساوي تقييم ممتحن بشري. الدرجة الرسمية يحددها الاختبار المعتمد.')));
}
function run(box, prompt, kind){
  box.replaceChildren(spinner());
  T.ai.json(prompt).then(r=>renderFeedback(box, r||{}, kind)).catch(e=>box.replaceChildren(h('div',{class:'hint'},T.ai.err(e))));
}
const fb = T.feedback = {
  writingInto(box, {text, task, mode}){
    const m = mode==='ielts' ? 'IELTS Academic Writing Task 2. Criteria: Task Response, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy. "band" is the IELTS overall band from 0 to 9 in steps of 0.5.'
      : mode==='ielts1' ? 'IELTS Academic Writing Task 1 (describe a chart, graph or table; 150+ words). Criteria: Task Achievement (overview, key features, data accuracy), Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy. "band" is the IELTS overall band from 0 to 9 in steps of 0.5. Penalise opinions, explanations not in the data, and missing overview.'
      : mode==='gt1' ? 'IELTS General Training Writing Task 1 (a letter; 150+ words). Criteria: Task Achievement (all three bullet points covered, purpose clear, tone suits the register), Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy. "band" is the IELTS overall band from 0 to 9 in steps of 0.5.'
      : mode==='toefl' ? 'TOEFL iBT Writing (new 2026 format). "band" is on the TOEFL 1 to 6 scale in steps of 0.5. Criteria: Task fulfilment, Organisation and development, Language use.'
      : 'General CEFR assessment. "band" must be null.';
    run(box, 'You are an experienced IELTS and TOEFL examiner and an English teacher for Arabic-speaking learners.\nAssess the learner text below.\nTask prompt: '+task+'\nScoring mode: '+m+'\nLearner text:\n"""\n'+text+'\n"""\nReturn ONLY a JSON object with exactly these keys: {"level":"CEFR level like B1","band":number or null,"criteria":[{"name":"criterion name in English","score":number,"comment_ar":"one short Arabic sentence"}],"strengths_ar":["up to 3 short Arabic sentences"],"issues":[{"quote":"short exact quote from the learner text","fix":"corrected version","why_ar":"short Arabic explanation"}],"improved":"improved version of the whole text with the same ideas in natural academic English","upgrades":[{"basic":"a basic phrase used by the learner","better":"a stronger alternative"}],"next_ar":"one concrete next step in Arabic"}\nRules: be honest but encouraging; at most 5 issues (the most important); every *_ar field must be written in Arabic; "quote" must be copied from the learner text.', mode);
  },
  speakingInto(box, {text, prompt, mode}){
    run(box, 'You are an experienced IELTS and TOEFL speaking examiner and an English teacher for Arabic-speaking learners.\nThe learner answered this speaking prompt: '+prompt+'\nTheir answer (an automatic transcript or typed text, so do not comment on punctuation or pronunciation):\n"""\n'+text+'\n"""\nReturn ONLY a JSON object with exactly these keys: {"level":"CEFR level like B1","band":number or null,"criteria":[{"name":"Fluency and coherence | Vocabulary | Grammar","score":number,"comment_ar":"one short Arabic sentence"}],"strengths_ar":["up to 3 short Arabic sentences"],"issues":[{"quote":"short exact quote from the answer","fix":"corrected version","why_ar":"short Arabic explanation"}],"improved":"a stronger spoken answer of similar length that keeps the learner\'s ideas","upgrades":[{"basic":"a basic phrase used","better":"a stronger alternative"}],"next_ar":"one concrete next step in Arabic"}\nRules: "band" is the IELTS Speaking band (0-9, steps of 0.5) when mode is ielts, TOEFL 1-6 when mode is toefl, otherwise null. Mode: '+mode+'. Be honest but encouraging; at most 4 issues; every *_ar field in Arabic.', mode==='toefl'?'toefl':'ielts');
  }
};

/* ---------- AI conversation partner ---------- */
const SCEN = [
  { id:'free', ic:'💬', ar:'محادثة حرة', d:'تعارف وهوايات وخطط', sys:"Have a friendly, casual conversation. Ask about the learner's day, interests and plans." },
  { id:'cafe', ic:'☕', ar:'في المقهى', d:'اطلب وادفع', sys:"Role-play: you are a friendly barista in a café and the learner is a customer." },
  { id:'travel', ic:'✈️', ar:'المطار والفندق', d:'تسجيل وصول وأسئلة', sys:"Role-play: you are an airport check-in agent and later a hotel receptionist." },
  { id:'interview', ic:'🎓', ar:'مقابلة جامعة أو عمل', d:'قدّم نفسك', sys:"Role-play: you are an interviewer for a university scholarship or a job. Ask one question at a time and follow up on the learner's answers." },
  { id:'seminar', ic:'🏛️', ar:'ندوة أكاديمية', d:'رأي وحجة ورد', sys:"Role-play: you are a university tutor leading a seminar. Ask for an opinion, ask for reasons and evidence, then politely challenge it." },
  { id:'ielts', ic:'🎤', ar:'IELTS Speaking', d:'الأجزاء 1 و2 و3', sys:"Act as an IELTS Speaking examiner. Run Part 1 (three short personal questions), then Part 2 (give a cue card and ask the learner to talk for about a minute), then Part 3 (two abstract follow-up questions). Ask one thing at a time and stay in role." },
  { id:'toefl', ic:'🎧', ar:'TOEFL Interview', d:'أسئلة مقابلة قصيرة', sys:"Act as the interviewer in the TOEFL Speaking 'Take an Interview' task. Ask a few short questions on familiar topics, one at a time." }
];
let chat=null;
function sysPrompt(sc){
  return 'You are "Sam", a warm and patient English conversation partner for an Arabic-speaking learner.\nLearner level (CEFR): '+myLevel()+'. Speak at that level or slightly above. Keep every reply to 1-3 short sentences and end with ONE question so the learner keeps talking. Never write Arabic inside "reply".\nScenario: '+sc.sys+'\nFor each learner message also return: "fix" (their latest message corrected into natural English, or null if it was already correct; the text may come from speech recognition, so ignore missing punctuation or capital letters), "tip_ar" (one short friendly tip in Arabic about the most important mistake or a useful phrase, or null), and "hints" (3 short example replies the learner could say next, at their level).\nReturn ONLY a JSON object: {"reply":"...","fix":null,"tip_ar":null,"hints":["...","...","..."]}';
}
const transcript = () => chat.msgs.slice(-14).map(m=>(m.r==='ai'?'Sam: ':'Learner: ')+m.t).join('\n');
async function turn(userText){
  const p = sysPrompt(chat.sc)+'\n\n'+(chat.msgs.length? 'Conversation so far:\n'+transcript()+'\n\n' : '')+(userText ? 'The learner\'s latest message is the last "Learner:" line above. Reply to it.' : 'Start the conversation now with a short greeting and your first question. There is no learner message yet, so fix and tip_ar must be null.');
  return await T.ai.json(p);
}
T.routes.talk = (params={}) => {
  if(chat && chat.live && !params.menu) return chatScreen();
  const scen = SCEN.map(sc=>h('button',{class:'mission',onclick:()=>startChat(sc)}, h('div',{class:'ico'},sc.ic), h('div',{class:'grow'}, h('div',{class:'b'},sc.ar), h('div',{class:'sm muted'},sc.d))));
  T.page('home', h('div',{class:'col gap16'},
    h('button',{class:'btn ghost sm',style:{alignSelf:'flex-start'},onclick:()=>T.go('home')}, T.icon('back','flip'),' الرئيسية'),
    h('div',null, h('h1',null,'تحدّث مع المعلّم'), h('p',{class:'muted'},'محادثة حقيقية مفتوحة مع «سام». يصحّح لك بلطف ويقترح عليك ردوداً. اكتب أو تحدّث.')),
    T.ai.on() ? scen : [
      h('div',{class:'card goldsoft col'}, h('b',null,T.ai.state==='pending'?'جاري تجهيز المعلّم الذكي…':'فعّل المعلّم الذكي مجاناً'), h('p',{class:'sm'},'المحادثة الحرة مع «سام» وتصحيح الكتابة والتحدث بالذكاء الاصطناعي تحتاج مفتاحاً مجانياً من Google. التفعيل يستغرق دقيقتين مرة واحدة.')),
      h('button',{class:'btn primary block',onclick:()=>T.go('aisetup')},'فعّل المعلّم الذكي (مجاني)'),
      h('button',{class:'btn secondary block',onclick:()=>T.talk.drill()},'تدريب محادثة جاهز بدون ذكاء اصطناعي (5 دقائق)')]));
  if(T.ai.state==='pending'){ const f=()=>{ document.removeEventListener('ai-state',f); if(T.cur.name==='talk') T.refresh(); }; document.addEventListener('ai-state',f); }
};
T.talk = {};
T.talk.drill = () => {
  const ms = T.data.missions.filter(m=>{ const s=T.S.missions[m.id]; return s && s.done.some(Boolean); });
  const pool = ms.length ? ms : [T.learn.current()];
  const rps = T.shuffle(pool.flatMap(m=>m.rp.map(r=>({m,r})))).slice(0,6);
  const steps = rps.map(({r})=>({type:'rp',prompt:r[0],opts:T.shuffle([{t:r[1],ok:true},{t:r[2],ok:false},{t:r[3],ok:false}]),sp:0}));
  steps.push(...T.sample(pool.flatMap(m=>m.items),3).map(it=>Object.assign(T.ex.shadow(it),{sp:0})));
  T.runSession({ steps, tag:'تدريب محادثة', onExit:()=>T.go('home'), onFinish:S=>{ T.addXp(20); T.dailyState().talk=true; T.save(); T.confetti(20); T.sfx('done'); T.go('home'); T.toast('أنهيت تدريب المحادثة. أحسنت!'); } });
};
function startChat(sc){
  chat = { sc, msgs:[], turns:0, live:true, hints:[], speak:T.tts.synthOk(), voice:false, tid:0, silent:0 };
  chatScreen(); aiTurn(null);
}
let listEl=null, inputEl=null, hintsEl=null, sendBtn=null, micBtn=null, voiceBtn=null, busy=false;
function syncVoice(){ if(voiceBtn){ voiceBtn.classList.toggle('on',!!(chat&&chat.voice)); voiceBtn.setAttribute('aria-pressed',chat&&chat.voice?'true':'false'); } }
function listen(auto){
  if(!micBtn || busy || !chat || !chat.live) return;
  micBtn.classList.add('rec'); T.sfx('rec');
  const rec=T.stt.start({ onInterim:t=>{ inputEl.value=t; }, onError:c=>{ micBtn.classList.remove('rec'); T.toast(T.stt.errMsg(c),5000); if(chat){ chat.voice=false; syncVoice(); } },
    onEnd:t=>{ micBtn.classList.remove('rec'); T.sfx('stop'); if(!chat||!chat.live) return;
      if(t){ chat.silent=0; inputEl.value=t; if(auto&&chat.voice) send(); }
      else if(auto&&chat.voice){ if(++chat.silent>=2){ chat.voice=false; syncVoice(); T.toast('ما سمعتك. أوقفت المحادثة الصوتية، اضغط زر الميكروفون الأخضر لإعادتها.',4500); } else listen(true); } } });
  setTimeout(()=>{ try{rec.stop();}catch(e){} },12000);
}
function addMsg(r, t){ chat.msgs.push({r,t}); const el=h('div',{class:'msg '+(r==='ai'?'ai':'me')+' en',dir:'ltr'}, h('span',null,t)); if(r==='ai'&&T.tts.synthOk()) el.append(h('button',{class:'iconbtn sm-ic',onclick:()=>T.tts.speak(t),'aria-label':'استمع'}, T.icon('speaker'))); listEl.append(el); el.scrollIntoView({block:'end',behavior:'smooth'}); return el; }
function setBusy(b){ busy=b; sendBtn.disabled=b; inputEl.disabled=b; }
async function aiTurn(userText, myEl){
  setBusy(true); const wait=h('div',{class:'msg ai'}, h('span',{class:'spin'})); listEl.append(wait); wait.scrollIntoView({block:'end'});
  try{
    const r = await turn(userText); wait.remove();
    const reply=str(r.reply)||'Sorry, could you say that again?';
    addMsg('ai', reply);
    if(myEl && (str(r.fix)||str(r.tip_ar))){ const bits=[]; if(str(r.fix)) bits.push(h('div',{class:'en row',dir:'ltr',style:{gap:'6px'}},h('span',null,'✔ '+str(r.fix)), T.tts.synthOk()?h('button',{class:'iconbtn sm-ic',onclick:()=>T.tts.speak(str(r.fix)),'aria-label':'اسمع التصحيح'},T.icon('speaker')):null)); if(str(r.tip_ar)) bits.push(h('div',null,str(r.tip_ar))); myEl.append(h('div',{class:'fix'},bits)); }
    chat.hints = arr(r.hints).map(str).filter(Boolean).slice(0,3); drawHints();
    if(chat.speak && chat){ const id=++chat.tid; (async()=>{
      if(chat.voice && myEl && str(r.fix)) { await T.tts.speak('A better way to say it: '+str(r.fix)); await T.wait(250); }
      await T.tts.speak(reply);
      if(chat && chat.live && chat.voice && chat.tid===id && !busy) listen(true); })(); }
  }catch(e){ wait.remove(); T.toast(T.ai.err(e),3500); if(userText) { chat.msgs.pop(); } }
  setBusy(false); inputEl.focus && inputEl.focus();
}
function drawHints(){ hintsEl.replaceChildren(...chat.hints.map(t=>h('button',{class:'btn secondary sm en',dir:'ltr',onclick:()=>{ inputEl.value=t; inputEl.focus(); }}, t))); }
function send(){
  if(busy) return; const t=inputEl.value.trim(); if(!t) return; inputEl.value=''; hintsEl.replaceChildren();
  const el=addMsg('me', t); chat.turns++; if(chat.turns<=6) T.addXp(5); if(chat.turns===3){ T.dailyState().talk=true; T.save(); }
  aiTurn(t, el);
}
function chatScreen(){
  listEl=h('div',{class:'col',style:{gap:'10px',flex:1}}); hintsEl=h('div',{class:'row wrap'});
  inputEl=h('input',{class:'field en grow',dir:'ltr',type:'text',placeholder:'Type your reply…',autocomplete:'off',autocapitalize:'sentences'});
  inputEl.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); send(); } });
  sendBtn=h('button',{class:'iconbtn','aria-label':'إرسال',onclick:send}, T.icon('send','flip'));
  micBtn = T.stt.supported() ? h('button',{class:'iconbtn','aria-label':'تحدّث',onclick:()=>{ if(busy) return; T.tts.stop(); listen(false); }}, T.icon('mic')) : null;
  voiceBtn = (T.stt.supported() && T.tts.synthOk()) ? h('button',{class:'btn secondary sm voicebtn','aria-pressed':'false','aria-label':'المحادثة الصوتية',onclick:()=>{ chat.voice=!chat.voice; chat.silent=0; if(chat.voice){ chat.speak=true; sw.checked=true; T.tts.stop(); T.toast('المحادثة الصوتية: المعلّم يتكلّم ثم يسمعك تلقائياً.',3500); listen(true); } else { T.stt.abortAll(); T.tts.stop(); micBtn&&micBtn.classList.remove('rec'); } syncVoice(); }},'🎙️ صوتية') : null;
  const sw=h('input',{type:'checkbox',checked:chat.speak,onchange:e=>{ chat.speak=e.target.checked; }});
  const top=h('div',{class:'sess-top'}, h('div',{class:'wrap'}, h('button',{class:'iconbtn','aria-label':'إنهاء',onclick:endChat}, T.icon('close')), h('div',{class:'grow'}, h('div',{class:'b'},chat.sc.ar), h('div',{class:'xs muted'},'مستواك المقدّر: '+myLevel())), voiceBtn, T.tts.synthOk()? h('label',{class:'row xs'}, sw, 'صوت'):null));
  T.mount(h('div',{class:'sess'}, top, h('div',{class:'wrap sess-body'}, listEl), h('div',{class:'sess-bar'}, h('div',{class:'wrap col gap8'}, hintsEl, h('div',{class:'row'}, micBtn, inputEl, sendBtn)))));
  chat.msgs.forEach(m=>{ const el=h('div',{class:'msg '+(m.r==='ai'?'ai':'me')+' en',dir:'ltr'},m.t); listEl.append(el); }); drawHints();
}
async function endChat(){
  if(!chat) return T.go('talk',{menu:1});
  if(chat.turns<2){ chat.live=false; chat=null; T.tts.stop(); return T.go('talk',{menu:1}); }
  T.tts.stop(); const box=h('div',{class:'col gap16'}, spinner('نجهّز ملخص محادثتك…'));
  T.mount(h('div',{class:'sess'}, h('div',{class:'wrap sess-body'}, h('h1',null,'ملخص المحادثة'), box)));
  const transcriptText = transcript();
  try{
    const r = await T.ai.json('You are an English teacher for an Arabic-speaking learner (level '+myLevel()+'). Review this conversation and return ONLY a JSON object: {"summary_ar":"2 short Arabic sentences praising progress and naming the main area to improve","good_ar":["up to 3 short Arabic points about what went well"],"fixes":[{"wrong":"exact words the learner wrote","right":"corrected","why_ar":"short Arabic reason"}],"phrases":[{"en":"a useful phrase from the conversation or a better way to say something","ar":"Arabic meaning"}]}. At most 4 fixes and 5 phrases.\n\nConversation:\n'+transcriptText);
    const phrases=arr(r.phrases).filter(p=>str(p.en)&&str(p.ar)).slice(0,5);
    box.replaceChildren(h('div',{class:'card col'}, h('p',null,str(r.summary_ar)), arr(r.good_ar).length?h('ul',{class:'ul'},arr(r.good_ar).slice(0,3).map(x=>h('li',null,str(x)))):null),
      arr(r.fixes).length ? h('div',{class:'card col'}, h('h3',null,'تصحيحات'), arr(r.fixes).slice(0,4).map(f=>h('div',{class:'q col',style:{gap:'2px'}}, h('div',{class:'en',dir:'ltr',style:{textDecoration:'line-through',opacity:.7}},str(f.wrong)), h('div',{class:'en b',dir:'ltr'},str(f.right)), h('div',{class:'sm muted'},str(f.why_ar))))) : null,
      phrases.length ? h('div',{class:'card col'}, h('h3',null,'عبارات تستحق الحفظ'), phrases.map(p=>h('div',{class:'row'}, h('button',{class:'iconbtn',onclick:()=>T.tts.speak(str(p.en)),'aria-label':'استمع'},T.icon('speaker')), h('div',null,h('div',{class:'en b',dir:'ltr'},str(p.en)),h('div',{class:'sm muted'},str(p.ar))))),
        h('button',{class:'btn primary',onclick:e=>{ addCustom(phrases); e.currentTarget.disabled=true; e.currentTarget.textContent='أُضيفت إلى المراجعة'; }},'أضفها إلى بطاقات المراجعة')) : null);
  }catch(e){ box.replaceChildren(h('div',{class:'hint'},T.ai.err(e))); }
  box.append(h('button',{class:'btn secondary block',onclick:()=>{ chat.live=false; chat=null; T.go('talk',{menu:1}); }},'محادثة جديدة'), h('button',{class:'btn ghost block',onclick:()=>{ chat.live=false; chat=null; T.go('home'); }},'الرئيسية'));
  T.addXp(20); T.save();
}
function addCustom(phrases){
  T.S.custom = T.S.custom || [];
  phrases.forEach(p=>{ const id='ai.'+Math.abs([...str(p.en)].reduce((a,c)=>(a*31+c.charCodeAt(0))|0,7)); if(T.items[id]) return; const it={id,en:str(p.en),ar:str(p.ar),note:'',kind:'phrase',group:'ai',st:'AI'}; T.S.custom.push({id,en:it.en,ar:it.ar}); T.registerItems([it]); T.srs.add(id); });
  T.save(); T.toast('أُضيفت '+phrases.length+' عبارات');
}
T.registerCustom = () => { (T.S.custom||[]).forEach(c=>T.registerItems([{id:c.id,en:c.en,ar:c.ar,note:'',kind:'phrase',group:'ai',st:'AI'}])); };
})();
