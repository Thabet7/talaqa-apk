/* Daily reminder: a local notification on this phone (no server, nothing leaves the device). Native app only. */
(function(){
const {h} = T;
const LN = () => { try{ return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications; }catch(e){ return null; } };
const cfg = () => (T.S.set.remind = Object.assign({ on:false, time:'20:00' }, T.S.set.remind||{}));
const IDS = [101,102,103,104,105,106,107];            // one per weekday, Capacitor weekday: 1 = Sunday … 7 = Saturday
const MSG = [
  ['3 دقائق بس ⏱️','سبرينت واحد قبل ما ينتهي اليوم. سلسلتك بتستاهل.'],            // Sun
  ['أسبوع جديد، خطوة صغيرة 🌱','افتح طلاقة وخلّي أول سبرينت بالأسبوع خفيف.'],       // Mon
  ['محادثة اليوم جاهزة 💬','موقف حقيقي جديد بانتظارك. جرّب تقولها بصوت عالٍ.'],     // Tue
  ['بطاقاتك بتناديك 🧠','مراجعة قصيرة اليوم بتثبّت اللي تعلّمته أمس.'],               // Wed
  ['منتصف الأسبوع، لا تنقطع 🔥','دقيقتين تكفي لتحافظ على سلسلتك.'],                  // Thu
  ['فرصة لنقاط إضافية ⭐','أنهِ هدف اليوم وافتح صندوق المفاجأة.'],                      // Fri
  ['السبت لك 🎧','اسمع حواراً وردّد وراءه. أسهل طريقة للنطق الصحيح.']                  // Sat
];
const parse = t => { const m=/^(\d{1,2}):(\d{2})$/.exec(t||''); const hh=m?+m[1]:20, mm=m?+m[2]:0; return { hh:Math.min(23,hh), mm:Math.min(59,mm) }; };
const remind = T.remind = {
  supported(){ return !!LN(); },
  on(){ return remind.supported() && !!cfg().on; },
  async cancelAll(){ const p=LN(); if(!p) return; try{ await p.cancel({ notifications: IDS.map(id=>({id})) }); }catch(e){} },
  async schedule(){
    const p=LN(); if(!p) return false; const c=cfg(), {hh,mm}=parse(c.time);
    try{ await p.createChannel({ id:'daily', name:'التذكير اليومي', description:'تذكير لطيف بجلسة التعلّم اليومية', importance:3, visibility:1, vibration:true }); }catch(e){}
    await remind.cancelAll();
    await p.schedule({ notifications: IDS.map((id,i)=>({ id, title:MSG[i][0], body:(T.S.profile.name?T.S.profile.name+'، ':'')+MSG[i][1], channelId:'daily', schedule:{ on:{ weekday:i+1, hour:hh, minute:mm }, allowWhileIdle:true } })) });
    return true;
  },
  async enable(time){
    const p=LN(); if(!p) return { ok:false, why:'unsupported' };
    let perm; try{ perm=await p.checkPermissions(); if(perm.display!=='granted') perm=await p.requestPermissions(); }catch(e){ return { ok:false, why:'error' }; }
    if(!perm || perm.display!=='granted') return { ok:false, why:'denied' };
    const c=cfg(); c.on=true; if(time) c.time=time; T.S.set.remindAsked=true; T.save();
    try{ await remind.schedule(); }catch(e){ c.on=false; T.save(); return { ok:false, why:'error' }; }
    return { ok:true };
  },
  async disable(){ const c=cfg(); c.on=false; T.save(); await remind.cancelAll(); },
  async setTime(time){ const c=cfg(); c.time=time; T.save(); if(c.on){ try{ await remind.schedule(); }catch(e){} } },
  // refresh quietly on app start (new name, reinstall, reboot) — only if already allowed
  async boot(){ if(!remind.on()) return; try{ const perm=await LN().checkPermissions(); if(perm.display==='granted') await remind.schedule(); else cfg().on=false; }catch(e){} },
  msgDenied:'الإشعارات مغلقة للتطبيق. فعّلها من إعدادات الأندرويد ← التطبيقات ← طلاقة ← الإشعارات، ثم جرّب مرة ثانية.',
  // one-time invitation on Home after the first sprint
  offerCard(){
    if(!remind.supported() || T.S.set.remindAsked || remind.on()) return null;
    if(!Object.values(T.S.missions||{}).some(m=>m.done&&m.done.some(Boolean))) return null;
    return h('div',{class:'card goldsoft col'}, h('div',{class:'b'},'🔔 تذكير يومي لطيف؟'), h('div',{class:'sm'},'إشعار واحد كل يوم بالوقت اللي تختاره. ما بيحتاج إنترنت ولا بيرسل شي لأحد.'),
      h('div',{class:'row'}, h('button',{class:'btn primary grow',onclick:async()=>{ const r=await remind.enable('20:00'); if(r.ok){ T.toast('تمام! بنذكّرك كل يوم الساعة 8 مساءً. تغيّر الوقت من تقدّمي ← الإعدادات.',4500); T.sfx('done'); } else { T.S.set.remindAsked=true; T.save(); T.toast(r.why==='denied'?remind.msgDenied:'تعذّر تفعيل التذكير الآن.',6000); } T.refresh(); }},'فعّله 8 مساءً'),
        h('button',{class:'btn secondary',onclick:()=>{ T.S.set.remindAsked=true; T.save(); T.refresh(); }},'لاحقاً')));
  }
};
setTimeout(()=>remind.boot(), 4000);
})();
