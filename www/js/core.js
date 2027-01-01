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
  plan:null, energy:null, xp:0, spent:0, shop:{ owned:{}, accent:'', avatar:'', mine:[] }, streak:{ n:0, best:0, last:'', freeze:1 }, days:{},
  missions:{}, srs:{},
  academy:{ words:{}, reading:{}, listening:{}, writing:[], speaking:[], tasks:{} },
  talk:{ sessions:0 }, ach:{}, flags:{}, chest:{ date:'', opened:false, total:0 },
  set:{ gloss:'tap', rate:0.92, voice:'', motion:'auto', focus:false, theme:'auto', fs:1, sfx:true, timer:true },
  daily:{ date:'', review:false, learn:false, talk:false, listen:false }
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

/* ---------- sound & haptics ---------- */
let actx=null, master=null, lastOk=0;
T.combo = 0;
const vol = () => { const v=T.S.set.vol; return (typeof v==='number') ? v : .8; };
function audio(){
  try{
    if(!actx){
      const C=window.AudioContext||window.webkitAudioContext; if(!C) return null;
      actx=new C(); master=actx.createGain();
      const comp=actx.createDynamicsCompressor(); comp.threshold.value=-14; comp.ratio.value=4;
      const dly=actx.createDelay(.3); dly.delayTime.value=.11; const fb=actx.createGain(); fb.gain.value=.22; const wet=actx.createGain(); wet.gain.value=.25;
      master.connect(comp); master.connect(dly); dly.connect(fb); fb.connect(dly); dly.connect(wet); wet.connect(comp); comp.connect(actx.destination);
    }
    if(actx.state==='suspended') actx.resume();
    master.gain.value = Math.pow(vol(),1.6)*1.1;
    return actx;
  }catch(e){ return null; }
}
// one note: oscillator + fast attack + exponential decay (+ optional pitch slide)
function note(t, f, d, o={}){
  const a=actx, osc=a.createOscillator(), g=a.createGain(); osc.type=o.type||'sine'; osc.frequency.setValueAtTime(f,t);
  if(o.to) osc.frequency.exponentialRampToValueAtTime(o.to,t+d);
  const peak=o.g||.3; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(peak,t+(o.a||.008)); g.gain.exponentialRampToValueAtTime(.0001,t+d);
  osc.connect(g); g.connect(master); osc.start(t); osc.stop(t+d+.05);
}
// bell/marimba-like: fundamental + bright partial with shorter decay
function bell(t, f, d, g=.3){ note(t,f,d,{type:'sine',g:g}); note(t,f*2,d*.55,{type:'triangle',g:g*.45}); note(t,f*3.01,d*.25,{type:'sine',g:g*.18}); }
const PENTA=[0,2,4,7,9,12,14,16];            // semitone steps for the combo climb (major pentatonic)
const hz=(base,semi)=>base*Math.pow(2,semi/12);
const SFX = {
  tap:  t=>{ note(t,880,.05,{type:'triangle',g:.08}); },
  ok:   t=>{ const s=PENTA[Math.min(T.combo,PENTA.length)-1]||0, b=hz(523.25,s);
            bell(t,b,.22,.34); bell(t+.075,b*1.2599,.22,.34); bell(t+.15,b*1.4983,.45,.38);
            if(T.combo>=3){ bell(t+.24,b*2,.5,.28); } },
  no:   t=>{ note(t,311,.2,{type:'triangle',to:233,g:.26}); note(t+.14,233,.34,{type:'triangle',to:174,g:.26}); },
  done: t=>{ [523.25,659.25,783.99,1046.5].forEach((f,i)=>bell(t+i*.11,f,.4,.36));
            [523.25,659.25,783.99,1046.5].forEach(f=>note(t+.5,f,1.1,{type:'triangle',g:.14,a:.02}));
            bell(t+.5,1567.98,.9,.3); bell(t+.72,2093,.8,.22); },
  star: t=>{ note(t,400,.45,{type:'sine',to:1800,g:.16}); [1318.5,1760,2349].forEach((f,i)=>bell(t+.28+i*.09,f,.5,.26)); },
  coin: t=>{ bell(t,1567.98,.14,.28); bell(t+.07,2093,.3,.28); },
  rec:  t=>{ note(t,660,.09,{type:'triangle',g:.3}); note(t+.09,990,.16,{type:'triangle',g:.34}); },
  stop: t=>{ note(t,990,.09,{type:'triangle',g:.3}); note(t+.09,660,.18,{type:'triangle',g:.3}); },
  count:t=>{ note(t,740,.13,{type:'square',g:.12}); note(t,1480,.1,{type:'sine',g:.14}); },
  go:   t=>{ note(t,1046.5,.34,{type:'square',g:.12}); bell(t,1568,.5,.32); bell(t+.08,2093,.5,.26); },
  tick: t=>{ note(t,1500,.03,{type:'square',g:.07}); },
  streak:t=>{ [523.25,587.33,659.25,783.99,880,1046.5].forEach((f,i)=>bell(t+i*.07,f,.28,.3)); bell(t+.5,1318.5,.7,.3); }
};
T.sfx = kind => {
  if(kind==='ok'){ const now=Date.now(); T.combo = (now-lastOk<45000) ? T.combo+1 : 1; lastOk=now; if(T.combo===10 && T.S.flags){ T.S.flags.combo10=true; T.save(); } } else if(kind==='no'){ T.combo=0; }
  T.haptic(kind);
  if(!T.S.set.sfx || !SFX[kind]) return;
  const a=audio(); if(!a) return;
  try{ SFX[kind](a.currentTime+.01); }catch(e){}
};
T.sfxReset = () => { T.combo=0; lastOk=0; };
const HAP = { tap:['impact','LIGHT'], ok:['impact','MEDIUM'], no:['notification','WARNING'], done:['notification','SUCCESS'], star:['notification','SUCCESS'], streak:['notification','SUCCESS'], rec:['impact','HEAVY'], stop:['impact','LIGHT'], count:['impact','LIGHT'], go:['impact','HEAVY'] };
const PAT = { tap:12, ok:22, no:[40,50,40], done:[25,60,25,60,90], star:[25,60,25,60,90], streak:[25,60,25,60,90], rec:35, stop:18, count:14, go:45 };
T.haptic = kind => {
  if(T.S.set.vib===false || !HAP[kind]) return;
  try{
    const H = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;
    if(H){ const [m,v]=HAP[kind]; if(m==='impact') H.impact({style:v}); else H.notification({type:v}); return; }
    if(navigator.vibrate) navigator.vibrate(PAT[kind]);
  }catch(e){}
};
// very soft tick on buttons and tabs so the app feels alive
document.addEventListener('click', e=>{ const b=e.target && e.target.closest && e.target.closest('.btn,.tab,.chip,.seg button'); if(b && !b.disabled) { if(T.S.set.sfx){ const a=audio(); if(a) SFX.tap(a.currentTime+.005); } T.haptic('tap'); } }, true);
// 3-2-1 count-in with beeps; resolves when done (or immediately if cancelled)
T.countIn = (box, n=3) => new Promise(res=>{
  let k=n, dead=false; const step=()=>{ if(dead) return;
    if(k>0){ box.textContent=String(k); box.classList.add('pop'); T.sfx('count'); k--; setTimeout(()=>{ box.classList.remove('pop'); step(); },750); }
    else { box.textContent='تحدّث الآن!'; T.sfx('go'); res(true); } };
  step(); box.cancel=()=>{ dead=true; res(false); };
});

/* ---------- pre-rendered voice clips (bundled mp3, made with neural voices) ---------- */
const clips = T.clips = { set:null, cur:null, base:'audio/' };
function cyrb53(str){ let h1=0xdeadbeef, h2=0x41c6ce57; for(let i=0;i<str.length;i++){ const ch=str.charCodeAt(i); h1=Math.imul(h1^ch,2654435761); h2=Math.imul(h2^ch,1597334677); }
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909); h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909); return 4294967296*(2097151&h2)+(h1>>>0); }
clips.id = (text, voice) => cyrb53(String(text).replace(/\s+/g,' ').trim()+'|'+(voice?1:0)).toString(36);
clips.has = (text, voice) => !!(clips.set && clips.set.has(clips.id(text, voice)));
clips.load = () => fetch(clips.base+'manifest.json').then(r=>r.ok?r.json():[]).then(a=>{ clips.set = a.length ? new Set(a) : null; }).catch(()=>{});
clips.stop = () => { const c=clips.cur; clips.cur=null; if(c){ try{ c.a.pause(); }catch(e){} c.fin(false); } };
clips.play = (text, voice, rate) => new Promise(res=>{
  clips.stop();
  let done=false; const a=new Audio(clips.base+clips.id(text,voice)+'.mp3'); a.preload='auto';
  const fin = ok => { if(done) return; done=true; clearTimeout(to); if(clips.cur && clips.cur.a===a) clips.cur=null; res(ok); };
  const to = setTimeout(()=>fin(false), 90000);
  clips.cur = { a, fin };
  try{ a.playbackRate = T.clamp((rate||T.S.set.rate||.92)/.95, .55, 1.3); a.preservesPitch=true; a.webkitPreservesPitch=true; a.volume=Math.min(1,.6+vol()*.4); }catch(e){}
  a.onended = () => fin(true);
  a.onerror = () => { clips.bad=(clips.bad||0)+1; fin(false); };
  const p = a.play(); if(p && p.catch) p.catch(()=>fin(false));
});

/* ---------- text to speech ---------- */
const tts = T.tts = { token:0, fails:0, _broken:false, voices:[],
  get broken(){ return this._broken && !clips.set; }, set broken(v){ this._broken=v; } };
const synthOK = () => 'speechSynthesis' in window && typeof SpeechSynthesisUtterance!=='undefined';
const nTTS = () => { try{ return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech; }catch(e){ return null; } };
const nativeOK = () => !!nTTS() && !tts._nbroken;
tts.supported = () => !!clips.set || nativeOK() || synthOK();
tts.synthOk = () => nativeOK() || (synthOK() && !tts._broken);          // for text that has no recording (AI replies)
function loadVoices(){ try{ tts.voices = speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)); }catch(e){} }
if(synthOK()){ loadVoices(); try{ speechSynthesis.addEventListener('voiceschanged', loadVoices); }catch(e){} }
tts.pick = idx => {
  const vs = tts.voices; if(!vs.length) return null;
  if(T.S.set.voice){ const v = vs.find(v=>v.name===T.S.set.voice); if(v && !idx) return v; }
  const us = vs.filter(v=>/en[-_]US/i.test(v.lang)), gb = vs.filter(v=>/en[-_]GB/i.test(v.lang));
  const pool = us.length ? us : (gb.length ? gb : vs);
  return pool[(idx||0) % pool.length];
};
tts.say = (text, o={}) => {
  const cv = (o.clipVoice!=null ? o.clipVoice : o.voice)||0;
  if(clips.has(text, cv)) return clips.play(text, cv, o.rate).then(ok=> ok ? true : synth(text,o));
  return synth(text,o);
};
const synthNative = (text, o={}) => { const p=nTTS(); tts.nbusy=(tts.nbusy||0)+1; const my=tts.token;
  const want = T.S.set.nvoice, nv = tts._nv && (want ? tts._nv.find(x=>x.name===want) : tts._nv.find(x=>x.net && /en-US/.test(x.lang)));   // no choice made: prefer a high-quality online voice
  return p.speak(Object.assign({ text, lang:'en-US', rate:o.rate||T.S.set.rate||.92, pitch:o.pitch||1, volume:Math.min(1,.6+vol()*.4), category:'ambient' }, nv?{ voice:nv.i, lang:nv.lang||'en-US' }:{}))
    .then(()=>{ tts.nfails=0; return true; }).catch(()=>{ if(my===tts.token && ++tts.nfails>=2) tts._nbroken=true; return false; })
    .finally(()=>{ tts.nbusy=Math.max(0,(tts.nbusy||1)-1); }); };
tts.nfails=0;
tts.native = () => !!nTTS();
tts.loadNative = async () => { const p=nTTS(); if(!p) return []; if(tts._nv) return tts._nv; try{ const r=await p.getSupportedVoices(); tts._nv=((r&&r.voices)||[]).map((v,i)=>({ i, name:v.name||v.voiceURI, lang:(v.lang||'').replace('_','-'), net:v.localService===false })).filter(v=>/^en/i.test(v.lang)).sort((a,b)=>(b.net-a.net)||(/en-US/.test(b.lang)-/en-US/.test(a.lang))); }catch(e){ tts._nv=[]; } return tts._nv; };
setTimeout(()=>{ tts.loadNative(); }, 1500);
const synth = (text, o={}) => new Promise(res=>{
  if(nativeOK()) return synthNative(text,o).then(res);
  if(!synthOK()||tts._broken) return res(false);
  try{
    const u = new SpeechSynthesisUtterance(text); const v = tts.pick(o.voice||0);
    if(v){ u.voice=v; u.lang=v.lang; } else u.lang='en-US';
    u.rate = o.rate || T.S.set.rate || .92; u.pitch = o.pitch || 1;
    let done=false; const fin=ok=>{ if(done) return; done=true; clearTimeout(to); res(ok); };
    const to = setTimeout(()=>fin(true), Math.max(4000, text.length*130/ u.rate));
    u.onend=()=>{ tts.fails=0; fin(true); };
    u.onerror=e=>{ if(e && (e.error==='canceled'||e.error==='interrupted')) return fin(false); if(++tts.fails>=2) tts._broken=true; fin(false); };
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
    const ok = await tts.say(ln.t, { rate:o.rate, clipVoice: ln.sp||0, voice: two ? (ln.sp||0) : 0, pitch: two ? 1 : (ln.sp ? 1.3 : .92) });
    if(!ok && tts.broken) return false;
    if(o.onLine) o.onLine(ln);
    await T.wait(clips.set ? 380 : 250);
  }
  return my===tts.token;
};
tts.stop = () => { tts.token++; tts.nbusy=0; clips.stop(); try{ speechSynthesis.cancel(); }catch(e){} try{ const p=nTTS(); if(p) p.stop(); }catch(e){} };
/* floating "stop audio" pill: shows only when something has been playing for a moment */
(function(){ let el=null, since=0;
  const busy = () => !!clips.cur || (tts.nbusy>0) || (synthOK() && (()=>{ try{ return speechSynthesis.speaking; }catch(e){ return false; } })());
  setInterval(()=>{ if(!document.body) return; const b=busy(); if(b&&!since) since=Date.now(); if(!b) since=0;
    const show = b && Date.now()-since>700;
    if(show && !el){ el=document.createElement('button'); el.className='stopaudio'; el.type='button'; el.setAttribute('aria-label','إيقاف الصوت'); el.textContent='⏹ إيقاف الصوت'; el.onclick=()=>{ tts.stop(); T.sfx&&T.sfx('tap'); }; document.body.appendChild(el); }
    if(el) el.classList.toggle('on', show); }, 250); })();
clips.load();

/* ---------- speech recognition: browser API, or Android native recognizer (Capacitor plugin) ---------- */
const stt = T.stt = { Ctor: window.SpeechRecognition||window.webkitSpeechRecognition, blocked:false, active:null };
const NATIVE = () => { try{ const c=window.Capacitor; if(!c||!c.Plugins||!c.Plugins.SpeechRecognition) return null; if(c.isNativePlatform && !c.isNativePlatform()) return null; return c.Plugins.SpeechRecognition; }catch(e){ return null; } };
stt.native = () => !!NATIVE();
stt.supported = () => !stt.blocked && (stt.native() || !!stt.Ctor);
stt.errMsg = code => ({
  'not-allowed':'الميكروفون مغلق لهذا التطبيق. افتح إعدادات الهاتف ثم التطبيقات ثم «طلاقة» ثم الأذونات، وفعّل الميكروفون.',
  'no-service':'خدمة التعرّف على الصوت غير متوفرة على هذا الهاتف (تحتاج تطبيق Google وخدمات الكلام). سنكمل بالكتابة.',
  'no-speech':'لم أسمع شيئاً. اقترب من الميكروفون وجرّب مرة ثانية.',
  'audio':'تعذّر تشغيل الميكروفون. تأكد أن تطبيقاً آخر لا يستخدمه ثم أعد المحاولة.',
  'network':'التعرّف على الصوت يحتاج اتصالاً بالإنترنت أو حزمة إنجليزية محمّلة على الهاتف.'
}[code] || 'تعذّر استخدام الميكروفون الآن. جرّب مرة ثانية.');
// ask for the microphone: friendly explanation once, then the system dialog
async function nativePerm(P){
  try{
    let s = await P.checkPermissions(); let st = s && s.speechRecognition;
    if(st==='granted') return true;
    if(!T.S.set.micPrimed){
      const go = await new Promise(res=>T.modal({ title:'نحتاج الميكروفون', dismiss:false,
        body:h('div',{class:'col gap8'}, h('p',null,'لنسمع نطقك ونكتب ما قلته أمامك. التطبيق نفسه لا يحفظ أي تسجيل.'), h('p',{class:'sm muted'},'التعرّف يتم عبر خدمة Google في هاتفك، وقد تعالج الصوت على خوادمها أو على الجهاز بحسب الإعدادات.')),
        actions:[{label:'متابعة',onclick:()=>res(true)},{label:'ليس الآن',kind:'secondary',onclick:()=>res(false)}] }));
      T.S.set.micPrimed=true; T.save(); if(!go) return false;
    }
    s = await P.requestPermissions(); return !!(s && s.speechRecognition==='granted');
  }catch(e){ return false; }
}
function startNative(P, o){
  let finalText='', seg='', stopped=false, ended=false, quick=0, t0=0, lastEvt=0, poll=0, settle=0, hook=null, silent=false, sessions=0, online=false;
  const full = () => (finalText+' '+seg).trim();
  const emit = () => { if(!silent && o.onInterim) o.onInterim(full()); };
  const finish = err => { if(ended) return; ended=true; clearInterval(poll); clearTimeout(settle); try{ hook&&hook.remove(); }catch(e){} if(stt.active===api) stt.active=null;
    try{ P.stop(); }catch(e){} if(!silent && o.onEnd) o.onEnd(full(), !!err); };
  const fail = code => { if(code==='no-service') stt.blocked=true; if(!silent && o.onError) o.onError(code); finish(code); };
  // a recognizer session ended (silence / error / stop): wait for the last results, then continue or finish
  const sessionOver = () => { clearInterval(poll); const wait=()=>{ if(ended) return;
      const quiet = Date.now()-lastEvt; if(quiet<900 && Date.now()-t0<60000){ settle=setTimeout(wait,250); return; }
      if(seg){ finalText=(finalText+' '+seg).trim(); seg=''; quick=0; } else if(Date.now()-t0<2500){ quick++; }
      if(!stopped && o.continuous && !finalText && sessions>=4) finish(false); else if(!stopped && o.continuous && quick<3) begin(); else if(!stopped && o.continuous) fail('audio'); else if(!stopped && !finalText && sessions<2){ online=true; begin(); } else finish(false); };
    lastEvt=Math.max(lastEvt, Date.now()-300); settle=setTimeout(wait,400); };
  async function begin(){
    if(ended) return; seg=''; t0=Date.now(); lastEvt=t0; sessions++;
    try{ await P.start({ language:o.lang||'en-US', maxResults:1, partialResults:true, popup:false, preferOffline: !online && T.S.set.offlineStt===true }); }
    catch(e){ const m=String(e&&e.message||e).toLowerCase(); return fail(m.includes('permission')?'not-allowed': m.includes('not available')||m.includes('unavailable')||m.includes('not implemented')?'no-service':'audio'); }
    if(stopped||ended){ try{P.stop();}catch(e){} return sessionOver(); }
    clearInterval(poll); poll=setInterval(async()=>{ try{ const r=await P.isListening(); if(!r.listening && Date.now()-t0>800){ sessionOver(); } }catch(e){} },250);
  }
  const api = {
    stop(){ if(stopped) return; stopped=true; try{ P.stop(); }catch(e){} setTimeout(()=>finish(false),4500); },
    abort(){ silent=true; stopped=true; finish(false); }
  };
  stt.active = api;
  (async()=>{
    const ok = await nativePerm(P); if(ended) return; if(!ok) return fail('not-allowed');
    try{ const a=await P.available(); if(!a.available) return fail('no-service'); }catch(e){}
    try{ hook = await P.addListener('partialResults', ev=>{ const m=ev && ev.matches && ev.matches[0]; if(m){ seg=m; lastEvt=Date.now(); emit(); } }); }catch(e){}
    if(stopped) return finish(false);
    begin();
  })();
  return api;
}
stt.start = (o={}) => {
  const P = NATIVE(); if(P){ if(stt.active) try{ stt.active.abort(); }catch(e){} return startNative(P,o); }
  const r = new stt.Ctor(); let finalText='', errored=false;
  r.lang = o.lang||'en-US'; r.interimResults = true; r.continuous = !!o.continuous; r.maxAlternatives = 1;
  r.onresult = e => { let interim=''; for(let i=e.resultIndex;i<e.results.length;i++){ const res=e.results[i]; if(res.isFinal) finalText += res[0].transcript+' '; else interim += res[0].transcript; } o.onInterim && o.onInterim((finalText+interim).trim()); };
  r.onerror = e => { errored=true; if(e.error==='not-allowed'||e.error==='service-not-allowed'||e.error==='audio-capture') stt.blocked=true; o.onError && o.onError(e.error==='not-allowed'||e.error==='service-not-allowed' ? 'not-allowed' : e.error==='no-speech' ? 'no-speech' : e.error==='network' ? 'network' : e.error==='audio-capture' ? 'audio' : e.error); };
  r.onend = () => { if(stt.active===api) stt.active=null; o.onEnd && o.onEnd(finalText.trim(), errored); };
  const api = { stop(){ try{r.stop();}catch(e){} }, abort(){ try{r.abort();}catch(e){} } };
  stt.active = api;
  try{ r.start(); }catch(e){ stt.blocked=true; o.onError && o.onError('start-failed'); }
  return api;
};
// ask for the microphone before any count-in (native only; the browser asks by itself)
stt.ensure = async () => { const P=NATIVE(); if(!P) return true; return nativePerm(P); };
stt.abortAll = () => { try{ if(stt.active) stt.active.abort(); }catch(e){} stt.active=null; };
// diagnostics (used by the settings screen)
stt.diag = async () => {
  const out={ native:stt.native(), web:!!stt.Ctor };
  const P=NATIVE();
  if(P){ try{ out.available=(await P.available()).available; }catch(e){ out.available=false; } try{ out.perm=(await P.checkPermissions()).speechRecognition; }catch(e){ out.perm='?'; } }
  return out;
};

/* ---------- AI: Claude "sample" when hosted in Claude, otherwise the learner's own free Gemini key ---------- */
const ai = T.ai = { s:null, state:'pending', provider:'' };
const KEYSTORE='talaqa.aikey', MODELSTORE='talaqa.aimodel';       // kept outside the saved progress so backups never contain the key
ai.key = () => { try{ return (localStorage.getItem(KEYSTORE)||'').trim(); }catch(e){ return ''; } };
ai.setKey = k => { try{ if(k) localStorage.setItem(KEYSTORE,k.trim()); else localStorage.removeItem(KEYSTORE); localStorage.removeItem(MODELSTORE); }catch(e){} };
ai.model = () => { try{ return localStorage.getItem(MODELSTORE)||''; }catch(e){ return ''; } };
ai.init = async () => {
  ai.s=null; ai.provider='';
  try{ if(window.claude&&claude.use){ const s = await claude.use('sample'); if(s){ ai.s=s; ai.provider='claude'; } } }catch(e){}
  if(!ai.s && ai.key()){ ai.s={gemini:true}; ai.provider='gemini'; }
  ai.state = ai.s ? 'ready' : 'none';
  document.dispatchEvent(new Event('ai-state'));
};
ai.on = () => !!ai.s;
ai.err = e => {
  const c = e && e.code;
  if(c==='rate_limited') return 'وصلت للحد المجاني المؤقت. جرّب بعد دقيقة (الحصة اليومية تتجدد كل يوم).';
  if(c==='not_granted') return 'لم تُمنح صلاحية المعلّم الذكي لهذه الصفحة.';
  if(c==='bad_key') return 'مفتاح الذكاء الاصطناعي غير صالح أو غير مفعّل. راجع «المعلّم الذكي» في تقدّمي.';
  if(c==='key_type') return 'Google رفضت نوع هذا المفتاح. أنشئ مفتاحاً جديداً من AI Studio (Create API key) في مشروع جديد ثم جرّبه.';
  if(c==='offline') return 'لا يوجد اتصال بالإنترنت. المعلّم الذكي يحتاج إنترنت.';
  if(c==='unavailable') return 'المعلّم الذكي غير متاح هنا.';
  return 'تعذّر الاتصال بالمعلّم الذكي الآن. جرّب مرة ثانية.';
};
function parseJSONLoose(t){ const m = String(t).match(/\{[\s\S]*\}|\[[\s\S]*\]/); if(!m) throw new Error('no json'); return JSON.parse(m[0]); }
// --- Gemini (Google AI Studio free tier) ---
const GEMINI='https://generativelanguage.googleapis.com/v1beta/';
async function gHttp(method, path, body){
  const url=GEMINI+path, headers={'content-type':'application/json','x-goog-api-key':ai.key()};
  const C=window.Capacitor, N=C&&C.Plugins&&C.Plugins.CapacitorHttp;
  try{
    if(N && (!C.isNativePlatform || C.isNativePlatform())){
      const r = await N.request({url, method, headers, data:body, responseType:'json', connectTimeout:20000, readTimeout:45000});
      return { status:r.status, data: typeof r.data==='string' ? (()=>{ try{ return JSON.parse(r.data); }catch(e){ return null; } })() : r.data };
    }
    const r = await fetch(url,{method,headers,body:body?JSON.stringify(body):undefined}); let d=null; try{ d=await r.json(); }catch(e){}
    return { status:r.status, data:d };
  }catch(e){ throw {code: navigator.onLine===false ? 'offline' : 'network'}; }
}
const gErr = r => ({ code: /ACCESS_TOKEN_TYPE_UNSUPPORTED/.test(JSON.stringify(r.data||'')) ? 'key_type' : r.status===429 ? 'rate_limited' : (r.status===400||r.status===401||r.status===403) ? 'bad_key' : r.status===404 ? 'model' : 'unavailable', status:r.status, msg:(r.data&&r.data.error&&r.data.error.message)||'' });
// newest stable Flash-Lite (largest free quota), else newest Flash; model names change over time so we ask the API what this key can use
async function gPick(force){
  let m = !force && ai.model(); if(m) return m;
  const r = await gHttp('GET','models?pageSize=200'); if(r.status!==200) throw gErr(r);
  const names=((r.data&&r.data.models)||[]).filter(x=>(x.supportedGenerationMethods||[]).includes('generateContent')).map(x=>String(x.name).replace('models/',''));
  const ver=n=>parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/)||[0,0])[1]), stable=names.filter(n=>/^gemini-\d+(\.\d+)?-flash(-lite)?$/.test(n));
  const lite=stable.filter(n=>/lite$/.test(n)).sort((a,b)=>ver(b)-ver(a)), full=stable.filter(n=>!/lite$/.test(n)).sort((a,b)=>ver(b)-ver(a));
  m = lite[0]||full[0]||names.find(n=>/flash/.test(n)&&!/(image|tts|live|audio|embed|thinking|exp|preview)/.test(n))||'';
  if(!m) throw {code:'unavailable'}; try{ localStorage.setItem(MODELSTORE,m); }catch(e){} return m;
}
let gLast=0;
async function gCall(prompt){
  const wait=1300-(Date.now()-gLast); if(wait>0) await T.wait(wait); gLast=Date.now();
  let model=await gPick(false);
  const body={ contents:[{role:'user',parts:[{text:prompt}]}], generationConfig:{ temperature:.5, responseMimeType:'application/json' } };
  let r=await gHttp('POST','models/'+model+':generateContent',body);
  if(r.status===404){ model=await gPick(true); r=await gHttp('POST','models/'+model+':generateContent',body); }
  if(r.status!==200) throw gErr(r);
  const parts=((((r.data||{}).candidates||[])[0]||{}).content||{}).parts||[]; const text=parts.map(p=>p.text||'').join('');
  if(!text) throw {code:'unavailable'}; return text;
}
ai.test = async () => { await gPick(true); const r = await ai.json('Reply only with this JSON: {"ok":true}'); return { ok: !!(r&&r.ok), model: ai.model() }; };
ai.json = async (input, o={}) => {
  if(!ai.s) throw {code:'unavailable'};
  if(ai.provider==='gemini'){
    const p=String(input);
    try{ return parseJSONLoose(await gCall(p)); }
    catch(e){ if(e && e.code) throw e; return parseJSONLoose(await gCall(p+'\n\nReturn ONLY one valid JSON value, no extra text.')); }
  }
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
T.goalXp = () => { const g=({5:50,10:90,15:140,20:180}[T.S.profile.mins] || 90); return (T.energy&&T.energy()!=='normal') ? Math.round(g/2) : g; };

function applyPrefs(){
  const r=document.documentElement, s=T.S.set;
  r.style.setProperty('--fs', s.fs||1);
  if(s.theme==='auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', s.theme);
  const ac=(T.S.shop&&T.S.shop.accent)||''; if(ac) r.setAttribute('data-accent',ac); else r.removeAttribute('data-accent');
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
T.addXp = (n) => { const l0=T.level(T.S.xp).n, g0=T.dayRec().xp>=T.goalXp(); T.S.xp += n; T.dayRec().xp += n; T.touchStreak(); T.save();
  const l1=T.level(T.S.xp).n;
  if(l1>l0) setTimeout(()=>{ T.sfx('star'); T.confetti(40); T.toast('🎉 ارتقيت إلى المستوى '+l1+': '+T.levelName(l1),3200); },900);
  else if(!g0 && T.dayRec().xp>=T.goalXp()) setTimeout(()=>{ T.sfx('streak'); T.toast('🔥 حققت هدف اليوم! صندوقك جاهز في الرئيسية',3200); },900);
  if(!g0 && T.dayRec().xp>=T.goalXp() && T.rewards) T.rewards.goalReached();
  if(T.plan) T.plan.check();
  if(T.rewards) setTimeout(T.rewards.check,1200); };
T.addActivity = (sec, items=0) => { const d=T.dayRec(); d.min += sec/60; d.items += items; T.save(); };
T.dailyState = () => { const t=T.today(); if(T.S.daily.date!==t) T.S.daily={date:t,review:false,learn:false,talk:false,listen:false}; return T.S.daily; };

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
  tts.stop(); stt.abortAll();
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
    h('button',{class:'chip gold', title:'رصيد النقاط · المتجر', onclick:()=>T.go('shop'), 'aria-label':'رصيد النقاط '+T.bal()+'، افتح المتجر'}, T.starFill(), T.bal())));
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
