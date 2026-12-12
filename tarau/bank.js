/* Шың 140 — тарау (бөлім) тесттері: әр оқушыға сұрақтар жаңадан құрастырылады (көшіруге болмайды).
 * Әр тест 20 сұрақ, 45 минут. Сұрақ: {q, a, o:[4 нұсқа], s: шешу жолы, lo: оқу мақсаты}.
 * Жаңа тест қосу: TESTS тізіміне {id, g, subj, title, ktj, desc, make()} қосыңыз.
 * Мұғалім өз сұрақтарын сайттағы «➕ Өз тестіңіз» арқылы да енгізе алады.
 */
(function () {
  "use strict";
  var R = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var P = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var gcd = function (a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; };
  var lcm = function (a, b) { return a / gcd(a, b) * b; };
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ================= бөлшектер ================= */
  function F(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return { n: n / g, d: d / g }; }
  var add = function (a, b) { return F(a.n * b.d + b.n * a.d, a.d * b.d); };
  var sub = function (a, b) { return F(a.n * b.d - b.n * a.d, a.d * b.d); };
  var mul = function (a, b) { return F(a.n * b.n, a.d * b.d); };
  var div = function (a, b) { return F(a.n * b.d, a.d * b.n); };
  var eq = function (a, b) { return a.n * b.d === b.n * a.d; };
  function fr(n, d) { return '<span class="fr"><sup>' + n + '</sup><sub>' + d + '</sub></span>'; }
  // бөлшекті көрсету: бүтін, жай бөлшек немесе аралас сан
  function H(x, keepImproper) {
    if (x.d === 1) return String(x.n).replace("-", "−");
    var neg = x.n < 0, n = Math.abs(x.n);
    if (!keepImproper && n > x.d) { var w = Math.floor(n / x.d), r = n % x.d; return (neg ? "−" : "") + w + fr(r, x.d); }
    return (neg ? "−" : "") + fr(n, x.d);
  }
  var M = function (w, n, d) { return F(w * d + n, d); }; // аралас сан
  function fracOpts(ans, wrongs, keep) {
    var vals = [ans], out = [H(ans, keep)];
    wrongs.forEach(function (w) { if (!w || !isFinite(w.n / w.d) || w.d === 0) return; if (vals.some(function (v) { return eq(v, w); })) return; if (out.length < 4) { vals.push(w); out.push(H(w, keep)); } });
    var k = 1;
    while (out.length < 4) { var w2 = F(ans.n * (k + 1) + k, ans.d * (k % 2 ? 1 : 2)); if (!vals.some(function (v) { return eq(v, w2); })) { vals.push(w2); out.push(H(w2, keep)); } k++; }
    return { a: out[0], o: shuffle(out) };
  }
  function numOpts(a, ws) { var out = [String(a)]; ws.forEach(function (w) { w = String(w); if (out.indexOf(w) < 0 && out.length < 4) out.push(w); }); var k = 1; while (out.length < 4) { var w = String(a + k * 3); if (out.indexOf(w) < 0) out.push(w); k++; } return { a: out[0], o: shuffle(out) }; }
  function Q(q, ao, s, lo) { return { q: q, a: ao.a, o: ao.o, s: s, lo: lo }; }
  function properF(maxD) { var d = R(3, maxD), n = R(1, d - 1); return F(n, d); }

  var G5 = {
    // 5.1.2.16 ортақ бөлімге келтіру, салыстыру
    common: function () {
      var b = P([2, 3, 4, 5, 6, 8, 9, 10, 12]), d = P([3, 4, 5, 6, 8, 9, 10, 12, 15]); while (d === b) d = P([3, 4, 6, 8, 9, 10, 12, 15]);
      var L = lcm(b, d);
      return Q(fr(R(1, b - 1), b) + " және " + fr(R(1, d - 1), d) + " бөлшектерінің ең кіші ортақ бөлімін тап.", numOpts(L, [b * d === L ? L * 2 : b * d, b + d, Math.max(b, d), L / gcd(L, 2) === L ? L * 3 : L / 2]),
        "Ең кіші ортақ бөлім — бөлімдердің ЕКОЕ-сі: ЕКОЕ(" + b + "; " + d + ") = " + L + ".", "5.1.2.16");
    },
    expand: function () { var d = P([3, 4, 5, 6, 7, 8]), n = R(1, d - 1), k = R(2, 6); while (gcd(n, d) > 1) n = R(1, d - 1); var ao = numOpts(n * k, [n + k, n * k + k, d * k - n, n * (k + 1)]);
      return Q(fr(n, d) + " = " + fr("?", d * k) + ". Сұрақ белгісінің орнына қандай сан тұрады?", ao, "Бөлімді " + k + " есе үлкейттік, сондықтан алымды да " + k + "-ге көбейтеміз: " + n + "·" + k + " = " + n * k + ".", "5.1.2.16"); },
    compare: function () { var a = properF(9), b = properF(9); while (eq(a, b)) b = properF(9); var s = a.n * b.d > b.n * a.d ? ">" : "<";
      var o = shuffle([">", "<", "=", "салыстыруға болмайды"]);
      return { q: "Салыстыр: " + H(a) + " ☐ " + H(b), a: s, o: o, s: "Ортақ бөлімге келтіреміз: " + fr(a.n * b.d, a.d * b.d) + " және " + fr(b.n * a.d, a.d * b.d) + ". Алымдарын салыстырамыз: " + s + ".", lo: "5.1.2.16" }; },
    biggest: function () { var arr = [], tries = 0; while (arr.length < 4 && tries < 50) { tries++; var f = properF(10); if (!arr.some(function (x) { return eq(x, f); })) arr.push(f); }
      var mx = arr.reduce(function (m, x) { return x.n * m.d > m.n * x.d ? x : m; }); var o = arr.map(function (x) { return H(x); });
      return { q: "Ең үлкен бөлшекті тап.", a: H(mx), o: shuffle(o), s: "Барлық бөлшекті ортақ бөлімге келтіріп, алымдарын салыстырамыз. Ең үлкені: " + H(mx) + ".", lo: "5.1.2.16" }; },
    // 5.1.2.17 бөлімдері бірдей
    sameDen: function () { var d = R(5, 15), a = R(1, d - 2), b = R(1, d - 1 - a), plus = Math.random() < .6; if (!plus && a < b) { var t = a; a = b; b = t; } if (!plus && a === b) a++;
      var ans = plus ? F(a + b, d) : F(a - b, d);
      var ao = fracOpts(ans, [F(plus ? a + b : a - b, d + d), F(plus ? a + b : Math.abs(a - b) + 1, d), F(plus ? a + b + 1 : a - b + 2, d)]);
      return Q("Есепте: " + fr(a, d) + (plus ? " + " : " − ") + fr(b, d), ao, "Бөлімдері бірдей бөлшектерде алымдарын " + (plus ? "қосамыз" : "азайтамыз") + ", бөлімі өзгермейді: " + fr(plus ? a + b : a - b, d) + (eq(ans, F(plus ? a + b : a - b, d)) && gcd(plus ? a + b : a - b, d) > 1 ? " = " + H(ans) : "") + ".", "5.1.2.17"); },
    // 5.1.2.18 бөлімдері әртүрлі
    diffDen: function () { var a = properF(8), b = properF(9); while (a.d === b.d) b = properF(9); var plus = Math.random() < .55; if (!plus && a.n * b.d < b.n * a.d) { var t = a; a = b; b = t; }
      var ans = plus ? add(a, b) : sub(a, b);
      var naive = F(plus ? a.n + b.n : Math.abs(a.n - b.n) || 1, plus ? a.d + b.d : Math.abs(a.d - b.d) || 1);
      var ao = fracOpts(ans, [naive, F(plus ? a.n + b.n : Math.abs(a.n - b.n) + 1, a.d * b.d), plus ? sub(a, b) : add(a, b)]);
      var L = lcm(a.d, b.d);
      return Q("Есепте: " + H(a) + (plus ? " + " : " − ") + H(b), ao, "Ортақ бөлім " + L + ": " + fr(a.n * L / a.d, L) + (plus ? " + " : " − ") + fr(b.n * L / b.d, L) + " = " + H(ans) + ". Алымдар мен бөлімдерді жеке қосуға болмайды!", "5.1.2.18"); },
    // 5.1.2.19 натурал саннан бөлшекті азайту
    natMinus: function () { var w = R(2, 9), f = properF(9); var ans = sub(F(w, 1), f);
      var ao = fracOpts(ans, [F((w - 1) * f.d + f.n + f.d, f.d), M(w, -f.n + f.d, f.d), F(w * f.d - f.n + f.d, f.d), M(w - 1, f.n, f.d)]);
      return Q("Есепте: " + w + " − " + H(f), ao, w + " = " + (w - 1) + fr(f.d, f.d) + ", сондықтан " + (w - 1) + fr(f.d, f.d) + " − " + H(f) + " = " + H(ans) + ".", "5.1.2.19"); },
    // 5.1.2.20 аралас сандарды қосу және азайту
    mixed: function () { var da = P([3, 4, 5, 6]), db = P([2, 3, 4, 6]); var a = M(R(1, 6), R(1, da - 1), da), b = M(R(1, 4), R(1, db - 1), db); var plus = Math.random() < .55;
      if (!plus && a.n * b.d < b.n * a.d) { var t = a; a = b; b = t; } var ans = plus ? add(a, b) : sub(a, b);
      var ao = fracOpts(ans, [add(ans, F(1, 1)), sub(ans, F(1, 1)), plus ? sub(a, b) : add(a, b), add(ans, F(1, ans.d))]);
      return Q("Есепте: " + H(a) + (plus ? " + " : " − ") + H(b), ao, "Бүтін бөліктерін және бөлшек бөліктерін бөлек " + (plus ? "қосамыз" : "азайтамыз") + " (қажет болса, бір бүтінді бөлшекке айналдырамыз). Жауабы: " + H(ans) + ".", "5.1.2.20"); },
    // 5.1.2.21 көбейту
    mult: function () { var useMixed = Math.random() < .45; var a = useMixed ? M(R(1, 3), 1, P([2, 3, 4])) : properF(9), b = properF(9);
      var ans = mul(a, b);
      var ao = fracOpts(ans, [F(a.n * b.n, a.d + b.d), F(a.n + b.n, a.d * b.d), div(a, b), add(a, b)]);
      return Q("Есепте: " + H(a) + " · " + H(b), ao, (useMixed ? "Аралас санды бұрыс бөлшекке айналдырамыз: " + H(a, true) + ". " : "") + "Алымын алымына, бөлімін бөліміне көбейтеміз: " + fr(a.n * b.n, a.d * b.d) + " = " + H(ans) + ".", "5.1.2.21"); },
    multNat: function () { var f = properF(9), k = R(2, 9); var ans = mul(f, F(k, 1));
      var ao = fracOpts(ans, [F(f.n * k, f.d * k), F(f.n, f.d * k), F(f.n + k, f.d)]);
      return Q("Есепте: " + H(f) + " · " + k, ao, "Натурал санға көбейткенде алымын ғана көбейтеміз: " + fr(f.n * k, f.d) + " = " + H(ans) + ".", "5.1.2.21"); },
    // 5.1.1.12, 5.1.2.22 өзара кері сандар
    recip: function () { var t = R(0, 2), x;
      if (t === 0) x = properF(9); else if (t === 1) x = F(R(2, 12), 1); else x = M(R(1, 4), 1, P([2, 3, 4, 5]));
      var ans = F(x.d, x.n);
      var ao = fracOpts(ans, [x, F(-x.n, x.d), F(x.d, x.n + x.d), F(x.n + 1, x.d)], true);
      return Q(H(x) + " санына кері санды тап.", ao, "Өзара кері сандардың көбейтіндісі 1-ге тең. " + (t === 2 ? H(x) + " = " + H(x, true) + ", " : "") + "Кері сан: " + H(ans, true) + ".", t ? "5.1.2.22" : "5.1.1.12"); },
    recipDef: function () { var x = properF(9), y = F(x.d, x.n); return { q: H(x) + " · " + H(y, true) + " көбейтіндісі неге тең?", a: "1", o: shuffle(["1", "0", H(mul(x, x)), "2"]), s: "Бұл — өзара кері сандар, олардың көбейтіндісі 1-ге тең.", lo: "5.1.1.12" }; },
    // 5.1.2.23 бөлу
    divide: function () { var useMixed = Math.random() < .4; var a = useMixed ? M(R(1, 4), 1, P([2, 3, 4])) : properF(9), b = properF(9);
      var ans = div(a, b);
      var ao = fracOpts(ans, [mul(a, b), F(a.n * b.n, a.d * b.d + 1), div(b, a)]);
      return Q("Есепте: " + H(a) + " : " + H(b), ao, (useMixed ? "Аралас санды бұрыс бөлшекке айналдырамыз: " + H(a, true) + ". " : "") + "Бөлшекке бөлу — оған кері санға көбейту: " + H(a, true) + " · " + H(F(b.d, b.n), true) + " = " + H(ans) + ".", "5.1.2.23"); },
    divNat: function () { var f = properF(9), k = R(2, 6); var ans = div(f, F(k, 1));
      var ao = fracOpts(ans, [F(f.n * k, f.d), F(f.n, f.d + k), F(k * f.d, f.n)]);
      return Q("Есепте: " + H(f) + " : " + k, ao, "Натурал санға бөлгенде бөлімін көбейтеміз: " + fr(f.n, f.d * k) + " = " + H(ans) + ".", "5.1.2.23"); },
    // мәтінді есептер
    wordAdd: function () { var a = properF(6), b = properF(7); while (a.n * b.d + b.n * a.d >= a.d * b.d || a.d === b.d) { a = properF(6); b = properF(7); } var ans = add(a, b);
      var ao = fracOpts(ans, [F(a.n + b.n, a.d + b.d), sub(F(1, 1), ans), sub(a, b).n > 0 ? sub(a, b) : sub(b, a)]);
      return Q("Саяхатшы бірінші күні жолдың " + H(a) + " бөлігін, екінші күні " + H(b) + " бөлігін жүрді. Екі күнде жолдың қандай бөлігін жүрді?", ao, H(a) + " + " + H(b) + " = " + H(ans) + ".", "5.1.2.18"); },
    wordRest: function () { var a = properF(6), b = properF(8); while (a.n * b.d + b.n * a.d >= a.d * b.d || a.d === b.d) { a = properF(6); b = properF(8); } var ans = sub(F(1, 1), add(a, b));
      var ao = fracOpts(ans, [add(a, b), sub(F(1, 1), a), sub(F(1, 1), b)]);
      return Q("Оқушы кітаптың " + H(a) + " бөлігін дүйсенбіде, " + H(b) + " бөлігін сейсенбіде оқыды. Кітаптың қандай бөлігі оқылмай қалды?", ao, "1 − (" + H(a) + " + " + H(b) + ") = 1 − " + H(add(a, b)) + " = " + H(ans) + ".", "5.1.2.19"); },
    wordMul: function () { var k = P([12, 18, 24, 30, 36, 40, 45, 60]), d = P([2, 3, 4, 5, 6].filter(function (x) { return k % x === 0; })), n = R(1, d - 1); var ans = k / d * n;
      return Q("Сыныпта " + k + " оқушы бар. Олардың " + fr(n, d) + " бөлігі олимпиадаға қатысты. Неше оқушы қатысты?", numOpts(ans, [k / d, k - ans, ans + n]), k + " · " + fr(n, d) + " = " + k + " : " + d + " · " + n + " = " + ans + ".", "5.1.2.21"); },
    wordDiv: function () { var part = P([2, 3, 4, 5]), whole = part * R(3, 9) * R(1, 2), num = R(1, part - 1); while (whole * num % part) whole++; var known = whole * num / part;
      return Q("Санның " + fr(num, part) + " бөлігі " + known + "-ге тең. Сол санды тап.", numOpts(whole, [known * num, Math.round(known / part * num) || known + 1, known + part]), "Бөлігі бойынша санды табу үшін бөлшекке бөлеміз: " + known + " : " + fr(num, part) + " = " + known + " · " + fr(part, num) + " = " + whole + ".", "5.1.2.23"); }
  };
  function take(plan) { var out = [], seen = {}; plan.forEach(function (p) { var gen = G5[p[0]], k = 0, n = 0; while (n < p[1] && k < 60) { k++; var q = gen(); if (seen[q.q]) continue; seen[q.q] = 1; out.push(q); n++; } }); return out; }

  /* ================= тригонометрия (10-сынып) ================= */
  // бұрыш π-дің бөлігі ретінде: [алым, бөлім]
  function pi(p, q) { if (p === 0) return "0"; var g = gcd(p, q); p /= g; q /= g; var s = p < 0 ? "−" : ""; p = Math.abs(p); return s + (p === 1 ? "" : p) + "π" + (q === 1 ? "" : "/" + q); }
  function piR(r) { return pi(r[0], r[1]); }
  function addR(a, b) { return [a[0] * b[1] + b[0] * a[1], a[1] * b[1]]; }
  function negR(a) { return [-a[0], a[1]]; }
  function term(r, per) { return r[0] === 0 ? per : piR(r) + " + " + per; }
  function P2(k) { return k === 1 ? "2πn" : k === 2 ? "πn" : "2πn/" + k; }
  function P1(k) { return k === 1 ? "πn" : "πn/" + k; }
  var VAL = { // мәні: {h: көрсету, as: arcsin, ac: arccos, at: arctg}
    "0": { h: "0", as: [0, 1], ac: [1, 2], at: [0, 1] },
    "1/2": { h: fr(1, 2), as: [1, 6], ac: [1, 3] }, "-1/2": { h: "−" + fr(1, 2), as: [-1, 6], ac: [2, 3] },
    "r2": { h: fr("√2", 2), as: [1, 4], ac: [1, 4] }, "-r2": { h: "−" + fr("√2", 2), as: [-1, 4], ac: [3, 4] },
    "r3": { h: fr("√3", 2), as: [1, 3], ac: [1, 6] }, "-r3": { h: "−" + fr("√3", 2), as: [-1, 3], ac: [5, 6] },
    "1": { h: "1", at: [1, 4] }, "-1": { h: "−1", at: [-1, 4] }, "s3": { h: "√3", at: [1, 3] }, "-s3": { h: "−√3", at: [-1, 3] },
    "s33": { h: fr("√3", 3), at: [1, 6] }, "-s33": { h: "−" + fr("√3", 3), at: [-1, 6] }
  };
  var SINV = ["1/2", "-1/2", "r2", "-r2", "r3", "-r3"], TGV = ["1", "-1", "s3", "-s3", "s33", "-s33", "0"];
  function opts4(a, ws) { var o = [a]; ws.forEach(function (w) { if (o.indexOf(w) < 0 && o.length < 4) o.push(w); }); return { a: a, o: shuffle(o) }; }
  function sinSol(r, k) { // sin(kx) = a жалпы шешімі
    var per = k === 1 ? "πn" : "πn/" + k, rr = [r[0], r[1] * k];
    if (r[0] === 0) return per;
    return (r[0] > 0 ? "(−1)ⁿ·" : "(−1)ⁿ⁺¹·") + pi(Math.abs(rr[0]), rr[1]) + " + " + per;
  }
  var GT = {
    arc: function () { var t = R(0, 2), key, ans, ws, txt;
      if (t === 0) { key = P(SINV); ans = piR(VAL[key].as); txt = "arcsin(" + VAL[key].h + ")"; ws = [piR(VAL[key].ac), piR(negR(VAL[key].as)), piR(addR([1, 1], negR(VAL[key].as)))]; }
      else if (t === 1) { key = P(SINV); ans = piR(VAL[key].ac); txt = "arccos(" + VAL[key].h + ")"; ws = [piR(VAL[key].as), piR(negR(VAL[key].ac)), piR(addR([1, 2], VAL[key].ac))]; }
      else { key = P(TGV.slice(0, 6)); ans = piR(VAL[key].at); txt = "arctg(" + VAL[key].h + ")"; ws = [piR(negR(VAL[key].at)), piR(addR(VAL[key].at, [1, 2])), piR(addR([1, 1], VAL[key].at))]; }
      return Q("Есепте: " + txt, opts4(ans, ws), "Кесте мәндері: arcsin a ∈ [−π/2; π/2], arccos a ∈ [0; π], arctg a ∈ (−π/2; π/2). Жауабы: " + ans + ".", "10.3"); },
    sinEq: function () { var key = P(SINV.concat(["0", "1", "-1"])), k = P([1, 1, 1, 2, 3]), r, ans, s;
      if (key === "1") { ans = term([1, 2 * k], P2(k)); s = "sin t = 1 ⇒ t = π/2 + 2πn"; }
      else if (key === "-1") { ans = term([-1, 2 * k], P2(k)); s = "sin t = −1 ⇒ t = −π/2 + 2πn"; }
      else { r = VAL[key].as; ans = sinSol(r, k); s = "sin t = a ⇒ t = (−1)ⁿ·arcsin a + πn, arcsin(" + VAL[key].h + ") = " + piR(r); }
      var h = key === "1" ? "1" : key === "-1" ? "−1" : VAL[key].h, arg = k === 1 ? "x" : k + "x";
      var ws = key === "1" || key === "-1" ? [term([key === "1" ? 1 : -1, 2 * k], P1(k)), term([key === "1" ? -1 : 1, 2 * k], P2(k)), term([key === "1" ? 1 : -1, k], P2(k)), P1(k)] :
        key === "0" ? [P2(k) === P1(k) ? "2πn" : P2(k), term([1, 2 * k], P1(k)), "π/2 + 2πn", "π + 2πn"] :
        ["±" + pi(Math.abs(r[0]), r[1] * k) + " + " + P2(k), sinSol(negR(r), k), (r[0] > 0 ? "(−1)ⁿ·" : "(−1)ⁿ⁺¹·") + pi(Math.abs(r[0]), r[1] * k) + " + " + P2(k), sinSol([VAL[key].ac[0] * (r[0] < 0 ? -1 : 1), VAL[key].ac[1]], k)];
      return Q("Теңдеуді шеш: sin " + arg + " = " + h + " (n ∈ Z)", opts4(ans, ws), s + (k > 1 ? "; " + k + "x = … теңдігін " + k + "-ге бөлеміз" : "") + ". Жауабы: x = " + ans + ".", "10.3.1"); },
    cosEq: function () { var key = P(SINV.concat(["0", "1", "-1"])), k = P([1, 1, 1, 2]), per2 = P2(k), per = P1(k), ans, ws, s;
      if (key === "1") { ans = per2; ws = [per, term([1, 2 * k], per2), term([1, k], per2)]; s = "cos t = 1 ⇒ t = 2πn"; }
      else if (key === "-1") { ans = term([1, k], per2); ws = [term([1, k], per), term([-1, 2 * k], per2), per2]; s = "cos t = −1 ⇒ t = π + 2πn"; }
      else if (key === "0") { ans = term([1, 2 * k], per); ws = [term([1, 2 * k], per2), per, term([1, k], per2)]; s = "cos t = 0 ⇒ t = π/2 + πn"; }
      else { var c = VAL[key].ac; ans = "±" + pi(c[0], c[1] * k) + " + " + per2; ws = ["±" + pi(c[0], c[1] * k) + " + " + per, (VAL[key].as[0] > 0 ? "(−1)ⁿ·" : "(−1)ⁿ⁺¹·") + pi(Math.abs(VAL[key].as[0]), VAL[key].as[1] * k) + " + " + per, "±" + pi(c[1] - c[0], c[1] * k) + " + " + per2]; s = "cos t = a ⇒ t = ±arccos a + 2πn, arccos(" + VAL[key].h + ") = " + piR(c); }
      var h = key === "1" ? "1" : key === "-1" ? "−1" : VAL[key].h;
      return Q("Теңдеуді шеш: cos " + (k === 1 ? "x" : k + "x") + " = " + h + " (n ∈ Z)", opts4(ans, ws), s + ". Жауабы: x = " + ans + ".", "10.3.1"); },
    tgEq: function () { var key = P(TGV), ctg = Math.random() < .3, t = VAL[key].at, ans, ws, s;
      if (ctg) { var c = addR([1, 2], negR(t)); ans = term(c, "πn"); ws = [term(t, "πn"), term(c, "2πn"), term(negR(c), "πn")]; s = "ctg x = a ⇒ x = arcctg a + πn, arcctg(" + VAL[key].h + ") = " + piR(c); }
      else { ans = term(t, "πn"); ws = [term(t, "2πn"), t[0] ? term(negR(t), "πn") : "π/2 + πn", "±" + (t[0] ? piR([Math.abs(t[0]), t[1]]) : "π/4") + " + πn", term(addR(t, [1, 2]), "πn")]; s = "tg x = a ⇒ x = arctg a + πn, arctg(" + VAL[key].h + ") = " + piR(t); }
      return Q("Теңдеуді шеш: " + (ctg ? "ctg" : "tg") + " x = " + VAL[key].h + " (n ∈ Z)", opts4(ans, ws), s + ". Жауабы: x = " + ans + ".", "10.3.1"); },
    linEq: function () { var key = P(["1/2", "r2", "r3", "-1/2"]), m = P([2, 4]), f = Math.random() < .5 ? "sin" : "cos";
      var nums = { "1/2": [1, 2], "r2": ["√2", 2], "r3": ["√3", 2], "-1/2": [-1, 2] }[key];
      var rhs = key === "1/2" ? m / 2 : key === "-1/2" ? -m / 2 : (m / 2 === 1 ? "" : m / 2) + (key === "r2" ? "√2" : "√3");
      var q = m + f + " x " + (String(rhs)[0] === "-" ? "+ " + String(rhs).slice(1) : "− " + rhs) + " = 0";
      var r = f === "sin" ? VAL[key].as : VAL[key].ac;
      var ans = f === "sin" ? sinSol(r, 1) : "±" + piR(r) + " + 2πn";
      var ws = f === "sin" ? ["±" + piR([Math.abs(r[0]), r[1]]) + " + 2πn", sinSol(negR(r), 1), (r[0] > 0 ? "(−1)ⁿ·" : "(−1)ⁿ⁺¹·") + piR([Math.abs(r[0]), r[1]]) + " + 2πn"] : ["±" + piR(r) + " + πn", (VAL[key].as[0] > 0 ? "(−1)ⁿ·" : "(−1)ⁿ⁺¹·") + piR([Math.abs(VAL[key].as[0]), VAL[key].as[1]]) + " + πn", "±" + piR([r[1] - r[0], r[1]]) + " + 2πn"];
      return Q("Теңдеуді шеш: " + q + " (n ∈ Z)", opts4(ans, ws), f + " x = " + VAL[key].h + " ⇒ x = " + ans + ".", "10.3.1"); },
    quadEq: function () { var C = P([
        ["2sin²x − sin x − 1 = 0", "π/2 + 2πn; (−1)ⁿ⁺¹·π/6 + πn", ["π/2 + 2πn; (−1)ⁿ·π/6 + πn", "−π/2 + 2πn; (−1)ⁿ·π/6 + πn", "π/2 + πn; ±π/3 + 2πn"], "sin x = t: 2t² − t − 1 = 0 ⇒ t = 1 немесе t = −1/2."],
        ["2cos²x − cos x − 1 = 0", "2πn; ±2π/3 + 2πn", ["2πn; ±π/3 + 2πn", "π + 2πn; ±π/3 + 2πn", "πn; ±2π/3 + 2πn"], "cos x = t: 2t² − t − 1 = 0 ⇒ t = 1 немесе t = −1/2."],
        ["2sin²x + sin x − 1 = 0", "−π/2 + 2πn; (−1)ⁿ·π/6 + πn", ["π/2 + 2πn; (−1)ⁿ·π/6 + πn", "−π/2 + 2πn; (−1)ⁿ⁺¹·π/6 + πn", "−π/2 + πn; ±π/6 + 2πn"], "sin x = t: 2t² + t − 1 = 0 ⇒ t = −1 немесе t = 1/2."],
        ["sin²x − sin x = 0", "πn; π/2 + 2πn", ["πn; π/2 + πn", "2πn; π/2 + 2πn", "π/2 + πn"], "sin x(sin x − 1) = 0 ⇒ sin x = 0 немесе sin x = 1."],
        ["cos²x + cos x = 0", "π/2 + πn; π + 2πn", ["π/2 + 2πn; π + 2πn", "πn; π + 2πn", "π/2 + πn; 2πn"], "cos x(cos x + 1) = 0 ⇒ cos x = 0 немесе cos x = −1."],
        ["tg²x − 1 = 0", "±π/4 + πn", ["π/4 + πn", "±π/4 + 2πn", "±π/3 + πn"], "tg²x = 1 ⇒ tg x = ±1 ⇒ x = ±π/4 + πn."],
        ["2cos²x + 3sin x − 3 = 0", "π/2 + 2πn; (−1)ⁿ·π/6 + πn", ["π/2 + 2πn; (−1)ⁿ⁺¹·π/6 + πn", "π/2 + πn; (−1)ⁿ·π/3 + πn", "2πn; ±π/3 + 2πn"], "cos²x = 1 − sin²x: 2sin²x − 3sin x + 1 = 0 ⇒ sin x = 1 немесе sin x = 1/2."],
        ["sin 2x = cos x", "π/2 + πn; (−1)ⁿ·π/6 + πn", ["π/2 + 2πn; (−1)ⁿ·π/6 + πn", "πn; ±π/3 + 2πn", "π/2 + πn; ±π/6 + 2πn"], "2sin x cos x − cos x = 0 ⇒ cos x(2sin x − 1) = 0 ⇒ cos x = 0 немесе sin x = 1/2."]
      ]); return Q("Теңдеуді шеш: " + C[0] + " (n ∈ Z)", opts4(C[1], C[2]), C[3] + " Жауабы: " + C[1] + ".", "10.3.2"); },
    roots: function () { var C = P([["sin x = 1/2", "[0; 2π]", 2], ["cos x = 0", "[0; 2π]", 2], ["sin x = 0", "[0; 2π]", 3], ["cos x = 1", "[0; 4π]", 3], ["tg x = 1", "[0; 2π]", 2], ["sin x = −1", "[0; 2π]", 1], ["cos x = 1/2", "[−π; π]", 2], ["sin 2x = 0", "[0; π]", 3]]);
      return Q(C[0] + " теңдеуінің " + C[1] + " кесіндісіндегі түбірлер санын тап.", numOpts(C[2], [C[2] + 1, C[2] - 1 || 4, C[2] + 2]), "Бірлік шеңберден немесе жалпы шешімнен n-нің қолайлы мәндерін іріктейміз. Жауабы: " + C[2] + ".", "10.3.1"); },
    // тригонометриялық теңсіздіктер
    sinIneq: function () { var key = P(SINV), r = VAL[key].as, sign = P([">", "<", "≥", "≤"]), strict = sign === ">" || sign === "<", L = strict ? "(" : "[", Rb = strict ? ")" : "]", ans, ws;
      var A1 = r, A2 = addR([1, 1], negR(r)); // (arcsin a; π − arcsin a)
      var B1 = addR([-1, 1], negR(r)), B2 = r;   // (−π − arcsin a; arcsin a)
      var iv = function (a, b, per) { return L + term(a, per) + "; " + term(b, per) + Rb; };
      if (sign === ">" || sign === "≥") { ans = iv(A1, A2, "2πn"); ws = [iv(B1, B2, "2πn"), iv(A1, A2, "πn"), iv(negR(VAL[key].ac), VAL[key].ac, "2πn")]; }
      else { ans = iv(B1, B2, "2πn"); ws = [iv(A1, A2, "2πn"), iv(B1, B2, "πn"), iv(VAL[key].ac, addR([2, 1], negR(VAL[key].ac)), "2πn")]; }
      return Q("Теңсіздікті шеш: sin x " + sign + " " + VAL[key].h + " (n ∈ Z)", opts4(ans, ws), "Бірлік шеңберде ординатасы " + VAL[key].h + "-ден " + (sign === ">" || sign === "≥" ? "үлкен" : "кіші") + " нүктелер доғасын аламыз: arcsin(" + VAL[key].h + ") = " + piR(r) + ". Жауабы: x ∈ " + ans + ".", "10.3.3"); },
    cosIneq: function () { var key = P(SINV), c = VAL[key].ac, sign = P([">", "<", "≥", "≤"]), strict = sign === ">" || sign === "<", L = strict ? "(" : "[", Rb = strict ? ")" : "]", ans, ws;
      var iv = function (a, b, per) { return L + term(a, per) + "; " + term(b, per) + Rb; };
      var A = [negR(c), c], B = [c, addR([2, 1], negR(c))];
      if (sign === ">" || sign === "≥") { ans = iv(A[0], A[1], "2πn"); ws = [iv(B[0], B[1], "2πn"), iv(A[0], A[1], "πn"), iv(VAL[key].as, addR([1, 1], negR(VAL[key].as)), "2πn")]; }
      else { ans = iv(B[0], B[1], "2πn"); ws = [iv(A[0], A[1], "2πn"), iv(B[0], B[1], "πn"), iv(addR([-1, 1], negR(VAL[key].as)), VAL[key].as, "2πn")]; }
      return Q("Теңсіздікті шеш: cos x " + sign + " " + VAL[key].h + " (n ∈ Z)", opts4(ans, ws), "Бірлік шеңберде абсциссасы " + VAL[key].h + "-ден " + (sign === ">" || sign === "≥" ? "үлкен" : "кіші") + " нүктелер доғасы: arccos(" + VAL[key].h + ") = " + piR(c) + ". Жауабы: x ∈ " + ans + ".", "10.3.3"); },
    tgIneq: function () { var key = P(TGV.slice(0, 6)), t = VAL[key].at, sign = P([">", "<", "≥", "≤"]), strict = sign === ">" || sign === "<", ans, ws;
      if (sign === ">" || sign === "≥") { ans = (strict ? "(" : "[") + term(t, "πn") + "; π/2 + πn)"; ws = ["(−π/2 + πn; " + term(t, "πn") + (strict ? ")" : "]"), (strict ? "(" : "[") + term(t, "2πn") + "; π/2 + 2πn)", (strict ? "(" : "[") + term(t, "πn") + "; π + πn)"]; }
      else { ans = "(−π/2 + πn; " + term(t, "πn") + (strict ? ")" : "]"); ws = [(strict ? "(" : "[") + term(t, "πn") + "; π/2 + πn)", "(−π/2 + 2πn; " + term(t, "2πn") + (strict ? ")" : "]"), "(" + term(negR(t), "πn") + "; " + term(t, "πn") + (strict ? ")" : "]")]; }
      return Q("Теңсіздікті шеш: tg x " + sign + " " + VAL[key].h + " (n ∈ Z)", opts4(ans, ws), "tg x функциясы (−π/2; π/2) аралығында өседі, периоды π. arctg(" + VAL[key].h + ") = " + piR(t) + ". Жауабы: x ∈ " + ans + ".", "10.3.3"); },
    special: function () { var C = P([["sin x ≤ 1", "x ∈ R (кез келген сан)", ["шешімі жоқ", "x ∈ [0; π]", "x = π/2 + 2πn"]], ["sin x > 1", "шешімі жоқ", ["x ∈ R (кез келген сан)", "x = π/2 + 2πn", "x ∈ (0; π)"]], ["cos x ≥ −1", "x ∈ R (кез келген сан)", ["шешімі жоқ", "x = π + 2πn", "x ∈ [0; π]"]], ["cos x < −1", "шешімі жоқ", ["x = π + 2πn", "x ∈ R (кез келген сан)", "x ∈ (π/2; π)"]], ["|sin x| ≤ 1", "x ∈ R (кез келген сан)", ["шешімі жоқ", "x ∈ [−π/2; π/2]", "x = πn"]]]);
      return Q("Теңсіздікті шеш: " + C[0], opts4(C[1], C[2]), "−1 ≤ sin x ≤ 1 және −1 ≤ cos x ≤ 1 барлық x үшін орындалады. Жауабы: " + C[1] + ".", "10.3.3"); }
  };
  function takeT(plan) { var out = [], seen = {}; plan.forEach(function (p) { var gen = GT[p[0]], k = 0, n = 0; while (n < p[1] && k < 80) { k++; var q = gen(); if (seen[q.q] || q.o.length < 4) continue; seen[q.q] = 1; out.push(q); n++; } }); return out; }

  /* ================= мат. сауаттылық (11-сынып) ================= */
  function takeS(plan) { var S = window.SHYN_GEN, out = [], seen = {}; plan.forEach(function (p) { var gens = S && S.G[p[0]]; if (!gens) return; var k = 0, n = 0; while (n < p[1] && k < 80) { k++; var it; try { it = gens[Math.floor(Math.random() * gens.length)](); } catch (e) { continue; } if (!it || seen[it.q]) continue; if (it.o.indexOf(it.a) < 0) it.o[0] = it.a; seen[it.q] = 1; out.push({ q: it.q, a: it.a, o: it.o, s: it.s || "", lo: p[0] }); n++; } }); return out; }

  var TESTS = [
    { id: "m5-2-1", g: 5, subj: "Математика", title: "Жай бөлшектерді ортақ бөлімге келтіру, қосу және азайту. Аралас сандар", ktj: "2-тоқсан · 1–21-сабақтар · БЖБ №4 · 5.1.2.16–5.1.2.20",
      book: { b: 125, p: 109 }, make: function () { return take([["common", 2], ["expand", 2], ["compare", 2], ["biggest", 1], ["sameDen", 2], ["diffDen", 4], ["natMinus", 2], ["mixed", 3], ["wordAdd", 1], ["wordRest", 1]]); } },
    { id: "m5-2-2", g: 5, subj: "Математика", title: "Жай бөлшектер мен аралас сандарды көбейту және бөлу. Өзара кері сандар", ktj: "2-тоқсан · 22–36-сабақтар · БЖБ №5 · 5.1.2.21–5.1.2.23, 5.1.1.12",
      book: { b: 125, p: 130 }, make: function () { return take([["mult", 4], ["multNat", 2], ["recip", 3], ["recipDef", 1], ["divide", 5], ["divNat", 2], ["wordMul", 2], ["wordDiv", 1]]); } },
    { id: "m5-2-tjb", g: 5, subj: "Математика", title: "2-тоқсан бойынша жиынтық тест: жай бөлшектерге амалдар қолдану", ktj: "2-тоқсан · ТЖБ · 5.1.2.16–5.1.2.23",
      book: { b: 125, p: 109 }, make: function () { return take([["common", 1], ["compare", 1], ["sameDen", 1], ["diffDen", 3], ["natMinus", 1], ["mixed", 3], ["mult", 2], ["recip", 1], ["divide", 3], ["divNat", 1], ["wordRest", 1], ["wordMul", 1], ["wordDiv", 1]]); } },
    { id: "a10-trig-eq", g: 10, subj: "Алгебра", title: "Тригонометриялық теңдеулер", ktj: "10-сынып · Алгебра · тарау тесті",
      make: function () { return takeT([["arc", 3], ["sinEq", 4], ["cosEq", 4], ["tgEq", 3], ["linEq", 2], ["quadEq", 3], ["roots", 1]]); } },
    { id: "a10-trig-ineq", g: 10, subj: "Алгебра", title: "Тригонометриялық теңсіздіктер", ktj: "10-сынып · Алгебра · тарау тесті",
      make: function () { return takeT([["arc", 2], ["sinIneq", 6], ["cosIneq", 6], ["tgIneq", 4], ["special", 2]]); } },
    { id: "a10-trig-mix", g: 10, subj: "Алгебра", title: "Тригонометриялық теңдеулер мен теңсіздіктер: жиынтық тест", ktj: "10-сынып · Алгебра · жиынтық",
      make: function () { return takeT([["arc", 2], ["sinEq", 2], ["cosEq", 2], ["tgEq", 2], ["linEq", 1], ["quadEq", 2], ["roots", 1], ["sinIneq", 3], ["cosIneq", 3], ["tgIneq", 2]]); } },
    { id: "ms11-1", g: 11, subj: "Математикалық сауаттылық", title: "Математикалық сауаттылық: ҰБТ форматындағы 20 есеп", ktj: "11-сынып · ҰБТ-ға дайындық",
      make: function () { return takeS([["Мәтінді есептер (мат. сауаттылық)", 5], ["Пайыз", 3], ["Уақытқа байланысты есептер", 2], ["Өлшем бірліктер және масштаб", 2], ["Арифметикалық орта, мода, медиана", 3], ["Эйлер–Венн диаграммасы", 2], ["Санды ребустар, логикалық есептер", 3]]); } },
    { id: "ms11-2", g: 11, subj: "Математикалық сауаттылық", title: "Математикалық сауаттылық: кешенді (PISA) есептер", ktj: "11-сынып · ҰБТ-ға дайындық",
      make: function () { return takeS([["PISA / ББЖМ кешенді есептері", 6], ["Мәтінді есептер (мат. сауаттылық)", 5], ["Пайыз", 3], ["Арифметикалық орта, мода, медиана", 2], ["Санды ребустар, логикалық есептер", 2], ["Өлшем бірліктер және масштаб", 2]]); } }
  ];
  window.TARAU = { TESTS: TESTS, shuffle: shuffle, fr: fr };
})();
