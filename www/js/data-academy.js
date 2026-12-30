/* Academic bridge content for IELTS / TOEFL preparation */
(function(){
const A = T.data.academy = {};

/* 40 academic words in 4 sets. [word, pos, arabic, definition, example (contains the word)] */
const RAW = [
 ['analyze','v','يحلّل','examine something in detail to understand it','Researchers analyze the data before they publish their results.','analyse'],
 ['approach','n','أسلوب، منهج','a way of dealing with a problem or a subject','A different approach is needed to reduce traffic.'],
 ['assess','v','يقيّم','judge the quality or amount of something','Teachers assess students with exams and projects.'],
 ['assume','v','يفترض','accept that something is true without proof','Many people assume that expensive products are better.'],
 ['benefit','n','فائدة','an advantage or good effect','Regular exercise has a clear benefit for mental health.'],
 ['concept','n','مفهوم','an abstract idea','The concept of time is hard to define.'],
 ['consist','v','يتكوّن من','be made up of (consist of)','The course will consist of lectures and group work.'],
 ['context','n','سياق','the situation in which something happens','You must read the word in context to understand it.'],
 ['data','n','بيانات','facts and numbers collected for study','The data show a rise in average temperatures.'],
 ['define','v','يعرّف','state exactly what something means','Scientists define a species in several different ways.'],
 ['derive','v','يستمد','get something from a source','Many English words derive from Latin.'],
 ['distribute','v','يوزّع','give out or spread among people or places','The government will distribute food to rural areas.'],
 ['economy','n','اقتصاد','the system of money, trade and industry of a country','The economy grew by three percent last year.'],
 ['environment','n','بيئة','the natural world, or the conditions around you','Plastic waste damages the marine environment.'],
 ['establish','v','يؤسّس، يثبت','set up, or show to be true','The university was established in 1920.'],
 ['estimate','v','يقدّر','calculate roughly the size or value of something','Experts estimate that the population will double.'],
 ['evidence','n','دليل','facts that show something is true','There is strong evidence that sleep improves memory.'],
 ['factor','n','عامل','one of the things that influence a result','Cost is an important factor in the decision.'],
 ['function','n','وظيفة','the purpose or job of something','The function of the heart is to pump blood.'],
 ['identify','v','يحدّد، يتعرّف على','recognise and name something','Doctors can identify the disease at an early stage.'],
 ['indicate','v','يشير إلى','show or suggest that something is true','The results indicate that the new method works.'],
 ['individual','n','فرد','a single person, separate from a group','Each individual has different learning needs.'],
 ['interpret','v','يفسّر','explain the meaning of something','Historians interpret old documents in different ways.'],
 ['involve','v','يشمل، يتضمّن','include something as a necessary part','The project will involve hundreds of volunteers.'],
 ['issue','n','قضية، مسألة','an important topic or problem','Climate change is a global issue.'],
 ['legal','adj','قانوني','allowed or required by law','It is not legal to drive without a licence.'],
 ['major','adj','رئيسي، كبير','very important or large','Unemployment is a major problem in the region.'],
 ['method','n','طريقة، منهجية','a particular way of doing something','The researchers used a new method to measure noise.'],
 ['occur','v','يحدث','happen','Most accidents occur close to home.'],
 ['policy','n','سياسة','a plan of action agreed by a government or organization','The new policy aims to reduce carbon emissions.'],
 ['principle','n','مبدأ','a basic rule or belief','Equal access to education is a basic principle.'],
 ['process','n','عملية','a series of actions that lead to a result','Learning a language is a slow process.'],
 ['require','v','يتطلّب','need, or make something necessary','Most universities require a high score in English.'],
 ['research','n','بحث','careful study to discover new facts','Recent research suggests that bilingual children focus better.'],
 ['respond','v','يستجيب','react to something','Governments must respond quickly to emergencies.'],
 ['significant','adj','مهم، ملحوظ','large or important enough to notice','There was a significant increase in sales.'],
 ['similar','adj','مشابه','alike but not identical','The two cities face similar problems.'],
 ['source','n','مصدر','a place or person that provides something','Always check the source of your information.'],
 ['structure','n','بنية، هيكل','the way parts are arranged to make a whole','The structure of the essay should be clear.'],
 ['vary','v','يختلف، يتفاوت','be different in different situations','Prices vary from one shop to another.']
];
A.words = RAW.map((r,i)=>({ id:'w.'+r[0], en:r[0], alt:r[5]||'', pos:r[1], ar:r[2], def:r[3], ex:r[4], kind:'word', group:'w'+(Math.floor(i/10)+1), set:Math.floor(i/10),
  note:'' }));
A.words.forEach(w=>{ w.note = 'التعريف: [['+w.def+']]\nمثال: [['+w.ex+']]'; });
T.registerItems(A.words);
A.setNames = ['المجموعة 1: التحليل والمنهج','المجموعة 2: العلاقات والأسباب','المجموعة 3: الأفكار والقضايا','المجموعة 4: البحث والبنية'];

/* Reading passages. q: {t:'tfng'|'mcq'|'fill', q, o?, a} ; for fill: a = [accepted answers] */
const TF=['True','False','Not Given'];
A.reading = [
 { id:'r1', title:'The four-day working week', min:15, text:[
  "In recent years, a growing number of companies have experimented with a four-day working week, in which employees work for four days but are paid for five. The idea is not entirely new: the pioneers of the early twentieth-century labour movement argued that shorter hours would benefit both workers and employers. What has changed is the amount of evidence available.",
  "One of the largest trials to date took place in the United Kingdom in 2022, involving around sixty organisations and some three thousand employees. At the end of the six-month period, the great majority of companies chose to continue the arrangement. Staff reported lower levels of burnout, and company revenue remained broadly stable. Resignations fell noticeably during the trial.",
  "Supporters argue that productivity does not depend on the number of hours worked. When time is limited, they say, employees waste less of it on unnecessary meetings and distractions. Critics, however, point out that the results come mostly from small, office-based firms in the service sector. It is far from clear that the same model would work in hospitals, factories or schools, where the work cannot easily be compressed into fewer days.",
  "There are also practical obstacles. Companies that serve customers every day of the week must reorganise their schedules, and some employees report that the four days become more intense and tiring. Nevertheless, the trials have shifted the debate: the question is no longer whether a shorter week is possible, but for whom and under what conditions."],
  q:[
   {t:'tfng',q:'The United Kingdom trial lasted for one year.',o:TF,a:1,why:'النص يقول: six-month period (ستة أشهر).'},
   {t:'tfng',q:'Employees in the trial reported lower levels of burnout.',o:TF,a:0,why:'مذكور صراحة في الفقرة الثانية.'},
   {t:'tfng',q:'Most of the companies in the trial were based in London.',o:TF,a:2,why:'لا يذكر النص مكان الشركات داخل بريطانيا.'},
   {t:'mcq',q:'Why do critics doubt the results of the trials?',o:['The trial was too short to be useful','Most of the firms were small, office-based service companies','Employees refused to take part in the research','The revenue figures were not published'],a:1,why:'الفقرة الثالثة: results come mostly from small, office-based firms in the service sector.'},
   {t:'mcq',q:"Which statement best summarises the writer's conclusion?",o:['A four-day week is a bad idea for every company','The idea has been proved to work in every sector','The debate is now about who can benefit and under what conditions','Employees prefer long hours to short ones'],a:2,why:'الجملة الأخيرة تلخّص النتيجة.'},
   {t:'fill',q:'Companies that serve customers every day must ______ their schedules.',a:['reorganise','reorganize'],why:'الفقرة الرابعة: must reorganise their schedules.'}
  ]},
 { id:'r2', title:'Microplastics in the ocean', min:15, text:[
  "Microplastics, defined as plastic fragments smaller than five millimetres, have been found in environments ranging from the deepest ocean trenches to the snow of remote mountains. Some originate as tiny particles added to cosmetics and cleaning products; many more result from the gradual breakdown of larger items such as bottles, fishing nets and synthetic clothing.",
  "Researchers estimate that washing a single load of synthetic laundry can release hundreds of thousands of fibres into wastewater. Treatment plants capture a large proportion of these, but the remainder reach rivers and eventually the sea. Once there, microplastics are eaten by plankton and small fish, and so enter the food chain.",
  "The consequences for human health remain uncertain. Particles have been detected in drinking water, salt and seafood, and laboratory studies suggest that some plastics can carry harmful chemicals. However, scientists caution that exposure levels in these experiments are often higher than those found in everyday life, and no direct link to specific diseases has yet been established.",
  "Governments have responded in different ways. Several countries have banned microbeads in cosmetics, while others focus on improving waste collection. Environmental groups argue that such measures treat the symptoms rather than the cause, and call for a reduction in the production of single-use plastics. Industry representatives counter that recycling technology, rather than restrictions on production, offers the more realistic solution."],
  q:[
   {t:'mcq',q:'According to the passage, where do most microplastics come from?',o:['Cosmetics and cleaning products','The gradual breakdown of larger plastic items','Drinking-water pipes','Deliberate manufacture of tiny particles'],a:1,why:'many more result from the gradual breakdown of larger items.'},
   {t:'tfng',q:'Some microplastics are added deliberately to cosmetics.',o:TF,a:0,why:'Some originate as tiny particles added to cosmetics.'},
   {t:'tfng',q:'Treatment plants remove all fibres from wastewater.',o:TF,a:1,why:'يلتقطون جزءاً كبيراً فقط؛ الباقي يصل إلى الأنهار والبحر.'},
   {t:'tfng',q:'Microplastics have been found in the stomachs of whales.',o:TF,a:2,why:'لا يذكر النص الحيتان.'},
   {t:'mcq',q:'What do scientists say about the laboratory studies?',o:['They prove that plastics cause disease','They were carried out on too few people','Exposure levels were often higher than in everyday life','They only tested drinking water'],a:2,why:'الفقرة الثالثة: exposure levels … are often higher than those found in everyday life.'},
   {t:'fill',q:'Environmental groups say the measures treat the ______ rather than the cause.',a:['symptoms'],why:'treat the symptoms rather than the cause.'}
  ]}
];

/* Listening lab. sp: [speaker, text] */
A.listening = [
 { id:'l1', title:'Library announcement', sp:[[0,"Good afternoon, everyone. Before you start your research projects, a few reminders about the library. The main reading room is open until midnight during exam weeks, but the computer lab closes at ten. If you want to borrow a laptop, you must book it at least a day in advance, and you can keep it for a maximum of three days. Finally, group study rooms are now bookable online. Please note that a room is released if nobody arrives within fifteen minutes."]],
  q:[{q:'What time does the computer lab close?',o:['At midnight','At ten o\'clock','At nine o\'clock','At six o\'clock'],a:1},
     {q:'How far in advance must students book a laptop?',o:['At least one hour','At least one day','At least three days','One week'],a:1},
     {q:'How long can a laptop be borrowed?',o:['One day','Up to three days','Up to a week','Until the end of term'],a:1},
     {q:'What happens if nobody arrives at a booked study room within fifteen minutes?',o:['The booking is moved to tomorrow','The student pays a fine','The room is given to someone else','The librarian phones the student'],a:2}]},
 { id:'l2', title:'Lecture: urban heat islands', sp:[[0,"Cities are often several degrees warmer than the surrounding countryside, a phenomenon known as the urban heat island effect. There are two main causes. First, materials such as asphalt and concrete absorb heat during the day and release it slowly at night. Second, cities have fewer trees and open water, which normally cool the air through evaporation. The effect is strongest on calm, clear nights. One practical response is to paint roofs white, which reflects sunlight. Another is to plant trees along streets, which provides shade and cooling at the same time. Both approaches cost far less than installing more air conditioning, which itself adds heat to the streets."]],
  q:[{q:'What is the main topic of the lecture?',o:['How to design air conditioning','Why cities are warmer than rural areas','How asphalt is made','Why trees grow slowly in cities'],a:1},
     {q:'According to the speaker, when is the effect strongest?',o:['On windy afternoons','On calm, clear nights','In the early morning','During heavy rain'],a:1},
     {q:'Why do trees help to cool the air?',o:['They absorb asphalt','They create wind','They give shade and cool the air through evaporation','They reflect sunlight upwards'],a:2},
     {q:'Why does the speaker criticise air conditioning?',o:['It is too noisy','It costs less than trees','It adds heat to the streets','It needs white roofs'],a:2}]},
 { id:'l3', title:'Conversation: changing a module', sp:[[0,"Hi Professor Lee, thanks for seeing me. I'd like to change one of my modules."],[1,"Of course. Which one is giving you trouble?"],[0,"Economics. The lectures are fine, but the weekly problem sets take me nearly ten hours."],[1,"That's a lot. Have you thought about joining the tutorial group on Thursdays?"],[0,"I didn't know there was one."],[1,"It's run by a postgraduate student and it's free. Try it for two weeks. If it doesn't help, come back and we'll look at replacing the module with statistics."],[0,"That sounds sensible. Is there a deadline for changing modules?"],[1,"Yes, the end of next Friday. After that you'd need written permission."]],
  q:[{q:"What is the student's main problem?",o:['The lectures are boring','The weekly problem sets take too long','The tutor is unhelpful','The module is too expensive'],a:1},
     {q:'What does the professor suggest first?',o:['Dropping the course','Joining a free tutorial group','Asking for more time','Changing universities'],a:1},
     {q:'Which module could replace economics?',o:['Statistics','History','Physics','Law'],a:0},
     {q:'When is the deadline for changing modules?',o:['This Thursday','The end of next Friday','The end of the month','There is no deadline'],a:1}]}
];

/* Speaking lab */
A.speaking = {
  ielts1:[ {t:'Hometown',q:['Where is your hometown?','What do you like most about it?','Has it changed much in recent years?']},
           {t:'Study or work',q:['Do you work or are you a student?','Why did you choose that subject or job?','What would you like to do in the future?']},
           {t:'Free time',q:['What do you like doing in your free time?','Do you prefer spending time alone or with others?','Has your taste in hobbies changed since childhood?']},
           {t:'Food',q:['What kind of food do you enjoy?','Do you cook at home?','Is traditional food still popular in your country?']},
           {t:'Technology',q:['How often do you use your phone?','What is the most useful app you have?','Do you think people rely on technology too much?']} ],
  ielts2:[ {t:'A skill you would like to learn',say:['what the skill is','why you want to learn it','how you would learn it'],end:'and explain how it would change your life.'},
           {t:'A person who helped you',say:['who the person is','how you know them','what they did'],end:'and explain how you felt about it.'},
           {t:'A place you would like to visit',say:['where it is','how you know about it','what you would do there'],end:'and explain why you want to go.'},
           {t:'A book or film that taught you something',say:['what it was','when you read or watched it','what it was about'],end:'and explain what you learned from it.'},
           {t:'A teacher who influenced you',say:['who the teacher was','what subject they taught','what they were like'],end:'and explain why they were important to you.'} ],
  toefl:[ 'Some people prefer to study in the morning, others at night. When do you study best, and why?',
          'Do you think all students should be required to learn a foreign language? Why or why not?',
          'What kind of neighbourhood would you like to live in when you are older? Explain your choice.',
          'How do you usually spend your weekends, and do you think that is a good way to relax?',
          'Is it better for young people to rent a home or to buy one? Give reasons.',
          'What is the most useful app on your phone, and how does it help you?' ],
  repeat:[ ['The library is open until midnight.','المكتبة مفتوحة حتى منتصف الليل.'],
           ['Could you tell me where the registration office is?','هل يمكنك أن تخبرني أين مكتب التسجيل؟'],
           ['Most students prefer to submit their assignments online.','يفضّل معظم الطلاب تسليم واجباتهم عبر الإنترنت.'],
           ['The professor asked us to read two chapters before the seminar.','طلب الأستاذ أن نقرأ فصلين قبل الندوة.'],
           ['Despite the heavy rain, the field trip went ahead as planned.','رغم المطر الغزير، جرت الرحلة الميدانية كما هو مخطط.'],
           ['Researchers have discovered that sleep plays a crucial role in memory.','اكتشف الباحثون أن للنوم دوراً حاسماً في الذاكرة.'],
           ['If you need an extension, you should speak to your advisor in advance.','إذا احتجت إلى تمديد فعليك التحدث إلى مرشدك مسبقاً.'],
           ['The new policy will affect everyone who lives in student accommodation.','ستؤثر السياسة الجديدة في كل من يسكن في سكن الطلاب.'] ]
};

/* Writing lab */
A.writing = {
  ielts2:[ {type:'Discussion',q:'Some people believe that university education should be free for everyone. Others think students should pay for it. Discuss both views and give your own opinion.'},
           {type:'Advantages and disadvantages',q:'In many countries, people spend less time on face-to-face communication because of technology. Do the advantages of this development outweigh the disadvantages?'},
           {type:'Opinion',q:'Some people think children should start learning a foreign language at primary school. To what extent do you agree or disagree?'},
           {type:'Problem and solution',q:'Many cities suffer from heavy traffic. What are the causes of this problem, and what measures can be taken to reduce it?'},
           {type:'Positive or negative',q:'Working from home is becoming more common. Is this a positive or a negative development?'} ],
  toeflDisc:[ {prof:'Should universities require every student to take at least one course in a subject unrelated to their major?',a:['Kelly','I think they should. Studying different subjects broadens your thinking and helps you discover new interests.'],b:['Paul','I disagree. Students already have limited time, and extra courses can lower their grades in the subjects that matter for their careers.']},
              {prof:'Is it better for cities to invest in public transport or in building more roads?',a:['Maya','Public transport reduces pollution and helps people who do not own a car.'],b:['Omar','Roads are essential because buses cannot reach every neighbourhood and many jobs are far from stations.']},
              {prof:'Should schools give students more freedom to choose what they learn?',a:['Lena','Yes. Motivation is higher when students study topics they care about.'],b:['Sam','No. Without a common curriculum, students may miss essential skills such as maths and writing.']} ],
  toeflEmail:[ 'You ordered a textbook for your course from the university bookstore, but you received the wrong edition. Write an email to the bookstore manager. Describe the problem, explain why it matters, and ask for a solution.',
               'You missed an important lecture because you were ill. Write an email to your professor. Explain what happened, ask how you can catch up, and suggest a time to meet.' ],
  build:[ ['Could you tell me where the registration office is?','هل يمكنك أن تخبرني أين مكتب التسجيل؟'],
          ['I was wondering if I could hand in my essay late.','كنت أتساءل إن كان بإمكاني تسليم مقالي متأخراً.'],
          ['The professor explained why the experiment had failed.','شرح الأستاذ لماذا فشلت التجربة.'],
          ['She asked me whether I had finished the report.','سألتني إن كنت قد أنهيت التقرير.'],
          ['Most of the students are planning to attend the lecture.','معظم الطلاب ينوون حضور المحاضرة.'],
          ['I would like to know when the results will be announced.','أودّ أن أعرف متى ستُعلن النتائج.'],
          ['Nobody told us that the class had been cancelled.','لم يخبرنا أحد أن الحصة أُلغيت.'],
          ['He wanted to find out how much the course would cost.','أراد أن يعرف كم ستكلّف الدورة.'] ],
  linkers:[ {t:'للإضافة',w:['In addition,','Moreover,','Furthermore,','As well as this,']},
            {t:'للتناقض',w:['However,','Nevertheless,','On the other hand,','Whereas …','Although …']},
            {t:'للسبب والنتيجة',w:['Therefore,','As a result,','Consequently,','Due to …','This is because …']},
            {t:'للمثال',w:['For example,','For instance,','such as …','This can be seen in …']},
            {t:'لإبداء الرأي',w:['In my view,','I would argue that …','It seems to me that …','Personally, I believe …']},
            {t:'للخاتمة',w:['In conclusion,','To sum up,','Overall,','All things considered,']} ],
  upgrade:[ ['A lot of people use phones all the time.',['A large number of people rely on smartphones throughout the day.','Lots of peoples uses phones very much.','People are using phones very very much.'],0],
            ['Cars are bad for the city.',['Cars is bad to the city for sure.','Heavy car use has a negative impact on urban air quality.','The cars, they are not good in cities.'],1],
            ['Students get more marks if they study more.',['Students who study more usually achieve higher grades.','Students which studies more is getting more marks.','If student study more, marks are going more.'],0],
            ['Many people think this is good, but I think it is not good.',['Many people think it is good but I am thinking it is not.','Many people consider it beneficial; however, I believe it has serious drawbacks.','Many people think good, I think no good.'],1],
            ['The government should do something about it.',['The government must be doing something for it.','Government should to do something about this.','The government should take action to address this problem.'],2],
            ['Because of that, more people got jobs.',['As a result, employment rates increased.','Because that, more people has jobs.','So that, jobs are increase.'],0] ],
  guide:[ ['مقدمة (3 جمل)','أعد صياغة السؤال بكلماتك، ثم اذكر موقفك أو ما ستناقشه بوضوح.'],
          ['فقرة 1','فكرة رئيسية واحدة + شرح + مثال محدد.'],
          ['فقرة 2','الفكرة الثانية (أو الرأي المقابل) بالترتيب نفسه.'],
          ['خاتمة (2 إلى 3 جمل)','لخّص موقفك بكلمات جديدة. لا تضف أفكاراً جديدة.'] ]
};

/* Exam facts (ETS and IELTS public information, 2026) */
A.exam = {
  rows:[
   ['المدة','حوالي ساعتين و45 دقيقة (الاستماع 30 + القراءة 60 + الكتابة 60 + التحدث 11 إلى 14 دقيقة)','حوالي 90 دقيقة (قراءة 30، استماع 29، كتابة 23، تحدث 8). ETS تنصح بتخصيص ساعتين تقريباً.'],
   ['القراءة','3 نصوص أكاديمية، 40 سؤالاً، 60 دقيقة','متعددة المراحل (تتكيّف مع مستواك): إكمال الكلمات، قراءة من الحياة اليومية، نص أكاديمي'],
   ['الاستماع','4 أقسام، 40 سؤالاً','متعددة المراحل: اختيار رد، محادثة، إعلان، محاضرة أكاديمية'],
   ['الكتابة','المهمة 1: وصف رسم أو عملية (150 كلمة). المهمة 2: مقال (250 كلمة)','بناء جملة، كتابة بريد إلكتروني، كتابة مشاركة في نقاش أكاديمي'],
   ['التحدث','مقابلة وجهاً لوجه مع ممتحن بشري (3 أجزاء)','على الحاسوب: «استمع وكرّر» و«مقابلة» (أسئلة قصيرة تجيب عنها بصوتك)'],
   ['التقدير','0 إلى 9 لكل مهارة، والنتيجة الكلية هي المتوسط','من 1 إلى 6 بخطوات 0.5 مرتبطة بـ CEFR، مع تقدير مقابل من 0 إلى 120 حتى يناير 2028'],
  ],
  conv:[ ['8 إلى 9','6','C2','114+'], ['7.5','5.5','C1','107+'], ['7.0','5','C1','95+'], ['6.5','4.5','B2','86+'], ['6.0','4','B2','72+'], ['5.5','3.5','B1','58+'], ['5.0','2.5','A2','34+'] ]
};
})();
