/* Spaced-repetition review (Leitner boxes) and quick 2-minute practice */
(function(){
const {h} = T;
const rev = T.review = {};
const learned = () => Object.keys(T.S.srs).filter(id=>T.items[id]);

function summary(title, S, again){
  T.addXp(20); T.dailyState().review=true; T.save(); T.confetti(20); T.sfx('done');
  const acc=Math.round(100*S.first.ok/Math.max(1,S.first.ok+S.first.bad));
  T.mount(h('div',{class:'sess'}, h('div',{class:'wrap sess-body',style:{justifyContent:'center'}}, h('div',{class:'col gap16 center'},
    h('div',{style:{fontSize:'3rem'}},'✅'), h('h1',null,title), h('div',{class:'stats'}, h('div',{class:'stat'},h('b',null,acc+'%'),h('span',null,'الدقة')), h('div',{class:'stat'},h('b',null,'+'+(S.xp+20)),h('span',null,'نقاط')), h('div',{class:'stat'},h('b',null,T.srs.mastered()),h('span',null,'عبارات متقنة'))),
    h('p',{class:'muted'},'كل مراجعة تباعد موعد الظهور التالي للعبارة. ما تتذكّره بسهولة يعود بعد وقت أطول.'),
    again||null, h('button',{class:'btn secondary block',onclick:()=>T.go('home')},'الرئيسية')))));
}

rev.start = (opts={}) => {
  const ids = T.srs.due().slice(0, opts.max||12);
  if(!ids.length) return T.go('review');
  const steps = ids.map(id=>Object.assign(T.ex.forItem(T.items[id], T.S.srs[id][0]),{sp:0}));
  T.runSession({ steps, srs:true, tag:'مراجعة', onExit:()=>T.go('review'), onFinish:S=>summary('انتهت المراجعة', S, T.srs.count()>0 ? h('button',{class:'btn primary block',onclick:()=>rev.start(opts)},'ما زال هناك '+T.srs.count()+' للمراجعة') : null) });
};
rev.extra = () => {
  const ids = T.sample(learned(), 8); if(!ids.length) return T.go('learn');
  const steps = ids.map(id=>Object.assign(T.ex.forItem(T.items[id], 2+Math.floor(Math.random()*3)),{sp:0}));
  T.runSession({ steps, tag:'تدريب', onExit:()=>T.go('review'), onFinish:S=>summary('انتهى التدريب', S, h('button',{class:'btn primary block',onclick:rev.extra},'جولة أخرى')) });
};
// two minutes, six steps: due items first, otherwise random learned items, otherwise the current mission's phrases
rev.quick = () => {
  let ids = T.srs.due().slice(0,6), srs=true;
  if(ids.length<6){ const more=T.sample(learned().filter(i=>!ids.includes(i)), 6-ids.length); if(!ids.length) srs=false; ids=ids.concat(more); }
  let items = ids.map(id=>T.items[id]);
  if(!items.length){ items = T.sample(T.learn.current().items, 6); srs=false; }
  const steps = items.map(it=>Object.assign(T.ex.forItem(it, srs&&T.S.srs[it.id]?T.S.srs[it.id][0]:1),{sp:0}));
  T.runSession({ steps, srs, tag:'دقيقتان', onExit:()=>T.go('home'), onFinish:S=>summary('أحسنت! دقيقتان كفت', S, null) });
};

T.routes.review = () => {
  const due=T.srs.count(), ids=learned(), total=ids.length, t0=T.todayNum();
  const dist=[0,0,0,0,0,0]; ids.forEach(id=>dist[T.S.srs[id][0]-1]++);
  const next7=[0,0,0,0,0,0,0]; ids.forEach(id=>{ const d=Math.max(0,T.S.srs[id][1]-t0); if(d<7) next7[d]++; });
  const maxA=Math.max(1,...dist), maxB=Math.max(1,...next7);
  const names=['اليوم','غداً','+2','+3','+4','+5','+6'];
  const INT=['1 يوم','2','4','8','16','32'];
  const empty = h('div',{class:'card col center'}, h('div',{style:{fontSize:'2.4rem'}},'🗂️'), h('h2',null,'لا توجد بطاقات بعد'), h('p',{class:'muted'},'تظهر عباراتك هنا بعد إكمال السبرينت الثاني من أي مهمة. أول مراجعة تكون في اليوم التالي.'), h('button',{class:'btn primary',onclick:()=>T.go('learn')},'ابدأ مهمة'));
  T.page('review', h('div',{class:'col gap16'},
    h('div',null, h('h1',null,'مراجعة ذكية'), h('p',{class:'muted'},'التكرار المتباعد: نعرض العبارة قبل أن تنساها بقليل. دقائق قليلة يومياً تكفي.')),
    total===0 ? empty : [
      h('div',{class:'card '+(due?'brand':'') +' col'}, h('div',{class:'row between'}, h('div',null, h('div',{style:{fontSize:'3rem',fontWeight:700,lineHeight:1}},due), h('div',null,due?'بطاقة تنتظرك':'لا شيء مستحق الآن')), h('div',{class:'xs',style:{opacity:.9}},due?('حوالي '+Math.max(1,Math.round(due*.25))+' دقيقة'):'')),
        due ? h('button',{class:'btn gold block',onclick:()=>rev.start()},'ابدأ المراجعة') : h('div',{class:'muted'},'أحسنت! عد غداً أو تدرّب تدريباً إضافياً.')),
      h('button',{class:'btn secondary block',onclick:rev.extra},'تدريب إضافي (لا يؤثر على الجدولة)'),
      h('div',{class:'card col'}, h('h3',null,'ماذا ينتظرنا خلال 7 أيام'), h('div',{class:'week'}, next7.map((n,i)=>h('div',{class:'d'+(i===0?' today':'')}, h('b',null,n), h('i',{style:{height:(8+92*n/maxB)+'%'}}), h('span',null,names[i]))))),
      h('div',{class:'card col'}, h('h3',null,'أين تقف عباراتك'), h('div',{class:'week'}, dist.map((n,i)=>h('div',{class:'d'}, h('b',null,n), h('i',{style:{height:(8+92*n/maxA)+'%'}}), h('span',null,INT[i])))), h('div',{class:'xs muted'},'الأعمدة تبيّن عدد العبارات في كل صندوق، والرقم تحتها هو الفاصل بالأيام قبل ظهورها. الصناديق الأخيرة تعني أنك أتقنتها.'))
    ]));
};
})();
