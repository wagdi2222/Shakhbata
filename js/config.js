/* شخبطة — إعدادات اختيارية.
   إذا لم يتصل بعض الأصدقاء ببعض (خصوصًا بين شبكتي جوال مختلفتين)، أضف هنا خادم TURN.
   مثال بعد إنشاء حساب مجاني في Metered (Open Relay) ونسخ بياناته:
   window.SK_TURN = [
     { urls: 'turn:XXXX.relay.metered.ca:80', username: '...', credential: '...' },
     { urls: 'turn:XXXX.relay.metered.ca:443?transport=tcp', username: '...', credential: '...' },
   ];
*/
window.SK_TURN = window.SK_TURN || [];
