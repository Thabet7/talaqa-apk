/* Placement test bank. Levels: 1=A1 … 6=C2.
   gv: [level, stem (___ = blank), correct, [3 distractors], topic]  */
(function(){
const D = T.data;

D.topics = {
  be:'فعل الكينونة', aux:'الأفعال المساعدة والأسئلة', pron:'الضمائر والملكية', quant:'الكميات (many / much / any)',
  prep:'حروف الجر', tense:'الأزمنة', comp:'المقارنة والتفضيل', modal:'الأفعال الناقصة (modals)',
  cond:'الجمل الشرطية', pass:'المبني للمجهول', rel:'الجمل الموصولة', report:'الكلام المنقول والأسئلة غير المباشرة',
  ger:'المصدر و (-ing / to)', wish:'التمنّي و wish', link:'أدوات الربط', inv:'القلب (inversion)',
  phr:'الأفعال المركّبة (phrasal verbs)', vocab:'المفردات', coll:'التلازمات اللفظية (collocations)', idiom:'التعابير الاصطلاحية', subj:'صيغة الـ subjunctive'
};

D.gv = [
 // A1
 [1,"She ___ a teacher.","is",["are","am","be"],"be"],
 [1,"I ___ from Syria.","am",["is","are","be"],"be"],
 [1,"___ you like tea?","Do",["Does","Are","Is"],"aux"],
 [1,"There ___ two books on the table.","are",["is","am","be"],"be"],
 [1,"He ___ breakfast at seven every day.","has",["have","having","is have"],"tense"],
 [1,"This is my brother. ___ name is Ali.","His",["Her","He","Him"],"pron"],
 [1,"We ___ football on Fridays.","play",["plays","playing","are play"],"tense"],
 [1,"How ___ apples do you want?","many",["much","any","lot"],"quant"],
 [1,"My birthday is ___ March.","in",["on","at","to"],"prep"],
 [1,"I wear ___ on my feet.","shoes",["hats","gloves","shirts"],"vocab"],
 // A2
 [2,"I ___ to the cinema yesterday.","went",["go","goes","going"],"tense"],
 [2,"My sister is ___ than me.","taller",["tall","more tall","tallest"],"comp"],
 [2,"We are ___ to visit Paris next summer.","going",["go","went","gone"],"tense"],
 [2,"There isn't ___ milk in the fridge.","any",["some","a","many"],"quant"],
 [2,"What ___ you doing at the moment?","are",["do","did","have"],"tense"],
 [2,"You ___ wear a seatbelt. It's the law.","must",["might","would","used"],"modal"],
 [2,"He is the ___ student in our class.","best",["good","better","most good"],"comp"],
 [2,"The film starts ___ 8 p.m.","at",["in","on","by"],"prep"],
 [2,"I can't find my phone. Can I ___ yours, please?","borrow",["lend","bring","rent"],"vocab"],
 [2,"I need to ___ the bus to get to work.","take",["make","do","put"],"coll"],
 // B1
 [3,"I ___ living in Berlin since 2019.","have been",["am","was","will be"],"tense"],
 [3,"If it rains tomorrow, we ___ at home.","will stay",["stay","would stay","stayed"],"cond"],
 [3,"She asked me where ___.","I lived",["did I live","do I live","I do live"],"report"],
 [3,"This house ___ in 1950.","was built",["built","is built","has built"],"pass"],
 [3,"You look tired. You ___ go to bed early tonight.","should",["had","were","did"],"modal"],
 [3,"I'm interested ___ learning Spanish.","in",["on","at","for"],"prep"],
 [3,"He hasn't eaten all day, so he ___ be hungry.","must",["can't","mustn't","needn't"],"modal"],
 [3,"The film was so boring that I ___ asleep.","fell",["felt","fall","fallen"],"vocab"],
 [3,"She's the woman ___ lives next door.","who",["which","whose","whom"],"rel"],
 [3,"Can you ___ me a favour?","do",["make","take","have"],"coll"],
 // B2
 [4,"By the time we arrived, the film ___.","had already started",["already started","has already started","was already starting"],"tense"],
 [4,"If I ___ more time, I would learn another language.","had",["have","would have","will have"],"cond"],
 [4,"He denied ___ the window.","breaking",["to break","break","broke"],"ger"],
 [4,"I wish I ___ so much coffee last night. I can't sleep.","hadn't drunk",["didn't drink","wouldn't drink","haven't drunk"],"wish"],
 [4,"The new law, ___ was passed last month, affects all drivers.","which",["that","what","who"],"rel"],
 [4,"She has got used ___ in a big city.","to living",["to live","living","live"],"ger"],
 [4,"I'd rather you ___ smoke in here.","didn't",["don't","wouldn't","hadn't"],"wish"],
 [4,"Despite ___ hard, he failed the exam.","studying",["he studied","to study","studied"],"link"],
 [4,"The meeting has been ___ until next week.","put off",["put out","put away","put down"],"phr"],
 [4,"The company decided to ___ a new strategy.","adopt",["adapt","adjust","admit"],"vocab"],
 // C1
 [5,"Not only ___ late, but he also forgot the documents.","was he",["he was","did he be","he has been"],"inv"],
 [5,"Had I known about the traffic, I ___ earlier.","would have left",["would leave","had left","will have left"],"cond"],
 [5,"She suggested that he ___ a doctor.","see",["sees","saw","seeing"],"subj"],
 [5,"I'd appreciate ___ if you could keep this confidential.","it",["that","this","them"],"idiom"],
 [5,"The more you practise, ___ you become.","the better",["better","the best","the more better"],"comp"],
 [5,"Rarely ___ such a stunning performance.","have I seen",["I have seen","I saw","did I seen"],"inv"],
 [5,"His argument was so ___ that nobody could refute it.","compelling",["compulsive","compelled","compulsory"],"vocab"],
 [5,"She has a real ___ for languages. She picked up Italian in weeks.","flair",["flare","fleet","flavour"],"vocab"],
 [5,"We need to ___ the gap between rich and poor.","bridge",["cross","join","tie"],"coll"],
 [5,"No sooner had she sat down ___ the phone rang.","than",["when","then","that"],"link"],
 // C2
 [6,"Were it not for her support, the project ___ collapsed.","would have",["will have","had","would"],"cond"],
 [6,"Little ___ he know that the police were already waiting.","did",["does","would","was"],"inv"],
 [6,"The politician's reply was deliberately ___, leaving room for several interpretations.","equivocal",["unequivocal","equitable","vociferous"],"vocab"],
 [6,"He is a man of few words, but his silence speaks ___.","volumes",["volume","a volume","volumed"],"idiom"],
 [6,"The news came as a bolt from the ___.","blue",["storm","sea","clouds"],"idiom"],
 [6,"Hardly ___ the building when the alarm went off.","had she entered",["she had entered","did she enter","she entered"],"inv"],
 [6,"Several measures were introduced to ___ the impact of the recession.","mitigate",["militate","meditate","mediate"],"vocab"],
 [6,"She hesitated to sign, ___ the contract contained several ambiguous clauses.","given that",["in spite of","unless","whereas"],"link"],
 [6,"His ___ rise to power surprised even his closest allies.","meteoric",["meteoritic","metric","metaphoric"],"vocab"],
 [6,"The committee was criticised for its ___ approach to such a serious issue.","cavalier",["cavalry","caviar","cavernous"],"vocab"]
];

/* Reading passages. q: [prompt, options, answerIndex, kind]  kind: 'mcq' | 'tfng' (options fixed) */
const TF = ['True','False','Not Given'];
D.reading = [
 { lvl:2, title:"Maria's Saturday", text:[
   "Maria lives in a small town near the sea. Every Saturday she goes to the market with her mother. They buy fresh fish, vegetables and bread. Maria likes the market because it is noisy and colourful.",
   "After shopping, they have lunch at a café. Maria usually has a pizza and her mother has a salad. In the afternoon, Maria meets her friends at the beach. They swim, play volleyball and talk. She goes home at six o'clock and watches a film with her family."],
   q:[
    ["What do Maria and her mother buy at the market?",["Fish, vegetables and bread","Clothes and shoes","Pizza and salad","Books and films"],0,'mcq'],
    ["Maria's mother has a pizza at the café.",TF,1,'tfng'],
    ["What does Maria do in the afternoon?",["She watches a film","She meets her friends at the beach","She goes to school","She cooks dinner"],1,'mcq']
   ]},
 { lvl:3, title:"Working from home", text:[
   "Since the pandemic, more and more people have started working from home. For many employees, this has brought clear advantages. They save time and money because they no longer need to travel to the office every day, and they can often organise their working hours more flexibly. Some people also say that they feel less stressed and get more done without the interruptions of a busy office.",
   "However, working from home is not perfect for everyone. People who live alone can feel isolated, and those with small children may find it difficult to concentrate. In addition, it is sometimes hard to separate work from private life, so employees may end up working longer hours than before.",
   "Many companies are now trying a middle way. Their staff spend two or three days in the office and the rest of the week at home. Managers say that this 'hybrid' model keeps teams connected while still giving people some freedom."],
   q:[
    ["According to the text, one advantage of working from home is that employees ___.",["can organise their time more flexibly","always earn more money","meet their colleagues more often","work fewer hours than their contract says"],0,'mcq'],
    ["The text says that hybrid work increases company profits.",TF,2,'tfng'],
    ["What is the 'hybrid' model?",["Working only at night","A mix of office days and home days","Working in different countries","Having two jobs at once"],1,'mcq']
   ]},
 { lvl:4, title:"Green spaces in cities", text:[
   "Over the past two decades, urban planners have paid growing attention to the role of green spaces in city life. Parks, community gardens and tree-lined streets are no longer regarded merely as pleasant decorations; research suggests that they contribute measurably to residents' physical and mental health. One study of several European cities reported that people living close to a park had lower levels of stress and were more likely to take regular exercise.",
   "Green spaces also help cities cope with environmental pressures. Vegetation absorbs rainwater, which reduces the risk of flooding, and it cools the surrounding air, which is particularly valuable during heatwaves.",
   "Despite these benefits, the creation of new parks is often controversial. Land in central areas is expensive, and developers argue that housing is more urgently needed. Some critics also point out that the improvement of a neighbourhood can push property prices up, forcing long-term residents to move away, a process sometimes called 'green gentrification'. Planners therefore increasingly stress that new green projects should be designed together with local communities."],
   q:[
    ["What is the main purpose of the passage?",["To prove that parks are too expensive for cities","To compare European and American parks","To discuss the benefits of urban green spaces and the difficulties of creating them","To explain how to design a garden"],2,'mcq'],
    ["The study mentioned in the text found that people who live near parks exercise less.",TF,1,'tfng'],
    ["What does the writer suggest about 'green gentrification'?",["It always lowers property prices","It is only a problem in Europe","Developers are the only people who support it","Improvements can make an area too expensive for the people who already live there"],3,'mcq']
   ]},
 { lvl:5, title:"The attention economy", text:[
   "The notion that human attention is a scarce resource is hardly new, but the rise of digital platforms has given it a commercial urgency. In what economists have dubbed the 'attention economy', the product on offer is frequently free; what the user surrenders, unwittingly or not, is the time and concentration that can subsequently be sold to advertisers. Consequently, the design of many applications is informed less by a desire to serve the user than by the imperative to prolong engagement.",
   "Critics contend that such design exploits well-documented psychological tendencies. Features such as infinite scrolling and variable rewards, where the arrival of a notification is unpredictable, are said to foster compulsive checking, much as a slot machine does. Defenders of the industry reply that users retain the ultimate choice and that people have always been drawn to novelty, whether in newspapers or on television.",
   "What distinguishes the present situation, however, is the precision with which behaviour can be measured and modified. Every pause, swipe and click generates data, enabling platforms to refine their offerings continuously. Whether this amounts to manipulation or merely to effective service is a question on which commentators remain sharply divided, and it is unlikely to be resolved by appeals to consumer freedom alone."],
   q:[
    ["According to the first paragraph, what do users of free platforms give up?",["Their personal passwords","Money for premium features","Their time and concentration","Ownership of their devices"],2,'mcq'],
    ["The writer claims that the question of manipulation has been settled.",TF,1,'tfng'],
    ["Which best describes the writer's attitude to the debate?",["Strongly in favour of the industry","Balanced, but doubtful that simple arguments will settle it","Convinced that regulation is the only solution","Uninterested in the issue"],1,'mcq']
   ]}
];

/* Listening items. sp: [speaker 0/1, text] */
D.listening = [
 { lvl:1, sp:[[0,"Hello, I'd like a coffee and a sandwich, please."],[1,"Sure. That's four pounds fifty."]], q:"How much is the order?", o:["£4.50","£5.40","£14.50","£4.15"], a:0 },
 { lvl:1, sp:[[0,"My name is Tom. I'm twenty-five years old. I live in London with my sister."]], q:"Who does Tom live with?", o:["His sister","His mother","His friend","Nobody"], a:0 },
 { lvl:2, sp:[[0,"What time does the train to Manchester leave?"],[1,"At a quarter past nine, from platform six."]], q:"Which platform does the train leave from?", o:["Platform 9","Platform 6","Platform 15","Platform 16"], a:1 },
 { lvl:2, sp:[[0,"Last weekend I wanted to go hiking, but it rained all day, so I stayed at home and cooked a big dinner for my friends."]], q:"Why did the speaker stay at home?", o:["He was ill","He had to work","Because of the weather","His friends cancelled"], a:2 },
 { lvl:3, sp:[[0,"Have you decided where to go on holiday?"],[1,"Not yet. Spain is cheaper, but Italy has better museums, and my wife loves art."],[0,"So Italy, then?"],[1,"Probably, if we can find a good hotel deal."]], q:"Why will they probably choose Italy?", o:["It is cheaper","The man's wife enjoys art","They have been there before","Friends recommended it"], a:1 },
 { lvl:3, sp:[[0,"Attention, please. The ten-thirty flight to Dubai has been delayed by about forty minutes because of fog. Passengers are asked to wait in the departure lounge. We apologise for the inconvenience."]], q:"What is the reason for the delay?", o:["A technical problem","A strike","Late passengers","Fog"], a:3 },
 { lvl:4, sp:[[0,"Most people assume that memory works like a video recorder, storing exact copies of events. In fact, psychologists have shown that every time we recall something, we partly reconstruct it, which is why our memories can change over time."]], q:"What is the speaker's main point?", o:["Memory is a perfect record of events","Memory is rebuilt a little each time we recall something","Memories never change","Video recordings improve memory"], a:1 },
 { lvl:4, sp:[[0,"I'm thinking of dropping my statistics course. It's far harder than I expected."],[1,"Before you decide, have you talked to the tutor? Last term she ran extra sessions for students who were struggling."],[0,"No, I didn't know that. Maybe I'll email her tonight."]], q:"What does the first speaker decide to do?", o:["Drop the course immediately","Join a study group","Contact the tutor","Change to another tutor"], a:2 },
 { lvl:5, sp:[[0,"Economists often point out that GDP measures the volume of economic activity rather than the wellbeing it produces. A country can record impressive growth while its citizens work longer hours, breathe dirtier air and enjoy less leisure. For this reason, a number of governments now publish wellbeing indicators alongside the traditional figures."]], q:"Why do some governments publish wellbeing indicators?", o:["GDP is calculated incorrectly","Economic growth has stopped","GDP does not capture quality of life","Citizens asked for lower taxes"], a:2 },
 { lvl:5, sp:[[0,"The researchers were careful to stress that their findings, while suggestive, do not establish a causal link. Participants who slept less did perform worse on the memory tasks, but it is possible that both sleep loss and poor performance were driven by a third factor, such as stress."]], q:"What does the speaker imply about the study?", o:["Sleep has no effect on memory","The participants were not honest","The study was too short to be published","The results do not prove that sleep loss causes poor performance"], a:3 }
];

D.writePrompt = { en:"Some people prefer to study alone, while others prefer to study in a group. Which do you prefer, and why? Give reasons and examples from your own experience.", min:25, target:'60–120' };
D.speakPrompt = { en:"Describe a person who has had an important influence on your life. Say who the person is, how you know them, and why they are important to you.", sec:45 };

/* Starting mission by level */
D.startMission = { 1:'hello', 2:'routine', 3:'travel', 4:'interview', 5:'negotiate', 6:'negotiate' };

/* University reference tiers (IELTS Academic overall / TOEFL iBT 1–6 band) */
D.tiers = [
  { id:'found', ar:'برامج تأسيسية وقبول مشروط', ielts:5.5, band:3.5, note:'غالباً مع سنة تأسيسية أو دورة لغة قبل البدء.' },
  { id:'std', ar:'معظم برامج البكالوريوس', ielts:6.5, band:4.5, note:'نطاق شائع: [[IELTS 6.0–6.5]].' },
  { id:'top', ar:'جامعات مرموقة وبرامج تنافسية', ielts:7.0, band:5.0, note:'مثلاً: [[IELTS 7.0–7.5]] أو [[TOEFL ≈ 100/120]] (حسب الجامعة والبرنامج).' }
];
})();
