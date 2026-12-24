/**
 * БІЗДІҢ ШЫРША — селфи-шырша ойынының сервері (Шың 140)
 * Орнату: script.new → осы кодты толық қойыңыз → «Начать развертывание / Deploy» →
 * «Новое развертывание» → түрі «Веб-приложение» → Запуск от имени: Я →
 * Доступ: Все (Anyone) → рұқсат беріңіз → …/exec сілтемесін көшіріңіз.
 * Кесте («Біздің шырша — селфилер») Google Drive-та өзі ашылады.
 * Суреттерді тек PIN білетін мұғалім экраны ғана ала алады.
 */
const SH_HEAD = ['Уақыты', 'Аты', 'Сыныбы', 'Күйі', 'Сурет', 'Құрылғы'];
const SH_MAX = 400;

function props_() { return PropertiesService.getScriptProperties(); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function sheet_() {
  const p = props_();
  let ss = null;
  const id = p.getProperty('SS');
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) { ss = SpreadsheetApp.create('Біздің шырша — селфилер'); p.setProperty('SS', ss.getId()); }
  let sh = ss.getSheetByName('Шырша');
  if (!sh) { sh = ss.insertSheet('Шырша'); sh.appendRow(SH_HEAD); sh.setFrozenRows(1); }
  return sh;
}
function clean_(x, n) {
  const s = String(x == null ? '' : x).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function doGet() { return ContentService.createTextOutput('Біздің шырша: сервер жұмыс істеп тұр ✅'); }

function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.a === 'add') return out_(add_(d));
    if (/^j(join|st|p)$/.test(d.a)) return out_(jPlay_(d));      // Шапалақ бәйгесі: оқушы
    const p = props_(), pin = String(d.pin || '');
    if (d.a === 'hello' && !p.getProperty('PIN')) {          // бірінші қосылған экран PIN-ді бекітеді
      if (pin.length < 6) return out_({ ok: false, error: 'PIN кемінде 6 таңба болсын' });
      sheet_(); p.setProperty('PIN', pin);
    }
    if (!pin || pin !== p.getProperty('PIN')) return out_({ ok: false, error: 'PIN қате', pin: true });
    if (d.a === 'hello') return out_({ ok: true, open: p.getProperty('CLOSED') !== '1' });
    if (d.a === 'list') return out_(list_(Number(d.since) || 0));
    if (d.a === 'del') return out_(locked_(() => del_(Number(d.id))));
    if (/^j(host|go|end|kick|clear)$/.test(d.a)) return out_(jHost_(d));   // Шапалақ бәйгесі: экран
    if (d.a === 'open') { p.setProperty('CLOSED', d.v ? '0' : '1'); return out_({ ok: true, open: !!d.v }); }
    if (d.a === 'clear') return out_(locked_(clear_));
    return out_({ ok: false, error: 'Белгісіз сұрау' });
  } catch (err) { return out_({ ok: false, error: String(err), retry: true }); }
}
function locked_(f) {
  const l = LockService.getScriptLock(); l.waitLock(25000);
  try { return f(); } finally { SpreadsheetApp.flush(); l.releaseLock(); }
}
function add_(d) {
  if (props_().getProperty('CLOSED') === '1') return { ok: false, error: 'Сурет қабылдау аяқталды' };
  const name = clean_(d.name, 24), cls = clean_(d.cls, 12), ph = String(d.photo || ''), cid = clean_(d.cid, 40);
  if (!name) return { ok: false, error: 'Атыңды жаз' };
  if (!/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(ph) || ph.length > 49000) return { ok: false, error: 'Сурет жарамсыз' };
  // Құлыпсыз: appendRow өзі қатар жазуға төзімді, сондықтан 50 селфи кезек күтпейді
  const c = CacheService.getScriptCache();
  if (cid && c.get('c' + cid)) return { ok: true, dup: true };   // қайта жіберілген сұрау
  const sh = sheet_();
  if (sh.getLastRow() > SH_MAX) return { ok: false, error: 'Шыршада орын қалмады' };
  if (cid) c.put('c' + cid, '1', 21600);
  try { sh.appendRow([new Date(), name, cls, 'ілулі', ph, cid]); SpreadsheetApp.flush(); }
  catch (e) { if (cid) c.remove('c' + cid); throw e; }
  c.remove('n');
  return { ok: true };
}
function list_(since) {
  const c = CacheService.getScriptCache(), dels = JSON.parse(props_().getProperty('DEL') || '[]');
  const ep = props_().getProperty('EPOCH') || '0';
  const open = props_().getProperty('CLOSED') !== '1', n0 = c.get('n');
  if (n0 !== null && Number(n0) <= since) return { ok: true, rows: [], last: Number(n0), dels: dels, open: open, ep: ep };
  const sh = sheet_(), last = Math.max(0, sh.getLastRow() - 1);
  c.put('n', String(last), 3);
  if (last <= since) return { ok: true, rows: [], last: last, dels: dels, open: open, ep: ep };
  const k = Math.min(10, last - since);
  const rows = sh.getRange(since + 2, 1, k, 5).getValues().map((r, i) => ({ id: since + 1 + i, name: String(r[1]), cls: String(r[2]), photo: r[3] === 'ілулі' ? String(r[4]) : '' }));
  return { ok: true, rows: rows, last: last, dels: dels, open: open, ep: ep };
}
function del_(id) {
  const sh = sheet_();
  if (!(id >= 1) || id > sh.getLastRow() - 1) return { ok: false, error: 'Табылмады' };
  sh.getRange(id + 1, 4, 1, 2).setValues([['алынды', '']]);
  const a = JSON.parse(props_().getProperty('DEL') || '[]'); if (a.indexOf(id) < 0) a.push(id);
  props_().setProperty('DEL', JSON.stringify(a));
  return { ok: true };
}
function clear_() {
  const sh = sheet_(), n = sh.getLastRow();
  if (n > 1) sh.getRange(2, 1, n - 1, SH_HEAD.length).clearContent();
  props_().setProperty('DEL', '[]');
  props_().setProperty('EPOCH', String(Date.now()));
  CacheService.getScriptCache().put('n', '0', 3);
  return { ok: true };
}

/* ================= ШАПАЛАҚ БӘЙГЕСІ =================
 * Барлығы уақытша жадта (CacheService, 6 сағат), кестеге ештеңе жазылмайды. */
const J_MAX = 60, J_TTL = 21600;
function jc_() { return CacheService.getScriptCache(); }
function jState_() { return JSON.parse(jc_().get('js') || '{"g":0,"ph":"lobby"}'); }
function jRoster_() { return JSON.parse(jc_().get('jr') || '[]'); }
function jSet_(o) { jc_().put('js', JSON.stringify(o), J_TTL); return o; }
function jLock_(f) { const l = LockService.getScriptLock(); l.waitLock(20000); try { return f(); } finally { l.releaseLock(); } }
function jPlay_(d) {
  const id = String(d.id || '');
  if (!/^[a-z0-9]{8,24}$/.test(id)) return { ok: false, error: 'Қате сұрау' };
  if (d.a === 'jjoin') {
    const name = clean_(d.name, 18);
    if (!name) return { ok: false, error: 'Атыңды жаз' };
    return jLock_(() => {
      const r = jRoster_(), me = r.find(x => x.id === id);
      if (me) me.n = name;
      else {
        if (jState_().ph === 'run') return { ok: false, error: 'Жарыс жүріп жатыр. Аяқталған соң қайта бас.' };
        if (r.length >= J_MAX) return { ok: false, error: 'Орын толды. Мұғалімге айт.' };
        r.push({ id: id, n: name });
      }
      jc_().put('jr', JSON.stringify(r), J_TTL);
      return { ok: true, now: Date.now(), st: jState_() };
    });
  }
  if (d.a === 'jp') jc_().put('jp_' + id, JSON.stringify([Number(d.g) || 0, Math.min(999, Number(d.n) || 0), Number(d.f) || 0]), J_TTL);
  const o = { ok: true, now: Date.now(), st: jState_() };
  if (d.a === 'jst') { const r = jRoster_(); o.in = r.some(x => x.id === id); o.k = r.length; }
  return o;
}
function jHost_(d) {
  if (d.a === 'jgo') {
    const s = jState_(), ids = (Array.isArray(d.ids) ? d.ids : []).map(String).slice(0, J_MAX);
    jSet_({ g: s.g + 1, ph: 'run', at: Date.now() + 12000, ids: ids, goal: Math.max(10, Math.min(200, Number(d.goal) || 50)) });
  }
  if (d.a === 'jend') { const s = jState_(); s.ph = 'end'; s.res = (d.res || []).map(String).slice(0, J_MAX); jSet_(s); }
  if (d.a === 'jkick') jLock_(() => jc_().put('jr', JSON.stringify(jRoster_().filter(x => x.id !== d.id)), J_TTL));
  if (d.a === 'jclear') jLock_(() => { jc_().put('jr', '[]', J_TTL); jSet_({ g: jState_().g + 1, ph: 'lobby' }); });
  const r = jRoster_(), st = jState_(), all = r.length ? jc_().getAll(r.map(x => 'jp_' + x.id)) : {};
  return { ok: true, now: Date.now(), st: st, r: r.map(x => {
    const p = JSON.parse(all['jp_' + x.id] || '[-1,0,0]'), k = p[0] === st.g;
    return { id: x.id, n: x.n, c: k ? p[1] : 0, f: k ? p[2] : 0 };
  }) };
}
