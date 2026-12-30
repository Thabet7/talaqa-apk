/* Boot */
(function(){
function fatal(e){ try{ const a=document.getElementById('app'); if(a && !a.children.length){ a.textContent='حدث خطأ غير متوقع أثناء التشغيل: '+(e&&e.message||e); } }catch(_){} console.error(e); }
window.addEventListener('error', ev=>{ const a=document.getElementById('app'); if(a && !a.children.length) fatal(ev.error||ev.message); });
try{
  T.registerCustom && T.registerCustom();
  T.boot();
  const hash=location.hash.slice(1);
  const ready=T.S.onboarded||T.S.placement;
  T.go(ready ? (T.TABS.includes(hash)?hash:'home') : 'welcome');
}catch(e){ fatal(e); }
// Android (Capacitor): hardware back button
try{
  const App = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if(App && App.addListener){
    App.addListener('backButton', async () => {
      const m = document.querySelector('.scrim'); if(m){ m.click(); return; }
      if(T.cur.name==='home'||T.cur.name==='welcome'){ App.exitApp(); return; }
      if(T.leave){ if(await T.confirm('تخرج من هذه الشاشة؟','اخرج','danger')) T.go('home'); return; }
      T.go('home');
    });
  }
}catch(e){ console.error(e); }
})();
