/**
 * Білім Арена: АПТА ҮЗДІКТЕРІ (Top.gs). Ашық бет тек қысқартылған есім мен ұпай алады, толық аты-жөні серверден шықпайды.
 * Ата-анасы «нәтижені жариялауға» рұқсат бермеген оқушының тек инициалы көрсетіледі.
 * Code.gs → doGet ішінде: if (p.a === 'top') return top_();
 */
function top_() {
  const c = CacheService.getScriptCache(), h = c.get('uz3');
  if (h) return ContentService.createTextOutput(h).setMimeType(ContentService.MimeType.JSON);
  const v = sheet_().getDataRange().getValues(); v.shift();
  const from = uzWeek(Date.now()) - 9 * 7 * UZ_DAY, hide = {};
  const rows = v.map(r => [new Date(r[0]).getTime()].concat(r.slice(1))).filter(r => r[0] >= from);
  try { tjConsents_().forEach(r => { if (r[8] !== 'иә' || r[11] === 'қайтарып алды') hide[uzName(uzWords(r[1]))] = 1; }); } catch (e) {}
  const s = JSON.stringify({ ok: true, at: Date.now(), weeks: uzTop(rows, hide) });
  try { c.put('uz3', s, 90); } catch (e) {}
  return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.JSON);
}

/* Апта үздіктерін есептеу. Осы код сайтта да, Google Apps Script-те де (Top.gs) бірдей жұмыс істейді.
 * Кіріс жолы: [t, id, аты-жөні, сынып, деңгей, пән, балл, сұрақ саны, баға, күйі, себебі, секунд, ...]
 * Ұпай: әр тесттің аптадағы ең жақсы нәтижесі алынады; дұрыс жауап 1 ұпай, 80%-дан жоғары +5, оқылған кітап +20. */
var UZ_DAY = 864e5, UZ_TZ = 5 * 36e5;
function uzWeek(t) { var d = Math.floor((t + UZ_TZ) / UZ_DAY); return (d - (d + 3) % 7) * UZ_DAY - UZ_TZ; }
function uzCls(c, subj) {
  var s = String(c == null ? '' : c).replace(/[«»"'.\-]/g, ' ').toUpperCase(), m = s.match(/(\d{1,2})\s*([А-ЯӘҒҚҢӨҰҮҺІA-Z])?(?![А-ЯӘҒҚҢӨҰҮҺІA-Z])/) || s.match(/(\d{1,2})/);
  if (!m) { m = String(subj || '').match(/(\d{1,2})-сынып/); return m ? { g: +m[1], l: '' } : { g: 0, l: '' }; }
  return { g: +m[1], l: ({ A: 'А', B: 'Б', E: 'Е' })[m[2]] || m[2] || '' };
}
function uzWords(n) { return String(n || '').replace(/[^\p{L}\s-]/gu, ' ').trim().split(/\s+/).filter(Boolean); }
var UZ_SUR = /(ов|ев|ёв|ова|ева|ин|ина|ұлы|улы|қызы|кызы|ov|ev|ova|eva|in|ina)$/i;
function uzShort(w) { var c = function (x) { return x.charAt(0).toUpperCase() + x.slice(1).toLowerCase(); }, i = !UZ_SUR.test(w[0]) && UZ_SUR.test(w[1]) ? 0 : 1; return c(w[i]) + ' ' + w[1 - i].charAt(0).toUpperCase() + '.'; }
function uzName(w) { return w.slice(0, 2).map(function (x) { return x.toLowerCase().replace(/ё/g, 'е'); }).sort().join(' '); }
function uzTop(rows, hide) {
  var W = {}, K = {};                                         // K: есім → белгілі сыныбы (кей тестте сынып жазылмайды)
  rows.forEach(function (r) { var c = uzCls(r[3], ''), w = uzWords(r[2]); if (c.g && w.length > 1) { var n = uzName(w), a = K[n] = K[n] || {}; a[c.g] = c.l || a[c.g] || ''; } });
  rows.forEach(function (r) {
    var st = String(r[9] || '').toLowerCase(), lv = String(r[4] || ''), subj = String(r[5] || ''), total = Math.min(140, +r[7] || 0), score = Math.max(0, Math.min(total, +r[6] || 0)), sec = +r[11] || 0, w = uzWords(r[2]);
    if (!total || r[6] === '' || r[6] == null || st === 'басталды' || st === 'өшірілді' || /педагог/.test(lv) || lv === 'Лига бонус') return;
    if (w.length < 2 || w[0].length < 2 || w[1].length < 2 || /^(сынақ|тест|test|admin|оқушы)$/i.test(w[0]) || /^(сынақ|тест|test)$/i.test(w[1])) return;
    if (sec && sec < total * 2) return;                       // оқып үлгермейтін жылдамдық: есептелмейді
    var k0 = uzWeek(+r[0]), c = uzCls(r[3], subj), nm = uzName(w), kn = K[nm] || {}, gs = Object.keys(kn);
    if (!c.g && gs.length === 1) c.g = +gs[0];
    if (!c.l && kn[c.g]) c.l = kn[c.g];
    var key = nm + '|' + c.g;
    var P = (W[k0] = W[k0] || {}), p = P[key] = P[key] || { w: w, g: c.g, l: '', T: {}, D: {} };
    if (c.l) p.l = c.l;
    p.D[Math.floor((+r[0] + UZ_TZ) / UZ_DAY)] = 1;
    var book = /Кітап оқитын ұлт/.test(lv), id = (/^Лига /.test(lv) ? lv : subj), pct = score / total, out = +((String(r[10] || '').match(/(\d+) рет шықты/) || [])[1] || 0);
    var pts = score + (pct >= .8 && out < 3 ? (book ? 20 : 5) : 0), o = p.T[id];
    if (!o || pts > o.pts || (pts === o.pts && sec < o.sec)) p.T[id] = { pts: pts, ok: score, n: total, sec: sec, book: book && pct >= .8, liga: /^Лига /.test(lv) };
  });
  return Object.keys(W).map(Number).sort(function (a, b) { return b - a; }).slice(0, 10).map(function (k) {
    var L = Object.keys(W[k]).map(function (q) {
      var p = W[k][q], a = { n: uzShort(p.w), c: p.g ? p.g + (p.l ? ' ' + p.l : '') : '', g: p.g, p: 0, t: 0, b: 0, li: 0, d: Object.keys(p.D).length, ok: 0, q: 0, s: 0 };
      if (hide && hide[q.split('|')[0]]) a.n = p.w[1].charAt(0).toUpperCase() + '. ' + p.w[0].charAt(0).toUpperCase() + '.';
      Object.keys(p.T).forEach(function (i) { var x = p.T[i]; a.p += x.pts; a.t++; a.ok += x.ok; a.q += x.n; a.s += x.sec; if (x.book) a.b++; if (x.liga) a.li += x.ok; });
      return a;
    }).filter(function (a) { return a.p > 0; }).sort(function (a, b) { return b.p - a.p || b.ok / b.q - a.ok / a.q || a.s - b.s; });
    return { w: k, n: L.length, L: L.slice(0, 80) };
  }).filter(function (x) { return x.n; });
}
