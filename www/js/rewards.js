/* Rewards: achievement badges and the daily-goal chest */
(function(){
const {h} = T;
const flags = () => (T.S.flags = T.S.flags || {});
const ach = () => (T.S.ach = T.S.ach || {});
const bestStreak = () => Math.max(T.S.streak.n, T.S.streak.best);
const mins = () => T.sum(Object.values(T.S.days).map(x=>x.min||0));
const doneM = () => T.data.missions.filter(m=>{ const s=T.S.missions[m.id]; return s && s.done && s.done.every(Boolean); }).length;
const anySprint = () => Object.values(T.S.missions).some(m=>m.done && m.done.some(Boolean)) ? 1 : 0;
const ac = k => ((T.S.academy||{})[k]||[]).length;
// [id, emoji, title, how to earn, xp reward, progress() -> [now, target]]
const B = [
 ['start','🌱','أول خطوة','أنهِ أول سبرينت',10,()=>[anySprint(),1]],
 ['placement','🎯','عرفت مستواي','أكمل اختبار تحديد المستوى',25,()=>[T.S.placement?1:0,1]],
 ['m1','💬','أول مهمة','أكمل مهمة محادثة كاملة',20,()=>[doneM(),1]],
 ['m5','🗣️','متحدّث','أكمل 5 مهام',60,()=>[doneM(),5]],
 ['mall','👑','ملك الطلاقة','أكمل كل مهام المحادثة',300,()=>[doneM(),T.data.missions.length]],
 ['s3','🔥','ثلاثة أيام','سلسلة 3 أيام',20,()=>[bestStreak(),3]],
 ['s7','⚡','أسبوع كامل','سلسلة 7 أيام',60,()=>[bestStreak(),7]],
 ['s14','🚀','أسبوعان','سلسلة 14 يوماً',120,()=>[bestStreak(),14]],
 ['s30','🏆','شهر من الالتزام','سلسلة 30 يوماً',300,()=>[bestStreak(),30]],
 ['x100','⭐','مئة نقطة','اجمع 100 نقطة',10,()=>[T.S.xp,100]],
 ['x500','🌟','خمسمئة','اجمع 500 نقطة',30,()=>[T.S.xp,500]],
 ['x1500','💫','ألف ونصف','اجمع 1500 نقطة',80,()=>[T.S.xp,1500]],
 ['x4000','🌠','نجم ساطع','اجمع 4000 نقطة',200,()=>[T.S.xp,4000]],
 ['p10','🧠','ذاكرة قوية','أتقن 10 عبارات في المراجعة',40,()=>[T.srs.mastered(),10]],
 ['p50','📚','مكتبة حيّة','أتقن 50 عبارة',150,()=>[T.srs.mastered(),50]],
 ['t60','⏱️','ساعة تعلّم','60 دقيقة تعلّم',40,()=>[Math.round(mins()),60]],
 ['t300','⌛','خمس ساعات','300 دقيقة تعلّم',150,()=>[Math.round(mins()),300]],
 ['perfect','💎','سبرينت مثالي','أنهِ سبرينتاً بلا أي خطأ',40,()=>[flags().perfect?1:0,1]],
 ['combo','🎶','سلسلة صحيحة','10 إجابات صحيحة متتالية',40,()=>[flags().combo10?1:0,1]],
 ['spk','🎤','صوت واثق','3 تدريبات تحدّث في القسم الأكاديمي',60,()=>[ac('speaking'),3]],
 ['wr','✍️','قلم أكاديمي','3 مهام كتابة في القسم الأكاديمي',60,()=>[ac('writing'),3]]
].concat(T.data.stages.map((g,i)=>['st_'+g.id,['🥉','🥈','🥇','🎓','💎','👑'][i]||'🏅','أنهيت مرحلة '+g.id,'أكمل كل مهام «'+g.ar+'»',[40,60,90,140,200,260][i]||60,()=>{ const l=T.data.missions.filter(m=>m.st===g.id); return [l.filter(m=>{ const s=T.S.missions[m.id]; return s&&s.done&&s.done.every(Boolean); }).length,l.length]; }]))
.map(([id,ic,ar,d,xp,prog])=>({id,ic,ar,d,xp,prog}));
const queue = []; let timer = 0;
function check(){
  let any=false;
  for(const b of B){ if(ach()[b.id]) continue; const [n,t]=b.prog(); if(n>=t){ ach()[b.id]=T.today(); T.S.xp+=b.xp; T.dayRec().xp+=b.xp; queue.push(b); any=true; } }
  if(any){ T.save(); drain(); }
}
function drain(){
  if(timer||!queue.length) return;
  timer=setInterval(()=>{
    // never interrupt an exercise or an open dialog
    if(document.querySelector('.sess,.scrim')) return;
    const b=queue.shift(); if(!b){ clearInterval(timer); timer=0; return; }
    T.sfx('star'); T.confetti(36);
    T.modal({ title:'شارة جديدة!', body:h('div',{class:'col center gap8'}, h('div',{style:{fontSize:'4.2rem',lineHeight:1}},b.ic), h('h2',null,b.ar), h('div',{class:'muted'},b.d), h('div',{class:'tag gold',style:{alignSelf:'center'}},'+'+b.xp+' نقطة مكافأة')), actions:[{label:'رائع!'}] });
  }, 1600);
}
// the chest opens once a day after the daily goal is reached
const chest = () => (T.S.chest = T.S.chest || {date:'',opened:false,total:0});
function chestReady(){ const c=chest(); return c.date===T.today() && !c.opened; }
function goalReached(){ const c=chest(); if(c.date!==T.today()){ c.date=T.today(); c.opened=false; T.save(); } }
const LOOT = [[50,20,'20 نقطة'],[30,35,'35 نقطة'],[14,60,'60 نقطة'],[4,120,'120 نقطة 🎉']];
function openChest(){
  const c=chest(); if(!chestReady()) return; c.opened=true;
  let r=Math.random()*100, xp=20, label='20 نقطة', freeze=false;
  if(r<5 && T.S.streak.freeze<2){ freeze=true; xp=0; label='يوم راحة مجاني إضافي ❄️'; }
  else { r=Math.random()*100; let acc=0; for(const [w,v,l] of LOOT){ acc+=w; if(r<acc){ xp=v; label=l; break; } } }
  if(freeze) T.S.streak.freeze++; else { T.S.xp+=xp; T.dayRec().xp+=xp; }
  c.total=(c.total||0)+1; T.save();
  const box=h('div',{style:{fontSize:'4.5rem',lineHeight:1,display:'inline-block'},class:'chest-shake'},'🎁');
  const res=h('div',{class:'col center gap8'}, box, h('div',{class:'muted'},'يُفتح الصندوق…'));
  T.sfx('count'); T.haptic('go');
  const close=T.modal({ title:'صندوق اليوم', body:res, actions:[], dismiss:false });
  setTimeout(()=>{ box.classList.remove('chest-shake'); box.textContent=freeze?'❄️':'💰'; T.sfx('star'); T.confetti(44);
    res.replaceChildren(box, h('h2',null,'حصلت على '+label), h('div',{class:'muted'},'عُد غداً لصندوق جديد بعد تحقيق هدفك.'), h('button',{class:'btn primary block',onclick:()=>{ close(); T.refresh(); }},'رائع!')); },1300);
}
T.rewards = {
  BADGES:B, check, goalReached, chestReady, openChest,
  chestCard(){
    if(!chestReady()) return null;
    return h('button',{class:'card goldsoft row',style:{textAlign:'start',cursor:'pointer',border:0,width:'100%'},onclick:openChest},
      h('span',{style:{fontSize:'2.4rem'},class:'chest-shake'},'🎁'), h('div',{class:'grow'},h('div',{class:'b'},'صندوق اليوم جاهز!'),h('div',{class:'sm muted'},'كافأتك على تحقيق هدفك. اضغط لتفتحه.')));
  },
  shelf(){
    const got=B.filter(b=>ach()[b.id]);
    return h('div',{class:'card col'}, h('div',{class:'row between'},h('h2',null,'أوسمتي'),h('span',{class:'tag gold'},got.length+' / '+B.length)),
      h('div',{class:'badges'}, B.map(b=>{ const on=!!ach()[b.id]; const [n,t]=b.prog();
        return h('button',{class:'badge'+(on?' on':''),'aria-label':b.ar,onclick:()=>T.toast((on?'✔ ':'🔒 ')+b.ar+': '+b.d+(on?'':' ('+Math.min(n,t)+'/'+t+')'),3200)}, h('span',{class:'bi'},b.ic), h('span',{class:'bn'},b.ar)); })));
  }
};
})();
