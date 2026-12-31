/* Shop: points are spendable. Level and badges use lifetime XP (never reduced); the shop spends a separate balance. */
(function(){
const {h} = T;
const shop = () => (T.S.shop = Object.assign({owned:{}, accent:'', avatar:'', mine:[]}, T.S.shop||{}));
T.bal = () => Math.max(0, (T.S.xp||0) - (T.S.spent||0));

const FREEZE = { cost:120, max:3 };
const ACCENTS = [
  { id:'',       ar:'أخضر دمشق', cost:0,   c:'#0B6E6E' },
  { id:'rose',   ar:'وردة شامية', cost:300, c:'#A63A5B' },
  { id:'indigo', ar:'ليل المدينة', cost:300, c:'#3D4FB5' },
  { id:'olive',  ar:'زيتون',       cost:300, c:'#5B7A1E' }
];
const AVATARS = [
  { id:'🦉', cost:100 }, { id:'🦊', cost:100 }, { id:'🐬', cost:150 },
  { id:'🦁', cost:150 }, { id:'🐉', cost:250 }, { id:'🚀', cost:250 }
];
const IDEAS = ['فنجان قهوة ☕','حلقة من مسلسلي 📺','ساعة ألعاب 🎮','تحلية مفضّلة 🍰','مشوار حرّ 🚶'];

function spend(n){ T.S.spent = (T.S.spent||0) + n; T.save(); T.sfx('coin'); T.haptic && T.haptic('done'); }
async function buy(name, cost, extra){
  if(T.bal() < cost){ T.toast('تحتاج '+(cost-T.bal())+' نقطة إضافية. كل سبرينت يعطيك نقاطاً.',3500); T.sfx('no'); return false; }
  if(!(await T.confirm('شراء «'+name+'» بـ '+cost+' نقطة؟ رصيدك بعدها '+(T.bal()-cost)+'.','اشترِ'))) return false;
  spend(cost); if(extra) extra(); T.applyPrefs(); T.save(); T.confetti(24); T.refresh(); return true;
}

const tag = (txt, cls) => h('span',{class:'tag '+(cls||'')}, txt);
const section = (title, sub, ...kids) => h('div',{class:'card col'}, h('div',null, h('h2',null,title), sub?h('div',{class:'sm muted'},sub):null), ...kids);

T.routes.shop = () => {
  const S=T.S, sh=shop();
  const freezeCard = section('❄️ حماية السلسلة','«يوم راحة» يحفظ سلسلتك لو فاتك يوم واحد. بيُستخدم تلقائياً.',
    h('div',{class:'row'}, h('div',{class:'grow'}, h('div',{class:'b'},'عندك '+S.streak.freeze+' من '+FREEZE.max), h('div',{class:'xs muted'},'تحصل على واحد مجاناً كل 7 أيام متتالية (حتى 2).')),
      h('button',{class:'btn primary',disabled:S.streak.freeze>=FREEZE.max,onclick:()=>buy('يوم راحة',FREEZE.cost,()=>{ S.streak.freeze++; })}, S.streak.freeze>=FREEZE.max?'مكتمل':FREEZE.cost+' نقطة')));

  const acc = section('🎨 لون التطبيق','غيّر ألوان التطبيق كله. يشتغل مع الوضع الفاتح والداكن.',
    h('div',{class:'swatches'}, ACCENTS.map(a=>{ const own=a.cost===0||sh.owned['a:'+a.id]; const on=(sh.accent||'')===a.id;
      return h('button',{class:'swatch'+(on?' on':''),'aria-pressed':on?'true':'false',onclick:()=>{
        if(own){ sh.accent=a.id; T.applyPrefs(); T.save(); T.sfx('tap'); T.refresh(); }
        else buy('لون «'+a.ar+'»',a.cost,()=>{ sh.owned['a:'+a.id]=1; sh.accent=a.id; }); }},
        h('i',{style:{background:a.c}}), h('span',{class:'b sm'},a.ar), own?(on?tag('مُفعَّل','good'):tag('لك')):tag(a.cost+' نقطة','gold')); })));

  const av = section('🧑‍🎤 صورتك','تظهر بجانب اسمك في الصفحة الرئيسية.',
    h('div',{class:'avatars'},
      h('button',{class:'av'+(!sh.avatar?' on':''),'aria-label':'بدون صورة',onclick:()=>{ sh.avatar=''; T.save(); T.refresh(); }}, h('span',{class:'ai'},'—'), tag(!sh.avatar?'مُفعَّل':'بدون')),
      AVATARS.map(a=>{ const own=sh.owned['v:'+a.id]; const on=sh.avatar===a.id;
        return h('button',{class:'av'+(on?' on':''),'aria-label':'صورة '+a.id,onclick:()=>{
          if(own){ sh.avatar=a.id; T.save(); T.sfx('tap'); T.refresh(); }
          else buy('الصورة '+a.id,a.cost,()=>{ sh.owned['v:'+a.id]=1; sh.avatar=a.id; }); }},
          h('span',{class:'ai'},a.id), own?(on?tag('مُفعَّل','good'):tag('لك')):tag(a.cost+' نقطة','gold')); })));

  // personal rewards: you decide the prize and its price; spend points to claim it in real life
  const nm=h('input',{class:'field',placeholder:'مثلاً: فنجان قهوة ☕',maxlength:'40'});
  const cs=h('input',{class:'field',type:'number',inputmode:'numeric',min:'50',max:'10000',step:'50',value:'600',dir:'ltr'});
  const mine = section('🎁 مكافآتي الشخصية','اكتب مكافأة تحبها من حياتك الحقيقية وحدّد سعرها بالنقاط. لما يكفي رصيدك، استلمها بدون شعور بالذنب. هذا من أقوى محفّزات الاستمرار.',
    sh.mine.length ? h('div',{class:'col gap8'}, sh.mine.map(m=>{ const ok=T.bal()>=m.cost;
      return h('div',{class:'row prize'}, h('div',{class:'grow'}, h('div',{class:'b'},m.name), h('div',{class:'xs muted'},m.cost+' نقطة'+(m.n?' · استلمتها '+m.n+' مرة':''))),
        h('button',{class:'btn '+(ok?'primary':'secondary'),disabled:!ok,onclick:async()=>{ if(!(await T.confirm('استلام «'+m.name+'» مقابل '+m.cost+' نقطة؟','استلمها'))) return; spend(m.cost); m.n=(m.n||0)+1; T.save(); T.sfx('star'); T.confetti(40); T.toast('بالهناء! استمتع بمكافأتك 🎉',3500); T.refresh(); }}, ok?'استلمها':'ناقص '+(m.cost-T.bal())),
        h('button',{class:'iconbtn','aria-label':'احذف',onclick:async()=>{ if(await T.confirm('حذف هذه المكافأة من قائمتك؟','احذف','danger')){ sh.mine=sh.mine.filter(x=>x!==m); T.save(); T.refresh(); } }},'✕')); })) : h('div',{class:'hint'},'ما أضفت مكافآت بعد. جرّب إحدى الأفكار:'),
    h('div',{class:'chips'}, IDEAS.map(i=>h('button',{class:'chip',onclick:()=>{ nm.value=i; nm.focus(); }},i))),
    h('div',{class:'col gap8'}, nm, h('div',{class:'row'}, h('label',{class:'sm muted'},'السعر بالنقاط'), cs),
      h('button',{class:'btn secondary',onclick:()=>{ const name=nm.value.trim(), cost=Math.round(+cs.value);
        if(name.length<2){ T.toast('اكتب اسم المكافأة'); return; } if(!(cost>=50&&cost<=10000)){ T.toast('السعر بين 50 و10000 نقطة'); return; }
        if(sh.mine.length>=12){ T.toast('وصلت للحد الأقصى (12 مكافأة)'); return; }
        sh.mine.push({id:Date.now().toString(36),name,cost,n:0}); T.save(); T.sfx('tap'); T.refresh(); }},'أضف المكافأة')));

  T.page('me', h('div',{class:'col gap16'},
    h('div',{class:'row'}, h('button',{class:'iconbtn','aria-label':'رجوع',onclick:()=>T.go('home')},T.icon('back')), h('h1',{class:'grow'},'متجر النقاط'), h('span',{class:'tag gold',style:{fontSize:'1rem'}},T.bal()+' ★')),
    h('div',{class:'card soft sm'},'نقاطك تتجمّع من التعلّم، وهون بتصرفها. شراؤك ما بيخفّض مستواك ولا أوسمتك أبداً، لأنهم بيحسبوا من إجمالي النقاط اللي جمعتها ('+(S.xp||0)+' نقطة).'),
    freezeCard, mine, acc, av));
};

/* small entry card for the home screen */
T.shopCard = () => {
  const mine=(shop().mine||[]).filter(m=>T.bal()>=m.cost)[0];
  return h('button',{class:'card row shopcard',onclick:()=>T.go('shop')},
    h('div',{style:{fontSize:'2rem'}},'🛍️'),
    h('div',{class:'grow',style:{textAlign:'start'}}, h('div',{class:'b'},'متجر النقاط'), h('div',{class:'sm muted'}, mine?'تقدر تستلم «'+mine.name+'» الآن!':'رصيدك '+T.bal()+' نقطة · مكافآت حقيقية وألوان وحماية للسلسلة')),
    mine?h('span',{class:'tag gold'},'جاهزة'):T.icon('back','flip'));
};
})();
