/* شخبطة — قوائم الكلمات. كل فئة لها اسم بالعربية والإنجليزية وكلمات باللغتين. */
(function (root) {
  const CATS = [
    { k: 'animals', ar: 'حيوانات', en: 'Animals',
      war: 'قطة كلب أسد فيل زرافة جمل حصان بقرة خروف ماعز أرنب سلحفاة ثعبان تمساح قرد دب نمر حمار_وحشي فرس_النهر كنغر بطريق بومة صقر حمامة دجاجة ديك بطة سمكة قرش حوت أخطبوط سلطعون نحلة فراشة نملة عنكبوت حلزون ضفدع خفاش فأر قنفذ طاووس ببغاء نسر ذئب ثعلب غزال دلفين فقمة نعامة غراب هدهد بعوضة ذبابة جرادة عقرب دودة سنجاب كوالا باندا لاما ثور'.split(' '),
      wen: 'cat dog lion elephant giraffe camel horse cow sheep goat rabbit turtle snake crocodile monkey bear tiger zebra hippo kangaroo penguin owl falcon pigeon chicken rooster duck fish shark whale octopus crab bee butterfly ant spider snail frog bat mouse hedgehog peacock parrot eagle wolf fox deer'.split(' ') },
    { k: 'food', ar: 'طعام وشراب', en: 'Food & drink',
      war: 'تفاحة موزة برتقالة بطيخ عنب فراولة أناناس ليمون تمر رمان جزر طماطم بصل خيار بطاطس ذرة خبز بيضة جبن حليب عسل كعكة آيس_كريم بيتزا برجر شاورما فلافل كبسة سمبوسة ساندويتش شوربة سلطة رز معكرونة دونات بسكويت شوكولاتة عصير قهوة شاي فشار لقيمات كنافة مندي جريش مطازيز هريس معمول بقلاوة زيتون مكسرات فول حمص ملوخية كباب مشاوي كرواسون'.split(' '),
      wen: 'apple banana orange watermelon grapes strawberry pineapple lemon dates pomegranate carrot tomato onion cucumber potato corn bread egg cheese milk honey cake ice_cream pizza burger shawarma falafel kabsa samosa sandwich soup salad rice pasta donut cookie chocolate juice coffee tea popcorn pancake hotdog'.split(' ') },
    { k: 'home', ar: 'أشياء في البيت', en: 'Around the house',
      war: 'كرسي طاولة سرير باب نافذة مفتاح مصباح ساعة تلفاز ثلاجة غسالة مكنسة مروحة مكيف مرآة مشط فرشاة_أسنان صابون منشفة وسادة بطانية كوب صحن ملعقة شوكة سكين قدر إبريق مقص شمعة جرس هاتف حاسوب نظارة مظلة حقيبة سجادة درج دش ستارة مخدة غسالة_صحون فرن ميكروويف خلاط طاولة_كي مكواة سلة_مهملات رف دولاب صنبور مقبس جوال'.split(' '),
      wen: 'chair table bed door window key lamp clock tv fridge washing_machine broom fan air_conditioner mirror comb toothbrush soap towel pillow blanket cup plate spoon fork knife pot kettle scissors candle bell phone computer glasses umbrella bag carpet stairs shower curtain'.split(' ') },
    { k: 'heritage', ar: 'من تراثنا', en: 'Arabian heritage',
      war: 'خيمة دلة فنجان نخلة مسجد هلال فانوس سيف درع قلعة صحراء واحة كثبان_رملية بئر عقال شماغ بشت عباءة بخور مبخرة سدو صقار مركب_شراعي لؤلؤ سوق قافلة مجلس رحى جرة ربابة طبل عرضة مسحراتي ناقة هودج رمح خنجر بيت_طين باب_نجدي مشربية نقش_حناء زير مهباش صحن_تمر'.split(' '),
      wen: 'tent coffee_pot coffee_cup palm_tree mosque crescent lantern sword shield castle desert oasis sand_dunes well camel_rider headscarf cloak incense burner falconer sailboat pearl market caravan tea_glass drum oud minaret'.split(' ') },
    { k: 'jobs', ar: 'مهن', en: 'Jobs',
      war: 'طبيب ممرض معلم مهندس طيار شرطي إطفائي طباخ نجار حداد خياط حلاق مزارع صياد رسام مصور سائق ساعي_البريد رائد_فضاء بحار قاضي محامي صيدلي ميكانيكي كهربائي سباك بائع لاعب مذيع ساحر'.split(' '),
      wen: 'doctor nurse teacher engineer pilot police_officer firefighter chef carpenter blacksmith tailor barber farmer fisherman painter photographer driver postman astronaut sailor judge lawyer pharmacist mechanic electrician plumber cashier athlete reporter magician'.split(' ') },
    { k: 'sports', ar: 'رياضة وألعاب', en: 'Sports & games',
      war: 'كرة_قدم كرة_سلة تنس سباحة ملاكمة دراجة تزلج غوص رماية سهم قوس شطرنج نرد بلوت ورقة_لعب طائرة_ورقية أرجوحة زحليقة مضرب صافرة كأس ميدالية حارس_مرمى بولينج جولف كاراتيه ماراثون فروسية يوغا رفع_أثقال تزلج_على_الماء ركوب_الأمواج سباق_هجن صيد_بالصقور'.split(' '),
      wen: 'football basketball tennis swimming boxing bicycle skiing diving archery arrow bow chess dice cards kite swing slide racket whistle trophy medal goalkeeper bowling golf karate marathon skateboard volleyball'.split(' ') },
    { k: 'nature', ar: 'طبيعة', en: 'Nature',
      war: 'شمس قمر نجمة سحابة مطر ثلج برق قوس_قزح جبل بركان بحر نهر شلال جزيرة شجرة زهرة وردة صبار ورقة_شجر غابة كهف موجة رمل حجر عاصفة إعصار رياح فجر غروب نجم_مذنب زلزال ندى ضباب جليد قطب نيزك كوكب مجرة نخلة_تمر عشب'.split(' '),
      wen: 'sun moon star cloud rain snow lightning rainbow mountain volcano sea river waterfall island tree flower rose cactus leaf forest cave wave sand rock storm tornado wind sunrise sunset comet'.split(' ') },
    { k: 'transport', ar: 'مواصلات', en: 'Transport',
      war: 'سيارة حافلة شاحنة قطار طائرة سفينة قارب دراجة_نارية مروحية صاروخ غواصة جرار سيارة_إسعاف سيارة_إطفاء تاكسي مترو منطاد عربة إشارة_مرور جسر نفق محطة_وقود مطار ميناء حنطور دبابة يخت قطار_سريع تلفريك مظلة_هبوط'.split(' '),
      wen: 'car bus truck train airplane ship boat motorcycle helicopter rocket submarine tractor ambulance fire_truck taxi metro hot_air_balloon cart traffic_light bridge tunnel gas_station airport harbor scooter'.split(' ') },
    { k: 'body', ar: 'جسم الإنسان وملابس', en: 'Body & clothes',
      war: 'عين أذن أنف فم سن يد قدم إصبع قلب دماغ شعر شارب لحية ظهر ركبة قميص بنطلون فستان حذاء جورب قبعة نظارة_شمسية ساعة_يد خاتم قلادة حزام قفاز وشاح'.split(' '),
      wen: 'eye ear nose mouth tooth hand foot finger heart brain hair mustache beard back knee shirt trousers dress shoe sock hat sunglasses watch ring necklace belt glove scarf'.split(' ') },
    { k: 'school', ar: 'مدرسة ومكتب', en: 'School & office',
      war: 'قلم ممحاة مسطرة كتاب دفتر سبورة حقيبة_مدرسية آلة_حاسبة كرة_أرضية مجهر مختبر شهادة جرس_المدرسة طابعة مشبك دبوس لوحة_مفاتيح فأرة_حاسوب خريطة بوصلة تلسكوب مكتبة'.split(' '),
      wen: 'pencil eraser ruler book notebook whiteboard backpack calculator globe microscope lab certificate printer paperclip pin keyboard computer_mouse map compass telescope library glue crayon'.split(' ') },
    { k: 'fantasy', ar: 'خيال وحكايات', en: 'Fantasy',
      war: 'تنين غول مصباح_سحري بساط_طائر جني حورية_البحر قرصان كنز تاج ملك ملكة أميرة فارس ساحرة عصا_سحرية وحش روبوت كائن_فضائي صحن_طائر شبح هيكل_عظمي مومياء ديناصور يونيكورن سندباد علاء_الدين عنقاء عملاق قزم ساعة_سحرية مكنسة_طائرة'.split(' '),
      wen: 'dragon ogre magic_lamp flying_carpet genie mermaid pirate treasure crown king queen princess knight witch magic_wand monster robot alien ufo ghost skeleton mummy dinosaur unicorn wizard'.split(' ') },
    { k: 'easy', lv: 1, ar: 'منوعات سهلة', en: 'Easy mix',
      war: 'باب كرسي قلم كتاب كوب ساعة مفتاح بيضة سمكة قطة شمس قمر نجمة غيمة شجرة وردة تفاحة موزة جزرة بطيخة بالون طائرة سيارة قارب قطار دراجة بيت خيمة جبل بحر مطر ثلج نار كعكة حلوى كرة نظارة قبعة حذاء جورب قميص سرير مظلة شمعة جرس مقص ملعقة صحن هاتف تلفاز فيل زرافة أرنب بطة دجاجة بقرة حصان سلحفاة فراشة نحلة عنكبوت ضفدع ثعبان كلب فأر بطريق قرد أسد حوت سلم نافذة مصباح مروحة مرآة مشط فرشاة صابون وسادة إبريق قدر شوكة سكين مطرقة مسمار دلو سلة صندوق هدية تاج خاتم حقيبة قلم_رصاص ممحاة مسطرة علم قلعة كوخ سياج بوابة بئر طائرة_ورقية طبلة جيتار عنب فراولة أناناس ليمونة كرز ذرة فطر خيار فلفل بيضة_مقلية دونات برجر بيتزا شطيرة حليب عصير إصبع أذن أنف فم سن رجل_ثلج نخلة صبار ورقة_شجر قوس_قزح بركان جزيرة موجة'.split(' '),
      wen: 'door chair pen book cup clock key egg fish cat sun moon star cloud tree flower apple banana carrot balloon plane car boat train bike house tent mountain sea rain snow fire cake candy ball glasses hat shoe sock shirt bed umbrella candle bell scissors spoon plate phone tv elephant giraffe rabbit duck chicken cow horse turtle butterfly bee spider frog snake dog mouse penguin monkey lion whale ladder window lamp fan mirror comb brush soap pillow kettle pot fork knife hammer nail bucket basket box gift crown ring bag pencil eraser ruler flag castle hut fence gate well kite drum guitar grapes strawberry pineapple lemon cherry corn mushroom cucumber pepper fried_egg donut burger pizza sandwich milk juice finger ear nose mouth tooth snowman palm_tree cactus leaf rainbow volcano island wave'.split(' ') },
    { k: 'medium', lv: 2, ar: 'منوعات متوسطة', en: 'Medium mix',
      war: 'مصعد سلم_متحرك منطاد إشارة_مرور غسالة مكنسة_كهربائية ميزان بوصلة مجهر تلسكوب منارة طاحونة_هواء جسر نفق سد عجلة_دوارة أرجوحة خيمة_سيرك مهرج ساحر قرصان روبوت رائد_فضاء صاروخ قمر_صناعي بركان شلال صحراء واحة جزيرة كهف قوس_قزح إعصار زلزال بوصلة خريطة_كنز صندوق_بريد كاميرا سماعات ميكروفون جيتار طبل بيانو كمان شطرنج نرد مغناطيس حديقة_حيوان مدينة_ملاهي سوبرماركت محطة_قطار موقف_حافلات مغسلة_سيارات صالة_رياضة مسبح مخبز عيادة_أسنان مطبخ غرفة_نوم فزاعة قلعة_رملية نار_مخيم شواء نزهة صيد_سمك ساعة_رملية ساعة_منبه فانوس_رمضان دلة_قهوة مبخرة طاحونة خزان_ماء لوح_شمسي برج_اتصالات ناطحة_سحاب قطار_الملاهي سفينة_قراصنة غواصة هليكوبتر جرافة رافعة خلاطة_إسمنت سيارة_شرطة كرسي_متحرك عربة_تسوق عربة_أطفال سرير_طفل حوض_سمك قفص_عصافير بيت_كلب عش_طيور خلية_نحل شبكة_عنكبوت مقلاة خلاط محمصة ممسحة سلة_غسيل حبل_غسيل مكيف_هواء طفاية_حريق حاجز_مرور إطار_سيارة مقود خوذة سترة_نجاة مظلة_شاطئ كرة_شاطئ لوح_تزلج'.split(' '),
      wen: 'elevator escalator hot_air_balloon traffic_light vacuum scale compass microscope telescope lighthouse windmill bridge tunnel dam ferris_wheel swing circus clown magician pirate robot astronaut rocket satellite volcano waterfall desert oasis island cave rainbow tornado earthquake treasure_map mailbox camera headphones microphone guitar drum piano violin chess dice magnet zoo amusement_park supermarket train_station bus_stop car_wash gym swimming_pool bakery dentist kitchen bedroom scarecrow sandcastle campfire barbecue picnic fishing hourglass alarm_clock lantern coffee_pot water_tank solar_panel skyscraper roller_coaster pirate_ship submarine helicopter bulldozer crane police_car wheelchair shopping_cart stroller crib aquarium birdcage doghouse bird_nest beehive spider_web frying_pan blender toaster mop laundry_basket clothesline fire_extinguisher traffic_cone tire steering_wheel helmet life_jacket beach_umbrella surfboard'.split(' ') },
    { k: 'hard', lv: 3, ar: 'تحدي صعب', en: 'Hard challenge',
      war: 'ازدحام_مروري كسوف_الشمس جاذبية صدى الوقت حلم كابوس ذكريات غيرة خجل ملل مفاجأة شائعة إشاعة كذبة_بيضاء عاصفة_رملية سراب ظل انعكاس جيل_الطيبين صلة_الرحم كرم ضيافة صبر حظ سباق_مع_الزمن عطلة_نهاية_الأسبوع اجتماع_عمل مقابلة_وظيفية امتحان_نهائي حفلة_تخرج زفاف عيد_ميلاد_مفاجئ يوم_التأسيس اليوم_الوطني رمضان العيد كأس_العالم ركلة_جزاء تسلل ضربة_حرة الإنترنت كلمة_السر رسالة_صوتية سيلفي بث_مباشر توصيل_طلبات حنين_للماضي قلق امتنان ندم فخر شجاعة خوف_من_المرتفعات تأجيل_الواجبات نسيان_المفاتيح فقدان_الحقيبة البطارية_ضعيفة انقطاع_الكهرباء انقطاع_الإنترنت رسالة_لم_تقرأ مجموعة_العائلة تصوير_الأكل قائمة_الانتظار تخفيضات نهاية_الشهر سهر قيلولة منبه_الصباح إفطار_رمضان سحور رؤية_الهلال كشتة مطر_الوسم قهوة_الصباح طابور_طويل توفير عمل_عن_بعد ذكاء_اصطناعي واقع_افتراضي طباعة_ثلاثية_الأبعاد تغير_المناخ طاقة_متجددة هجرة_الطيور ثقب_أسود جاذبية_القمر كسوف_القمر صداع زكام حساسية فوضى نظام سرعة بطء حرية صداقة خيانة مسامحة'.split(' '),
      wen: 'traffic_jam solar_eclipse gravity echo time dream nightmare memories jealousy shyness boredom surprise rumor white_lie sandstorm mirage shadow reflection hospitality patience luck race_against_time weekend business_meeting job_interview final_exam graduation wedding surprise_party national_day world_cup penalty_kick offside internet password voice_message selfie live_stream food_delivery nostalgia anxiety gratitude regret pride courage fear_of_heights procrastination lost_keys lost_luggage low_battery power_outage no_wifi unread_message family_group_chat food_photo waiting_list sale end_of_month staying_up_late nap morning_alarm breaking_fast moon_sighting camping_trip first_rain morning_coffee long_queue saving_money remote_work artificial_intelligence virtual_reality 3d_printing climate_change renewable_energy bird_migration black_hole headache cold allergy chaos order speed freedom friendship betrayal forgiveness'.split(' ') },
    { k: 'kids', lv: 1, ar: 'سهلة للصغار', en: 'Easy for kids',
      war: 'شمس بيت قلب نجمة قمر تفاحة موزة سمكة قطة كلب كرة بالون وردة شجرة سيارة طائرة قارب مظلة كعكة آيس_كريم دائرة مربع مثلث سحابة عين يد ابتسامة بطة فراشة حلزون'.split(' '),
      wen: 'sun house heart star moon apple banana fish cat dog ball balloon flower tree car plane boat umbrella cake ice_cream circle square triangle cloud eye hand smile duck butterfly snail'.split(' ') },
    { k: 'places', ar: 'أماكن ومعالم', en: 'Places & landmarks',
      war: 'مستشفى مدرسة مطعم ملعب حديقة شاطئ مكتبة متحف سينما مخبز صيدلية بنك فندق مزرعة حديقة_حيوان مدينة_ملاهي أهرامات برج_إيفل برج_خليفة سور_الصين تمثال_الحرية منارة بيت_شعر مخيم سوق_شعبي'.split(' '),
      wen: 'hospital school restaurant stadium park beach library museum cinema bakery pharmacy bank hotel farm zoo amusement_park pyramids eiffel_tower burj_khalifa great_wall statue_of_liberty lighthouse camp bazaar'.split(' ') },
    { k: 'actions', lv: 3, ar: 'أفعال وحركات (صعبة)', en: 'Actions (hard)',
      war: 'يركض يقفز يسبح ينام يأكل يشرب يضحك يبكي يرقص يغني يطبخ يقرأ يكتب يصلي يصطاد يطير يتسلق يتزلج يعطس يتثاءب يصفق يلوح يدفع يسحب يحمل'.split(' '),
      wen: 'running jumping swimming sleeping eating drinking laughing crying dancing singing cooking reading writing fishing flying climbing sneezing yawning clapping waving pushing pulling'.split(' ') },
  ];
  for (const c of CATS) {
    c.war = c.war.map(w => w.replace(/_/g, ' '));
    c.wen = c.wen.map(w => w.replace(/_/g, ' '));
  }
  // مستوى ثابت لكلمات الفئات المصنّفة (1 سهل، 2 متوسط، 3 صعب)
  const LEVEL = {};
  for (const c of CATS) if (c.lv) for (const w of c.war.concat(c.wen)) LEVEL[w] = Math.max(LEVEL[w] || 0, c.lv);

  // نوع الكلمة: يظهر للمخمنين كتلميح عند بداية الرسم
  const TYPES = {
    animal: ['حيوان', 'an animal'], food: ['أكل أو شرب', 'food or drink'], thing: ['شيء أو أداة', 'an object'],
    place: ['مكان أو مبنى', 'a place'], job: ['مهنة', 'a job'], action: ['فعل', 'an action'], nature: ['من الطبيعة', 'nature'],
    vehicle: ['وسيلة نقل', 'transport'], body: ['الجسم أو الملابس', 'body or clothes'], sport: ['رياضة أو لعبة', 'sport or game'],
    fantasy: ['من الخيال', 'fantasy'], heritage: ['من التراث', 'heritage'], feeling: ['شعور أو معنى', 'a feeling or idea'],
    event: ['موقف أو مناسبة', 'a situation or occasion'], tech: ['تقنية وعلوم', 'tech & science'], shape: ['شكل', 'a shape'],
    school: ['أدوات مدرسة ومكتب', 'school & office'], custom: ['من كلماتكم الخاصة', 'one of your own words'],
  };
  const CAT_TYPE = { animals: 'animal', food: 'food', home: 'thing', heritage: 'heritage', jobs: 'job', sports: 'sport', nature: 'nature', transport: 'vehicle', body: 'body', school: 'school', fantasy: 'fantasy', places: 'place', actions: 'action' };
  // كلمات القوائم المنوّعة (سهلة، متوسطة، صعبة) التي لا تنتمي لفئة محددة
  const EXTRA = {
    food: 'جزرة بطيخة حلوى ليمونة كرز فطر فلفل بيضة_مقلية شطيرة candy cherry mushroom pepper fried_egg',
    thing: 'بالون كرة سلم فرشاة مطرقة مسمار دلو سلة صندوق هدية قلم_رصاص علم سياج بوابة طبلة جيتار رجل_ثلج مكنسة_كهربائية ميزان خريطة_كنز صندوق_بريد كاميرا سماعات ميكروفون بيانو كمان مغناطيس فزاعة قلعة_رملية ساعة_رملية ساعة_منبه فانوس_رمضان دلة_قهوة خزان_ماء لوح_شمسي كرسي_متحرك عربة_تسوق عربة_أطفال سرير_طفل حوض_سمك قفص_عصافير بيت_كلب مقلاة محمصة ممسحة سلة_غسيل حبل_غسيل مكيف_هواء طفاية_حريق حاجز_مرور إطار_سيارة مقود خوذة سترة_نجاة مظلة_شاطئ كرة_شاطئ لوح_تزلج مصعد سلم_متحرك pen balloon ball ladder brush hammer nail bucket basket box gift flag fence gate guitar snowman vacuum scale treasure_map mailbox camera headphones microphone piano violin magnet scarecrow sandcastle hourglass alarm_clock water_tank solar_panel wheelchair shopping_cart stroller crib aquarium birdcage doghouse frying_pan blender toaster mop laundry_basket clothesline fire_extinguisher traffic_cone tire steering_wheel helmet life_jacket beach_umbrella surfboard elevator escalator',
    place: 'بيت كوخ طاحونة_هواء طاحونة سد عجلة_دوارة خيمة_سيرك سوبرماركت محطة_قطار موقف_حافلات مغسلة_سيارات صالة_رياضة مسبح عيادة_أسنان مطبخ غرفة_نوم برج_اتصالات ناطحة_سحاب قطار_الملاهي house hut windmill dam ferris_wheel circus supermarket train_station bus_stop car_wash gym swimming_pool dentist kitchen bedroom skyscraper roller_coaster',
    job: 'مهرج clown',
    vehicle: 'سفينة_قراصنة هليكوبتر جرافة رافعة خلاطة_إسمنت سيارة_شرطة plane bike pirate_ship bulldozer crane police_car',
    nature: 'غيمة نار عش_طيور خلية_نحل شبكة_عنكبوت عاصفة_رملية سراب ظل انعكاس كسوف_الشمس كسوف_القمر صدى هجرة_الطيور مطر_الوسم fire bird_nest beehive spider_web earthquake sandstorm mirage shadow reflection solar_eclipse echo bird_migration first_rain',
    tech: 'الإنترنت كلمة_السر ذكاء_اصطناعي واقع_افتراضي طباعة_ثلاثية_الأبعاد قمر_صناعي سيلفي بث_مباشر رسالة_صوتية تغير_المناخ طاقة_متجددة جاذبية جاذبية_القمر ثقب_أسود internet password artificial_intelligence virtual_reality 3d_printing satellite selfie live_stream voice_message climate_change renewable_energy gravity black_hole',
    sport: 'كأس_العالم ركلة_جزاء تسلل ضربة_حرة world_cup penalty_kick offside',
    body: 'صداع زكام حساسية ابتسامة headache cold allergy smile',
    shape: 'دائرة مربع مثلث circle square triangle',
    feeling: 'حلم كابوس ذكريات غيرة خجل ملل مفاجأة كرم ضيافة صبر حظ حنين_للماضي قلق امتنان ندم فخر شجاعة خوف_من_المرتفعات فوضى نظام سرعة بطء حرية صداقة خيانة مسامحة dream nightmare memories jealousy shyness boredom surprise hospitality patience luck nostalgia anxiety gratitude regret pride courage fear_of_heights chaos order speed freedom friendship betrayal forgiveness',
    event: 'ازدحام_مروري سباق_مع_الزمن عطلة_نهاية_الأسبوع اجتماع_عمل مقابلة_وظيفية امتحان_نهائي حفلة_تخرج زفاف عيد_ميلاد_مفاجئ يوم_التأسيس اليوم_الوطني رمضان العيد نزهة شواء نار_مخيم صيد_سمك تأجيل_الواجبات نسيان_المفاتيح فقدان_الحقيبة البطارية_ضعيفة انقطاع_الكهرباء انقطاع_الإنترنت رسالة_لم_تقرأ تصوير_الأكل قائمة_الانتظار تخفيضات نهاية_الشهر سهر قيلولة منبه_الصباح إفطار_رمضان سحور رؤية_الهلال كشتة قهوة_الصباح طابور_طويل توفير عمل_عن_بعد مجموعة_العائلة جيل_الطيبين صلة_الرحم توصيل_طلبات شائعة إشاعة كذبة_بيضاء الوقت traffic_jam race_against_time weekend business_meeting job_interview final_exam graduation wedding surprise_party national_day picnic barbecue campfire fishing procrastination lost_keys lost_luggage low_battery power_outage no_wifi unread_message food_photo waiting_list sale end_of_month staying_up_late nap morning_alarm breaking_fast moon_sighting camping_trip morning_coffee long_queue saving_money remote_work family_group_chat food_delivery rumor white_lie time',
  };
  const TYPE = {};
  for (const k in EXTRA) for (const w of EXTRA[k].split(' ')) TYPE[w.replace(/_/g, ' ')] = k;
  for (const c of CATS) if (CAT_TYPE[c.k]) for (const w of c.war.concat(c.wen)) if (!TYPE[w]) TYPE[w] = CAT_TYPE[c.k];
  root.SK = root.SK || {};
  root.SK.CATS = CATS; root.SK.LEVEL = LEVEL; root.SK.TYPE = TYPE; root.SK.TYPES = TYPES;
  if (typeof module !== 'undefined') module.exports = { CATS, LEVEL, TYPE, TYPES };
})(typeof window !== 'undefined' ? window : globalThis);
