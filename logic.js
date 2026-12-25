/* Logika latihan SK Turun! (dipakai aplikasi dan tes). */
(function (root) {
  'use strict';
  const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const shift = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);

  const emptyState = () => ({ answers: [], days: {}, wrong: [], total: 0, seen: {}, bestStreak: 0 });

  function streak(days, today) {
    let d = days[dayKey(today)] ? today : shift(today, -1);
    let n = 0;
    while (days[dayKey(d)]) { n++; d = shift(d, -1); }
    return n;
  }
  const todayCount = (days, today) => days[dayKey(today)] || 0;
  function lastSeven(days, today) {
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const d = shift(today, -i);
      out.push({ label: HARI[d.getDay()], n: days[dayKey(d)] || 0 });
    }
    return out;
  }

  function grade(q, pilih) {
    const poin = q.poin ? (q.poin[pilih] || 0) : (pilih === q.kunci ? 5 : 0);
    return { poin, benar: poin >= 4 };
  }

  function record(state, q, pilih, now) {
    const g = grade(q, pilih);
    const key = dayKey(now);
    const days = { ...state.days, [key]: (state.days[key] || 0) + 1 };
    const wrong = state.wrong.filter((id) => id !== q.id);
    if (!g.benar) wrong.push(q.id);
    return {
      answers: state.answers.concat({ id: q.id, sub: q.sub, p: g.poin }).slice(-600),
      days,
      wrong,
      total: state.total + 1,
      seen: { ...state.seen, [q.id]: state.total + 1 },
      bestStreak: Math.max(state.bestStreak || 0, streak(days, now)),
    };
  }

  function subStats(state, sub) {
    const a = state.answers.filter((x) => x.sub === sub).slice(-30);
    const pct = a.length ? Math.round((a.reduce((s, x) => s + x.p, 0) / (a.length * 5)) * 100) : 0;
    return { n: a.length, pct };
  }
  const isSolid = (st, target) => st.n >= 10 && st.pct >= target;

  function focus(stats, target, subs) {
    const open = subs.filter((s) => !isSolid(stats[s], target));
    const pool = open.length ? open : subs;
    // subtes yang belum pernah dikerjakan tidak dianggap "terlemah" selama ada yang sudah berangka
    const tried = pool.filter((s) => stats[s].n > 0);
    if (!tried.length) return pool[0];
    return tried.reduce((a, b) => (stats[b].pct < stats[a].pct ? b : a));
  }

  function shuffle(a, rng) {
    const r = a.slice();
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
  }

  function order(list, state, rng) {
    const rank = (q) => (!state.seen[q.id] ? 0 : state.wrong.includes(q.id) ? 1 : 2);
    return shuffle(list, rng).sort((a, b) => rank(a) - rank(b) || (rank(a) === 2 ? state.seen[a.id] - state.seen[b.id] : 0));
  }

  function pickSession(bank, state, sub, n, rng) {
    if (sub !== 'campur') return shuffle(order(bank.filter((q) => q.sub === sub), state, rng).slice(0, n), rng);
    const queues = ['TWK', 'TIU', 'TKP'].map((s) => order(bank.filter((q) => q.sub === s), state, rng));
    const out = [];
    while (out.length < n && queues.some((x) => x.length)) {
      for (const x of queues) if (out.length < n && x.length) out.push(x.shift());
    }
    return shuffle(out, rng);
  }

  const wrongList = (state, bank) => state.wrong.map((id) => bank.find((q) => q.id === id)).filter(Boolean);

  function badges(state, target, today) {
    const solid = (s) => isSolid(subStats(state, s), target);
    const b = {
      beruntun: Math.max(state.bestStreak || 0, streak(state.days, today)) >= 5,
      seratus: state.total >= 100,
      TWK: solid('TWK'),
      TIU: solid('TIU'),
      TKP: solid('TKP'),
    };
    b.sk = b.TWK && b.TIU && b.TKP;
    return b;
  }

  const api = { dayKey, emptyState, streak, todayCount, lastSeven, grade, record, subStats, isSolid, focus, shuffle, pickSession, wrongList, badges };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Logika = api;
})(typeof self !== 'undefined' ? self : this);
