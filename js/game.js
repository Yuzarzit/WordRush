/* Motor de partida: solo reglas, nada de pantalla. La interfaz (ui.js) lo maneja.
   Los "rivales" son bots que escriben palabras en tiempo real y se quedan las que tú no pillas. */
WR.game = (function () {
  const C = WR.CFG;
  const today = () => new Date().toISOString().slice(0, 10); // fecha UTC: el reto diario es igual para todos

  function hash(s) { // texto -> número, para crear semillas
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) { // generador aleatorio con semilla (mulberry32): misma semilla = mismo resultado
    let a = seed >>> 0;
    return function () {
      let t = (a += 0x6D2B79F5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* o = { lang, seed, name, rating, rivals, rated, daily, date } */
  function create(o) {
    const R = rng(o.seed), names = WR.BOT_NAMES.slice();
    const mk = (id, name, extra) => Object.assign({ id, name, score: 0, combo: 0, maxCombo: 0, words: 0, errors: 0, longest: "", roundScores: [], rw: [], rs: 0 }, extra);
    const players = [mk(0, o.name, { bot: false })];
    for (let i = 0; i < o.rivals; i++) {
      const name = names.splice(Math.floor(R() * names.length), 1)[0];
      const skill = Math.min(1.6, Math.max(0.55, 0.55 + (o.rating - 700) / 900 + (R() - 0.5) * 0.5));
      players.push(mk(i + 1, name, { bot: true, skill, rating: Math.round(300 + skill * 800) }));
    }
    WR.words.warm(o.lang);

    const M = { lang: o.lang, rated: o.rated, daily: o.daily, date: o.date, seed: o.seed, rounds: C.rounds,
      round: 0, players, me: players[0], claimed: new Set(), mut: null, ev: [], k: 0, t0: 0, over: false };

    /* Prepara una ronda: giro (mutador) y agenda de cuándo escribe cada rival. */
    M.startRound = function () {
      M.round++;
      const id = M.round === 1 ? "normal" : WR.MUTATORS[Math.floor(R() * WR.MUTATORS.length)];
      M.mut = { id, letter: id === "letter" ? "bcdfghmpvyz"[Math.floor(R() * 11)] : "" };
      players.forEach(p => { p.combo = 0; p.rw = []; p.rs = 0; });
      M.ev = []; M.k = 0;
      players.filter(p => p.bot).forEach(p => {
        const rb = rng(hash(M.seed + ":" + M.round + ":" + p.name)); // aleatoriedad propia de cada rival
        const gap = C.seconds / (3.6 * p.skill);
        for (let t = 1 + rb() * 3; t < C.seconds - 0.6; t += gap * (0.55 + rb() * 0.9)) {
          const len = Math.round(Math.min(11, Math.max(3, 3.2 + p.skill * 2.4 + (rb() - 0.5) * 4)));
          M.ev.push({ t, p, rb, len });
        }
      });
      M.ev.sort((a, b) => a.t - b.t);
      return M.mut;
    };
    M.go = () => { M.t0 = performance.now(); };                          // empieza el reloj
    M.left = () => Math.max(0, C.seconds - (performance.now() - M.t0) / 1000);

    /* Da puntos a quien escribió la palabra (tú o un rival). */
    M.award = function (p, w) {
      M.claimed.add(w);
      const len = w.length, m = M.mut, f = m.id === "frenzy" ? 2 : 1;
      const mult = m.id === "letter" && w.indexOf(m.letter) >= 0 ? 2 : m.id === "long" && len >= 7 ? 1.5 : 1;
      const bonus = Math.min(C.comboCap * f, C.comboStep * f * p.combo);
      const pts = Math.round(len * len * mult) + bonus;
      p.combo++; p.maxCombo = Math.max(p.maxCombo, p.combo);
      p.score += pts; p.rs += pts; p.words++; p.rw.push({ w, pts });
      if (len > p.longest.length) p.longest = w;
      return { p, w, pts, mult, bonus, combo: p.combo };
    };

    /* Tu palabra: devuelve { ok:true, pts... } o { ok:false, why:"short"|"bad"|"dup" }. */
    M.submit = function (raw) {
      const p = M.me, w = WR.words.norm(raw);
      if (w.length < C.minLen) return { ok: false, why: "short" };
      const fail = why => { p.combo = 0; p.errors++; return { ok: false, why }; };
      if (w.length > C.maxLen || !WR.words.valid(w, M.lang)) return fail("bad");
      if (M.claimed.has(w)) return fail("dup");
      const r = M.award(p, w); r.ok = true;
      return r;
    };

    /* Llamar unas 10 veces por segundo: los rivales que tocan escribir ahora lo hacen. */
    M.tick = function () {
      const el = (performance.now() - M.t0) / 1000, out = [];
      while (M.k < M.ev.length && M.ev[M.k].t <= el) {
        const e = M.ev[M.k++]; let w = null;
        for (let i = 0; i < 6 && !w; i++) { const c = WR.words.pick(M.lang, e.len, e.rb); if (c && !M.claimed.has(c)) w = c; }
        if (w) out.push(M.award(e.p, w));
      }
      return out;
    };

    M.endRound = function () { players.forEach(p => p.roundScores.push(p.rs)); if (M.round >= M.rounds) M.over = true; };
    M.ranking = () => players.slice().sort((a, b) => b.score - a.score || (a === M.me ? -1 : b === M.me ? 1 : 0));

    /* Resumen final: puesto, cambio de rating (tipo Elo contra los rivales) y estadísticas. */
    M.result = function () {
      const me = M.me, rank = M.ranking().indexOf(me) + 1, n = players.length, bots = players.filter(p => p.bot);
      let delta = 0;
      if (M.rated && bots.length) {
        const exp = bots.reduce((s, b) => s + 1 / (1 + Math.pow(10, (b.rating - o.rating) / 400)), 0) / bots.length;
        delta = Math.round(32 * ((n - rank) / (n - 1) - exp));
      }
      return { score: me.score, rank, rivals: bots.length, longestWord: me.longest, maxCombo: me.maxCombo, words: me.words,
        errors: me.errors, daily: M.daily, date: M.date, lang: M.lang, delta, rounds: me.roundScores };
    };
    return M;
  }

  return { create, hash, today };
})();
