/**
 * ТАҚТА ЖАРЫСЫ — шахмат пен дойбы сервері (Шың 140 · Білім Арена)
 * Орнату: script.new → осы кодты толық қойыңыз → «Начать развертывание / Deploy» →
 * «Новое развертывание» → түрі «Веб-приложение» → Запуск от имени: Я →
 * Доступ: Все (Anyone) → рұқсат беріңіз → …/exec сілтемесін көшіріңіз.
 * Партиялар уақытша жадта (6 сағат), турнир кестесі жобаның қасиеттерінде сақталады.
 * Оқушы туралы тек өзі жазған аты мен сыныбы сақталады. «Жаңа турнир» басылса, ескісі өшеді.
 */
const MAXP = 40, TTL = 21600, INC = 3000, GRACE = 30000;
function props_() { return PropertiesService.getScriptProperties(); }
function cache_() { return CacheService.getScriptCache(); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function clean_(x, n) { return String(x == null ? '' : x).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n); }
function lock_(f) { const l = LockService.getScriptLock(); l.waitLock(20000); try { return f(); } finally { l.releaseLock(); } }
function err_(s, o) { return Object.assign({ ok: false, error: s }, o || {}); }
function doGet() { return ContentService.createTextOutput('Тақта жарысы: сервер жұмыс істеп тұр ✅'); }
function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (/^t/.test(d.a)) return out_(host_(d));
    if (!/^[a-z0-9]{12,24}$/.test(String(d.id || ''))) return out_(err_('Қате сұрау'));
    return out_(play_(d));
  } catch (x) { return out_(err_('Сервер бос емес, қайта көр', { retry: true })); }
}
/* ---------- партия ----------
 * k: s|d, p:[ақтың id-і, қараның id-і], n:[аттары], m:[жүрістер], t:[қалған мс], at: сағат жүре бастаған сәт (0 — тоқтап тұр), r, w: себебі, o: тең ойын ұсынған түс, T:[тур, жұп] */
function gGet_(g) { const s = /^[A-Za-z0-9]{4,16}$/.test(String(g || '')) ? cache_().get('g' + g) : null; return s ? JSON.parse(s) : null; }
function gPut_(g, o) { cache_().put('g' + g, JSON.stringify(o), TTL); }
function left_(o, now) { const t = o.t.slice(), s = o.m.length % 2; if (o.at && !o.r) t[s] -= Math.max(0, now - o.at); return t; }
function end_(g, o, r, w) { o.t = left_(o, Date.now()); o.r = r; o.w = w; o.at = 0; gPut_(g, o); if (o.T) result_(o.T[0], o.T[1], r, g); }
function flag_(g, o) { const s = o.m.length % 2; if (!o.r && o.at && left_(o, Date.now())[s] <= 0) end_(g, o, s ? '1' : '0', 'Уақыты бітті'); }
function view_(g, o, id) {
  const now = Date.now(), s = o.p.indexOf(id);
  return { ok: true, g: g, k: o.k, me: s, n: o.n, m: o.m, t: left_(o, now), run: !!o.at && !o.r, wait: Math.max(0, (o.at || 0) - now), r: o.r, w: o.w, o: o.o, T: o.T ? 1 : 0, full: !!(o.p[0] && o.p[1]) };
}
function play_(d) {
  const id = String(d.id), c = cache_();
  if (d.a === 'new' || d.a === 'in') {
    const name = clean_(d.n, 18); if (!name) return err_('Атыңды жаз');
    return lock_(() => {
      if (d.a === 'new') {
        let g; do { g = String(1000 + Math.floor(Math.random() * 9000)); } while (c.get('g' + g));
        const s = Math.random() < .5 ? 0 : 1, ms = Math.max(1, Math.min(30, Number(d.min) || 10)) * 60000, p = ['', ''], n = ['', ''];
        p[s] = id; n[s] = name;
        const o = { k: d.k === 'd' ? 'd' : 's', p: p, n: n, m: [], t: [ms, ms], at: 0, r: '', w: '', o: -1 };
        gPut_(g, o); return view_(g, o, id);
      }
      const g = String(d.g || ''), o = /^\d{4}$/.test(g) ? gGet_(g) : null;
      if (!o) return err_('Мұндай код жоқ. Досыңнан қайта сұра.');
      if (o.p.indexOf(id) < 0) {
        const s = o.p.indexOf(''); if (s < 0) return err_('Бұл бөлмеде екі ойыншы бар');
        o.p[s] = id; o.n[s] = name; o.at = Date.now() + 5000; gPut_(g, o);
      }
      return view_(g, o, id);
    });
  }
  if (d.a === 'join') {
    const name = clean_(d.n, 18), cls = clean_(d.c, 8); if (!name) return err_('Атыңды жаз');
    return lock_(() => {
      const T = tGet_(); if (!T) return err_('Қазір ашық турнир жоқ');
      const me = T.P.find(x => x[0] === id);
      if (me) { me[1] = name; me[2] = cls; me[3] = 0; }
      else { if (T.st !== 'lobby') return err_('Турнир басталып кетті. Мұғалімге айт.'); if (T.P.length >= MAXP) return err_('Орын толды'); T.P.push([id, name, cls, 0]); }
      tPut_(T); return seat_(T, id);
    });
  }
  if (d.a === 'seat') { const T = tGet_(); return T ? seat_(T, id) : { ok: true, st: 'none' }; }
  let o = gGet_(d.g); if (!o) return err_('Партия табылмады', { gone: true });
  if (o.p.indexOf(id) < 0) return err_('Бұл сенің партияң емес', { gone: true });
  const s0 = o.m.length % 2;
  if (d.a === 'g' && !(o.at && !o.r && left_(o, Date.now())[s0] <= 0)) return view_(d.g, o, id);
  return lock_(() => {
    o = gGet_(d.g); if (!o) return err_('Партия табылмады', { gone: true });
    const s = o.p.indexOf(id); flag_(d.g, o);
    if (o.r || !o.at) return view_(d.g, o, id);
    if (d.a === 'mv' && Number(d.i) === o.m.length && s === o.m.length % 2 && /^[a-h1-8qrbn-]{4,40}$/.test(String(d.m))) {
      const t = left_(o, Date.now()); t[s] += INC; o.t = t; o.m.push(String(d.m)); o.at = Date.now(); o.o = -1;
      const f = d.f;                                        // жүрісті жасаушы партияны аяқтады: мат, пат, жүріс қалмады
      if (f && (f.r === '=' || f.r === (s ? '0' : '1'))) end_(d.g, o, f.r, clean_(f.w, 50)); else gPut_(d.g, o);
    } else if (d.a === 're') end_(d.g, o, s ? '1' : '0', 'Берілді');
    else if (d.a === 'do') {
      if (o.o === 1 - s) end_(d.g, o, '=', 'Екеуі келісті'); else { o.o = s; gPut_(d.g, o); }
    } else if (d.a === 'dn' && o.o === 1 - s) { o.o = -1; gPut_(d.g, o); }
    return view_(d.g, o, id);
  });
}
/* ---------- турнир ----------
 * T: { id, nm, k, sys: w|r, min, tot, st: lobby|run|end, P: [[id, аты, сыныбы, шықты]] }; R: турлар — [[ақ, қара, нәтиже, партия]] */
function tGet_() { const s = props_().getProperty('T'); return s ? JSON.parse(s) : null; }
function tPut_(T) { props_().setProperty('T', JSON.stringify(T)); }
function rGet_() { return JSON.parse(props_().getProperty('R') || '[]'); }
function rPut_(R) { props_().setProperty('R', JSON.stringify(R)); }
function result_(r, i, v, g) { const R = rGet_(); if (R[r] && R[r][i] && R[r][i][3] === g) { R[r][i][2] = v; rPut_(R); } }
function pub_(T, R) { return { nm: T.nm, k: T.k, sys: T.sys, tot: T.tot, st: T.st, P: T.P.map(x => [x[1], x[2], x[3]]), R: R.map(r => r.map(x => x.slice(0, 3))) }; }
function seat_(T, id) {
  const R = rGet_(), i = T.P.findIndex(x => x[0] === id), o = pub_(T, R); let g = '', bye = false;
  if (i >= 0 && R.length && T.st === 'run') { const x = R[R.length - 1].find(y => y[0] === i || y[1] === i); if (x) { bye = x[1] < 0; g = x[2] ? '' : x[3]; } }
  return Object.assign(o, { ok: true, i: i, g: g, bye: bye });
}
function host_(d) {
  const p = props_(), pin = String(d.pin || '');
  if (d.a === 'thello' && !p.getProperty('PIN')) {          // бірінші қосылған мұғалім экраны PIN-ді бекітеді
    if (pin.length < 6) return err_('PIN кемінде 6 таңба болсын'); p.setProperty('PIN', pin);
  }
  if (!pin || pin !== p.getProperty('PIN')) { Utilities.sleep(800); return err_('PIN қате', { pin: true }); }
  if (d.a !== 'thello' && d.a !== 'tpoll') lock_(() => {
    let T = tGet_(); const R = rGet_();
    if (d.a === 'tnew') {
      T = { id: Math.random().toString(36).slice(2, 6), nm: clean_(d.nm, 40) || 'Турнир', k: d.k === 'd' ? 'd' : 's', sys: d.sys === 'r' ? 'r' : 'w', min: Math.max(1, Math.min(30, Number(d.min) || 10)), tot: Math.max(1, Math.min(39, Number(d.tot) || 5)), st: 'lobby', P: [] };
      rPut_([]); tPut_(T); return;
    }
    if (!T) return;
    if (d.a === 'tround' && Number(d.r) === R.length && T.st !== 'end' && Array.isArray(d.L)) {
      if (R.length && R[R.length - 1].some(x => !x[2])) return;
      const ms = T.min * 60000, n = T.P.length, ok = x => Number.isInteger(x) && x >= 0 && x < n;
      const L = d.L.filter(x => ok(x[0]) && (x[1] === -1 || ok(x[1]))).slice(0, MAXP).map((x, i) => {
        const g = 'T' + T.id + 'r' + R.length + 'n' + i;
        if (x[1] >= 0) gPut_(g, { k: T.k, p: [T.P[x[0]][0], T.P[x[1]][0]], n: [T.P[x[0]][1], T.P[x[1]][1]], m: [], t: [ms, ms], at: Date.now() + GRACE, r: '', w: '', o: -1, T: [R.length, i] });
        return [x[0], x[1], x[1] < 0 ? '1' : '', g];
      });
      if (L.length) { R.push(L); rPut_(R); T.st = 'run'; tPut_(T); }
    }
    if (d.a === 'tset' && R[d.r] && R[d.r][d.i] && R[d.r][d.i][1] >= 0 && /^[10=]$/.test(d.v)) {
      const x = R[d.r][d.i], o = gGet_(x[3]); x[2] = d.v; rPut_(R);
      if (o) { o.t = left_(o, Date.now()); o.r = d.v; o.w = 'Мұғалім шешімі'; o.at = 0; gPut_(x[3], o); }
    }
    if (d.a === 'tkick' && T.P[d.i]) { if (T.st === 'lobby') T.P.splice(d.i, 1); else T.P[d.i][3] = d.v ? 1 : 0; tPut_(T); }
    if (d.a === 'tend') { T.st = 'end'; tPut_(T); }
  });
  const T = tGet_(); if (!T) return { ok: true, T: null };
  let R = rGet_(); const live = {};
  if (T.st === 'run' && R.length) {
    const r = R.length - 1, L = R[r].filter(x => !x[2]), all = L.length ? cache_().getAll(L.map(x => 'g' + x[3])) : {};
    R[r].forEach((x, i) => {
      if (x[2]) return; const s = all['g' + x[3]]; if (!s) { live[i] = null; return; }
      const o = JSON.parse(s), t = left_(o, Date.now());
      if (o.r || t[o.m.length % 2] <= 0) lock_(() => { const q = gGet_(x[3]); if (!q) return; flag_(x[3], q); if (q.r) result_(r, i, q.r, x[3]); });
      else live[i] = { m: o.m, t: t };
    });
    R = rGet_();
  }
  return { ok: true, T: pub_(T, R), live: live };
}
