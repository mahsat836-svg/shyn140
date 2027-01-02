/* «Тақта жарысы» — Firebase (Firestore) сервері. 100+ ойыншыға арналған.
 * Бет бұрынғыдай call({a:…}) жібереді, бірақ жауап тірі көшірмеден алынады: желіге тек жүрістер шығады.
 *   t/cur   — турнир {id, st, j:JSON{nm,k,sys,tot,min,P:[[uid,аты,сыныбы,шықты]],R:[[ақ,қара,нәтиже,партия]]}}
 *   p/{uid} — тіркелу {n, c, t, at}
 *   g/{id}  — партия {k, p, n, m, t, at, r, w, o, on, done, tr}
 * Ережелер: firestore.rules */
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { initializeAuth, getAuth, inMemoryPersistence, signInAnonymously, signInWithPopup, GoogleAuthProvider, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { getFirestore, doc, collection, query, where, onSnapshot, getDoc, getDocs, setDoc, updateDoc, writeBatch, serverTimestamp, Timestamp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const X = window.TAQTA, MAXP = 128, INC = 3000, GRACE = 30000, LIVE = 12;
const err = (s, o) => Object.assign({ ok: false, error: s }, o || {});
const clean = (x, n) => String(x == null ? "" : x).replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, n);
const win = s => s ? "0" : "1", wait = ms => new Promise(r => setTimeout(r, ms));
const slow = (p, ms) => Promise.race([p, wait(ms).then(() => { throw { code: "slow" }; })]);

/* Телефон сағаты қате болуы мүмкін: айырманы сайттың серверінен аламыз */
let skew = 0;
(async () => { try { const a = Date.now(), r = await fetch("config.js", { method: "HEAD", cache: "no-store" }), b = Date.now(), d = Date.parse(r.headers.get("date")); if (d && Math.abs(d + 500 - (a + b) / 2) > 1500) skew = d + 500 - (a + b) / 2; } catch (e) { } })();
const now = () => Date.now() + skew;

export function make(name, mem) {
  const app = name ? initializeApp(window.TAQTA_FB, name) : initializeApp(window.TAQTA_FB);
  const auth = mem ? initializeAuth(app, { persistence: inMemoryPersistence }) : getAuth(app), db = getFirestore(app);
  const G = id => doc(db, "g", id), CUR = doc(db, "t", "cur");
  const first = new Promise(r => { const u = onAuthStateChanged(auth, x => { u(); r(x); }); });
  async function user() { await first; if (!auth.currentUser) await signInAnonymously(auth); return auth.currentUser.uid; }

  /* ---- тірі көшірмелер ---- */
  const D = {}, subs = {};
  function at_(s) { const d = s.data(); if (!d) return null; d.at = d.at ? d.at.toMillis() : now(); return d; }
  function live(key, ref) {
    if (!subs[key]) subs[key] = new Promise((ok, no) => { const u = onSnapshot(ref, s => { D[key] = at_(s); ok(); }, e => { delete subs[key]; no(e); }); D["u" + key] = u; });
    return subs[key];
  }
  function drop(key) { if (D["u" + key]) D["u" + key](); delete D["u" + key]; delete subs[key]; delete D[key]; }
  const left = (o, t) => { const a = o.t.slice(); if (o.on && !o.r) a[o.m.length % 2] -= Math.max(0, t - o.at); return a; };
  function view(g, o, id) { const t = now(); return { ok: true, g, k: o.k, me: o.p.indexOf(id), n: o.n, m: o.m, t: left(o, t), run: !!o.on && !o.r, wait: Math.max(0, o.on ? o.at - t : 0), r: o.r, w: o.w, o: o.o, T: o.tr ? 1 : 0, full: !!(o.p[0] && o.p[1]) }; }
  const fin = (o, r, w) => ({ r, w, o: -1, done: true });
  let claim = 0;

  async function play(d) {
    const id = await user();
    if (d.a === "new" || d.a === "in") {
      const nm = clean(d.n, 18); if (!nm) return err("Атыңды жаз");
      if (d.a === "new") {
        const s = Math.random() < .5 ? 0 : 1, ms = Math.max(1, Math.min(30, Number(d.min) || 10)) * 60000, p = ["", ""], n = ["", ""]; p[s] = id; n[s] = nm;
        for (let i = 0; i < 8; i++) {
          const g = String(1000 + Math.floor(Math.random() * 9000));
          try { await slow(setDoc(G(g), { k: d.k === "d" ? "d" : "s", p, n, m: [], t: [ms, ms], at: serverTimestamp(), r: "", w: "", o: -1, on: false, done: false, tr: "" }), 12000); await live("g" + g, G(g)); return view(g, D["g" + g], id); }
          catch (e) { if (e.code !== "permission-denied") throw e; }
        }
        return err("Код табылмады, қайта көр");
      }
      const g = String(d.g || ""); if (!/^\d{4}$/.test(g)) return err("Мұндай код жоқ. Досыңнан қайта сұра.");
      await live("g" + g, G(g)); const o = D["g" + g];
      if (!o || o.tr) { drop("g" + g); return err("Мұндай код жоқ. Досыңнан қайта сұра."); }
      if (o.p.indexOf(id) < 0) {
        const s = o.p.indexOf(""); if (s < 0) return err("Бұл бөлмеде екі ойыншы бар");
        const p = o.p.slice(), n = o.n.slice(); p[s] = id; n[s] = nm; await slow(updateDoc(G(g), { p, n, at: serverTimestamp(), on: true }), 12000);
      }
      return view(g, D["g" + g], id);
    }
    if (d.a === "join") {
      const n = clean(d.n, 18), c = clean(d.c, 8); if (!n) return err("Атыңды жаз");
      await live("T", CUR); const T = D.T; if (!T || T.st === "end") return err("Қазір ашық турнир жоқ"); if (T.st !== "lobby") return err("Турнир басталып кетті. Мұғалімге айт.");
      await slow(setDoc(doc(db, "p", id), { n, c, t: T.id, at: serverTimestamp() }), 12000); return seat(id);
    }
    if (d.a === "seat") return seat(id);
    const key = "g" + d.g; await live(key, G(d.g)); let o = D[key];
    if (!o) return err("Партия табылмады", { gone: true });
    const s = o.p.indexOf(id); if (s < 0) return err("Бұл сенің партияң емес", { gone: true });
    const u = x => slow(updateDoc(G(d.g), x), 12000);
    if (o.r || !o.on) return view(d.g, o, id);
    const tn = o.m.length % 2, l = left(o, now())[tn];
    if (d.a === "g") {                                     // уақыты біткенді өзі де, қарсыласы да белгілей алады
      if (l < (tn === s ? 0 : -2500) && Date.now() - claim > 3000) { claim = Date.now(); u(fin(o, win(1 - tn), "Уақыты бітті")).catch(() => { }); }
    } else if (d.a === "mv") {
      if (Number(d.i) === o.m.length && tn === s) {
        const t = o.t.slice(); t[s] = Math.round(l) + INC; const f = d.f && (d.f.r === "=" || d.f.r === win(s)) ? d.f : null;
        await u({ m: o.m.concat(String(d.m)), t, at: serverTimestamp(), r: f ? f.r : "", w: f ? clean(f.w, 50) : "", o: -1, done: !!f });
      }
    } else if (d.a === "re") await u(fin(o, win(1 - s), "Берілді"));
    else if (d.a === "do") await u(o.o === 1 - s ? fin(o, "=", "Екеуі келісті") : { o: s });
    else if (d.a === "dn" && o.o === 1 - s) await u({ o: -1 });
    return view(d.g, D[key], id);
  }
  async function seat(id) {
    await live("T", CUR); const T = D.T; if (!T) return { ok: true, st: "none" };
    const j = JSON.parse(T.j), o = { ok: true, nm: j.nm, k: j.k, sys: j.sys, tot: j.tot, st: T.st, P: j.P.map(x => x.slice(1)), R: j.R.map(r => r.map(x => x.slice(0, 3))), i: j.P.findIndex(x => x[0] === id), g: "", bye: false };
    if (T.st === "lobby") { await live("me", doc(db, "p", id)); const p = D.me; if (p && p.t === T.id) { o.i = 0; o.P = [[p.n, p.c, 0]]; } return o; }
    if (T.st === "run" && o.i >= 0 && j.R.length) {
      const r = j.R.length - 1, k = j.R[r].findIndex(y => y[0] === o.i || y[1] === o.i), x = j.R[r][k];
      if (x) { o.bye = x[1] < 0; if (!x[2]) { await live("g" + x[3], G(x[3])); const q = D["g" + x[3]]; if (q && q.r) o.R[r][k][2] = q.r; else o.g = x[3]; } }
    }
    return o;
  }

  /* ---------- мұғалім ---------- */
  let H = null, LP = [], GS = {}, BAD = {}, round = "", lob = "", uns = [], saving = 0, sweep = 0;
  const isHost = () => !!auth.currentUser && (auth.currentUser.email === window.TAQTA_HOST || auth.currentUser.uid === window.TAQTA_HOSTUID);   // нақты тексеру — firestore.rules
  const save = () => { const { id, st, ...j } = H; saving = 0; return setDoc(CUR, { id, st, j: JSON.stringify(j) }); };
  const later = ms => { if (!saving) saving = setTimeout(() => save().catch(() => { saving = 0; }), ms); };
  const games = () => H.R[H.R.length - 1] || [];
  function honest(o) { if (/^(Берілді|Уақыты бітті|Екеуі келісті|Мұғалім шешімі)$/.test(o.w)) return !!X.replay(X.kindOf(o), o.m); const g = X.replay(X.kindOf(o), o.m), v = g && g.over(); return !!v && v.r === o.r; }
  function got(s) {
    let ch = 0; s.docChanges().forEach(c => { const o = at_(c.doc), x = games().find(y => y[3] === c.doc.id); if (!x || c.type === "removed") return; GS[x[3]] = o;
      if (o.r && !x[2]) { if (honest(o)) { x[2] = o.r; ch++; } else BAD[x[3]] = 1; } });
    if (ch) later(games().every(x => x[2]) ? 50 : 4000);
  }
  function watch() {
    const k = H && H.st === "run" ? H.id + "r" + (H.R.length - 1) : "", b = H && H.st === "lobby" ? H.id : "";
    if (k === round && b === lob) return; uns.forEach(f => f()); uns = []; round = k; lob = b; GS = {}; BAD = {};
    if (b) { LP = []; uns.push(onSnapshot(query(collection(db, "p"), where("t", "==", b)), s => { LP = s.docs.map(x => [x.id, x.data().n, x.data().c, 0, x.data().at ? x.data().at.toMillis() : 9e15]).sort((a, c) => a[4] - c[4]).slice(0, MAXP).map(x => x.slice(0, 4)); })); }
    if (k) { const q = [where("tr", "==", k)]; if (games().length > LIVE) q.push(where("done", "==", true)); uns.push(onSnapshot(query(collection(db, "g"), ...q), got)); sweep = Date.now(); }
  }
  /* Екеуі де шығып кеткен партиялар: уақыты біткенін мұғалім экраны өзі белгілейді */
  async function check() {
    const big = games().length > LIVE; if (Date.now() - sweep < (big ? 45000 : 4000)) return; sweep = Date.now();
    const L = big ? (await getDocs(query(collection(db, "g"), where("tr", "==", round), where("done", "==", false)))).docs.map(x => [x.id, at_(x)]) : Object.entries(GS);
    for (const [g, o] of L) if (!o.r && left(o, now())[o.m.length % 2] < -3500) updateDoc(G(g), fin(o, win(1 - o.m.length % 2), "Уақыты бітті")).catch(() => { });
  }
  async function host(d) {
    await first; if (!isHost()) return err("Мұғалім аккаунтымен кіріңіз", { pin: true });
    if (!H) { const s = await slow(getDoc(CUR), 15000); if (s.exists()) { const t = s.data(); H = { id: t.id, st: t.st, ...JSON.parse(t.j) }; } }
    if (d.a === "tnew") {
      const old = H; clearTimeout(saving); saving = 0;
      H = { id: Math.random().toString(36).slice(2, 8), st: "lobby", nm: clean(d.nm, 40) || "Турнир", k: d.k === "d" ? "d" : "s", sys: d.sys === "r" ? "r" : "w", min: Math.max(1, Math.min(30, Number(d.min) || 10)), tot: Math.max(1, Math.min(39, Number(d.tot) || 5)), P: [], R: [] };
      await slow(save(), 12000);
      if (old) { const L = [...old.R.flat().map(x => x[1] < 0 ? null : G(x[3])).filter(Boolean), ...old.P.map(x => doc(db, "p", x[0]))]; while (L.length) { const b = writeBatch(db); L.splice(0, 400).forEach(x => b.delete(x)); b.commit().catch(() => { }); } }
    } else if (H && d.a === "tround" && Number(d.r) === H.R.length && H.st !== "end" && Array.isArray(d.L) && games().every(x => x[2])) {
      if (!H.R.length) H.P = LP.slice(0, d.n || LP.length);
      const n = H.P.length, ok = x => Number.isInteger(x) && x >= 0 && x < n, r = H.R.length, ms = H.min * 60000, b = writeBatch(db), at = Timestamp.fromMillis(now() + GRACE);
      const L = d.L.filter(x => ok(x[0]) && (x[1] === -1 || ok(x[1]))).map((x, i) => {
        const g = "T" + H.id + "r" + r + "n" + i, a = H.P[x[0]], z = H.P[x[1]];
        if (z) b.set(G(g), { k: H.k, p: [a[0], z[0]], n: [a[1], z[1]], m: [], t: [ms, ms], at, r: "", w: "", o: -1, on: true, done: false, tr: H.id + "r" + r });
        return [x[0], x[1], z ? "" : "1", g];
      });
      if (L.length) {
        clearTimeout(saving); saving = 0; const was = H.st; H.R.push(L); H.st = "run"; const { id, st, ...j } = H; b.set(CUR, { id, st, j: JSON.stringify(j) });
        try { await slow(b.commit(), 15000); } catch (e) { if (e.code !== "slow") { H.R.pop(); H.st = was; if (!H.R.length) H.P = []; } throw e; }
      }
    } else if (H && d.a === "tset" && H.R[d.r] && H.R[d.r][d.i] && H.R[d.r][d.i][1] >= 0 && /^[10=]$/.test(d.v)) {
      const x = H.R[d.r][d.i]; x[2] = d.v; delete BAD[x[3]]; await slow(save(), 12000); updateDoc(G(x[3]), { r: d.v, w: "Мұғалім шешімі", o: -1, done: true }).catch(() => { });
    } else if (H && d.a === "tkick") {
      if (H.st === "lobby") { const p = LP[d.i]; if (p) { const b = writeBatch(db); b.delete(doc(db, "p", p[0])); await slow(b.commit(), 12000); } }
      else if (H.P[d.i]) { H.P[d.i][3] = d.v ? 1 : 0; await slow(save(), 12000); }
    } else if (H && d.a === "tend") { clearTimeout(saving); H.st = "end"; await slow(save(), 12000); }
    watch(); if (!H) return { ok: true, T: null }; if (round) check().catch(() => { });
    const P = H.st === "lobby" ? LP : H.P, lv = {}, small = games().length <= LIVE;
    if (H.st === "run") games().forEach((x, i) => { const o = GS[x[3]]; if (x[2] || !o || !(small || BAD[x[3]])) return; lv[i] = { m: o.m, t: left(o, now()), bad: BAD[x[3]] }; });
    return { ok: true, T: { nm: H.nm, k: H.k, sys: H.sys, tot: H.tot, st: H.st, P: P.map(x => x.slice(1)), R: H.R.map(r => r.map(x => x.slice(0, 3))) }, live: lv };
  }
  return {
    auth, db,
    async call(d) {
      try { return await (/^t/.test(d.a) ? host(d) : play(d)); }
      catch (e) { const c = e && e.code || ""; return err(c === "resource-exhausted" ? "Бүгінгі тегін лимит бітті. Сағат 13:00-ден кейін қайта ашылады." : c === "permission-denied" ? "Сервер бұл әрекетті қабылдамады. Бетті жаңартып көр." : "Байланыс әлсіз. Интернетті тексер.", { retry: c !== "permission-denied" && c !== "resource-exhausted" && c !== "slow" }); }
    },
    isHost, async login() { await first; if (!isHost()) { const p = new GoogleAuthProvider(); p.setCustomParameters({ login_hint: window.TAQTA_HOST }); await signInWithPopup(auth, p); H = null; } return isHost(); }
  };
}
window.TAQTA_MAKE = make;
window.TAQTA_OK(make());
