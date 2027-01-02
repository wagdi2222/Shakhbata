/* شخبطة — النصوص بالعربية والإنجليزية */
(function (root) {
  const T = {
    ar: {
      title: 'شخبطة', tagline: 'ارسم، خمّن، واضحك مع أصحابك', yourName: 'اسمك', namePh: 'اكتب اسمك', create: 'أنشئ غرفة', join: 'انضم', codePh: 'رمز الغرفة',
      solo: 'جهاز واحد للجميع', how: 'طريقة اللعب', soundOn: 'الصوت: يعمل', soundOff: 'الصوت: مطفأ', lobby: 'غرفة الانتظار', roomCode: 'رمز الغرفة',
      copyLink: 'انسخ رابط الدعوة', share: 'شارك', inviteHint: 'أرسل الرابط لأصحابك، أو يكتبون الرمز في الشاشة الرئيسية.', players: 'اللاعبون', settings: 'الإعدادات',
      wordLang: 'لغة الكلمات', drawTime: 'وقت الرسم (ثانية)', rounds: 'عدد الأدوار', hints: 'التلميحات', cats: 'الفئات', custom: 'كلماتكم الخاصة: كلمة أو كلمتان (افصل بفاصلة)',
      customPh: 'مثال: استراحة الشباب، بيت جدي، سيارة أبوي', customOnly: 'استخدم كلماتنا فقط', start: 'ابدأ اللعب', whoPlays: 'من يلعب؟',
      soloHint: 'الجوال يدور بينكم: واحد يرسم والباقون يخمّنون بصوت عالٍ، ثم تضغطون اسم من عرفها.', addPh: 'اسم لاعب', add: 'أضف',
      hintBtn: 'تلميح', skipBtn: 'تخطَّ', voteSkip: 'تصويت لتخطي الرسام', guessPh: 'اكتب تخمينك هنا', chatPh: 'دردش مع من عرفها', send: 'أرسل',
      host: 'المضيف', you: 'أنت', waitHost: 'ننتظر المضيف ليبدأ اللعب…', need2: 'تحتاجون لاعبَين على الأقل', round: 'الدور {a} من {b}',
      choosing: '{n} يختار كلمة…', chooseWord: 'اختر كلمة لترسمها', reroll: 'كلمات أخرى', drawing: '{n} يرسم الآن', yourTurn: 'دورك ترسم!',
      wordWas: 'الكلمة كانت', nobody: 'لم يعرفها أحد', timeUp: 'انتهى الوقت', allGot: 'الكل عرفها!', skipped: 'تخطّى الرسام دوره', voted: 'تم تخطي الرسام بالتصويت', drawerLeft: 'خرج الرسام',
      gameOver: 'انتهت اللعبة!', winner: 'الفائز', again: 'لعبة جديدة بنفس الشلة', toLobby: 'ارجع لغرفة الانتظار', leave: 'اخرج من اللعبة', pts: 'نقطة',
      sys_join: '{name} دخل الغرفة', sys_leave: '{name} خرج', sys_rejoin: '{name} رجع', sys_start: 'بدأت اللعبة! بالتوفيق', sys_hint: 'ظهر حرف جديد في التلميح', sys_kick: 'أُخرج {name} من الغرفة',
      sys_vote: '{name} صوّت لتخطي الرسام ({n} من {of})', sys_lobby: 'رجعنا لغرفة الانتظار', sys_over: 'انتهت اللعبة', lobby_few: 'خرج اللاعبون، رجعنا لغرفة الانتظار',
      correct: '{name} عرف الكلمة! {pts}', closeG: '«{x}» قريبة جدًا!', copied: 'نُسخ الرابط', connecting: 'جارٍ الاتصال…', creating: 'جارٍ إنشاء الغرفة…',
      err_nohost: 'لم نجد غرفة بهذا الرمز. تأكد من الرمز وأن المضيف ما زال في اللعبة.', err_timeout: 'تعذّر الاتصال. قد تمنع شبكتكم الاتصال المباشر، جرّبوا شبكة أخرى.',
      err_lost: 'انقطع الاتصال بالمضيف.', err_network: 'لا يوجد اتصال بخادم الربط. تأكد من الإنترنت.', err_server: 'خادم الربط لا يستجيب الآن، جرّب بعد قليل.', err_full: 'الغرفة ممتلئة', kicked: 'أخرجك المضيف من الغرفة',
      noNet: 'اللعب عبر النت لا يعمل في هذه المعاينة. جرّب هنا «جهاز واحد للجميع» أو التدريب مع لاعبين آليين، وافتح النسخة المستضافة للعب من عدة جوالات.',
      reconnecting: 'انقطع الاتصال، نحاول الرجوع…', kick: 'أخرج', copy: 'انسخ', close: 'إغلاق', whoGot: 'من عرف الكلمة؟ اضغط اسمه', noOne: 'انتهى، لم يعرفها أحد',
      handTo: 'ناول الجوال إلى', showWords: 'أنا {n}، أرني الكلمات', peek: 'اضغط مطولًا لرؤية الكلمة', next: 'التالي', soloMin: 'أضف لاعبَين على الأقل',
      leaveQ: 'هل تريد الخروج من اللعبة؟', yes: 'نعم', no: 'لا', menu: 'القائمة', soundT: 'الصوت', saveImg: 'احفظ الرسمة', lang: 'English',
      howTxt: '<p><b>الفكرة:</b> في كل دور يرسم لاعب كلمة سرية، والباقون يكتبون تخميناتهم. من يعرفها أسرع يأخذ نقاطًا أكثر، والرسام يأخذ نقاطًا عن كل من عرفها.</p><p><b>التلميحات:</b> تظهر حروف من الكلمة مع مرور الوقت، وللرسام زر يكشف حرفًا.</p><p><b>عبر النت:</b> واحد ينشئ غرفة ويرسل الرابط أو الرمز، والباقون ينضمون من جوالاتهم.</p><p><b>جهاز واحد:</b> الجوال يدور بينكم، والتخمين بصوت عالٍ.</p><p><b>قواعد الشلة:</b> لا تكتب حروفًا أو أرقامًا في الرسمة!</p>',
      joinRoom: 'انضم للغرفة', wtype: 'نوع الكلمة: {ty}', scan: 'امسح رمز الغرفة', scanHint: 'وجّه الكاميرا إلى رمز QR في جوال المضيف', scanNo: 'الكاميرا غير متاحة. افتح كاميرا الجوال ووجّهها إلى الرمز، أو اكتب رمز الغرفة.', wantAgain: 'أنا جاهز لجولة ثانية', sentAgain: 'وصل المضيف طلبك', waitHostAgain: 'المضيف يبدأ لعبة جديدة بنفس الغرفة والشلة.', sys_again: '{name} جاهز لجولة ثانية', diff: 'صعوبة الكلمات', diffMix: 'منوعة', lv1s: 'سهلة', lv2s: 'متوسطة', lv3s: 'صعبة', practice: 'تدرّب مع لاعبين آليين', newHost: 'خرج المضيف، {n} صار المضيف ونكمل', nextUp: 'التالي في الرسم: {n}', shareArt: 'شارك رسمات السهرة', lv1: 'سهلة', lv2: 'متوسطة ×1.15', lv3: 'صعبة ×1.3', pickAvatar: 'اختر شكلك', kickQ: 'إخراج {name} من الغرفة؟', hostEnded: 'المضيف أنهى اللعبة', aw_artist: 'فنان الشلة', awv_artist: '{v} إعجاب', aw_flash: 'البرق', awv_flash: 'خمّن في {v} ثانية', aw_sniper: 'القنّاص', awv_sniper: '{v} تخمينات صحيحة', aw_stubborn: 'المحاول العنيد', awv_stubborn: '{v} محاولة خاطئة', aw_clear: 'أوضح رسام', awv_clear: '{v} عرفوا رسماته', replayBtn: 'أعد الرسم', lobbyChat: 'دردشة الشلة', chatAll: 'اكتب رسالة', goal: 'نهاية اللعبة', byRounds: 'بالأدوار', goalLbl: 'الهدف {g} نقطة', gallery: 'رسمات هذه اللعبة', resumed: 'نكمل اللعب بعد لحظات', waitBack: 'ننتظر رجوع اللاعبين لحظات…', left: 'متبقٍ', drew: 'رسم', guessedIt: 'عرفها', chatInner: 'رسالة لمن عرفها فقط',
    },
    en: {
      title: 'Shakhbata', tagline: 'Draw, guess and laugh with your friends', yourName: 'Your name', namePh: 'Type your name', create: 'Create room', join: 'Join', codePh: 'Room code',
      solo: 'One device for all', how: 'How to play', soundOn: 'Sound: on', soundOff: 'Sound: off', lobby: 'Waiting room', roomCode: 'Room code',
      copyLink: 'Copy invite link', share: 'Share', inviteHint: 'Send the link to friends, or they type the code on the home screen.', players: 'Players', settings: 'Settings',
      wordLang: 'Word language', drawTime: 'Drawing time (s)', rounds: 'Rounds', hints: 'Hints', cats: 'Categories', custom: 'Your own words: one or two words each (comma separated)',
      customPh: 'e.g. grandpa’s car, our camp, the old school', customOnly: 'Use only our words', start: 'Start game', whoPlays: 'Who is playing?',
      soloHint: 'Pass the phone around: one draws, the rest shout guesses, then tap who got it.', addPh: 'Player name', add: 'Add',
      hintBtn: 'Hint', skipBtn: 'Skip', voteSkip: 'Vote to skip drawer', guessPh: 'Type your guess', chatPh: 'Chat with those who know', send: 'Send',
      host: 'Host', you: 'You', waitHost: 'Waiting for the host to start…', need2: 'You need at least 2 players', round: 'Round {a} of {b}',
      choosing: '{n} is choosing a word…', chooseWord: 'Pick a word to draw', reroll: 'Other words', drawing: '{n} is drawing', yourTurn: 'Your turn to draw!',
      wordWas: 'The word was', nobody: 'Nobody got it', timeUp: 'Time is up', allGot: 'Everyone got it!', skipped: 'The drawer skipped', voted: 'Drawer skipped by vote', drawerLeft: 'The drawer left',
      gameOver: 'Game over!', winner: 'Winner', again: 'New game, same players', toLobby: 'Back to waiting room', leave: 'Leave game', pts: 'pts',
      sys_join: '{name} joined', sys_leave: '{name} left', sys_rejoin: '{name} is back', sys_start: 'The game has started! Good luck', sys_hint: 'A new letter was revealed', sys_kick: '{name} was removed',
      sys_vote: '{name} voted to skip ({n} of {of})', sys_lobby: 'Back to the waiting room', sys_over: 'Game over', lobby_few: 'Players left, back to the waiting room',
      correct: '{name} guessed it! {pts}', closeG: '“{x}” is very close!', copied: 'Link copied', connecting: 'Connecting…', creating: 'Creating room…',
      err_nohost: 'No room with this code. Check the code and that the host is still in.', err_timeout: 'Could not connect. Your network may block direct connections; try another network.',
      err_lost: 'Lost connection to the host.', err_network: 'Cannot reach the connection server. Check your internet.', err_server: 'The connection server is not responding, try again soon.', err_full: 'The room is full', kicked: 'The host removed you',
      noNet: 'Online play does not work in this preview. Use “One device for all” here, and open the hosted version to play from several phones.',
      reconnecting: 'Connection lost, trying to get back…', kick: 'Remove', copy: 'Copy', close: 'Close', whoGot: 'Who got it? Tap their name', noOne: 'Done, nobody got it',
      handTo: 'Pass the phone to', showWords: 'I’m {n}, show me the words', peek: 'Hold to see the word', next: 'Next', soloMin: 'Add at least 2 players',
      leaveQ: 'Leave the game?', yes: 'Yes', no: 'No', menu: 'Menu', soundT: 'Sound', saveImg: 'Save drawing', lang: 'العربية',
      howTxt: '<p><b>The idea:</b> each turn one player draws a secret word and the others type guesses. Faster guesses score more, and the drawer scores for every correct guess.</p><p><b>Hints:</b> letters appear over time, and the drawer can reveal one.</p><p><b>Online:</b> one player creates a room and shares the link or code; others join from their phones.</p><p><b>One device:</b> pass the phone around and guess out loud.</p><p><b>House rule:</b> no letters or numbers in drawings!</p>',
      joinRoom: 'Join the room', wtype: 'Word type: {ty}', scan: 'Scan room code', scanHint: 'Point the camera at the QR code on the host’s phone', scanNo: 'Camera not available. Open your phone camera and point it at the code, or type the room code.', wantAgain: 'I’m ready for another game', sentAgain: 'The host got your request', waitHostAgain: 'The host starts a new game with the same room and players.', sys_again: '{name} is ready for another game', diff: 'Word difficulty', diffMix: 'Mixed', lv1s: 'Easy', lv2s: 'Medium', lv3s: 'Hard', practice: 'Practice with bots', newHost: 'The host left, {n} is hosting now', nextUp: 'Next to draw: {n}', shareArt: 'Share tonight’s drawings', lv1: 'easy', lv2: 'medium ×1.15', lv3: 'hard ×1.3', pickAvatar: 'Pick your avatar', kickQ: 'Remove {name} from the room?', hostEnded: 'The host ended the game', aw_artist: 'Crew artist', awv_artist: '{v} likes', aw_flash: 'The flash', awv_flash: 'guessed in {v}s', aw_sniper: 'Sniper', awv_sniper: '{v} correct guesses', aw_stubborn: 'Never gives up', awv_stubborn: '{v} wrong tries', aw_clear: 'Clearest drawer', awv_clear: '{v} guessed their drawings', replayBtn: 'Replay', lobbyChat: 'Group chat', chatAll: 'Write a message', goal: 'Game ends', byRounds: 'By rounds', goalLbl: 'First to {g}', gallery: 'Drawings from this game', resumed: 'Carrying on in a moment', waitBack: 'Waiting a moment for players to return…', left: 'left', drew: 'drew', guessedIt: 'got it', chatInner: 'only for those who know',
    },
  };
  let lang = 'ar';
  try { lang = localStorage.getItem('sk-lang') || (navigator.language || 'ar').startsWith('ar') ? (localStorage.getItem('sk-lang') || 'ar') : 'en'; } catch (e) {}
  function t(k, v) { let s = (T[lang] && T[lang][k]) || T.ar[k] || k; if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]); return s; }
  function setLang(l) { lang = l; try { localStorage.setItem('sk-lang', l); } catch (e) {} apply(); }
  function apply() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
    document.querySelectorAll('[data-ph]').forEach(e => { e.placeholder = t(e.dataset.ph); });
  }
  root.SK = root.SK || {}; root.SK.i18n = { t, setLang, apply, get lang() { return lang; } };
})(typeof window !== 'undefined' ? window : globalThis);
