/* Talk-First curriculum: 15 conversation missions, A1 → B2.
   dlg: alternating lines, even index = the other person, odd index = YOU.
   ph : [english, arabic, note]   rp: [prompt, correct, wrong, wrong]   tp: grammar topics (for personal tips) */
(function(){
T.data.stages = [
  { id:'A1', ar:'البقاء', sub:'تعرّف، اطلب، اشترِ، تحدّث عن عائلتك' },
  { id:'A2', ar:'الحياة اليومية', sub:'روتينك، الاتجاهات، المواعيد، ما حدث أمس' },
  { id:'B1', ar:'الاستقلال', sub:'السفر، الآراء، الحكايات، حلّ المشاكل' },
  { id:'B2', ar:'الأكاديمي والمهني', sub:'المقابلات، النقاش، الافتراضات' }
];

T.data.missions = [
/* ---------------- A1 ---------------- */
{ id:'hello', st:'A1', ic:'👋', en:"Hello, I'm…", ar:'التعارف الأول', goal:'تقدّم نفسك وتسأل عن الآخرين بثقة خلال دقيقة.', tp:['be'],
  dlg:[
   ["Hi! I'm Sam. What's your name?","مرحباً! أنا سام. شو اسمك؟"],
   ["Hi Sam, I'm Omar. Nice to meet you.","أهلاً سام، أنا عمر. تشرفت بمعرفتك."],
   ["Nice to meet you too. Where are you from?","وأنا أيضاً. من أين أنت؟"],
   ["I'm from Syria. I'm from Damascus.","أنا من سوريا. من دمشق."],
   ["Oh, nice! What do you do?","جميل! ماذا تعمل؟"],
   ["I'm a student. I study engineering.","أنا طالب. أدرس الهندسة."],
   ["Cool. How are you today?","رائع. كيف حالك اليوم؟"],
   ["I'm fine, thanks. And you?","بخير، شكراً. وأنت؟"]],
  ph:[
   ["My name is Omar.","اسمي عمر.","للتقديم الرسمي. في الكلام السريع نقول: I'm Omar."],
   ["Nice to meet you.","تشرفت بمعرفتك.",""],
   ["Where are you from?","من أين أنت؟",""],
   ["I'm from Syria.","أنا من سوريا.","from + اسم البلد أو المدينة."],
   ["What do you do?","ماذا تعمل؟ (شو شغلك أو دراستك؟)","سؤال شائع بعد التعارف."],
   ["I'm fine, thanks. And you?","بخير، شكراً. وأنت؟",""]],
  pat:{ t:"I am (I'm) + اسم أو مهنة أو مكان", f:"I'm + ___", ex:[["I'm Omar.","أنا عمر."],["I'm a student.","أنا طالب."],["I'm from Syria.","أنا من سوريا."]],
        tip:"بالإنجليزية لازم فعل [[am / is / are]] دائماً: نقول [[I am a student]] وليس «I student». ومع المهنة نضع [[a]]: [[a student]]، [[a doctor]]." },
  rp:[
   ["Hi! What's your name?","My name is Omar.","I'm fine, thanks.","I'm twenty years."],
   ["Where are you from?","I'm from Syria.","I'm a student.","Nice to meet you."],
   ["How are you today?","I'm fine, thanks. And you?","My name is Omar.","I'm from Syria."]],
  sp:{ q:"عرّف بنفسك بثلاث جمل قصيرة.", model:"Hi, I'm Omar. I'm from Damascus. I'm a student.", frame:["Hi, I'm …","I'm from …","I'm a …"] } },

{ id:'cafe', st:'A1', ic:'☕', en:'At the café', ar:'في المقهى', goal:'تطلب مشروباً وتسأل عن الحساب بأدب.', tp:['aux'],
  dlg:[
   ["Hi! What can I get you?","مرحباً! ماذا أقدّم لك؟"],
   ["Can I have a coffee, please?","هل يمكنني الحصول على قهوة، من فضلك؟"],
   ["Sure. Small, medium or large?","طبعاً. صغير أم وسط أم كبير؟"],
   ["Medium, please. And a sandwich.","وسط، من فضلك. وساندويتش."],
   ["Anything else?","أي شيء آخر؟"],
   ["No, that's all. How much is it?","لا، هذا كل شيء. كم الحساب؟"],
   ["That's six pounds.","ستة جنيهات."],
   ["Here you are. Thank you!","تفضّل. شكراً!"]],
  ph:[
   ["Can I have a coffee, please?","هل يمكنني الحصول على قهوة، من فضلك؟","أسلوب مهذّب وشائع جداً للطلب."],
   ["I'd like a tea, please.","أودّ شاي، من فضلك.","I'd like = أودّ. أرقى قليلاً من I want."],
   ["Medium, please.","وسط، من فضلك.",""],
   ["That's all, thank you.","هذا كل شيء، شكراً.",""],
   ["How much is it?","كم الحساب؟ (كم سعره؟)",""],
   ["Here you are.","تفضّل.","نقولها عند إعطاء شيء لشخص."]],
  pat:{ t:"Can I have…? / I'd like…", f:"Can I have + شيء + please?", ex:[["Can I have some water, please?","هل يمكنني الحصول على ماء، من فضلك؟"],["I'd like a sandwich, please.","أودّ ساندويتش، من فضلك."],["Can I have the menu?","هل يمكنني الحصول على قائمة الطعام؟"]],
        tip:"لا تقل [[Give me a coffee]] لأنها تبدو أمراً. استخدم [[Can I have…?]] أو [[I'd like…]] وأضف [[please]] دائماً." },
  rp:[
   ["What can I get you?","Can I have a coffee, please?","I'm from Syria.","Here you are."],
   ["Anything else?","No, that's all, thank you.","Medium, please.","My name is Omar."],
   ["That's six pounds.","Here you are. Thank you!","Can I have a coffee?","Nice to meet you."]],
  sp:{ q:"اطلب مشروباً ووجبة خفيفة بأدب واسأل عن الحساب.", model:"Hi. Can I have a tea, please? And a sandwich. How much is it?", frame:["Can I have …, please?","And …","How much is it?"] } },

{ id:'shop', st:'A1', ic:'🛍️', en:'Shopping & prices', ar:'التسوّق والأسعار', goal:'تسأل عن الأسعار وتتفاوض وتدفع.', tp:['quant'],
  dlg:[
   ["Hello. Can I help you?","مرحباً. هل أستطيع مساعدتك؟"],
   ["Yes, I'm looking for a jacket.","نعم، أبحث عن جاكيت."],
   ["What size are you?","ما مقاسك؟"],
   ["I'm a medium. How much is this one?","مقاسي وسط. كم سعر هذا؟"],
   ["It's forty-five dollars.","سعره خمسة وأربعون دولاراً."],
   ["It's a bit expensive. Do you have a cheaper one?","إنه غالٍ قليلاً. هل عندكم أرخص؟"],
   ["Yes, this one is thirty dollars.","نعم، هذا بثلاثين دولاراً."],
   ["Great, I'll take it. Can I pay by card?","ممتاز، سآخذه. هل يمكنني الدفع بالبطاقة؟"]],
  ph:[
   ["I'm looking for a jacket.","أبحث عن جاكيت.","I'm looking for = أبحث عن."],
   ["How much is this?","كم سعر هذا؟","للجمع نقول: How much are these?"],
   ["It's a bit expensive.","إنه غالٍ قليلاً.","a bit = قليلاً."],
   ["Do you have a cheaper one?","هل عندكم واحد أرخص؟","cheaper صيغة المقارنة من cheap."],
   ["I'll take it.","سآخذه.","نقولها عند قرار الشراء."],
   ["Can I pay by card?","هل يمكنني الدفع بالبطاقة؟","by card = بالبطاقة، by cash = نقداً."]],
  pat:{ t:"How much is / are…?", f:"How much + is (مفرد) / are (جمع)", ex:[["How much is this shirt?","كم سعر هذا القميص؟"],["How much are these shoes?","كم سعر هذه الأحذية؟"],["It's twenty dollars.","سعره عشرون دولاراً."]],
        tip:"انتبه للأرقام: [[thirteen]] (13) يقع الضغط على المقطع الأخير، و[[thirty]] (30) على الأول. كثيرون يخلطون بينهما." },
  rp:[
   ["Hello. Can I help you?","Yes, I'm looking for a jacket.","Yes, I'm a student.","No, I'm fine, thanks. And you?"],
   ["It's forty-five dollars.","It's a bit expensive. Do you have a cheaper one?","Nice to meet you.","I'm from Syria."],
   ["How would you like to pay?","By card, please.","I'm looking for a jacket.","It's forty-five dollars."]],
  sp:{ q:"أنت في محل. اسأل عن شيء وعن سعره.", model:"Hello. I'm looking for a bag. How much is this one? It's a bit expensive. Do you have a cheaper one?", frame:["I'm looking for …","How much is …?","Do you have a cheaper one?"] } },

{ id:'family', st:'A1', ic:'👨‍👩‍👧', en:'My family', ar:'عن عائلتي', goal:'تصف عائلتك وتسأل الآخرين عن عائلاتهم.', tp:['tense'],
  dlg:[
   ["Do you have any brothers or sisters?","هل عندك إخوة أو أخوات؟"],
   ["Yes, I have two brothers and one sister.","نعم، عندي أخوان وأخت واحدة."],
   ["What do they do?","ماذا يعملون؟"],
   ["My brother Ali is a doctor. My sister is at school.","أخي علي طبيب. أختي في المدرسة."],
   ["And your parents?","وأهلك؟ (والداك؟)"],
   ["They live in a small house with a garden.","يعيشون في بيت صغير فيه حديقة."],
   ["That sounds lovely! Is your family big?","يبدو جميلاً! هل عائلتك كبيرة؟"],
   ["Yes, it is. There are six of us.","نعم. نحن ستة أشخاص."]],
  ph:[
   ["Do you have any brothers or sisters?","هل عندك إخوة أو أخوات؟","Do you have…? سؤال عن الامتلاك."],
   ["I have two brothers and one sister.","عندي أخوان وأخت واحدة.",""],
   ["My brother is a doctor.","أخي طبيب.","my + اسم للملكية، و a مع المهنة."],
   ["He lives in a small house.","يعيش في بيت صغير.","نضيف s للفعل مع he / she / it."],
   ["There are six of us.","نحن ستة أشخاص.","There are + عدد."],
   ["Is your family big?","هل عائلتك كبيرة؟",""]],
  pat:{ t:"have / has و s مع he, she, it", f:"I / you / we / they + have — he / she / it + has", ex:[["I have a sister.","عندي أخت."],["She has two sons.","عندها ابنان."],["He lives in Aleppo.","يعيش في حلب."]],
        tip:"مع [[he / she / it]] نضيف [[s]] للفعل: [[he lives]]، [[she works]]، وتصير [[have]] إلى [[has]]. هذا أكثر خطأ يتكرر عند المبتدئين." },
  rp:[
   ["Do you have any brothers or sisters?","Yes, I have two brothers.","Yes, I am a student.","No, I'm fine, thanks."],
   ["What does your brother do?","He is a doctor.","He live in Damascus.","I have a brother."],
   ["Is your family big?","Yes, there are six of us.","Yes, I'm from Syria.","It's forty dollars."]],
  sp:{ q:"حدّثنا عن عائلتك في ثلاث جمل.", model:"I have two brothers and one sister. My brother is a doctor. There are six of us.", frame:["I have … brothers / sisters.","My … is a …","There are … of us."] } },

/* ---------------- A2 ---------------- */
{ id:'routine', st:'A2', ic:'⏰', en:'My daily routine', ar:'يومي المعتاد', goal:'تصف يومك وعاداتك بدقة.', tp:['tense'],
  dlg:[
   ["What's your typical day like?","كيف يكون يومك المعتاد؟"],
   ["I usually wake up at six thirty.","أستيقظ عادةً في السادسة والنصف."],
   ["Wow, that's early! What do you do next?","واو، هذا مبكر! ماذا تفعل بعد ذلك؟"],
   ["I have breakfast and then I go to university by bus.","أتناول الفطور ثم أذهب إلى الجامعة بالحافلة."],
   ["When do your classes finish?","متى تنتهي محاضراتك؟"],
   ["They finish at four. Then I often go to the gym.","تنتهي في الرابعة. بعدها أذهب غالباً إلى النادي الرياضي."],
   ["Do you ever stay up late?","هل تسهر أحياناً؟"],
   ["Sometimes. I never sleep before midnight at the weekend.","أحياناً. لا أنام أبداً قبل منتصف الليل في عطلة الأسبوع."]],
  ph:[
   ["I usually wake up at six thirty.","أستيقظ عادةً في السادسة والنصف.","usually تأتي قبل الفعل الرئيسي."],
   ["I go to university by bus.","أذهب إلى الجامعة بالحافلة.","by + وسيلة النقل، بدون a."],
   ["What time do you finish work?","متى تنتهي من العمل؟","What time = في أي ساعة."],
   ["I often go to the gym.","أذهب غالباً إلى النادي الرياضي.",""],
   ["I never eat late at night.","لا آكل أبداً في وقت متأخر ليلاً.","never تفيد النفي، فلا نضيف not."],
   ["On weekends, I stay at home.","في عطلة الأسبوع أبقى في البيت.","on weekends = في عطلات نهاية الأسبوع."]],
  pat:{ t:"ظروف التكرار (adverbs of frequency)", f:"always › usually › often › sometimes › never — قبل الفعل", ex:[["I always drink coffee in the morning.","أشرب دائماً قهوة في الصباح."],["She sometimes walks to work.","هي تمشي أحياناً إلى العمل."],["We never eat meat.","لا نأكل اللحم أبداً."]],
        tip:"الترتيب: الفاعل + [[adverb]] + الفعل. لكن بعد [[am / is / are]] يأتي بعده: [[He is always late]]." },
  rp:[
   ["What time do you wake up?","I usually wake up at seven.","I'm usually seven o'clock.","I always go by bus."],
   ["How do you go to work?","I go by bus.","I go at bus.","I'm a student."],
   ["Do you ever stay up late?","Sometimes, at the weekend.","Yes, I am by bus.","I'm from Syria."]],
  sp:{ q:"صِف صباحك المعتاد في ثلاث جمل.", model:"I usually wake up at seven. I have breakfast and then I go to work by bus. I never eat lunch at my desk.", frame:["I usually … at …","Then I …","I never / sometimes …"] } },

{ id:'directions', st:'A2', ic:'🧭', en:'Finding your way', ar:'السؤال عن الطريق', goal:'تسأل عن مكان وتفهم الاتجاهات.', tp:['prep'],
  dlg:[
   ["Hi! You look lost. Can I help you?","مرحباً! تبدو تائهاً. هل أستطيع مساعدتك؟"],
   ["Yes, please. Where is the train station?","نعم من فضلك. أين محطة القطار؟"],
   ["Go straight on, then turn left at the traffic lights.","امشِ مباشرة، ثم انعطف يساراً عند إشارة المرور."],
   ["Is it far? Can I walk?","هل هي بعيدة؟ هل أستطيع المشي؟"],
   ["No, it's only ten minutes. It's next to the bank.","لا، فقط عشر دقائق. إنها بجانب البنك."],
   ["Sorry, could you repeat that, please?","آسف، هل يمكنك أن تعيد ذلك من فضلك؟"],
   ["Sure. Straight on, then left. Next to the bank.","طبعاً. مباشرة ثم يساراً. بجانب البنك."],
   ["Thanks a lot. You've been very helpful!","شكراً جزيلاً. كنت مفيداً جداً!"]],
  ph:[
   ["Excuse me, where is the station?","عفواً، أين المحطة؟","Excuse me لجذب الانتباه بأدب."],
   ["Go straight on.","امشِ مباشرة.",""],
   ["Turn left at the traffic lights.","انعطف يساراً عند إشارة المرور.","turn right = انعطف يميناً."],
   ["It's next to the bank.","إنها بجانب البنك.","next to / opposite / behind / between."],
   ["Is it far from here?","هل هي بعيدة من هنا؟",""],
   ["Could you repeat that, please?","هل يمكنك أن تعيد ذلك من فضلك؟","عبارة مهمة جداً عندما لا تفهم."]],
  pat:{ t:"حروف المكان (prepositions of place)", f:"next to · opposite · between · behind · in front of", ex:[["The bank is opposite the park.","البنك مقابل الحديقة."],["The café is between the bank and the shop.","المقهى بين البنك والمحل."],["The station is behind the hotel.","المحطة خلف الفندق."]],
        tip:"[[opposite]] تعني مقابل (على الجهة الأخرى من الشارع)، أما [[next to]] فتعني بجانبه مباشرة." },
  rp:[
   ["Can I help you?","Yes, where is the station?","Yes, it's next to the bank.","No, I'm from Syria."],
   ["Turn left at the traffic lights.","Sorry, could you repeat that, please?","You're welcome.","I'm fine, thanks."],
   ["It's only ten minutes from here.","Great, thanks a lot!","Nice to meet you.","I usually go by bus."]],
  sp:{ q:"اسأل عابراً عن الطريق إلى المحطة ثم اشكره.", model:"Excuse me, where is the station? Is it far from here? Could you repeat that, please? Thanks a lot!", frame:["Excuse me, where is …?","Is it far from here?","Could you repeat that, please?"] } },

{ id:'plans', st:'A2', ic:'📅', en:'Making plans', ar:'ترتيب موعد', goal:'تدعو وتقبل وترفض بلباقة.', tp:['tense'],
  dlg:[
   ["Hey! Are you free on Saturday?","مرحباً! هل أنت متفرغ يوم السبت؟"],
   ["I think so. Why?","أظن ذلك. لماذا؟"],
   ["We're going to have a barbecue at my place. Would you like to come?","سنقيم حفلة شواء في بيتي. هل تود أن تأتي؟"],
   ["I'd love to! What time does it start?","يسعدني ذلك! متى تبدأ؟"],
   ["Around six. Can you bring some drinks?","حوالي السادسة. هل يمكنك إحضار بعض المشروبات؟"],
   ["Sure, no problem. Shall I bring anything else?","طبعاً، لا مشكلة. هل أحضر شيئاً آخر؟"],
   ["Just yourself! See you on Saturday.","فقط نفسك! نراك يوم السبت."],
   ["See you then. Thanks for the invitation!","إلى اللقاء. شكراً على الدعوة!"]],
  ph:[
   ["Are you free on Saturday?","هل أنت متفرغ يوم السبت؟","free هنا تعني غير مشغول، وليست مجاني."],
   ["Would you like to come?","هل تود أن تأتي؟","Would you like to… دعوة مهذبة."],
   ["I'd love to!","يسعدني ذلك!","جواب جميل للدعوة."],
   ["I'm sorry, I can't. I'm busy.","آسف، لا أستطيع. أنا مشغول.","رفض مهذب مع ذكر السبب."],
   ["What time does it start?","متى تبدأ؟",""],
   ["See you on Saturday.","أراك يوم السبت.","on + يوم، at + ساعة، in + شهر."]],
  pat:{ t:"I'm going to… / Would you like to…?", f:"be + going to + فعل (خطة) — Would you like to + فعل (دعوة)", ex:[["I'm going to visit my aunt.","سأزور خالتي."],["We're going to watch a film.","سنشاهد فيلماً."],["Would you like to join us?","هل تود الانضمام إلينا؟"]],
        tip:"للخطط المقررة استخدم [[going to]]. وللدعوة المهذبة استخدم [[Would you like to…?]] بدل [[Do you want…?]]." },
  rp:[
   ["Are you free on Saturday?","Yes, I am. Why?","Yes, I free.","I'm going to the gym yesterday."],
   ["Would you like to come to my party?","I'd love to!","I'm Omar.","I usually wake up early."],
   ["Can you come on Friday?","I'm sorry, I can't. I'm busy.","Yes, I'm from Syria.","It's next to the bank."]],
  sp:{ q:"ادعُ صديقاً لنشاط نهاية الأسبوع.", model:"Hi! Are you free on Saturday? Would you like to go to the cinema with me? The film starts at seven.", frame:["Are you free on …?","Would you like to …?","It starts at …"] } },

{ id:'yesterday', st:'A2', ic:'🕰️', en:'What did you do?', ar:'ماذا فعلت أمس؟', goal:'تحكي عما حدث في الماضي القريب.', tp:['tense'],
  dlg:[
   ["Hi! How was your weekend?","مرحباً! كيف كانت عطلتك؟"],
   ["It was great, thanks. I visited my grandparents.","كانت رائعة، شكراً. زرت جدي وجدتي."],
   ["Nice! What did you do there?","جميل! ماذا فعلتم هناك؟"],
   ["We had lunch, and then we played cards.","تناولنا الغداء ثم لعبنا الورق."],
   ["Did you stay the night?","هل بقيت للمبيت؟"],
   ["No, I didn't. I went home at nine.","لا. عدت إلى البيت في التاسعة."],
   ["Did you take the bus?","هل ركبت الحافلة؟"],
   ["No, my dad drove me. How about you?","لا، أبي أوصلني بالسيارة. وأنت؟"]],
  ph:[
   ["How was your weekend?","كيف كانت عطلتك؟","was هي ماضي is / am."],
   ["I visited my grandparents.","زرت جدي وجدتي.","الفعل المنتظم يأخذ ed في الماضي."],
   ["We had lunch together.","تناولنا الغداء معاً.","had هو ماضي have (فعل شاذ)."],
   ["I went home at nine.","عدت إلى البيت في التاسعة.","went ماضي go. ولا نقول to مع home."],
   ["Did you stay the night?","هل بقيت للمبيت؟","بعد did نرجع الفعل للأصل: stay."],
   ["No, I didn't.","لا، لم أفعل.","didn't = did not."]],
  pat:{ t:"الماضي البسيط (past simple)", f:"فعل + ed — أفعال شاذة: go→went, have→had, see→saw — الأسئلة: Did + فاعل + فعل أصلي", ex:[["I watched a film last night.","شاهدت فيلماً ليلة أمس."],["She went to Beirut in May.","ذهبت إلى بيروت في أيار."],["Did you eat breakfast?","هل تناولت الفطور؟"]],
        tip:"بعد [[did]] و[[didn't]] يرجع الفعل للأصل. [[Did you went?]] خطأ، والصحيح [[Did you go?]]." },
  rp:[
   ["How was your weekend?","It was great, thanks.","It is great, thank.","I'm going to be great."],
   ["Did you go out last night?","No, I stayed at home.","No, I stay at home yesterday.","Yes, I'm a student."],
   ["What did you do on Friday?","I visited my cousins.","I visit my cousins yesterday.","I'm visiting cousin."]],
  sp:{ q:"احكِ عن آخر عطلة نهاية أسبوع في ثلاث جمل.", model:"I visited my grandparents on Saturday. We had lunch and played cards. I went home at nine.", frame:["On Saturday I …","Then we …","I went home at …"] } },

/* ---------------- B1 ---------------- */
{ id:'travel', st:'B1', ic:'✈️', en:'Airport & hotel', ar:'المطار والفندق', goal:'تنجز إجراءات السفر والإقامة وتسأل بلباقة.', tp:['report'],
  dlg:[
   ["Good morning. May I see your passport, please?","صباح الخير. هل أستطيع رؤية جواز سفرك من فضلك؟"],
   ["Of course. Here you are. I'd like a window seat if possible.","طبعاً. تفضّل. أودّ مقعداً بجانب النافذة إن أمكن."],
   ["No problem. Do you have any luggage to check in?","لا مشكلة. هل لديك أمتعة للشحن؟"],
   ["Yes, just one suitcase. Is the flight on time?","نعم، حقيبة واحدة فقط. هل الرحلة في موعدها؟"],
   ["I'm afraid it's delayed by about thirty minutes.","للأسف تأخرت حوالي ثلاثين دقيقة."],
   ["That's fine. Where is the boarding gate?","لا بأس. أين بوابة الصعود؟"],
   ["Gate fourteen. Boarding starts at ten fifteen.","البوابة الرابعة عشرة. الصعود يبدأ في العاشرة والربع."],
   ["Thank you very much. Have a nice day.","شكراً جزيلاً. أتمنى لك يوماً سعيداً."]],
  ph:[
   ["I'd like a window seat, please.","أودّ مقعداً بجانب النافذة، من فضلك.","aisle seat = مقعد بجانب الممر."],
   ["Is the flight on time?","هل الرحلة في موعدها؟","on time = في الموعد."],
   ["I'm afraid it's delayed.","للأسف هي متأخرة.","I'm afraid… لنقل خبر غير سار بأدب."],
   ["Where is the boarding gate?","أين بوابة الصعود؟",""],
   ["I have a reservation under Omar.","عندي حجز باسم عمر.","reservation = حجز."],
   ["What time is check-out?","متى موعد المغادرة من الفندق؟","check-in = تسجيل الوصول."]],
  pat:{ t:"الأسئلة غير المباشرة المهذبة", f:"Could you tell me where…? / Do you know what time…?", ex:[["Could you tell me where the gate is?","هل يمكنك أن تخبرني أين البوابة؟"],["Do you know what time breakfast starts?","هل تعرف متى يبدأ الفطور؟"],["I was wondering if I could change my room.","كنت أتساءل إن كان بإمكاني تغيير غرفتي."]],
        tip:"في السؤال غير المباشر يرجع الترتيب إلى ترتيب الجملة العادية: [[Could you tell me where the gate is?]] وليس [[where is the gate]]." },
  rp:[
   ["May I see your passport?","Of course. Here you are.","Yes, I'm from Syria.","It's on time."],
   ["I'm afraid the flight is delayed.","Oh, I see. How long for?","Nice to meet you.","I'd like a window seat."],
   ["How can I help you?","I have a reservation under Omar.","I usually go by bus.","I went home at nine."]],
  sp:{ q:"وصلت إلى فندق. سجّل وصولك واسأل عن الفطور.", model:"Good evening. I have a reservation under Omar. Could you tell me what time breakfast starts? And what time is check-out?", frame:["I have a reservation under …","Could you tell me what time …?","What time is check-out?"] } },

{ id:'opinions', st:'B1', ic:'💬', en:'Giving opinions', ar:'إبداء الرأي', goal:'تعبّر عن رأيك وتوافق وتعترض مع الأسباب.', tp:['link'],
  dlg:[
   ["Do you think students should wear uniforms?","هل تعتقد أن على الطلاب ارتداء زي موحّد؟"],
   ["In my opinion, they shouldn't. Students need to express themselves.","برأيي لا يجب ذلك. الطلاب يحتاجون للتعبير عن أنفسهم."],
   ["I see your point, but uniforms make everyone equal.","أفهم وجهة نظرك، لكن الزي الموحّد يساوي بين الجميع."],
   ["That's true. However, it can also be expensive.","هذا صحيح. لكن قد يكون مكلفاً أيضاً."],
   ["Hmm, that's a good point. What about school rules in general?","همم، هذه نقطة جيدة. وماذا عن قواعد المدرسة عموماً؟"],
   ["I think some rules are necessary, for example about safety.","أظن أن بعض القواعد ضرورية، مثلاً عن السلامة."],
   ["I totally agree with you on that.","أتفق معك تماماً في ذلك."],
   ["Great! At least we agree on something.","رائع! على الأقل اتفقنا على شيء."]],
  ph:[
   ["In my opinion, it's a good idea.","برأيي هي فكرة جيدة.","In my opinion / I think / I believe."],
   ["I see your point, but…","أفهم وجهة نظرك، لكن…","طريقة مهذبة للاعتراض."],
   ["I totally agree with you.","أتفق معك تماماً.","agree with + شخص."],
   ["I'm afraid I disagree.","للأسف أنا لا أتفق.","disagree فعل، فلا نقول I'm not agree."],
   ["That's a good point.","هذه نقطة جيدة.",""],
   ["For example, it saves time.","مثلاً، هذا يوفّر الوقت.","for example = مثلاً."]],
  pat:{ t:"الرأي + السبب + المثال", f:"I think + جملة — because + سبب — However / For example", ex:[["I think online classes are useful because they save time.","أظن أن الدروس عبر الإنترنت مفيدة لأنها توفر الوقت."],["It is cheap. However, it is not very comfortable.","إنه رخيص. لكنه ليس مريحاً كثيراً."],["Many people agree, for example my brother.","كثيرون يتفقون، مثلاً أخي."]],
        tip:"كل رأي يحتاج سبباً: رأي + [[because]] + سبب + [[for example]]. هذه الصيغة وحدها ترفع مستواك في التحدث بسرعة وتفيدك في IELTS." },
  rp:[
   ["Do you think homework is useful?","I think it is useful because it helps us practise.","I think useful because practise.","Yes, I'm going to homework."],
   ["I think cars should be banned in city centres.","I see your point, but many people need them.","Nice to meet you.","I'm agree with you."],
   ["Learning English is difficult.","I agree with you, but it is also very rewarding.","I agree to you, but I'm not.","I'm going to learn English tomorrow."]],
  sp:{ q:"هل وسائل التواصل جيدة أم سيئة للشباب؟ أعطِ سبباً ومثالاً.", model:"In my opinion, social media is good and bad. It helps young people stay in touch because it is easy to message friends. However, it can waste time. For example, I sometimes scroll for hours.", frame:["In my opinion, …","… because …","However, … For example, …"] } },

{ id:'story', st:'B1', ic:'📖', en:'Telling a story', ar:'حكاية قصيرة', goal:'ترتّب أحداث قصة بكلمات الربط الصحيحة.', tp:['tense'],
  dlg:[
   ["You look happy today. What happened?","تبدو سعيداً اليوم. ماذا حدث؟"],
   ["You won't believe it! I missed my bus this morning.","لن تصدق! فاتتني الحافلة هذا الصباح."],
   ["That sounds bad. What did you do?","يبدو سيئاً. ماذا فعلت؟"],
   ["At first I was angry. Then I decided to walk.","في البداية غضبت. ثم قررت المشي."],
   ["And then?","وبعدها؟"],
   ["While I was walking, I met my old teacher. Suddenly, she offered me a job!","بينما كنت أمشي، قابلت معلمتي القديمة. وفجأة عرضت عليّ وظيفة!"],
   ["Really? That's amazing!","حقاً؟ هذا مذهل!"],
   ["Yes! In the end, missing the bus was lucky.","نعم! في النهاية، فوات الحافلة كان حظاً."]],
  ph:[
   ["At first, I was nervous.","في البداية كنت متوتراً.","at first / then / after that / finally."],
   ["While I was walking, it started to rain.","بينما كنت أمشي، بدأ المطر.","while + was / were + ing للخلفية."],
   ["Suddenly, the lights went out.","فجأة انطفأت الأضواء.","suddenly للحدث المفاجئ."],
   ["I couldn't believe it!","لم أستطع أن أصدّق!",""],
   ["After that, we went home.","بعد ذلك ذهبنا إلى البيت.",""],
   ["In the end, everything was fine.","في النهاية كان كل شيء بخير.","in the end = في النهاية."]],
  pat:{ t:"الماضي البسيط والماضي المستمر", f:"while + was / were + ing (الخلفية) — الحدث المفاجئ بالماضي البسيط", ex:[["I was cooking when she called.","كنت أطبخ عندما اتصلت."],["While we were driving, it started to snow.","بينما كنا نقود، بدأ الثلج."],["He fell asleep while he was reading.","نام وهو يقرأ."]],
        tip:"الحدث الطويل (الخلفية) = [[was / were + ing]]، والحدث القصير المفاجئ = ماضي بسيط. تخيّل مشهداً سينمائياً: خلفية ثم حدث." },
  rp:[
   ["What happened to you?","I missed the bus this morning.","I'm going to miss the bus.","I usually miss the bus never."],
   ["And then what did you do?","I decided to walk home.","I deciding to walk.","I'm walking tomorrow."],
   ["How did the story end?","In the end, everything was fine.","In the end, I'm waking up.","At first, I am from Syria."]],
  sp:{ q:"احكِ قصة قصيرة عن يوم حدث فيه شيء غير متوقع.", model:"Last week I was walking to work when suddenly it started to rain. At first I was angry. Then I went into a café and met an old friend. In the end, it was a great day.", frame:["Last … I was … when suddenly …","At first … Then …","In the end, …"] } },

{ id:'problems', st:'B1', ic:'🛠️', en:'Solving problems politely', ar:'حل المشاكل بأدب', goal:'تشتكي وتطلب حلاً دون أن تبدو وقحاً.', tp:['modal'],
  dlg:[
   ["Customer service. How can I help you?","خدمة العملاء. كيف أستطيع مساعدتك؟"],
   ["Hello. I bought this phone last week, but it doesn't work.","مرحباً. اشتريت هذا الهاتف الأسبوع الماضي لكنه لا يعمل."],
   ["I'm sorry to hear that. What exactly is the problem?","آسف لسماع ذلك. ما المشكلة بالضبط؟"],
   ["The screen keeps going black. Could I get a refund or a replacement?","الشاشة تنطفئ باستمرار. هل يمكنني استرداد المبلغ أو الحصول على بديل؟"],
   ["Do you have the receipt?","هل لديك الفاتورة؟"],
   ["Yes, I do. Here it is.","نعم. تفضّل."],
   ["Thank you. We can replace it today.","شكراً. نستطيع استبداله اليوم."],
   ["That would be great. I really appreciate your help.","هذا رائع. أقدّر مساعدتك حقاً."]],
  ph:[
   ["I'm sorry to bother you, but…","آسف لإزعاجك، لكن…","مدخل مهذّب قبل الشكوى أو الطلب."],
   ["It doesn't work.","إنه لا يعمل.",""],
   ["Could I get a refund, please?","هل يمكنني استرداد المبلغ من فضلك؟","refund = استرداد، replacement = بديل."],
   ["Do you have the receipt?","هل لديك الفاتورة؟","receipt = الفاتورة أو الإيصال."],
   ["Would it be possible to change it?","هل من الممكن استبداله؟","أكثر لباقة من Can I…؟"],
   ["I really appreciate your help.","أقدّر مساعدتك حقاً.",""]],
  pat:{ t:"Could / Would للطلب المهذب", f:"Could I…? Could you…? Would it be possible to…?", ex:[["Could you check this for me?","هل يمكنك أن تتحقق من هذا لأجلي؟"],["Could I speak to the manager?","هل يمكنني التحدث إلى المدير؟"],["Would it be possible to get a refund?","هل من الممكن استرداد المبلغ؟"]],
        tip:"الشكوى المهذبة: اعتذر أولاً، اشرح المشكلة بهدوء، ثم اطلب حلاً محدداً. هذه الصيغة تنجح في أي بلد." },
  rp:[
   ["How can I help you?","I'm sorry to bother you, but this doesn't work.","I'm going to the gym.","Yes, I'm free on Saturday."],
   ["Do you have the receipt?","Yes, here it is.","No, I usually walk.","I'd love to!"],
   ["We can replace it today.","That would be great. Thank you.","I bought it yesterday not.","See you on Saturday."]],
  sp:{ q:"منتج اشتريته لا يعمل. اشرح المشكلة بأدب واطلب حلاً.", model:"I'm sorry to bother you, but I bought this headset last week and it doesn't work. Could I get a refund, please? I have the receipt.", frame:["I'm sorry to bother you, but …","It doesn't work / It's broken.","Could I get a refund / replacement?"] } },

/* ---------------- B2 ---------------- */
{ id:'interview', st:'B2', ic:'🎓', en:'Study & work interviews', ar:'مقابلات الدراسة والعمل', goal:'تقدّم نفسك ونقاط قوتك بوضوح في مقابلة.', tp:['tense'],
  dlg:[
   ["Thank you for coming. Could you tell me a little about yourself?","شكراً لحضورك. هل تحدثني قليلاً عن نفسك؟"],
   ["Certainly. I'm a final-year engineering student, and I've been working on a robotics project for the last year.","بالتأكيد. أنا طالب هندسة في السنة الأخيرة، وأعمل على مشروع روبوتات منذ سنة."],
   ["What would you say is your greatest strength?","ما أكبر نقطة قوة لديك برأيك؟"],
   ["I'd say it's my ability to stay calm under pressure. For instance, I led our team through a tight deadline.","أقول إنها قدرتي على الهدوء تحت الضغط. مثلاً قدت فريقنا خلال موعد نهائي ضيق."],
   ["And a weakness?","ونقطة ضعف؟"],
   ["I sometimes spend too long perfecting details, but I'm learning to prioritise.","أحياناً أقضي وقتاً طويلاً في إتقان التفاصيل، لكنني أتعلم ترتيب الأولويات."],
   ["Where do you see yourself in five years?","أين ترى نفسك بعد خمس سنوات؟"],
   ["I hope to be working as an engineer and developing my own projects.","آمل أن أعمل مهندساً وأطوّر مشاريعي الخاصة."]],
  ph:[
   ["I've been working on it for a year.","أعمل عليه منذ سنة.","have been + ing للاستمرار حتى الآن."],
   ["I'd say my main strength is teamwork.","أقول إن نقطة قوتي الرئيسية هي العمل الجماعي.",""],
   ["For instance, I led a team of five.","مثلاً، قدت فريقاً من خمسة.","For instance أكثر رسمية من For example."],
   ["I'm keen to develop my skills.","أنا متحمس لتطوير مهاراتي.","keen to = متحمس لـ."],
   ["I work well under pressure.","أعمل جيداً تحت الضغط.",""],
   ["I hope to be working as an engineer.","آمل أن أعمل مهندساً.","I hope to be + ing: خطة مستقبلية."]],
  pat:{ t:"المضارع التام للخبرة", f:"have / has + p.p. (خبرة) — have been + ing (استمرار حتى الآن)", ex:[["I've worked in sales for three years.","عملت في المبيعات ثلاث سنوات."],["I've been studying English since 2020.","أدرس الإنجليزية منذ 2020."],["I have never managed a team.","لم أدِر فريقاً من قبل."]],
        tip:"للمدة حتى الآن استخدم [[since + نقطة زمنية]] أو [[for + مدة]]. في المقابلات ابدأ بالخبرة ثم ادعمها بمثال محدد: موقف، مهمة، فعل، نتيجة (STAR)." },
  rp:[
   ["Tell me about yourself.","I'm a final-year student and I've been working on a robotics project.","I'm a final-year student, and I am going to the cinema yesterday.","My name is a student."],
   ["What is your greatest strength?","I'd say it's my ability to stay calm under pressure.","I am strongest man in the team of five.","I can't to work with pressure."],
   ["Where do you see yourself in five years?","I hope to be working as an engineer.","I hoping to work yesterday.","In five years ago."]],
  sp:{ q:"في 45 ثانية: قدّم نفسك لمقابلة جامعة أو عمل.", model:"Thank you for having me. I'm a final-year student and I've been studying engineering for four years. My main strength is working under pressure. For instance, I led a team through a tight deadline. In five years, I hope to be working as an engineer.", frame:["I'm … and I've been … for …","My main strength is … For instance, …","In five years, I hope to be …"] } },

{ id:'discuss', st:'B2', ic:'🏛️', en:'Academic discussion', ar:'نقاش أكاديمي', goal:'تعرض الحجج وتوازن بينها بأسلوب أكاديمي.', tp:['link'],
  dlg:[
   ["Today's question: should universities make online learning compulsory?","سؤال اليوم: هل ينبغي أن تجعل الجامعات التعلّم عبر الإنترنت إلزامياً؟"],
   ["On the one hand, it gives students flexibility. On the other hand, it can reduce interaction.","من ناحية يمنح الطلاب مرونة. ومن ناحية أخرى قد يقلل التفاعل."],
   ["Interesting. Can you support that with evidence?","مثير للاهتمام. هل تستطيع دعم ذلك بدليل؟"],
   ["Research suggests that students in face-to-face classes participate more.","تشير الأبحاث إلى أن طلاب الصفوف الحضورية يشاركون أكثر."],
   ["But isn't it also true that online courses are more accessible?","لكن أليس صحيحاً أيضاً أن الدورات الإلكترونية أسهل وصولاً؟"],
   ["That's a fair point. It depends on the subject and the student.","هذه نقطة وجيهة. الأمر يعتمد على المادة والطالب."],
   ["So what is your overall conclusion?","إذن ما استنتاجك العام؟"],
   ["Overall, I'd argue that a blended approach is the most effective.","إجمالاً، أرى أن النهج المدمج هو الأكثر فاعلية."]],
  ph:[
   ["On the one hand, it saves time.","من ناحية، هذا يوفّر الوقت.","On the one hand… on the other hand…"],
   ["On the other hand, it can be isolating.","من ناحية أخرى، قد يكون معزِلاً.",""],
   ["Research suggests that it works.","تشير الأبحاث إلى أنه ينجح.","suggests أدق أكاديمياً من proves."],
   ["It depends on the situation.","الأمر يعتمد على الموقف.","It depends on + اسم."],
   ["That's a fair point.","هذه نقطة وجيهة.","للاعتراف بحجة الطرف الآخر قبل الرد."],
   ["Overall, I'd argue that it helps.","إجمالاً، أرى أنه مفيد.","I'd argue that = أرى وأحاجّ بأن."]],
  pat:{ t:"التحفّظ والتوازن (hedging)", f:"may / might / tends to / research suggests — On the one hand… On the other hand…", ex:[["This may lead to better results.","قد يؤدي هذا إلى نتائج أفضل."],["Young people tend to use social media more.","يميل الشباب إلى استخدام وسائل التواصل أكثر."],["It could be argued that costs are too high.","يمكن القول إن التكاليف مرتفعة جداً."]],
        tip:"الأسلوب الأكاديمي نادراً ما يقول [[always]] و[[never]]. يستخدم [[may, tends to, research suggests]]. هذا يرفع درجتك في IELTS Writing وTOEFL Academic Discussion." },
  rp:[
   ["Should university education be free?","On the one hand, it would increase access. On the other hand, it is expensive.","On the one hand, I'm a student in university.","It is always free, never any problem."],
   ["Can you support your opinion with evidence?","Research suggests that it improves results.","I'm having a evidence yesterday.","Yes, I'm going to the library."],
   ["So what is your conclusion?","Overall, I'd argue that both options have value.","Overall, I'm from Damascus.","In conclusion, at first I was nervous."]],
  sp:{ q:"في 45 ثانية: هل فوائد التقنية في التعليم أكبر من سلبياتها؟", model:"On the one hand, technology gives students access to more resources. Research suggests that it can also improve motivation. On the other hand, it can be distracting. Overall, I'd argue that the benefits outweigh the drawbacks if it is used carefully.", frame:["On the one hand, … On the other hand, …","Research suggests that …","Overall, I'd argue that …"] } },

{ id:'hypo', st:'B2', ic:'🔮', en:"If I were you…", ar:'افتراضات ونصائح', goal:'تنصح وتتخيل مواقف وتعبّر عن أمنياتك.', tp:['cond','wish'],
  dlg:[
   ["I got two job offers. One pays more, the other is closer to home.","جاءتني عرضا عمل. أحدهما براتب أعلى والآخر أقرب إلى البيت."],
   ["If I were you, I'd take the closer one.","لو كنت مكانك لأخذت الأقرب."],
   ["Really? Why?","حقاً؟ لماذا؟"],
   ["If you lived nearby, you'd save two hours every day.","لو سكنت قريباً لوفّرت ساعتين كل يوم."],
   ["True, but I wish I earned more.","صحيح، لكني أتمنى لو كان راتبي أعلى."],
   ["If I had your choice, I'd think about the long term.","لو كان خيارك عندي لفكرت على المدى البعيد."],
   ["What would you do if the pay were the same?","ماذا كنت ستفعل لو كان الراتب نفسه؟"],
   ["I'd choose the closer one without hesitation.","كنت سأختار الأقرب بلا تردد."]],
  ph:[
   ["If I were you, I'd take the job.","لو كنت مكانك لقبلت الوظيفة.","نقول If I were you حتى مع I."],
   ["If I had more time, I would travel.","لو كان عندي وقت أكثر لسافرت.","if + ماضي بسيط، would + فعل."],
   ["I wish I could speak English fluently.","أتمنى لو أستطيع التحدث بالإنجليزية بطلاقة.","wish + ماضي لأمنية في الحاضر."],
   ["What would you do if you won the lottery?","ماذا كنت ستفعل لو ربحت اليانصيب؟",""],
   ["I'd rather stay at home tonight.","أفضّل البقاء في البيت الليلة.","would rather + فعل أصلي."],
   ["You should think about it carefully.","ينبغي أن تفكر بالأمر بعناية.","should للنصيحة."]],
  pat:{ t:"الشرط الثاني و wish", f:"If + past simple, would + infinitive — I wish + past simple", ex:[["If I won the lottery, I would buy a house.","لو ربحت اليانصيب لاشتريت بيتاً."],["If she were here, she would help us.","لو كانت هنا لساعدتنا."],["I wish I lived near the sea.","أتمنى لو أسكن قرب البحر."]],
        tip:"الشرط الثاني يتحدث عن أشياء غير حقيقية أو غير محتملة الآن. لا نضع [[would]] بعد [[if]]: [[If I would have]] خطأ شائع." },
  rp:[
   ["Should I accept the offer?","If I were you, I'd accept it.","If I was you, I will to accept.","I accepting it yesterday."],
   ["What would you do if you had a million dollars?","I'd travel around the world.","I will travelled around the world.","I travel if I have it never."],
   ["I wish I had more free time.","Me too. If I had more time, I'd learn the piano.","Me too. If I would have more time, I learn piano.","I'm going to learn the piano yesterday."]],
  sp:{ q:"في 45 ثانية: ماذا ستغيّر في مدينتك لو استطعت تغيير شيء واحد؟", model:"If I could change one thing about my city, I would improve public transport. If there were more buses, people would spend less time in traffic. I wish the city had more green spaces too.", frame:["If I could change …, I would …","If there were …, people would …","I wish …"] } }
];

/* normalise phrases into items and register them for spaced repetition */
T.data.missions.forEach(m=>{
  m.items = m.ph.map((p,i)=>({ id:m.id+'.'+i, en:p[0], ar:p[1], note:p[2]||'', kind:'phrase', group:m.id, st:m.st }));
  T.registerItems(m.items);
});
T.mission = id => T.data.missions.find(m=>m.id===id);
})();
