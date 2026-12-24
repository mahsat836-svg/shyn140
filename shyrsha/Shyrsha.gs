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
    const p = props_(), pin = String(d.pin || '');
    if (d.a === 'hello' && !p.getProperty('PIN')) {          // бірінші қосылған экран PIN-ді бекітеді
      if (pin.length < 6) return out_({ ok: false, error: 'PIN кемінде 6 таңба болсын' });
      sheet_(); p.setProperty('PIN', pin);
    }
    if (!pin || pin !== p.getProperty('PIN')) return out_({ ok: false, error: 'PIN қате', pin: true });
    if (d.a === 'hello') return out_({ ok: true, open: p.getProperty('CLOSED') !== '1' });
    if (d.a === 'list') return out_(list_(Number(d.since) || 0));
    if (d.a === 'del') return out_(locked_(() => del_(Number(d.id))));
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
  return locked_(() => {
    const c = CacheService.getScriptCache();
    if (cid && c.get('c' + cid)) return { ok: true, dup: true };   // қайта жіберілген сұрау
    const sh = sheet_();
    if (sh.getLastRow() > SH_MAX) return { ok: false, error: 'Шыршада орын қалмады' };
    sh.appendRow([new Date(), name, cls, 'ілулі', ph, cid]);
    if (cid) c.put('c' + cid, '1', 21600);
    c.put('n', String(sh.getLastRow() - 1), 21600);
    return { ok: true };
  });
}
function list_(since) {
  const c = CacheService.getScriptCache(), dels = JSON.parse(props_().getProperty('DEL') || '[]');
  const ep = props_().getProperty('EPOCH') || '0';
  const open = props_().getProperty('CLOSED') !== '1', n0 = c.get('n');
  if (n0 !== null && Number(n0) <= since) return { ok: true, rows: [], last: Number(n0), dels: dels, open: open, ep: ep };
  const sh = sheet_(), last = Math.max(0, sh.getLastRow() - 1);
  c.put('n', String(last), 21600);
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
  CacheService.getScriptCache().put('n', '0', 21600);
  return { ok: true };
}
