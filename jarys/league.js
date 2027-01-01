/* Қысқы лига 9–11 — ортақ ережелер (оқушы беті мен мұғалім беті осы файлды қолданады) */
window.LIGA = (() => {
  'use strict';
  const START = '2027-01-02', END = '2027-01-10', SUBJ = 'Қысқы лига', N = 10, MIN = 12;
  const MON = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'];
  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const add = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
  const nice = s => +s.slice(8) + ' ' + MON[+s.slice(5, 7) - 1];
  const DAYS = []; for (let d = START; d <= END; d = add(d, 1)) DAYS.push(d);
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  /* Оқушы кілті: бас әріп, бос орын, ё/е айырмасы әсер етпейді */
  const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\d]+/gu, ' ').trim();
  const key = (name, cls) => norm(name) + '|' + norm(cls).replace(/ /g, '');
  /* Ұпай: әр дұрыс жауап 10, 10/10 болса +20, қатарынан келген әр күнге +5, «Дыбыс ізімен» әр жұлдызына 5 */
  const pts = ok => ok * 10 + (ok === N ? 20 : 0);
  function total(rounds, stars) {
    let sum = 0, run = 0; const by = {};
    for (const d of DAYS) { if (rounds[d] == null) { run = 0; continue; } by[d] = pts(rounds[d]) + (run ? 5 : 0); sum += by[d]; run++; }
    const bonus = Math.min(9, stars || 0) * 5;
    return { sum: sum + bonus, by, bonus, n: Object.keys(by).length };
  }
  /* Күн раунды: бір сыныпқа тақырыптар ортақ, ал сандары әр оқушыда бөлек */
  function round(MT, g, day, who) {
    const own = [], prev = [];
    for (const b of ['mat', 'alg', 'geo']) { const t = MT.TOPICS.filter(x => x.g === g && x.b === b); own.push(...t.slice(0, Math.ceil(t.length / 2))); }
    prev.push(...MT.TOPICS.filter(x => x.g < g && x.g >= g - 2));
    const mix = (a, seed) => { const r = rng(hash(seed)); a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const i = Math.max(0, DAYS.indexOf(day)), take = (a, n, seed) => { const m = mix(a, seed + g); return Array.from({ length: n }, (_, k) => m[(i * n + k) % m.length]); };
    const ts = [...take(prev, 5, 'prev'), ...take(own, 5, 'own')], old = Math.random, out = [], seen = new Set();
    Math.random = rng(hash(day + '|' + g + '|' + who));
    try {
      for (const t of ts) for (let k = 0; k < 40; k++) {
        const q = MT.make(t); if (!q || seen.has(q.q) || q.o.length < 3) continue;
        seen.add(q.q); out.push({ t: t.n, q: q.q, a: q.a, o: mix([q.a, ...q.o.slice(0, 3)], who + day + out.length), e: q.e || '' }); break;
      }
    } finally { Math.random = old; }
    return out;
  }
  return { START, END, DAYS, SUBJ, N, MIN, ymd, add, nice, hash, norm, key, pts, total, round };
})();
