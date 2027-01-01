/* Standard exam disclaimer, error notebook (retry + new-context items), IELTS Academic Writing Task 1, General Training letters,
   IELTS Speaking Part 3, and the Academic / General Training track switch. Data lives at the top so it can move to a JSON file later. */
(function(){
const {h,rich} = T; const D = T.data;
const AC = () => T.S.academy;

/* ---------- honest-estimates sentence (shown beside every IELTS / TOEFL estimate) ---------- */
T.DISCLAIMER = 'يقدّم التطبيق تدريباً ومحاكاة وتقديرات تعليمية. النتائج ليست درجات رسمية، والدرجة الرسمية يحددها الاختبار المعتمد وفق معاييره وإجراءاته.';
T.disclaimer = () => h('div',{class:'disclaimer xs muted',role:'note'}, 'ℹ️ '+T.DISCLAIMER);

/* ---------- error notebook ---------- */
const errs = T.errs = {
  list(){ return (T.S.errs = T.S.errs || []); },
  count(){ return errs.list().length; },
  add(e){ const l=errs.list(), ex=l.find(x=>x.id===e.id); if(ex){ ex.n=(ex.n||1)+1; ex.streak=0; ex.last=T.today(); }
    else l.push(Object.assign({streak:0,n:1,last:T.today()},e)); if(l.length>200) l.shift(); T.save(); },
  card(){ const n=errs.count(); if(!n) return null;
    return h('div',{class:'card col'}, h('div',{class:'row between'}, h('h3',null,'📒 دفتر الأخطاء'), h('span',{class:'tag bad'},n+' عنصر')),
      h('div',{class:'sm muted'},'أخطاؤك ترجع لك لتثبّتها: تجيب صح مرتين فيخرج العنصر من الدفتر.'),
      h('button',{class:'btn secondary block',onclick:()=>T.go('errbook')},'راجع أخطاءك (حتى 8 أسئلة)')); }
};
const SRC_AR = { placement:'من اختبار المستوى', mock:'من المحاكاة', style:'من تدريب الأسلوب' };
T.routes.errbook = (params={}) => {
  const l=errs.list();
  if(params.go && l.length) return retry();
  T.page('academy', h('div',{class:'col gap16'},
    h('div',{class:'row'}, h('button',{class:'iconbtn','aria-label':'رجوع',onclick:()=>T.go('home')},T.icon('back')), h('h1',{class:'grow'},'دفتر الأخطاء')),
    h('div',{class:'card soft col'}, h('div',{class:'b'},'كيف يعمل؟'), h('div',{class:'sm'},'كل سؤال أخطأت فيه في اختبار المستوى أو المحاكاة أو تدريب الأسلوب يدخل هنا. تراجعه فيظهر لك السبب ومثال صحيح. إذا أجبت صح مرة يعود في سؤال جديد من نفس الموضوع، وإذا أجبت صح مرتين متتاليتين يُعدّ متقناً ويخرج من الدفتر.')),
    l.length ? [ h('button',{class:'btn primary block',onclick:()=>T.go('errbook',{go:1})},'ابدأ المراجعة ('+Math.min(8,l.length)+' أسئلة)'),
      h('div',{class:'col gap8'}, l.slice().reverse().slice(0,30).map(e=>h('div',{class:'card flat col',style:{gap:'4px'}}, h('div',{class:'en sm',dir:'ltr'},e.q.replace('___','[ … ]')), h('div',{class:'row wrap xs muted'}, e.topic&&D.topics[e.topic]?h('span',{class:'tag gray'},D.topics[e.topic]):null, h('span',null,SRC_AR[e.src]||''), h('span',null,'أخطأت '+e.n+' مرة')))))
    ] : h('div',{class:'card center col'}, h('div',{style:{fontSize:'2.4rem'}},'✨'), h('div',{class:'b'},'الدفتر فارغ'), h('div',{class:'sm muted'},'ممتاز. أخطاؤك في المحاكاة واختبار المستوى وتدريب الأسلوب ستظهر هنا.'),
      h('div',{class:'xs muted'},'مُتقَن حتى الآن: '+(T.S.errsDone||0)+' عنصر')) ));
};
function retry(){
  const items=T.sample(errs.list().slice().sort((a,b)=>a.streak-b.streak),8); let i=0, good=0, mastered=0;
  T.leave=()=>{}; const t0=Date.now();
  const show=()=>{ const e=items[i]; let q={q:e.q,o:e.o,a:e.a,why:e.why}, fresh=false;
    if(e.streak===1 && e.topic){ const sib=D.gv.filter(x=>x[4]===e.topic && x[1]!==e.q && !errs.list().some(y=>y.q===x[1])); if(sib.length){ const x=T.sample(sib,1)[0]; q={q:x[1],o:[x[2]].concat(x[3]),a:0}; fresh=true; } }
    const opts=T.shuffle(q.o.map((t,k)=>({t,k}))); const fb=h('div'), bar=h('div'); let done=false;
    const list=h('div',{class:'opts'}, opts.map(x=>{ const b=h('button',{class:'opt en',onclick:()=>{ if(done) return; done=true; const ok=x.k===q.a;
      list.querySelectorAll('button').forEach((y,k)=>{ y.disabled=true; if(opts[k].k===q.a) y.classList.add('ok'); else if(y===b) y.classList.add('no'); });
      T.sfx(ok?'ok':'no');
      if(fresh){ if(ok){ e.streak=2; } else e.streak=0; } else e.streak = ok ? (e.streak||0)+1 : 0;
      if(ok) good++; if(e.streak>=2){ mastered++; T.S.errs=errs.list().filter(y=>y!==e); T.S.errsDone=(T.S.errsDone||0)+1; } T.save();
      const full=q.q.includes('___')?q.q.replace('___','['+q.o[q.a]+']'):null;
      fb.replaceChildren(h('div',{class:'fb '+(ok?'ok':'no')}, h('div',{class:'b'},ok?(e.streak>=2?'صحيح. أتقنته وخرج من الدفتر':'صحيح'):'غير صحيح'),
        !ok?h('div',{style:{color:'var(--ink)'}},'الجواب: ',h('span',{class:'ans en',dir:'ltr'},q.o[q.a])):null,
        full?h('div',{class:'en sm',dir:'ltr',style:{color:'var(--ink)'}},'مثال صحيح: '+full):null,
        q.why?h('div',{class:'sm',style:{color:'var(--ink)'}},rich(q.why)):(e.topic&&D.topics[e.topic]?h('div',{class:'sm',style:{color:'var(--ink)'}},'الموضوع: '+D.topics[e.topic]+'. '+(ok?'':'ستعود لك هذه النقطة في سؤال جديد.')):null)));
      bar.replaceChildren(h('button',{class:'btn primary block',onclick:()=>{ i++; i<items.length?show():end(); }}, i<items.length-1?'التالي':'أنهِ'));
      fb.scrollIntoView({block:'nearest',behavior:'smooth'}); }}, x.t); return b; }));
    const top=h('div',{class:'sess-top'}, h('div',{class:'wrap'}, h('button',{class:'iconbtn','aria-label':'خروج',onclick:()=>{ T.leave=null; T.go('errbook'); }},T.icon('close')),
      h('div',{class:'grow col',style:{gap:'4px'}}, h('div',{class:'row between xs muted'},h('span',null,'دفتر الأخطاء'+(fresh?' · سياق جديد':'')),h('span',{class:'en',dir:'ltr'},(i+1)+' / '+items.length)), T.progress(100*i/items.length,'thin'))));
    T.mount(h('div',{class:'sess'}, top, h('div',{class:'wrap sess-body'}, h('div',{class:'col gap16'}, h('div',{class:'prompt'},'اختر الإجابة الصحيحة:'), h('div',{class:'q en block-en',dir:'ltr'},q.q.replace('___','[ … ]')), list), fb), h('div',{class:'sess-bar'},h('div',{class:'wrap'},bar)))); };
  const end=()=>{ T.leave=null; T.addXp(10+3*good); T.addActivity((Date.now()-t0)/1000,items.length); T.save(); T.confetti(20); T.sfx('done');
    T.mount(h('div',{class:'sess'}, h('div',{class:'wrap sess-body',style:{justifyContent:'center'}}, h('div',{class:'col gap16 center'},
      h('div',{style:{fontSize:'3rem'}},good===items.length?'🏆':'👏'), h('h1',null,'انتهت المراجعة'),
      h('div',{class:'stats'}, h('div',{class:'stat'},h('b',null,good+'/'+items.length),h('span',null,'صحيح')), h('div',{class:'stat'},h('b',null,String(mastered)),h('span',null,'أتقنتها')), h('div',{class:'stat'},h('b',null,String(errs.count())),h('span',null,'باقية'))),
      errs.count()?h('button',{class:'btn primary block',onclick:()=>T.go('errbook',{go:1})},'جولة أخرى'):null, h('button',{class:'btn secondary block',onclick:()=>T.go('home')},'الرئيسية'))))); };
  show();
}

/* ---------- IELTS Academic Writing Task 1 (original, invented data) ---------- */
const T1 = [
 { id:'t1a', type:'Bar chart', title:'The percentage of households with internet access in four countries, 2010 and 2020', kind:'bar', labels:['Country A','Country B','Country C','Country D'], series:[{n:'2010',v:[35,52,18,61]},{n:'2020',v:[78,91,64,95]}], step:20, unit:'%',
   model:"The bar chart compares the proportion of households with internet access in four countries in 2010 and 2020.\n\nOverall, internet access rose sharply in every country over the decade. Country D had the highest figure in both years, while Country C had the lowest.\n\nIn 2010, Country D led with 61%, followed by Country B at 52%. Country A stood at 35%, and only 18% of households in Country C were online. By 2020, Country D had reached 95% and Country B 91%, so both were close to universal access.\n\nThe largest increase occurred in Country C, where the figure more than tripled to 64%. Country A also grew strongly, more than doubling from 35% to 78%. By contrast, Country D rose by only 34 percentage points, because it started from a higher base." },
 { id:'t1b', type:'Line graph', title:'Number of visitors (in thousands) to a zoo and an aquarium in one city, 2016 to 2022', kind:'line', labels:['2016','2017','2018','2019','2020','2021','2022'], series:[{n:'Zoo',v:[120,125,130,138,60,85,125]},{n:'Aquarium',v:[80,92,105,118,40,70,110]}], step:40, unit:'thousands',
   model:"The line graph shows how many people visited a zoo and an aquarium in one city between 2016 and 2022.\n\nOverall, both attractions followed a similar pattern: visitor numbers grew steadily until 2019, fell sharply in 2020, and then recovered. The zoo attracted more visitors than the aquarium in every year.\n\nFrom 2016 to 2019 the zoo rose gradually from 120,000 to 138,000, while the aquarium climbed faster, from 80,000 to 118,000. In 2020 the numbers dropped to 60,000 at the zoo and 40,000 at the aquarium. After that, both recovered: by 2022 the zoo was back at 125,000, and the aquarium reached 110,000, close to its 2019 level." },
 { id:'t1c', type:'Table', title:'Average hours per day that students spend on four activities, by age group', kind:'table', labels:['16 to 18','19 to 22'], rows:[['Studying',[4.5,5.5]],['Sleeping',[7.5,6.8]],['Social media',[3.2,2.5]],['Exercise',[1.0,0.7]]],
   model:"The table compares how many hours per day students aged 16 to 18 and 19 to 22 spend on four activities.\n\nOverall, sleeping and studying take up the most time in both groups, while exercise takes the least. The older group studies more but sleeps less and spends less time on social media.\n\nStudents aged 19 to 22 spend 5.5 hours studying, one hour more than the younger group (4.5 hours). In contrast, the younger group sleeps for 7.5 hours compared with 6.8 hours among older students. Social media use is also higher among 16 to 18-year-olds (3.2 hours versus 2.5), and both groups exercise for about an hour or less." }
];
const svgChart = (s) => { const W=320,H=220,L=42,R=22,Tp=16,B=34, pw=W-L-R, ph=H-Tp-B; const max=Math.ceil(Math.max.apply(null,s.series.reduce((a,x)=>a.concat(x.v),[]))/s.step)*s.step; const n=s.labels.length; let g='';
  for(let y=0;y<=max;y+=s.step){ const py=Tp+ph-ph*y/max; g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+py+'" y2="'+py+'" stroke="var(--line)"/><text x="'+(L-4)+'" y="'+(py+3)+'" text-anchor="end" font-size="9" fill="var(--muted)">'+y+'</text>'; }
  if(s.kind==='bar'){ const gw=pw/n, bw=Math.min(24,(gw-8)/s.series.length);
    s.labels.forEach((lb,i)=>{ const x0=L+gw*i+(gw-bw*s.series.length)/2; s.series.forEach((sr,k)=>{ const v=sr.v[i], bh=ph*v/max; g+='<rect x="'+(x0+bw*k)+'" y="'+(Tp+ph-bh)+'" width="'+(bw-2)+'" height="'+bh+'" rx="3" class="cs'+(k+1)+'"/><text x="'+(x0+bw*k+(bw-2)/2)+'" y="'+(Tp+ph-bh-3)+'" text-anchor="middle" font-size="8.5" fill="var(--ink)">'+v+'</text>'; }); g+='<text x="'+(L+gw*i+gw/2)+'" y="'+(H-B+14)+'" text-anchor="middle" font-size="9.5" fill="var(--ink)">'+lb+'</text>'; }); }
  else { s.series.forEach((sr,k)=>{ const pts=sr.v.map((v,i)=>[L+pw*i/(n-1), Tp+ph-ph*v/max]); g+='<polyline fill="none" stroke-width="2.4" '+(k?'stroke-dasharray="6 4" ':'')+'class="cl'+(k+1)+'" points="'+pts.map(p=>p.join(',')).join(' ')+'"/>'+pts.map(p=>(k?'<rect x="'+(p[0]-3.5)+'" y="'+(p[1]-3.5)+'" width="7" height="7" class="cs'+(k+1)+'"/>':'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.5" class="cs'+(k+1)+'"/>')).join(''); });
    s.labels.forEach((lb,i)=>{ g+='<text x="'+(L+pw*i/(n-1))+'" y="'+(H-B+14)+'" text-anchor="middle" font-size="9.5" fill="var(--ink)">'+lb+'</text>'; }); }
  return '<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="'+s.type+': '+s.title.replace(/"/g,'')+'. البيانات الكاملة في الجدول أسفله." style="direction:ltr">'+g+'</svg>'; };
const dataTable = (s) => s.kind==='table' ? h('table',{class:'t en',dir:'ltr'}, h('thead',null,h('tr',null,h('th',null,''),s.labels.map(l=>h('th',null,l)))), h('tbody',null,s.rows.map(r=>h('tr',null,h('td',null,r[0]),r[1].map(v=>h('td',null,String(v)))))))
  : h('table',{class:'t en',dir:'ltr'}, h('thead',null,h('tr',null,h('th',null,''),s.series.map(x=>h('th',null,x.n)))), h('tbody',null,s.labels.map((l,i)=>h('tr',null,h('td',null,l),s.series.map(x=>h('td',null,String(x.v[i])))))));
const chartNode = (s) => h('div',{class:'card col en block-en',dir:'ltr'}, h('div',{class:'kicker'},'Academic Task 1 · '+s.type), h('div',{class:'b'},s.title),
  s.kind==='table' ? dataTable(s) : [ h('div',{html:svgChart(s)}), h('div',{class:'row wrap xs',style:{gap:'12px'}}, s.series.map((x,k)=>h('span',{class:'row',style:{gap:'6px'}}, h('i',{class:'swatch cs'+(k+1),style:{display:'inline-block',flex:'none',width:'12px',height:'12px',borderRadius:(s.kind==='line'&&!k)?'50%':'2px'}}), x.n+(s.unit?' ('+s.unit+')':'')))),
    h('details',null,h('summary',{class:'xs'},'جدول البيانات (نص بديل للرسم)'),dataTable(s)) ],
  h('div',{class:'sm muted'},'Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.'),
  h('div',{class:'xs muted'},'(بيانات خيالية لأغراض التدريب)'));
const T1CHECK = [['نظرة عامة','اكتب جملة Overall تلخّص الاتجاه العام دون أرقام كثيرة. هذا أهم ما يبحث عنه المصحّح.'],['السمات الرئيسية','اذكر الأعلى والأدنى وأكبر تغيّر، لا كل رقم.'],['المقارنة','قارن بين الفئات أو السنوات (higher than, whereas, by contrast).'],['الدقة','راجع كل رقم ذكرته مع الرسم. لا تضف تفسيراً أو سبباً غير موجود في البيانات.'],['بلا رأي','Task 1 وصف فقط: لا رأي ولا توقّعات من عندك.']];
const afterT1 = (s) => () => h('div',{class:'col gap8'}, h('div',{class:'card soft col'}, h('div',{class:'b'},'قائمة مراجعة Task 1'), h('ul',{class:'ul sm'},T1CHECK.map(c=>h('li',null,h('b',null,c[0]+': '),c[1])))),
  h('details',{class:'card flat'}, h('summary',{class:'b',style:{cursor:'pointer'}},'إجابة نموذجية للمقارنة (بعد أن تكتب إجابتك)'), h('div',{class:'col mt16 en block-en',dir:'ltr'},s.model.split('\n\n').map(p=>h('p',{style:{margin:0}},p))), h('div',{class:'xs muted'},'هذا نموذج واحد من عدة صياغات صحيحة. قارن البنية، لا الكلمات.')),
  T.disclaimer());

/* ---------- IELTS General Training Task 1: letters ---------- */
const GT = [
 { reg:'رسمية', sit:'You recently bought a laptop online, but it arrived damaged.', b:['describe the problem','explain what you have done so far','say what you want the company to do'], to:'the company (you do not know the name of the person)' },
 { reg:'رسمية', sit:'You are unhappy about the noise from a building site near your home.', b:['describe the noise','explain how it affects you','suggest what the local council should do'], to:'the local council (you do not know the name of the person)' },
 { reg:'شبه رسمية', sit:'You will be late with your rent payment this month.', b:['explain why you will be late','say when you will pay','ask if there is any way to avoid a fee'], to:'your landlord, Mr Baker' },
 { reg:'شبه رسمية', sit:'You would like to take a week of leave from work next month.', b:['say when you want to take leave','explain the reason','suggest how your work will be covered'], to:'your manager, Ms Clarke' },
 { reg:'ودّية', sit:'A friend is visiting your city next month.', b:['suggest where your friend could stay','recommend things to do','say what clothes to bring'], to:'your friend, Sam' },
 { reg:'ودّية', sit:'You have recently moved to a new home.', b:['describe the new home','say what you like and dislike about the area','invite your friend to visit'], to:'your friend, Lina' }
];
const REG_GUIDE = [['رسمية (لا تعرف اسم المستلم)','Dear Sir or Madam, ... Yours faithfully, + اسمك الكامل. لغة مهذبة بدون اختصارات.'],['شبه رسمية (تعرف الاسم)','Dear Mr Baker, ... Yours sincerely, + اسمك. لغة مهذبة وطبيعية.'],['ودّية','Dear Sam, ... Best wishes, أو All the best, + اسمك الأول. اختصارات وعبارات حيّة مقبولة.']];
const afterGT = () => h('div',{class:'col gap8'}, h('div',{class:'card soft col'}, h('div',{class:'b'},'قائمة مراجعة الرسالة'), h('ul',{class:'ul sm'},
  h('li',null,'غطّيت النقاط الثلاث كلها وأعطيت كل نقطة جملتين على الأقل؟'),h('li',null,'التحية والخاتمة تناسبان درجة الرسمية؟'),h('li',null,'أسلوبك ثابت (لا تخلط عبارات رسمية بعامية)؟'),h('li',null,'بدأت بجملة تبيّن سبب الكتابة؟'))), T.disclaimer());
const gtPrompt = (p) => h('div',{class:'card col en block-en',dir:'ltr'}, h('div',{class:'kicker'},'General Training Task 1 · letter ('+p.reg+')'), h('div',null,p.sit+' Write a letter to '+p.to+'. In your letter,'), h('ul',{class:'ul'},p.b.map(x=>h('li',null,x))), h('div',{class:'sm muted'},'Write at least 150 words. You do NOT need to write your own address.'));

/* ---------- IELTS Speaking Part 3 (discussion linked to each Part 2 card) ---------- */
const P3 = [
 ['Why do some people find it hard to learn new skills as adults?','Do you think schools should teach practical skills as well as academic subjects?','How might technology change the way people learn in the future?'],
 ['What qualities make someone a good mentor?','Do people help each other as much as they did in the past?','Should children be taught to help others at school?'],
 ['Why do people enjoy visiting places they have never been to?','What are the advantages and disadvantages of mass tourism?','How can cities encourage tourists to respect local culture?'],
 ['Do you think people read less than they used to?','Can films teach people as effectively as books?','Should governments support the arts?'],
 ['What makes a teacher effective?','How has the role of teachers changed over time?','Do you think online teachers can replace classroom teachers?']
];

T.extra = {
  T1, GT, P3, REG_GUIDE,
  track: () => (T.S.profile.track==='gt' ? 'gt' : 'academic'),
  setTrack(t){ T.S.profile.track=t; T.save(); },
  t1List(){ return T1.map((s,i)=>h('button',{class:'mission',onclick:()=>T.extra.writeT1(i)}, h('div',{class:'ico'},s.kind==='table'?'🧮':(s.kind==='bar'?'📊':'📈')), h('div',{class:'grow'},h('div',{class:'b en',dir:'ltr',style:{textAlign:'start'}},s.type),h('div',{class:'sm muted en',dir:'ltr',style:{textAlign:'start'}},s.title)))); },
  gtList(){ return GT.map((p,i)=>h('button',{class:'mission',onclick:()=>T.extra.writeGT(i)}, h('div',{class:'ico'},'✉️'), h('div',{class:'grow'},h('div',{class:'b'},'رسالة '+p.reg),h('div',{class:'sm muted en',dir:'ltr',style:{textAlign:'start'}},p.sit)))); },
  writeT1(i){ const s=T1[i]; T.acad.writeScreen({title:'IELTS Academic Task 1',type:'ielts-t1',mode:'ielts1',min:150,secs:1200,task:s.type+': '+s.title+' (data: '+JSON.stringify(s.kind==='table'?s.rows:s.series)+')',tab:'task1',promptNode:chartNode(s),after:afterT1(s)}); },
  writeGT(i){ const p=GT[i]; T.acad.writeScreen({title:'IELTS GT Task 1: رسالة',type:'gt-t1',mode:'gt1',min:150,secs:1200,task:p.sit+' Letter to '+p.to+'. Points: '+p.b.join('; '),tab:'gt',promptNode:gtPrompt(p),after:afterGT}); },
  p3List(){ return T.data.academy.speaking.ielts2.map((c,i)=>h('button',{class:'mission',onclick:()=>T.extra.speakP3(i)}, h('div',{class:'ico'},'🧠'), h('div',{class:'grow'},h('div',{class:'b en',dir:'ltr',style:{textAlign:'start'}},'Discussion: '+c.t),h('div',{class:'sm muted'},'3 أسئلة تحليلية مرتبطة ببطاقة الجزء 2')))); },
  speakP3(k){ const qs=P3[k]; let i=0; const next=()=>{ T.acad.speakPractice({ title:'IELTS الجزء 3', kicker:'نقاش '+(i+1)+' من '+qs.length, promptText:qs[i], promptNode:h('div',{class:'prompt en block-en',dir:'ltr'},qs[i]), prep:0, secs:60, mode:'ielts', backTo:'acad-speaking', backParams:{tab:'ielts3'},
      nextLabel:i<qs.length-1?'السؤال التالي':'', onNext:()=>{ i++; next(); }, tipAr:'في الجزء 3 لا يكفي الرأي: اذكر السبب ثم مثالاً ثم وجهة نظر أخرى (On the other hand…). تكلّم بشكل عام لا عن نفسك فقط.' }); }; next(); }
};
})();
