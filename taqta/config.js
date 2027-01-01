// «Тақта жарысы» сервері: Google Apps Script веб-қосымшасының коды (…/macros/s/ОСЫ ЖЕР/exec).
// Бос болса: бір экрандағы ойын жұмыс істейді; турнирде мұғалім кодты өз экранында енгізеді, QR оны оқушыға жеткізеді.
window.TAQTA_ID = 'AKfycbytbtpwpZhh3a9xPiN6sZlt33pWzaUVJR3IOlfsJhpbOEM7qfiS0e1HwLvns7WgD58';

// Жаңа сервер: Firebase (100+ ойыншы). Бұл мәндер құпия емес, қорғаныс firestore.rules ішінде.
// Әзірге сынақта: беттің соңына ?fb қосылғанда ғана іске қосылады.
if (/[?&]fb\b/.test(location.search)) window.TAQTA_FB = { apiKey: "AIzaSyCWMr-gBmYXMVG6SUf7qHNuFL1KBpBiqtE", authDomain: "bilim-arena-50648.firebaseapp.com", projectId: "bilim-arena-50648", appId: "1:73743645900:web:259044437b1b155da25669" };
window.TAQTA_HOST = "mahsat836@gmail.com";
if (window.TAQTA_FB) {
  window.TAQTA_NET = new Promise(function (ok, no) { window.TAQTA_OK = ok; setTimeout(no, 20000); });
  window.TAQTA_NET.catch(function () { });
  document.write('<script type="module" src="net.js?v=1"><\/script>');
}
