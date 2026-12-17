/* Guardado local (localStorage): perfil, XP, rating, récords, logros y ranking de este dispositivo. */
WR.store = (function () {
  const KEY = "wordrush.v1";
  const defaults = () => ({
    name: /^es/i.test(navigator.language || "") ? "Jugador" : "Player", xp: 0, rating: 1000, games: 0, wins: 0, bestScore: 0, longest: "", words: 0,
    streak: 0, lastDaily: "", daily: {}, board: [], ach: {},
    settings: { lang: "MIX", ui: /^es/i.test(navigator.language || "") ? "es" : "en", sound: true, vib: true },
  });
  const data = defaults();
  try { Object.assign(data, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  data.settings = Object.assign(defaults().settings, data.settings);

  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} };
  const level = xp => Math.floor(Math.sqrt(xp / 50)) + 1;      // nivel 2 a los 50 XP, 3 a los 200...
  const levelStart = lv => (lv - 1) * (lv - 1) * 50;

  /* Logros: m = resumen de la partida (ver game.js, M.result). */
  const ACH = [
    { id: "first", ico: "🎮", es: "Juega tu primera partida", en: "Play your first match", ok: () => true },
    { id: "win", ico: "🏆", es: "Gana una partida", en: "Win a match", ok: m => m.rank === 1 && m.rivals > 0 },
    { id: "long9", ico: "🧠", es: "Escribe una palabra de 9+ letras", en: "Type a 9+ letter word", ok: m => m.longestWord.length >= 9 },
    { id: "combo5", ico: "🔥", es: "Combo de 5 palabras", en: "5-word combo", ok: m => m.maxCombo >= 5 },
    { id: "pts500", ico: "💥", es: "500 puntos en una partida", en: "500 points in one match", ok: m => m.score >= 500 },
    { id: "daily", ico: "📅", es: "Completa un reto diario", en: "Finish a daily challenge", ok: m => m.daily },
    { id: "perfect", ico: "💎", es: "Gana sin cometer ningún error", en: "Win with zero mistakes", ok: m => m.rank === 1 && m.rivals > 0 && m.errors === 0 },
  ];

  /* Reto diario: solo cuenta para la racha la primera vez que se completa cada día. */
  function markDaily(date) {
    if (data.daily[date]) return false;
    const yesterday = new Date(Date.parse(date) - 864e5).toISOString().slice(0, 10);
    data.streak = data.lastDaily === yesterday ? data.streak + 1 : 1;
    data.lastDaily = date; data.daily[date] = 1; save();
    return true;
  }

  /* Guarda una partida clasificatoria. Devuelve lo que la pantalla final debe celebrar. */
  function record(m) {
    const before = level(data.xp), fresh = [];
    data.games++; data.words += m.words;
    if (m.rank === 1 && m.rivals) data.wins++;
    const newBest = m.score > data.bestScore;
    if (newBest) data.bestScore = m.score;
    if (m.longestWord.length > data.longest.length) data.longest = m.longestWord;
    data.rating = Math.max(100, data.rating + m.delta);
    const gain = Math.round(m.score / 10) + 20 + (m.rank === 1 && m.rivals ? 30 : 0) + (m.daily ? 25 : 0);
    data.xp += gain;
    data.board.push({ s: m.score, d: m.date, l: m.lang, k: m.daily ? "D" : "Q" });
    data.board.sort((a, b) => b.s - a.s); data.board.length = Math.min(data.board.length, 10);
    ACH.forEach(a => { if (!data.ach[a.id] && a.ok(m)) { data.ach[a.id] = m.date; fresh.push(a); } });
    save();
    return { gain, newBest, levelUp: level(data.xp) > before, fresh };
  }

  return { data, save, level, levelStart, markDaily, record, ACH };
})();
