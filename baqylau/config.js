/* Бақылау тесті — баптаулар.
   1) BQ_URL: Google Apps Script веб-қосымшасының сілтемесі (…/exec). Мұғалім панеліндегі нұсқаулықты қараңыз.
   2) BQ_PIN: тест өшкенде немесе аяқталғанда компьютерді қайта ашатын мұғалім коды. Өзгертіп қойыңыз. */
window.BQ_URL = 'https://script.google.com/macros/s/AKfycbwsFMoKIjyXCNE_gCcmKxRUsegsNbwqwx9f8_hO4hU4CJqpHAITeQbFsxIj3DbfxT8/exec';
window.BQ_PIN = '2026';
window.BQ_COUNT = 10;        // сұрақ саны
window.BQ_MINUTES = 15;      // тестке берілетін уақыт (минут)
window.BQ_KEY = 'Shyn140-xWSziKYF';   // мұғалім панелі нәтижелерді оқитын кілт (Apps Script-тегі TEACHER_KEY)

// Қазіргі белсенді бақылау тесті: /baqylau/ ашылғанда тек осы тест шығады (оқушы тек аты-жөнін жазады).
// Барлық пәнді қайта ашу үшін '' деп қойыңыз. Барлық пәнді уақытша көру: /baqylau/?all
window.BQ_ACTIVE = 'toqsan11';
