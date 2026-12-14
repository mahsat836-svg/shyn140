/* Шың 140 — «Денсаулық сақшысы»
 * Компьютерде/телефонда ұзақ отырған оқушыны қорғайды:
 *  • әр 20 минут сайын — 👀 көзге демалыс (20–20–20 ережесі + көз жаттығулары);
 *  • әр 40 минут сайын — 🤸 сергіту сәті (2 минуттық қимыл жаттығулары);
 *  • күніне 90 минуттан асса — «бүгінге жетеді, далаға шық» кеңесі.
 * Тест жүріп жатқанда үзіліс күтеді (SHYN_HEALTH.busy(true)) — тест біткен соң шығады.
 * Деректер тек құрылғыда: localStorage «shyn140_health».
 * Автор: Юлдашев Кадыржан Фазылович, Ө.Жәнібеков атындағы ЖББМ, Сауран ауданы.
 */
(function () {
  "use strict";
  if (window.top !== window) return; // iframe ішінде екі рет шықпасын
  if (window.SHYN_HEALTH) return;

  var KEY = "shyn140_health";
  var EYE = 20 * 60, MOVE = 40 * 60, DAY = 90 * 60;

  var EYE_STEPS = [
    { ic: "🪟", t: "Алысқа қара", d: "Терезеден 6 метрден алыс бір нәрсеге (ағаш, үй, тау) 20 секунд қара. Экранға қарама!", s: 20, a: "far" },
    { ic: "😌", t: "Жиі жыпылықта", d: "10 рет жай жыпылықта, сосын көзіңді 5 секунд жұмып отыр. Көз ылғалданады.", s: 15, a: "blink" },
    { ic: "🔄", t: "Көзді айналдыр", d: "Басыңды қозғамай, көзіңмен жоғары → оңға → төмен → солға. 5 рет, сосын керісінше.", s: 15, a: "roll" },
    { ic: "🤲", t: "Алақанмен жылыт", d: "Алақаныңды ысқылап жылыт та, жұмулы көзіңе жай басып 10 секунд отыр.", s: 10, a: "palm" }
  ];
  var MOVE_STEPS = [
    { ic: "🙆", t: "Мойын жаттығуы", d: "Басыңды жай оңға, сосын солға бұр (5 рет). Иегіңді кеудеңе тигіз де, қайта көтер (5 рет).", s: 20, a: "neck" },
    { ic: "💪", t: "Иық айналдыру", d: "Иығыңды алға 10 рет, артқа 10 рет айналдыр. Жауырынды бір-біріне жақында.", s: 20, a: "rot" },
    { ic: "🙌", t: "Жоғары созыл", d: "Орныңнан тұр. Қолыңды жоғары көтеріп, аяқ ұшына көтеріліп, барынша созыл — 3 рет.", s: 15, a: "up" },
    { ic: "🏋️", t: "Отырып-тұру", d: "10 рет отырып-тұр (присед). Арқаң тік, тізең аяқ ұшынан аспасын.", s: 25, a: "squat" },
    { ic: "🚶", t: "Орнында жүру", d: "Тізеңді жоғары көтеріп, орнында 30 адым жүр. Қолыңды да сілте.", s: 20, a: "march" },
    { ic: "✋", t: "Саусақ пен білек", d: "Жұдырықты 10 рет қысып-аш. Білегіңді екі жаққа айналдыр. Пернетақта мен телефоннан шаршаған қолға жақсы.", s: 15, a: "hand" },
    { ic: "🌬️", t: "Терең тыныс", d: "Мұрыныңмен 4 санап дем ал, 4 санап ұста, аузыңмен 6 санап шығар. 3 рет.", s: 20, a: "breath" }
  ];
  var TIPS = [
    "📏 Экраннан кемінде 50–70 см (телефоннан 30–40 см) қашық отыр.",
    "🪑 Арқаң тік, табаның еденде, экранның жоғарғы жиегі көз деңгейінде болсын.",
    "💡 Бөлме жарық болсын; қараңғыда жарық экранға қарама.",
    "💧 Су іш — шөлдеу шаршауды күшейтеді.",
    "🌙 Ұйықтар алдында 1 сағат бұрын телефон мен компьютерді қой.",
    "⚽ Күніне кемінде 1 сағат далада қимылда: жүгір, доп ойна, велосипед теп."
  ];

  function today() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function load() {
    var s; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!s || s.day !== today()) s = { day: today(), active: 0, eye: 0, move: 0, lastEye: 0, lastMove: 0, warned: 0, total: (s && s.total) || 0 };
    return s;
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var isBusy = false, pending = null, open = false, lastInput = Date.now();
  ["pointerdown", "keydown", "touchstart", "wheel", "scroll"].forEach(function (ev) {
    window.addEventListener(ev, function () { lastInput = Date.now(); }, { passive: true, capture: true });
  });

  /* ---------- стиль ---------- */
  var css = document.createElement("style");
  css.textContent =
    ".hz-ov{position:fixed;inset:0;z-index:9000;background:radial-gradient(circle at 20% 10%,#10b98155,transparent 55%),radial-gradient(circle at 90% 90%,#2f6fdb55,transparent 55%),#06231a;color:#fff;display:flex;align-items:center;justify-content:center;padding:18px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;overflow:auto}" +
    ".hz-box{max-width:460px;width:100%;text-align:center}" +
    ".hz-k{display:inline-block;background:rgba(255,255,255,.12);border-radius:999px;padding:5px 12px;font-weight:800;font-size:13px;letter-spacing:.3px}" +
    ".hz-ic{font-size:96px;line-height:1;margin:18px 0 6px;display:inline-block}" +
    ".hz-t{font-size:26px;font-weight:900;margin:6px 0}" +
    ".hz-d{font-size:17px;opacity:.92;line-height:1.45;min-height:76px}" +
    ".hz-ring{position:relative;width:120px;height:120px;margin:14px auto}" +
    ".hz-ring svg{transform:rotate(-90deg)}" +
    ".hz-ring b{position:absolute;inset:0;display:grid;place-items:center;font-size:38px;font-weight:900;font-variant-numeric:tabular-nums}" +
    ".hz-dots{display:flex;gap:6px;justify-content:center;margin:8px 0 14px}" +
    ".hz-dots i{width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.25)}.hz-dots i.on{background:#34d399}.hz-dots i.cur{background:#fbbf24;transform:scale(1.3)}" +
    ".hz-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}" +
    ".hz-b{border:0;border-radius:14px;padding:13px 18px;font:inherit;font-weight:900;cursor:pointer;background:rgba(255,255,255,.14);color:#fff}" +
    ".hz-b.p{background:#34d399;color:#06231a}" +
    ".hz-why{margin-top:14px;font-size:13px;opacity:.75;line-height:1.4}" +
    ".hz-pill{position:fixed;left:12px;bottom:12px;z-index:8000;border:0;border-radius:999px;padding:8px 12px;background:#065f46;color:#fff;font:800 13px system-ui,sans-serif;box-shadow:0 6px 16px rgba(0,0,0,.25);cursor:pointer}" +
    "@keyframes hz-far{0%,100%{transform:scale(1)}50%{transform:scale(.7)}}" +
    "@keyframes hz-blink{0%,40%,100%{transform:scaleY(1)}45%,55%{transform:scaleY(.1)}}" +
    "@keyframes hz-roll{0%{transform:translate(0,-14px)}25%{transform:translate(14px,0)}50%{transform:translate(0,14px)}75%{transform:translate(-14px,0)}100%{transform:translate(0,-14px)}}" +
    "@keyframes hz-palm{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}" +
    "@keyframes hz-neck{0%,100%{transform:rotate(0)}25%{transform:rotate(-22deg)}75%{transform:rotate(22deg)}}" +
    "@keyframes hz-rot{from{transform:rotate(0)}to{transform:rotate(360deg)}}" +
    "@keyframes hz-up{0%,100%{transform:translateY(10px)}50%{transform:translateY(-22px)}}" +
    "@keyframes hz-squat{0%,100%{transform:translateY(0) scaleY(1)}50%{transform:translateY(18px) scaleY(.82)}}" +
    "@keyframes hz-march{0%,100%{transform:translateX(-10px) rotate(-6deg)}50%{transform:translateX(10px) rotate(6deg)}}" +
    "@keyframes hz-hand{0%,100%{transform:scale(1)}50%{transform:scale(.75)}}" +
    "@keyframes hz-breath{0%,100%{transform:scale(.85)}45%,60%{transform:scale(1.2)}}" +
    ".hz-a-far{animation:hz-far 4s ease-in-out infinite}.hz-a-blink{animation:hz-blink 1.6s infinite}.hz-a-roll{animation:hz-roll 3s linear infinite}.hz-a-palm{animation:hz-palm 1.2s ease-in-out infinite}" +
    ".hz-a-neck{animation:hz-neck 3s ease-in-out infinite}.hz-a-rot{animation:hz-rot 2s linear infinite}.hz-a-up{animation:hz-up 2s ease-in-out infinite}.hz-a-squat{animation:hz-squat 1.6s ease-in-out infinite}" +
    ".hz-a-march{animation:hz-march .8s ease-in-out infinite}.hz-a-hand{animation:hz-hand 1s ease-in-out infinite}.hz-a-breath{animation:hz-breath 14s ease-in-out infinite}" +
    "@media (prefers-reduced-motion:reduce){.hz-ic{animation:none!important}}";
  document.head.appendChild(css);

  /* ---------- үзіліс экраны ---------- */
  function fmt(sec) { var m = Math.round(sec / 60); return m < 60 ? m + " мин" : Math.floor(m / 60) + " сағ " + (m % 60) + " мин"; }

  function show(kind) {
    if (open) return;
    if (isBusy) { pending = pending === "move" ? "move" : kind; return; }
    open = true;
    var steps = kind === "move" ? MOVE_STEPS : EYE_STEPS;
    var head = kind === "move" ? "🤸 СЕРГІТУ СӘТІ · 2 МИНУТ" : "👀 КӨЗГЕ ДЕМАЛЫС · 1 МИНУТ";
    var why = kind === "move"
      ? (S.active >= 600 ? "Сен " + fmt(S.active) + " бойы отырдың. " : "") + "Ұзақ қозғалмай отыру арқаны, мойынды, қан айналымын әлсіретеді. Қимылдағаннан кейін ми жақсы ойлайды!"
      : "20 минут экранға қарадың. 20–20–20 ережесі: әр 20 минутта 20 секунд 6 метрден алысқа қара — көз бұлшықеті босаңсып, көз шаршамайды.";
    var ov = document.createElement("div"); ov.className = "hz-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", head);
    document.body.appendChild(ov);
    var i = 0, left = 0, tm = null;
    function draw() {
      var st = steps[i]; left = st.s;
      ov.innerHTML = '<div class="hz-box"><span class="hz-k">' + head + '</span>' +
        '<div><span class="hz-ic hz-a-' + st.a + '">' + st.ic + '</span></div>' +
        '<div class="hz-t">' + (i + 1) + '. ' + st.t + '</div><div class="hz-d">' + st.d + '</div>' +
        '<div class="hz-ring"><svg width="120" height="120"><circle cx="60" cy="60" r="52" stroke="rgba(255,255,255,.15)" stroke-width="10" fill="none"/><circle id="hzC" cx="60" cy="60" r="52" stroke="#34d399" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="0"/></svg><b id="hzN">' + left + '</b></div>' +
        '<div class="hz-dots">' + steps.map(function (_, k) { return '<i class="' + (k < i ? "on" : k === i ? "cur" : "") + '"></i>'; }).join("") + '</div>' +
        '<div class="hz-row"><button class="hz-b p" id="hzNext">' + (i < steps.length - 1 ? "Келесі →" : "Дайын ✓") + '</button><button class="hz-b" id="hzSkip">Кейін</button></div>' +
        (i === 0 ? '<div class="hz-why">' + why + '</div>' : '') + '</div>';
      ov.querySelector("#hzNext").onclick = next;
      ov.querySelector("#hzSkip").onclick = function () { close(false); };
      clearInterval(tm);
      tm = setInterval(function () {
        left--; var n = ov.querySelector("#hzN"), c = ov.querySelector("#hzC");
        if (n) n.textContent = Math.max(0, left);
        if (c) c.setAttribute("stroke-dashoffset", String(326.7 * (1 - Math.max(0, left) / st.s)));
        if (left <= 0) { clearInterval(tm); beep(); setTimeout(next, 700); }
      }, 1000);
    }
    function next() { if (!open) return; i++; if (i >= steps.length) close(true); else draw(); }
    function close(done) {
      clearInterval(tm); open = false; ov.remove();
      var now = S.active;
      if (kind === "move") { S.lastMove = now; S.lastEye = now; if (done) S.move++; }
      else { S.lastEye = now; if (done) S.eye++; }
      if (!done) { if (kind === "move") S.lastMove = now - MOVE + 5 * 60; else S.lastEye = now - EYE + 3 * 60; } // «кейін» — 5 / 3 минуттан соң қайта ескертеді
      save();
      if (done) {
        var xp = kind === "move" ? 15 : 5;
        if (typeof API.onDone === "function") { try { API.onDone(xp, kind); } catch (e) {} }
        thanks(kind === "move" ? "🤸 Жарайсың! +" + xp + " ⚡ · денең сергіді" : "👀 Көзің демалды! +" + xp + " ⚡");
      }
      refresh();
    }
    draw();
  }

  function limitScreen() {
    if (open || isBusy) return;
    open = true;
    var ov = document.createElement("div"); ov.className = "hz-ov";
    ov.innerHTML = '<div class="hz-box"><span class="hz-k">💚 ДЕНСАУЛЫҚ САҚШЫСЫ</span><div class="hz-ic hz-a-breath">🌳</div>' +
      '<div class="hz-t">Бүгін ' + fmt(S.active) + ' оқыдың — керемет!</div>' +
      '<div class="hz-d">Енді көзің мен денең ұзағырақ демалысқа лайық. Кемінде 15–20 минут экраннан алыс бол: далаға шық, үй шаруасына көмектес, доп ойна. Демалған ми жаңа білімді жақсы есте сақтайды.</div>' +
      '<div class="hz-row" style="margin-top:16px"><button class="hz-b p" id="hzMove">🤸 Сергіту жаттығуы</button><button class="hz-b" id="hzOk">Түсіндім</button></div>' +
      '<div class="hz-why">' + TIPS.join("<br>") + '</div></div>';
    document.body.appendChild(ov);
    S.warned = S.active; save();
    ov.querySelector("#hzOk").onclick = function () { open = false; ov.remove(); };
    ov.querySelector("#hzMove").onclick = function () { open = false; ov.remove(); show("move"); };
  }

  var tEl;
  function thanks(m) {
    if (!tEl) { tEl = document.createElement("div"); tEl.style.cssText = "position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:9100;background:#065f46;color:#fff;font:800 15px system-ui,sans-serif;border-radius:999px;padding:10px 16px;box-shadow:0 8px 20px rgba(0,0,0,.25);transition:opacity .3s;pointer-events:none"; document.body.appendChild(tEl); }
    tEl.textContent = m; tEl.style.opacity = "1"; clearTimeout(tEl._t); tEl._t = setTimeout(function () { tEl.style.opacity = "0"; }, 2600);
  }
  function beep() {
    try { var C = window.AudioContext || window.webkitAudioContext; if (!C) return; var c = beep.c || (beep.c = new C()), o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; g.gain.value = .06; o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + .15); } catch (e) {}
  }

  /* ---------- уақыт есебі ---------- */
  var pill = null;
  function refresh() {
    if (typeof API.onTick === "function") { try { API.onTick(stats()); } catch (e) {} }
    if (pill) pill.textContent = "💚 " + fmt(S.active);
  }
  setInterval(function () {
    if (document.visibilityState !== "visible") return;
    if (Date.now() - lastInput > 5 * 60 * 1000) return; // 5 минут ешкім жоқ болса, санамаймыз
    if (S.day !== today()) S = load();
    S.active += 5; S.total = (S.total || 0) + 5;
    if (S.active % 30 === 0) save();
    if (!open) {
      if (S.active - S.lastMove >= MOVE) show("move");
      else if (S.active - S.lastEye >= EYE) show("eye");
      else if (S.active >= DAY && S.active - (S.warned || 0) >= 30 * 60) limitScreen();
    }
    if (S.active % 60 === 0) refresh();
  }, 5000);
  window.addEventListener("pagehide", save);

  function stats() { return { active: S.active, eye: S.eye, move: S.move, nextEye: Math.max(0, EYE - (S.active - S.lastEye)), nextMove: Math.max(0, MOVE - (S.active - S.lastMove)), fmt: fmt, tips: TIPS }; }

  var API = {
    busy: function (b) { isBusy = !!b; if (!isBusy && pending) { var k = pending; pending = null; setTimeout(function () { show(k); }, 1200); } },
    show: show, stats: stats, fmt: fmt, tips: TIPS, onDone: null, onTick: null,
    pill: function () { if (pill || document.querySelector("[data-hz-nopill]")) return; pill = document.createElement("button"); pill.className = "hz-pill"; pill.title = "Денсаулық сақшысы: бүгінгі экран уақыты. Басып — сергіту жаттығуы"; pill.onclick = function () { show("move"); }; document.body.appendChild(pill); refresh(); }
  };
  window.SHYN_HEALTH = API;
  if (document.readyState !== "loading") setTimeout(API.pill, 0); else document.addEventListener("DOMContentLoaded", function () { setTimeout(API.pill, 0); });
})();
