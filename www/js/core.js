/* طلاقة – core: helpers, state, audio, speech, AI, UI kit, gamification, SRS, router */
(function(){
'use strict';
const T = window.T = { data:{}, routes:{}, cur:{name:'',params:{}} };
// replaceChildren would print the text "null" for empty slots, so drop them
{ const rc = Element.prototype.replaceChildren; Element.prototype.replaceChildren = function(...k){ return rc.apply(this, k.flat(Infinity).filter(x=>x!=null && x!==false)); }; }

/* ---------- DOM helpers ---------- */
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => Array.from(el.querySelectorAll(s));
function add(el, kids){ for(const k of kids.flat(Infinity)){ if(k==null||k===false) continue; el.append(k.nodeType ? k : document.createTextNode(String(k))); } }
function h(tag, props, ...kids){
  const el = document.createElement(tag);
  if(props) for(const k in props){
    const v = props[k]; if(v==null||v===false) continue;
    if(k==='class') el.className = v;
    else if(k==='style' && typeof v==='object') Object.assign(el.style, v);
    else if(k.startsWith('on') && typeof v==='function') el.addEventListener(k.slice(2), v);
    else if(k==='html') el.innerHTML = v;
    else if(k==='value'||k==='checked'||k==='disabled'||k==='selected') el[k] = v;
    else el.setAttribute(k, v===true ? '' : v);
  }
  add(el, kids); return el;
}
const E = (text, cls) => h('span', {class:'en'+(cls?' '+cls:''), dir:'ltr'}, text);
// "عربي [[English]] عربي" -> nodes with isolated English runs. Latin runs outside [[ ]] are isolated automatically too.
const LAT = /[A-Za-z][A-Za-z0-9'’"“”\-\s,.:;\/+()…!?_=&%$]*[A-Za-z0-9'’"”!?…)_%]|[A-Za-z]/g;
function isolate(str){ const out=[]; let last=0; str.replace(LAT,(m,i)=>{ if(i>last) out.push(str.slice(last,i)); out.push(E(m)); last=i+m.length; return m; }); if(last<str.length) out.push(str.slice(last)); return out; }
function rich(str){
  const out = []; String(str).split(/\[\[(.+?)\]\]/g).forEach((p,i)=>{ if(p==='') return; if(i%2) out.push(E(p)); else out.push(...isolate(p)); }); return out;
}
T.$=$; T.$$=$$; T.h=h; T.E=E; T.rich=rich;
T.clamp = (x,a,b)=>Math.min(b,Math.max(a,x));
T.shuffle = (arr)=>{ const a=arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
T.sample = (arr,n)=>T.shuffle(arr).slice(0,n);
T.sum = a=>a.reduce((x,y)=>x+y,0);
T.avg = a=>a.length?T.sum(a)/a.length:0;
T.wait = ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- text utils ---------- */
const CONTR = {"i'm":"i am","you're":"you are","he's":"he is","she's":"she is","it's":"it is","we're":"we are","they're":"they are","that's":"that is","there's":"there is","what's":"what is","where's":"where is","don't":"do not","doesn't":"does not","didn't":"did not","can't":"can not","cannot":"can not","won't":"will not","isn't":"is not","aren't":"are not","wasn't":"was not","weren't":"were not","haven't":"have not","hasn't":"has not","i'll":"i will","i've":"i have","i'd":"i would","let's":"let us","couldn't":"could not","wouldn't":"would not","shouldn't":"should not","you'll":"you will","we'll":"we will","you've":"you have","we've":"we have","they've":"they have","you'd":"you would"};
T.norm = s => { let t=String(s).toLowerCase().replace(/[’‘`]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim(); return t.split(' ').map(w=>CONTR[w]||w).join(' '); };
T.words = s => T.norm(s).split(' ').filter(Boolean);
// word-level alignment (LCS) -> {score, marks:[{w,ok}]} for target words
T.compare = (target, heard) => {
  const a = T.words(target), b = T.words(heard);
  const n=a.length, m=b.length; const dp=Array.from({length:n+1},()=>new Array(m+1).fill(0));
  for(let i=1;i<=n;i++) for(let j=1;j<=m;j++) dp[i][j] = a[i-1]===b[j-1] ? dp[i-1][j-1]+1 : Math.max(dp[i-1][j],dp[i][j-1]);
  const ok = new Array(n).fill(false); let i=n,j=m;
  while(i>0&&j>0){ if(a[i-1]===b[j-1]){ ok[i-1]=true; i--; j--; } else if(dp[i-1][j]>=dp[i][j-1]) i--; else j--; }
  const orig = String(target).replace(/[.,!?;:"]/g,'').split(/\s+/).filter(Boolean);
  const marks = (orig.length===n ? orig : a).map((w,k)=>({w, ok:ok[k]}));
  return { score: n? dp[n][m]/n : 0, marks };
};
T.fmtTime = s => { s=Math.max(0,Math.round(s)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };

/* ---------- dates ---------- */
const pad = n=>String(n).padStart(2,'0');
T.today = () => { const d=new Date(); return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); };
T.dayNum = ds => { const [y,m,d]=ds.split('-').map(Number); return Math.floor(Date.UTC(y,m-1,d)/864e5); };
T.todayNum = () => T.dayNum(T.today());
T.dayStr = n => { const d=new Date(n*864e5); return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate()); };

/* ---------- state ---------- */
const KEY = 'talaqa.v1';
const DEF = () => ({
  v:1, updated:0, onboarded:false,
  profile:{ name:'', goal:'talk', mins:10, target:'ielts65', testDate:'' },
  placement:null, ptPartial:null,
  xp:0, streak:{ n:0, best:0, last:'', freeze:1 }, days:{},
  missions:{}, srs:{},
  academy:{ words:{}, reading:{}, listening:{}, writing:[], speaking:[], tasks:{} },
  talk:{ sessions:0 },
  set:{ gloss:'tap', rate:0.92, voice:'', motion:'auto', focus:false, theme:'auto', fs:1, sfx:true, timer:true },
  daily:{ date:'', review:false, learn:false, talk:false }
});
function merge(base, src){
  if(src==null||typeof src!=='object') return base;
  for(const k in src){ if(base[k]&&typeof base[k]==='object'&&!Array.isArray(base[k])&&src[k]&&typeof src[k]==='object') merge(base[k],src[k]); else base[k]=src[k]; }
  return base;
}
function load(){ try{ const raw=localStorage.getItem(KEY); if(raw) return merge(DEF(), JSON.parse(raw)); }catch(e){} return DEF(); }
T.S = load();
let saveTimer=0, dirty=false;
T.save = () => {
  T.S.updated = Date.now(); dirty = true;
  try{ localStorage.setItem(KEY, JSON.stringify(T.S)); }catch(e){}
  clearTimeout(saveTimer); saveTimer = setTimeout(cloudPush, 4000);
};
T.exportCode = () => { try{ return btoa(unescape(encodeURIComponent(JSON.stringify(T.S)))); }catch(e){ return ''; } };
T.importCode = code => { try{ const o=JSON.parse(decodeURIComponent(escape(atob(code.trim())))); if(!o||o.v!==1) return false; T.S=merge(DEF(),o); T.save(); return true; }catch(e){ return false; } };
T.reset = () => { T.S = DEF(); T.save(); };

/* optional private cloud copy (db capability); every step is allowed to fail silently */
let cloud = null;
async function cloudInit(){
  try{
    if(!window.claude||!claude.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if(!db||!user) return;
    const id = await user.id(); if(!id) return;
    const ref = db.doc('data/users/'+id+'/state');
    const snap = await Promise.race([ref.get(), T.wait(10000).then(()=>null)]);
    cloud = { ref };
    if(snap && snap.exists && !(snap.metadata&&snap.metadata.fromCache)){
      const d = snap.data();
      if(d && d.json && d.updated > (T.S.updated||0)){
        try{ T.S = merge(DEF(), JSON.parse(d.json)); localStorage.setItem(KEY, JSON.stringify(T.S)); applyPrefs(); T.refresh(); }catch(e){}
      }
    }
  }catch(e){ cloud=null; }
}
async function cloudPush(){
  if(!cloud||!dirty) return; dirty=false;
  try{ await cloud.ref.set({ updated:T.S.updated, json:JSON.stringify(T.S) }); }catch(e){ dirty=true; }
}
T.cloudInit = cloudInit;

/* ---------- icons ---------- */
const P = {
  home:'<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  learn:'<path d="M4 19.5V5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2zm0 0A2 2 0 0 0 6 21.5h13"/>',
  review:'<rect x="3" y="7" width="14" height="14" rx="2"/><path d="M7 7V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2"/>',
  academy:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6"/>',
  me:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/>',
  speaker:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mic:'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
  close:'<path d="M6 6l12 12M18 6L6 18"/>',
  star:'<path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3L12 17l-5.6 3.2 1.2-6.3L3 9.6l6.3-.8z"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  chat:'<path d="M4 5h16v11H9l-5 4z"/>',
  play:'<path d="M8 5l11 7-11 7z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14.2 3h-4l-.4 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2l.4 2.6h4l.4-2.6a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  send:'<path d="M4 12l16-8-6 16-3-7z"/>',
  back:'<path d="M19 12H5M11 6l-6 6 6 6"/>'
};
T.icon = (n, cls) => h('span', {class:'ico-'+n+(cls?' '+cls:''), style:{display:'inline-flex'}, html:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+P[n]+'</svg>'});
T.flame = () => h('span',{style:{display:'inline-flex'},html:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="var(--gold)" d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z"/></svg>'});
T.starFill = () => h('span',{style:{display:'inline-flex'},html:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="var(--gold)" d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3L12 17l-5.6 3.2 1.2-6.3L3 9.6l6.3-.8z"/></svg>'});
T.logo = () => h('span',{style:{display:'inline-flex',color:'var(--brand)'},html:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 29V15a11 11 0 0 1 22 0v14z" fill="currentColor"/><rect x="5" y="19" width="22" height="3" fill="var(--bg)" opacity=".4"/><rect x="5" y="25" width="22" height="3" fill="var(--bg)" opacity=".4"/><circle cx="16" cy="13" r="3" fill="var(--gold)"/></svg>'});

/* ---------- sound effects ---------- */
let actx=null;
T.sfx = kind => {
  if(!T.S.set.sfx) return;
  try{
    actx = actx || new (window.AudioContext||window.webkitAudioContext)();
    const seq = { ok:[[660,.09],[880,.12]], no:[[220,.16]], done:[[523,.09],[659,.09],[784,.09],[1047,.2]], tap:[[500,.04]] }[kind]||[];
    let t = actx.currentTime;
    seq.forEach(([f,d])=>{ const o=actx.createOscillator(), g=actx.createGain(); o.type= kind==='no'?'triangle':'sine'; o.frequency.value=f; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.12,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(g).connect(actx.destination); o.start(t); o.stop(t+d+.02); t+=d*.9; });
  }catch(e){}
};

/* ---------- text to speech ---------- */
const tts = T.tts = { token:0, fails:0, broken:false, voices:[] };
tts.supported = () => 'speechSynthesis' in window && typeof SpeechSynthesisUtterance!=='undefined';
function loadVoices(){ try{ tts.voices = speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)); }catch(e){} }
if(tts.supported()){ loadVoices(); try{ speechSynthesis.addEventListener('voiceschanged', loadVoices); }catch(e){} }
tts.pick = idx => {
  const vs = tts.voices; if(!vs.length) return null;
  if(T.S.set.voice){ const v = vs.find(v=>v.name===T.S.set.voice); if(v && !idx) return v; }
  const us = vs.filter(v=>/en[-_]US/i.test(v.lang)), gb = vs.filter(v=>/en[-_]GB/i.test(v.lang));
  const pool = us.length ? us : (gb.length ? gb : vs);
  return pool[(idx||0) % pool.length];
};
tts.say = (text, o={}) => new Promise(res=>{
  if(!tts.supported()||tts.broken) return res(false);
  try{
    const u = new SpeechSynthesisUtterance(text); const v = tts.pick(o.voice||0);
    if(v){ u.voice=v; u.lang=v.lang; } else u.lang='en-US';
    u.rate = o.rate || T.S.set.rate || .92; u.pitch = o.pitch || 1;
    let done=false; const fin=ok=>{ if(done) return; done=true; clearTimeout(to); res(ok); };
    const to = setTimeout(()=>fin(true), Math.max(4000, text.length*130/ u.rate));
    u.onend=()=>{ tts.fails=0; fin(true); };
    u.onerror=e=>{ if(e && (e.error==='canceled'||e.error==='interrupted')) return fin(false); if(++tts.fails>=2) tts.broken=true; fin(false); };
    speechSynthesis.speak(u);
  }catch(e){ res(false); }
});
tts.speak = async (text, o={}) => { tts.stop(); const my=++tts.token; try{ speechSynthesis.cancel(); }catch(e){} await T.wait(30); if(my!==tts.token) return false; return tts.say(text,o); };
// lines: [{t, sp:0|1}] – two speakers, different voice or pitch
tts.script = async (lines, o={}) => {
  tts.stop(); const my=++tts.token; try{ speechSynthesis.cancel(); }catch(e){} await T.wait(30);
  const two = tts.voices.length>1 && tts.pick(1)!==tts.pick(0);
  for(const ln of lines){
    if(my!==tts.token) return false;
    const ok = await tts.say(ln.t, { rate:o.rate, voice: two ? (ln.sp||0) : 0, pitch: two ? 1 : (ln.sp ? 1.3 : .92) });
    if(!ok && tts.broken) return false;
    if(o.onLine) o.onLine(ln);
    await T.wait(250);
  }
  return my===tts.token;
};
tts.stop = () => { tts.token++; try{ speechSynthesis.cancel(); }catch(e){} };

/* ---------- speech recognition (optional) ---------- */
const stt = T.stt = { Ctor: window.SpeechRecognition||window.webkitSpeechRecognition, blocked:false };
stt.supported = () => !!stt.Ctor && !stt.blocked;
stt.start = (o={}) => {
  const r = new stt.Ctor(); let finalText='', errored=false;
  r.lang = o.lang||'en-US'; r.interimResults = true; r.continuous = !!o.continuous; r.maxAlternatives = 1;
  r.onresult = e => { let interim=''; for(let i=e.resultIndex;i<e.results.length;i++){ const res=e.results[i]; if(res.isFinal) finalText += res[0].transcript+' '; else interim += res[0].transcript; } o.onInterim && o.onInterim((finalText+interim).trim()); };
  r.onerror = e => { errored=true; if(e.error==='not-allowed'||e.error==='service-not-allowed'||e.error==='audio-capture') stt.blocked=true; o.onError && o.onError(e.error); };
  r.onend = () => o.onEnd && o.onEnd(finalText.trim(), errored);
  try{ r.start(); }catch(e){ stt.blocked=true; o.onError && o.onError('start-failed'); }
  return { stop(){ try{r.stop();}catch(e){} }, abort(){ try{r.abort();}catch(e){} } };
};

/* ---------- AI (sample capability, optional) ---------- */
const ai = T.ai = { s:null, state:'pending' };
ai.init = async () => {
  try{ if(!window.claude||!claude.use){ ai.state='none'; return; } const s = await claude.use('sample'); ai.s = s||null; ai.state = s?'ready':'none'; }catch(e){ ai.state='none'; }
  document.dispatchEvent(new Event('ai-state'));
};
ai.on = () => !!ai.s;
ai.err = e => {
  const c = e && e.code;
  if(c==='rate_limited') return 'وصلت للحد المؤقت للاستخدام. جرّب بعد دقائق.';
  if(c==='not_granted') return 'لم تُمنح صلاحية المعلّم الذكي لهذه الصفحة.';
  if(c==='unavailable') return 'المعلّم الذكي غير متاح هنا.';
  return 'تعذّر الاتصال بالمعلّم الذكي الآن. جرّب مرة ثانية.';
};
function parseJSONLoose(t){ const m = String(t).match(/\{[\s\S]*\}|\[[\s\S]*\]/); if(!m) throw new Error('no json'); return JSON.parse(m[0]); }
ai.json = async (input, o={}) => {
  if(!ai.s) throw {code:'unavailable'};
  const opts = Object.assign({cache:false, modelTier:'default'}, o);
  try{ return await ai.s.json(input, opts); }
  catch(e){ if(e && (e.code==='rate_limited'||e.code==='not_granted')) throw e; const r = await ai.s(input, opts); return parseJSONLoose(r.text); }
};

/* ---------- UI kit ---------- */
T.mount = node => { $('#app').replaceChildren(node); window.scrollTo(0,0); };
let toastT=0;
T.toast = (msg, ms=2400) => { const t=$('#toast'); t.replaceChildren(h('div',null,msg)); clearTimeout(toastT); toastT=setTimeout(()=>t.replaceChildren(), ms); };
T.modal = ({title, body, actions=[], dismiss=true}) => {
  const layer=$('#layer');
  const close = ()=>{ scrim.remove(); };
  const scrim = h('div',{class:'scrim', role:'dialog','aria-modal':'true', onclick:e=>{ if(dismiss && e.target===scrim) close(); }},
    h('div',{class:'modal col'},
      title && h('h2',null,title),
      body,
      actions.length && h('div',{class:'col gap8 mt8'}, actions.map(a=>h('button',{class:'btn block '+(a.kind||'primary'), onclick:()=>{ if(a.close!==false) close(); a.onclick&&a.onclick(); }}, a.label)))));
  layer.append(scrim); return close;
};
T.confirm = (msg, ok='تأكيد', kind='primary') => new Promise(res=>{
  T.modal({ body:h('p',{class:'lg'},msg), dismiss:false, actions:[{label:ok,kind,onclick:()=>res(true)},{label:'إلغاء',kind:'secondary',onclick:()=>res(false)}] });
});
T.confetti = (n=36) => {
  if(T.S.set.motion==='off' || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const box=h('div',{class:'confetti'}); const cols=['var(--brand)','var(--gold)','var(--good)','var(--bad)'];
  for(let i=0;i<n;i++){ box.append(h('i',{style:{insetInlineStart:(Math.random()*100)+'%',background:cols[i%4],animationDelay:(Math.random()*.5)+'s',transform:'rotate('+(Math.random()*360)+'deg)'}})); }
  document.body.append(box); setTimeout(()=>box.remove(), 2400);
};
T.progress = (pct, cls='') => h('div',{class:'track '+cls, role:'progressbar','aria-valuenow':Math.round(pct),'aria-valuemin':0,'aria-valuemax':100}, h('i',{style:{width:T.clamp(pct,0,100)+'%'}}));
T.level = xp => { const l=Math.floor(Math.sqrt(xp/60))+1; return { n:l, from:60*(l-1)*(l-1), to:60*l*l }; };
const LV_NAMES = ['مبتدئ شجاع','مستكشف','متحدّث','راوي قصص','محاور','خطيب','بارع','أستاذ'];
T.levelName = n => LV_NAMES[Math.min(LV_NAMES.length-1, Math.floor((n-1)/2))];
T.goalXp = () => ({5:50,10:90,15:140,20:180}[T.S.profile.mins] || 90);

function applyPrefs(){
  const r=document.documentElement, s=T.S.set;
  r.style.setProperty('--fs', s.fs||1);
  if(s.theme==='auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', s.theme);
  if(s.motion==='off') r.setAttribute('data-motion','off'); else r.removeAttribute('data-motion');
  document.body.classList.toggle('focus-mode', !!s.focus);
}
T.applyPrefs = applyPrefs;

/* ---------- gamification ---------- */
T.dayRec = () => { const t=T.today(); return T.S.days[t] || (T.S.days[t]={xp:0,min:0,items:0}); };
T.touchStreak = () => {
  const s=T.S.streak, t=T.today(); if(s.last===t) return;
  if(!s.last) s.n=1;
  else { const gap=T.dayNum(t)-T.dayNum(s.last);
    if(gap===1) s.n++;
    else if(gap===2 && s.freeze>0){ s.freeze--; s.n++; T.toast('استخدمنا «يوم راحة مجاني» حتى تبقى سلسلتك مستمرة 🙂'); }
    else { if(s.n>1) T.toast('أهلاً بعودتك! نبدأ سلسلة جديدة. أطول سلسلة لك: '+s.best); s.n=1; } }
  s.last=t; s.best=Math.max(s.best,s.n);
  if(s.n>0 && s.n%7===0 && s.freeze<2) s.freeze++;
};
T.addXp = (n) => { T.S.xp += n; T.dayRec().xp += n; T.touchStreak(); T.save(); };
T.addActivity = (sec, items=0) => { const d=T.dayRec(); d.min += sec/60; d.items += items; T.save(); };
T.dailyState = () => { const t=T.today(); if(T.S.daily.date!==t) T.S.daily={date:t,review:false,learn:false,talk:false}; return T.S.daily; };

/* ---------- SRS (Leitner boxes) ---------- */
const INT = [0,1,2,4,8,16,32];
T.items = {};            // id -> {id,en,ar,ex,kind,group}
T.registerItems = (list)=>{ list.forEach(it=>T.items[it.id]=it); };
T.srs = {
  add(id){ if(!T.S.srs[id]){ T.S.srs[id]=[1, T.todayNum()+1, 0, 0]; } },
  grade(id, good){ const r=T.S.srs[id]; if(!r) return; r[2]++; if(good){ r[0]=Math.min(6,r[0]+1); } else { r[0]=Math.max(1,r[0]-2); r[3]++; } r[1]=T.todayNum()+INT[r[0]]; },
  due(){ const t=T.todayNum(); return Object.keys(T.S.srs).filter(id=>T.S.srs[id][1]<=t && T.items[id]).sort((a,b)=>T.S.srs[a][1]-T.S.srs[b][1]||T.S.srs[a][0]-T.S.srs[b][0]); },
  count(){ return T.srs.due().length; },
  mastered(){ return Object.keys(T.S.srs).filter(id=>T.S.srs[id][0]>=5).length; }
};

/* ---------- level mapping ---------- */
T.CEFR = ['A1','A2','B1','B2','C1','C2'];
T.cefrOf = th => T.CEFR[T.clamp(Math.floor(th-0.5),0,5)];   // θ 1.5→A2 boundary etc.
T.cefrFine = th => { const i=T.clamp(Math.floor(th-0.5),0,5); const f=th-0.5-i; return { lvl:T.CEFR[i], part: f<.33?'low':f<.66?'mid':'high' }; };
const IELTS_ANCHORS = [[1,2.0],[2,3.5],[3,4.5],[4,6.0],[5,7.5],[6,8.5]];
T.ieltsOf = th => { th=T.clamp(th,1,6); for(let i=0;i<IELTS_ANCHORS.length-1;i++){ const [a,x]=IELTS_ANCHORS[i],[b,y]=IELTS_ANCHORS[i+1]; if(th<=b) return x+(y-x)*(th-a)/(b-a); } return 8.5; };
T.toeflBand = th => T.clamp(Math.round(th*2)/2,1,6);
T.toeflOld = band => ({6:114,5.5:107,5:95,4.5:86,4:72,3.5:58,3:44,2.5:34,2:24,1.5:12,1:0})[band];
T.halfBand = x => Math.round(x*2)/2;

/* ---------- writing heuristics (offline fallback) ---------- */
const CONN = ['however','moreover','therefore','although','while','whereas','because','since','furthermore','in addition','for example','for instance','as a result','on the other hand','despite','in conclusion','nevertheless','consequently','thus','firstly','secondly','finally','besides','instead','in contrast','as well as','even though','in order to','so that','due to'];
const CPLX = ['which','who','whose','that','if','unless','when','whenever','although','though','whereas','even though','so that','in order to','after','before','until','as soon as'];
T.analyzeText = text => {
  const t = String(text||''); const w = (t.match(/[A-Za-z']+/g)||[]); const n = w.length;
  const sents = t.split(/[.!?]+/).map(s=>s.trim()).filter(s=>/[A-Za-z]/.test(s)).length || (n?1:0);
  const low = t.toLowerCase(); const uniq = new Set(w.map(x=>x.toLowerCase())).size;
  const cnt = list => list.reduce((a,c)=>a+(low.match(new RegExp('\\b'+c+'\\b','g'))||[]).length,0);
  const conn = cnt(CONN), cplx = cnt(CPLX), long = w.filter(x=>x.length>=7).length;
  const avgSent = sents? n/sents : 0, rttr = n? uniq/Math.sqrt(n) : 0;
  const c01 = x=>T.clamp(x,0,1);
  let s = c01((avgSent-5)/15)*1.6 + c01((rttr-4)/4)*1.4 + c01((n?long/n:0)/0.2)*1.2 + c01(conn/Math.max(1,n/40))*0.8 + c01(cplx/Math.max(1,n/25))*1.0;
  let th = 1 + s; if(n<40) th -= 1; if(n<15) th = Math.min(th,1.5);
  return { words:n, sentences:sents, avgSent, uniq, rttr, conn, cplx, long, theta:T.clamp(th,1,6) };
};

/* ---------- router ---------- */
const TABS = ['home','learn','review','academy','me'];
T.TABS = TABS;
let hashLock=false;
T.leave = null;
T.go = (name, params={}) => {
  if(T.leave){ const f=T.leave; T.leave=null; try{ f(); }catch(e){} }
  T.cur = {name, params};
  tts.stop();
  const fn = T.routes[name]; if(!fn){ name='home'; T.cur={name,params:{}}; }
  (T.routes[name])(params);
  if(TABS.includes(name)){ hashLock=true; try{ history.replaceState(null,'','#'+name); }catch(e){ try{ location.hash=name; }catch(_){} } setTimeout(()=>hashLock=false,0); }
};
T.refresh = () => T.go(T.cur.name||'home', T.cur.params);
window.addEventListener('hashchange', ()=>{ if(hashLock) return; const n=location.hash.slice(1); if(TABS.includes(n) && T.cur.name!==n) T.go(n); });

const TAB_LABEL = { home:'الرئيسية', learn:'تعلّم', review:'مراجعة', academy:'أكاديمي', me:'تقدّمي' };
T.shell = (tab, content) => {
  const due = T.srs.count();
  const top = h('header',{class:'topbar'}, h('div',{class:'wrap'},
    h('div',{class:'brand'}, T.logo(), h('span',null,'طلاقة')),
    h('div',{class:'grow'}),
    h('button',{class:'chip', title:'سلسلة الأيام', onclick:()=>T.go('me'), 'aria-label':'سلسلة الأيام '+T.S.streak.n}, T.flame(), T.S.streak.n),
    h('button',{class:'chip gold', title:'نقاط الخبرة', onclick:()=>T.go('me'), 'aria-label':'نقاط الخبرة '+T.S.xp}, T.starFill(), T.S.xp)));
  const bar = h('nav',{class:'tabbar','aria-label':'التنقل'}, h('div',{class:'wrap'}, TABS.map(t=>
    h('button',{class:'tab', 'aria-current': t===tab?'page':null, onclick:()=>T.go(t)}, T.icon(t), h('span',null,TAB_LABEL[t]), t==='review'&&due>0 ? h('span',{class:'dot'}, due>99?'99+':due) : null))));
  return h('div',{style:{display:'contents'}}, top, h('main',{class:'page wrap'}, content), bar);
};
T.page = (tab, content) => T.mount(T.shell(tab, content));

/* boot hook (called from main.js) */
T.boot = () => {
  applyPrefs(); ai.init(); cloudInit();
  window.addEventListener('beforeunload', ()=>{ try{ localStorage.setItem(KEY, JSON.stringify(T.S)); }catch(e){} });
};
})();
