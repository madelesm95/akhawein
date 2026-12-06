// Ten documented cases from the field. Copy is based on the original
// case posters and the medical reports shown on them; no figures are invented.
export const stories = [
  {
    id: 'moayad',
    name: { ar: 'مؤيد', en: 'Moayad' },
    meta: { ar: '٧ سنوات · غزة', en: '7 years old · Gaza' },
    kind: { ar: 'جراحة ورعاية', en: 'Surgery and care' },
    icon: 'baby',
    poster: { ar: 'story-moayad-ar', en: 'story-moayad-en' },
    headline: { ar: 'أنقذنا يد الطفولة', en: 'We saved a child’s hand' },
    lead: {
      ar: 'طفل في السابعة من عمره، أصابته شظايا في غزة فتركت تشوهات وفقداً في أنسجة يده اليسرى.',
      en: 'A seven-year-old boy injured by shrapnel in Gaza, leaving deformities and lost tissue in his left hand.',
    },
    body: [
      {
        ar: 'وصل مؤيد إلى مصر بإصابة لا تحتمل التأجيل: شظايا أحدثت تشوهات وفقداً في أنسجة اليد اليسرى، وكانت الحركة والاستخدام الطبيعي لليد مهددين.',
        en: 'Moayad reached Egypt with an injury that could not wait: shrapnel had caused deformities and tissue loss in his left hand, putting normal movement and use of the hand at risk.',
      },
      {
        ar: 'تابع فريق الجمعية الملف من أول تقرير طبي، وتكفّل بالعملية الجراحية والرعاية الطبية اللازمة كاملة، حتى اكتمل العلاج وعاد مؤيد إلى بيته مبتسماً.',
        en: 'Our team followed the file from the first medical report and covered the surgery and the full medical care needed, until treatment was complete and Moayad went home smiling.',
      },
    ],
    facts: [
      { icon: 'user', label: { ar: 'العمر', en: 'Age' }, value: { ar: '٧ سنوات', en: '7 years' } },
      { icon: 'map-pin', label: { ar: 'المكان', en: 'Place' }, value: { ar: 'غزة', en: 'Gaza' } },
      { icon: 'activity', label: { ar: 'الإصابة', en: 'Injury' }, value: { ar: 'شظايا وفقدان أنسجة في اليد اليسرى', en: 'Shrapnel and tissue loss in the left hand' } },
      { icon: 'hand-heart', label: { ar: 'ما تكفّلت به الجمعية', en: 'What we covered' }, value: { ar: 'العملية الجراحية والرعاية الطبية كاملة', en: 'Surgery and full medical care' } },
    ],
    outcome: {
      ar: 'عاد مؤيد إلى حياته اليومية مبتسماً، بعد أن أصبحت يده قادرة على الحركة من جديد.',
      en: 'Moayad returned to his daily life with a smile, his hand able to move again.',
    },
  },
  {
    id: 'saber',
    name: { ar: 'صابر', en: 'Saber' },
    meta: { ar: 'من غزة · إصابة في الساق', en: 'From Gaza · leg injury' },
    kind: { ar: 'جراحة عظام وأعصاب', en: 'Orthopaedic and nerve surgery' },
    icon: 'stethoscope',
    poster: { ar: 'story-saber-ar', en: 'story-saber-en' },
    headline: { ar: 'أنقذنا ساق صابر', en: 'We saved Saber’s leg' },
    lead: {
      ar: 'كسر مفتّت في الساق اليسرى مع تلف في الأعصاب، نتيجة إصابة في غزة.',
      en: 'A comminuted fracture of the left leg with nerve damage, caused by an injury in Gaza.',
    },
    body: [
      {
        ar: 'كان الكسر المفتّت في الساق اليسرى مصحوباً بتلف في الأعصاب، ما جعل خطر فقدان الساق قريباً. احتاج الأمر تدخلاً جراحياً عاجلاً ثم علاجاً طويلاً.',
        en: 'The shattered left leg came with nerve damage, bringing the risk of losing the leg close. It needed urgent surgery, then a long course of treatment.',
      },
      {
        ar: 'تكفّلت الجمعية بالعملية الجراحية وتركيب الألواح المعدنية والعلاج اللازم. تجاوزت تكلفة الرحلة ٣٧٬٠٠٠ جنيه، وبدأت الساق تستعيد وظيفتها.',
        en: 'We covered the surgery, the metal plates and the treatment required. The cost passed EGP 37,000, and the leg began to regain its function.',
      },
    ],
    facts: [
      { icon: 'map-pin', label: { ar: 'المكان', en: 'Place' }, value: { ar: 'غزة', en: 'Gaza' } },
      { icon: 'activity', label: { ar: 'الإصابة', en: 'Injury' }, value: { ar: 'كسر مفتّت وتلف أعصاب في الساق اليسرى', en: 'Comminuted fracture and nerve damage in the left leg' } },
      { icon: 'stethoscope', label: { ar: 'التدخل', en: 'Treatment' }, value: { ar: 'جراحة عاجلة وتركيب ألواح معدنية', en: 'Urgent surgery and metal plates' } },
      { icon: 'hand-coins', label: { ar: 'التكلفة', en: 'Cost' }, value: { ar: 'أكثر من ٣٧٬٠٠٠ جنيه', en: 'More than EGP 37,000' } },
    ],
    outcome: {
      ar: 'بدأت رحلة الشفاء، والساق تستعيد وظيفتها تدريجياً تحت المتابعة.',
      en: 'The recovery began, with the leg gradually regaining function under follow-up.',
    },
  },
  {
    id: 'gehan',
    name: { ar: 'جيهان', en: 'Gehan' },
    meta: { ar: '٣٣ عاماً', en: '33 years old' },
    kind: { ar: 'جراحة وجه وفك', en: 'Facial and jaw surgery' },
    icon: 'heart-handshake',
    poster: { ar: 'story-gehan-ar', en: 'story-gehan-en' },
    headline: { ar: 'أعدنا رسم البسمة', en: 'We redrew the smile' },
    lead: {
      ar: 'كسر مفتّت في عظمة الوجنة والفك العلوي، استدعى تدخلاً جراحياً عاجلاً لترميم الوجه.',
      en: 'A comminuted fracture of the cheekbone and upper jaw that required urgent surgery to restore her face.',
    },
    body: [
      {
        ar: 'تعرّضت جيهان لكسر مفتّت في عظمة الوجنة والفك العلوي. لم تكن الإصابة شكلية فقط؛ كانت تهدد وظائف الوجه وتحتاج تدخلاً عاجلاً.',
        en: 'Gehan suffered a comminuted fracture of the cheekbone and upper jaw. The injury was not only cosmetic; it threatened the function of her face and needed urgent intervention.',
      },
      {
        ar: 'تكفّلت الجمعية بالعملية الجراحية ورفع العظام وتثبيتها، بتكلفة ٢٠٬٠٠٠ جنيه. نجحت العملية، وعادت جيهان إلى حياتها الطبيعية.',
        en: 'We covered the surgery, the lifting and fixation of the bones, at a cost of EGP 20,000. The operation succeeded and Gehan returned to her normal life.',
      },
    ],
    facts: [
      { icon: 'user', label: { ar: 'العمر', en: 'Age' }, value: { ar: '٣٣ عاماً', en: '33 years' } },
      { icon: 'activity', label: { ar: 'الإصابة', en: 'Injury' }, value: { ar: 'كسر مفتّت في الوجنة والفك العلوي', en: 'Comminuted fracture of the cheekbone and upper jaw' } },
      { icon: 'stethoscope', label: { ar: 'التدخل', en: 'Treatment' }, value: { ar: 'جراحة ترميم ورفع وتثبيت العظام', en: 'Reconstructive surgery and bone fixation' } },
      { icon: 'hand-coins', label: { ar: 'التكلفة', en: 'Cost' }, value: { ar: '٢٠٬٠٠٠ جنيه', en: 'EGP 20,000' } },
    ],
    outcome: {
      ar: 'نجحت العملية وعادت جيهان إلى حياتها الطبيعية.',
      en: 'The operation succeeded and Gehan returned to her normal life.',
    },
  },
  {
    id: 'tamara',
    name: { ar: 'تمارا', en: 'Tamara' },
    meta: { ar: 'طفلة من غزة', en: 'A child from Gaza' },
    kind: { ar: 'تأهيل وحركة', en: 'Rehabilitation and mobility' },
    icon: 'accessibility',
    poster: { ar: 'story-tamara-ar', en: 'story-tamara-en' },
    headline: { ar: 'خطوة بعد خطوة', en: 'Step by step' },
    lead: {
      ar: 'ظروف صحية صعبة حرمت تمارا من الحركة، واحتاجت كرسياً متحركاً وجلسات علاج طبيعي.',
      en: 'Difficult health conditions had taken away Tamara’s mobility; she needed a wheelchair and physiotherapy sessions.',
    },
    body: [
      {
        ar: 'وصلت تمارا من غزة وهي تعاني ظروفاً صحية تحتاج إلى كرسي متحرك وجلسات علاج طبيعي منتظمة، وإلى متابعة تصون ما تبقى من قدرة على الحركة.',
        en: 'Tamara arrived from Gaza with health conditions that required a wheelchair, regular physiotherapy and follow-up to protect the mobility she had left.',
      },
      {
        ar: 'تكفّلت الجمعية بتوفير الكرسي المتحرك وجلسات التأهيل اللازمة، لتستعيد تمارا قدرتها على الحركة وتكمل حياتها.',
        en: 'We provided the wheelchair and the rehabilitation sessions she needed, so Tamara could regain her ability to move and carry on with her life.',
      },
    ],
    facts: [
      { icon: 'map-pin', label: { ar: 'المكان', en: 'Place' }, value: { ar: 'غزة', en: 'Gaza' } },
      { icon: 'accessibility', label: { ar: 'الاحتياج', en: 'Need' }, value: { ar: 'كرسي متحرك وجلسات تأهيل', en: 'A wheelchair and rehabilitation sessions' } },
      { icon: 'hand-heart', label: { ar: 'ما تكفّلت به الجمعية', en: 'What we covered' }, value: { ar: 'الكرسي المتحرك والجلسات اللازمة', en: 'The wheelchair and the sessions needed' } },
      { icon: 'sprout', label: { ar: 'النتيجة', en: 'Result' }, value: { ar: 'استعادة الحركة تدريجياً', en: 'Mobility regained step by step' } },
    ],
    outcome: {
      ar: 'عادت تمارا تتحرك وتكمل حياتها، بعد أن استعادت جزءاً من استقلالها.',
      en: 'Tamara is moving and carrying on with her life again, having regained part of her independence.',
    },
  },
  {
    id: 'sanaa',
    name: { ar: 'سناء', en: 'Sanaa' },
    meta: { ar: 'لاجئة فلسطينية في مصر', en: 'Palestinian refugee in Egypt' },
    kind: { ar: 'رعاية صحية شاملة', en: 'Comprehensive healthcare' },
    icon: 'shield-check',
    poster: { ar: 'story-sanaa-ar', en: 'story-sanaa-en' },
    headline: { ar: 'استعادة الأمان', en: 'Safety, restored' },
    lead: {
      ar: 'لاجئة فلسطينية في مصر، عانت مشاكل حادة في القفص الصدري، واحتاجت رعاية صحية شاملة.',
      en: 'A Palestinian refugee in Egypt who suffered acute chest problems and needed comprehensive healthcare.',
    },
    body: [
      {
        ar: 'لم تكن معاناة سناء مجرد ألم عابر؛ كانت مشاكل حادة في القفص الصدري تحتاج تشخيصاً ومتابعة وتدخلات طبية متتابعة.',
        en: 'Sanaa’s suffering was not passing pain; acute problems in her ribcage needed diagnosis, follow-up and a series of medical interventions.',
      },
      {
        ar: 'تكفّلت الجمعية بتقديم الرعاية الصحية الشاملة والتدخلات الطبية اللازمة، حتى تجاوزت محنتها واستعادت استقرارها الصحي.',
        en: 'We provided comprehensive healthcare and the medical interventions she needed, until she came through her ordeal and regained her health stability.',
      },
    ],
    facts: [
      { icon: 'map-pin', label: { ar: 'المكان', en: 'Place' }, value: { ar: 'مصر · لاجئة فلسطينية', en: 'Egypt · Palestinian refugee' } },
      { icon: 'activity', label: { ar: 'الحالة', en: 'Condition' }, value: { ar: 'مشاكل حادة في القفص الصدري', en: 'Acute problems in the ribcage' } },
      { icon: 'stethoscope', label: { ar: 'الرعاية', en: 'Care' }, value: { ar: 'رعاية صحية شاملة وتدخلات طبية', en: 'Comprehensive healthcare and medical interventions' } },
      { icon: 'circle-check', label: { ar: 'النتيجة', en: 'Result' }, value: { ar: 'استقرار صحي', en: 'Health stability' } },
    ],
    outcome: {
      ar: 'تجاوزت سناء محنتها واستعادت استقرارها الصحي.',
      en: 'Sanaa came through her ordeal and regained her health stability.',
    },
  },
  {
    id: 'islam',
    name: { ar: 'إسلام', en: 'Islam' },
    meta: { ar: 'من غزة · إصابة بالفقرات الصدرية', en: 'From Gaza · thoracic spine injury' },
    kind: { ar: 'علاج طبيعي وليزر', en: 'Physiotherapy & laser care' },
    icon: 'activity',
    poster: { ar: 'story-islam-ar', en: 'story-islam-en' },
    headline: { ar: 'رحلة علاج إسلام', en: 'Islam’s Treatment Journey' },
    lead: {
      ar: 'تعرّضت إسلام، من غزة، لإصابة بالفقرات الصدرية إثر حادث انفجار، أدّت إلى انزلاق غضروفي وكسر بالفقرة الصدرية وآثار حروق في الساق والقدم.',
      en: 'Islam, from Gaza, suffered a thoracic spine injury following an explosion, resulting in a herniated disc, a thoracic vertebra fracture, and burn scars on her leg and foot.',
    },
    body: [
      {
        ar: 'وصلت إسلام بإصابة بالغة في الفقرات الصدرية نتيجة حادث انفجار، نتج عنها انزلاق غضروفي وكسر بالفقرة الصدرية، إلى جانب آثار حروق في الساق والقدم.',
        en: 'Islam arrived with a severe thoracic spine injury from an explosion, causing a herniated disc and a thoracic vertebra fracture alongside burn scars on her leg and foot.',
      },
      {
        ar: 'تكفّلت جمعية أخوين الخيرية بدعم رحلة علاجها لعدد ١٠ جلسات طبية شاملة العلاج الطبيعي والليزر والأدوية والكريمات اللازمة، بتكلفة ٣٬٣٠٠ جنيه للجلسة الواحدة، وبإجمالي ٣٣٬٠٠٠ جنيه.',
        en: 'Akhawein Charity Association sponsored her treatment journey for 10 medical sessions—including physical therapy, laser treatment, medications, and required creams—at 3,300 EGP per session, totaling 33,000 EGP.',
      },
    ],
    facts: [
      { icon: 'map-pin', label: { ar: 'المكان', en: 'Place' }, value: { ar: 'غزة', en: 'Gaza' } },
      { icon: 'activity', label: { ar: 'الإصابة', en: 'Injury' }, value: { ar: 'انزلاق غضروفي وكسر بالفقرة الصدرية وآثار حروق', en: 'Herniated disc, thoracic vertebra fracture & burn scars' } },
      { icon: 'stethoscope', label: { ar: 'العلاج', en: 'Treatment' }, value: { ar: '١٠ جلسات علاج طبيعي وليزر وأدوية وكريمات', en: '10 sessions of physiotherapy, laser, medications & creams' } },
      { icon: 'hand-coins', label: { ar: 'التكلفة', en: 'Cost' }, value: { ar: '٣٣٬٠٠٠ جنيه (٣٬٣٠٠ جنيه للجلسة)', en: 'EGP 33,000 (EGP 3,300 per session)' } },
    ],
    outcome: {
      ar: 'تمت تغطية رحلة العلاج كاملة لعدد ١٠ جلسات طبية والأدوية والكريمات اللازمة.',
      en: 'All 10 medical sessions, medications, and required creams were covered in full.',
    },
  },
  {
    id: 'saba',
    name: { ar: 'صبا', en: 'Saba' },
    meta: { ar: 'طفلة من غزة', en: 'A child from Gaza' },
    kind: { ar: 'رعاية وعلاج طبي', en: 'Medical care & sessions' },
    icon: 'baby',
    poster: { ar: 'story-saba-ar', en: 'story-saba-en' },
    headline: { ar: 'رحلة علاج صبا', en: 'Saba’s Treatment Journey' },
    lead: {
      ar: 'تعرّضت الطفلة صبا، من غزة، لإصابات متعددة في الجسم جراء قصف، نتج عنها انزلاق بين الفقرات العنقية الأولى والثانية.',
      en: 'Young Saba, from Gaza, suffered multiple injuries across her body due to shelling, resulting in a herniated disc between the first and second cervical vertebrae.',
    },
    body: [
      {
        ar: 'أصيبت الطفلة صبا بجروح وإصابات متعددة في الجسم إثر قصف في غزة، ما سبّب لها انزلاقاً بين الفقرات العنقية الأولى والثانية وتطلّب متابعة طبية دقيقة.',
        en: 'Young Saba sustained multiple injuries across her body due to shelling in Gaza, resulting in a herniated disc between the first and second cervical vertebrae that required close medical care.',
      },
      {
        ar: 'تكفّلت جمعية أخوين الخيرية بكامل رحلة علاجها، والتي شملت ١٠ جلسات طبية بالحقن والكريمات ومستلزمات الجلسة ومساهمة الانتقالات، بتكلفة ٢٬٢٤٠ جنيهاً للجلسة الواحدة، وبإجمالي ٢٢٬٤٠٠ جنيه.',
        en: 'Akhawein Charity Association sponsored her full treatment journey, covering 10 medical sessions of injections and creams, session supplies, and a transportation contribution at 2,240 EGP per session, totaling 22,400 EGP.',
      },
    ],
    facts: [
      { icon: 'map-pin', label: { ar: 'المكان', en: 'Place' }, value: { ar: 'غزة', en: 'Gaza' } },
      { icon: 'activity', label: { ar: 'الإصابة', en: 'Injury' }, value: { ar: 'انزلاق بين الفقرات العنقية الأولى والثانية وإصابات متعددة', en: 'Cervical disc herniation (C1–C2) & multiple injuries' } },
      { icon: 'stethoscope', label: { ar: 'العلاج', en: 'Treatment' }, value: { ar: '١٠ جلسات بالحقن والكريمات والمستلزمات والانتقالات', en: '10 sessions of injections, creams, supplies & transport' } },
      { icon: 'hand-coins', label: { ar: 'التكلفة', en: 'Cost' }, value: { ar: '٢٢٬٤٠٠ جنيه (٢٬٢٤٠ جنيهاً للجلسة)', en: 'EGP 22,400 (EGP 2,240 per session)' } },
    ],
    outcome: {
      ar: 'تكفّلت الجمعية بكامل رحلة العلاج ومستلزمات الجلسات ومساهمة الانتقالات.',
      en: 'Her full treatment journey, medical supplies, and transportation were covered.',
    },
  },
  {
    id: 'qamar',
    name: { ar: 'قمر', en: 'Qamar' },
    meta: { ar: 'من غزة · إصابة في الساعد', en: 'From Gaza · forearm injury' },
    kind: { ar: 'جراحة عظام وترقيع وليزر', en: 'Orthopaedic surgery, grafting & laser' },
    icon: 'stethoscope',
    poster: { ar: 'story-qamar-ar', en: 'story-qamar-en' },
    headline: { ar: 'رحلة علاج قمر', en: 'Qamar’s Treatment Journey' },
    lead: {
      ar: 'تعرّضت قمر، من غزة، لكسور مفتوحة في عظمتي الساعد الأيمن مع فقدان في الجلد والأنسجة، استدعت جراحة وتثبيتاً وترقيعاً عظمياً وجلدياً وعلاجاً لآثار الحروق.',
      en: 'Qamar, from Gaza, suffered open fractures in both bones of her right forearm along with skin and tissue loss, requiring bone fixation surgery, bone and skin grafting, and laser treatment for burn scars.',
    },
    body: [
      {
        ar: 'عانت قمر من كسور مفتوحة في عظمتي الساعد الأيمن مصحوبة بفقدان في الجلد والأنسجة، ما استدعى تدخلاً جراحياً لتثبيت العظام بشرائح ومسامير وإجراء ترقيع عظمي وجلدي.',
        en: 'Qamar suffered open fractures in both bones of her right forearm with skin and tissue loss, requiring surgical bone fixation with plates and screws as well as bone and skin grafting.',
      },
      {
        ar: 'كما تلقّت علاجاً لآثار الحروق بالليزر والكريمات الطبية، وبلغ إجمالي المبلغ المدفوع لعلاجها ٢٩٬٢٨٠ جنيهاً.',
        en: 'She also received treatment for burn scars using laser therapy and medical creams, with the total amount paid for her treatment reaching 29,280 EGP.',
      },
    ],
    facts: [
      { icon: 'map-pin', label: { ar: 'المكان', en: 'Place' }, value: { ar: 'غزة', en: 'Gaza' } },
      { icon: 'activity', label: { ar: 'الإصابة', en: 'Injury' }, value: { ar: 'كسور مفتوحة بالساعد الأيمن وفقدان جلد وأنسجة', en: 'Open right forearm fractures with skin & tissue loss' } },
      { icon: 'stethoscope', label: { ar: 'التدخل', en: 'Treatment' }, value: { ar: 'تثبيت بشرائح ومسامير وترقيع عظمي وجلدي وعلاج بالليزر', en: 'Plates & screws fixation, bone & skin grafting, and laser therapy' } },
      { icon: 'hand-coins', label: { ar: 'التكلفة', en: 'Cost' }, value: { ar: '٢٩٬٢٨٠ جنيهاً', en: 'EGP 29,280' } },
    ],
    outcome: {
      ar: 'اكتملت الجراحة والترقيع العظمي والجلدي ومتابعة علاج آثار الحروق بالليزر.',
      en: 'Surgical fixation, bone and skin grafting, and laser burn-scar care were completed.',
    },
  },
  {
    id: 'ayman',
    name: { ar: 'أيمن', en: 'Ayman' },
    meta: { ar: 'من غزة · إصابة في الكتف واليد', en: 'From Gaza · shoulder & hand injury' },
    kind: { ar: 'تأهيل وعلاج طبيعي', en: 'Rehabilitation & physiotherapy' },
    icon: 'accessibility',
    poster: { ar: 'story-ayman-ar', en: 'story-ayman-en' },
    headline: { ar: 'رحلة علاج أيمن', en: 'Ayman’s Treatment Journey' },
    lead: {
      ar: 'تعرّض أيمن، من غزة، لإصابة بطلق ناري في مفصل الكتف الأيمن أدّت إلى إصابة العصب الكُعبري وأثّرت على حركة اليد اليمنى.',
      en: 'Ayman, from Gaza, sustained a gunshot wound to his right shoulder joint, causing radial nerve injury and affecting the movement of his right hand.',
    },
    body: [
      {
        ar: 'أُصيب أيمن بطلق ناري في مفصل الكتف الأيمن، ما تسبّب في إصابة العصب الكُعبري وأثّر بشكل مباشر على حركة يده اليمنى وقدرته على استخدامها.',
        en: 'Ayman suffered a gunshot wound to his right shoulder joint, resulting in radial nerve injury that affected the movement of his right hand.',
      },
      {
        ar: 'استدعت حالته جلسات علاج طبيعي منتظمة لاستعادة الحركة، وقد تكفّلت جمعية أخوين الخيرية بدعم رحلة علاجه بتكلفة إجمالية بلغت ١٢٬٦٠٠ جنيه.',
        en: 'His condition required physical therapy sessions, and Akhawein Charity Association covered his treatment journey at a total cost of 12,600 EGP.',
      },
    ],
    facts: [
      { icon: 'map-pin', label: { ar: 'المكان', en: 'Place' }, value: { ar: 'غزة', en: 'Gaza' } },
      { icon: 'activity', label: { ar: 'الإصابة', en: 'Injury' }, value: { ar: 'طلق ناري بالكتف الأيمن وإصابة العصب الكُعبري', en: 'Right shoulder gunshot wound & radial nerve injury' } },
      { icon: 'stethoscope', label: { ar: 'العلاج', en: 'Treatment' }, value: { ar: 'جلسات علاج طبيعي وتأهيل لحركة اليد', en: 'Physical therapy sessions for hand mobility' } },
      { icon: 'hand-coins', label: { ar: 'التكلفة', en: 'Cost' }, value: { ar: '١٢٬٦٠٠ جنيه', en: 'EGP 12,600' } },
    ],
    outcome: {
      ar: 'تم دعم رحلة العلاج الطبيعي كاملة لتأهيل واستعادة حركة اليد اليمنى.',
      en: 'His physical therapy journey was covered to restore movement in his right hand.',
    },
  },
  {
    id: 'aya',
    name: { ar: 'آية', en: 'Aya' },
    meta: { ar: 'جراحة عظام وعلاج طبيعي', en: 'Orthopaedic & physiotherapy' },
    kind: { ar: 'جراحة عظام وتأهيل', en: 'Orthopaedic surgery & rehab' },
    icon: 'heart-handshake',
    poster: { ar: 'story-aya-ar', en: 'story-aya-en' },
    headline: { ar: 'رحلة علاج آية', en: 'Aya’s Treatment Journey' },
    lead: {
      ar: 'تعرّضت آية لكسر قديم غير ملتئم بعظمة العضد الأيمن وآخر بعظمة الساق اليمنى، وتكفّلت الجمعية بدعم ١٠ جلسات علاج وتأهيل بعد الجراحة.',
      en: 'Aya suffered old non-union fractures of the right humerus and right tibia, and Akhawein Charity Association covered 10 post-surgical treatment sessions.',
    },
    body: [
      {
        ar: 'عانت آية من كسر قديم غير ملتئم بعظمة العضد الأيمن تم علاجه بردّ مفتوح وتثبيت بشريحة ذاتية الانغلاق، بالإضافة إلى كسر قديم غير ملتئم بعظمة الساق اليمنى تم تثبيته بمسمار نخاعي تشابكي.',
        en: 'Aya suffered an old non-union fracture of the right humerus treated with open reduction and internal fixation using a locking plate, alongside an old non-union fracture of the right tibia fixed with an interlocking intramedullary nail.',
      },
      {
        ar: 'تكفّلت جمعية أخوين الخيرية بدعم رحلة علاجها لعدد ١٠ جلسات بتكلفة ٢٬٢٤٠ جنيهاً للجلسة الواحدة (شاملة الجلسة، الحقن والكريمات والمستلزمات، ومساهمة الانتقالات)، وبإجمالي ٢٢٬٤٠٠ جنيه.',
        en: 'Akhawein Charity Association covered her treatment journey for 10 sessions at a cost of 2,240 EGP per session (including the session, injections, creams, medical supplies, and transportation contribution), totaling 22,400 EGP.',
      },
    ],
    facts: [
      { icon: 'activity', label: { ar: 'الإصابة', en: 'Injury' }, value: { ar: 'كسور قديمة غير ملتئمة بالعضد والساق اليمنى', en: 'Non-union fractures of right humerus & right tibia' } },
      { icon: 'stethoscope', label: { ar: 'التدخل', en: 'Intervention' }, value: { ar: 'شريحة ذاتية الانغلاق ومسمار نخاعي تشابكي و١٠ جلسات', en: 'Locking plate, intramedullary nail & 10 rehab sessions' } },
      { icon: 'hand-heart', label: { ar: 'ما شملته الرعاية', en: 'Covered care' }, value: { ar: 'الجلسات والحقن والكريمات والمستلزمات والانتقالات', en: 'Sessions, injections, creams, supplies & transport' } },
      { icon: 'hand-coins', label: { ar: 'التكلفة', en: 'Cost' }, value: { ar: '٢٢٬٤٠٠ جنيه (٢٬٢٤٠ جنيهاً للجلسة)', en: 'EGP 22,400 (EGP 2,240 per session)' } },
    ],
    outcome: {
      ar: 'تمت تغطية الجلسات العلاجية العشر ومستلزماتها الطبية والانتقالات بالكامل.',
      en: 'All 10 treatment sessions, medical supplies, and transportation were covered in full.',
    },
  },
];

export const storiesVerse = {
  ar: 'وَمَنْ أَحْيَاهَا فَكَأَنَّمَا أَحْيَا النَّاسَ جَمِيعًا',
  en: 'Whoever saves a life, it is as if he has saved all of humanity.',
  ref: { ar: 'سورة المائدة: ٣٢', en: 'The Holy Quran, Al-Ma’idah 5:32' },
};
