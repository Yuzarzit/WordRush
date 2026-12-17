/* WORDRUSH HYPERLEX — configuración, textos y reacciones.
   Todo lo que quieras retocar del "sabor" del juego (tiempos, textos, frases) está aquí. */
window.WR = {
  VERSION: "1.0.0",
  DICT: {}, // lo rellenan data/dict-en.js y data/dict-es.js
  CFG: {
    rounds: 10, seconds: 20, pause: 5,   // formato original: 10 rondas x 20 s, pausa de 5 s
    minLen: 3, maxLen: 40,
    comboStep: 5, comboCap: 25,          // +5 por palabra seguida, máximo +25
    bots: 3,                             // rivales simulados por partida
  },
  BOT_NAMES: ["Nova", "Kilo", "Lexi", "Byte", "Rex", "Zen", "Mika", "Orbit"],
  MUTATORS: ["normal", "letter", "long", "frenzy"], // giros que cambian cada ronda
  HYPE: { // reacciones según la longitud: 3-4, 5-6, 7-8 y 9+ letras
    es: [["Ok", "Sí", "Bien"], ["¡Bien!", "¡Dale!", "¡Limpio!"], ["¡BRUTAL!", "¡SALVAJE!", "¡QUÉ NIVEL!"], ["¡¡ABSURDO!! 🤯", "¡¡LEGENDARIO!! 🔥", "¡¡NO ES HUMANO!!"]],
    en: [["Ok", "Yes", "Nice"], ["Sweet!", "Clean!", "Go go!"], ["BRUTAL!", "WILD!", "INSANE!"], ["ABSURD!! 🤯", "LEGENDARY!! 🔥", "NOT HUMAN!!"]],
  },
  T: {
    es: {
      tag: "HYPERLEX 1.0 · LEXICON OVERDRIVE", quick: "⚡ Partida rápida", daily: "📅 Reto diario", dailyDone: "✔ hecho hoy",
      practice: "🎯 Práctica sin rivales", profile: "📊 Perfil", how: "❓ Cómo jugar", install: "📲 Instalar",
      level: "Nivel", rating: "Rating", streak: "Racha", round: "Ronda", ph: "escribe una palabra…",
      dup: "¡Ya usada!", short: "Muy corta", bad: "No está en el diccionario", combo: "COMBO",
      next: "Continuar", again: "🔁 Revancha", menu: "Menú", share: "📤 Compartir", copied: "Copiado al portapapeles",
      youWon: "🏆 ¡VICTORIA!", finished: "Fin de la partida", lvlUp: "⬆️ NIVEL NUEVO:", newBest: "🔥 ¡Récord personal!",
      name: "Tu nombre", games: "Partidas", wins: "Victorias", best: "Mejor puntuación", total: "Palabras",
      longest: "Palabra más larga", ach: "Logros", board: "Mejores partidas",
      mut: {
        normal: ["NORMAL", "Puntos = letras². Las largas valen oro."],
        letter: ["LETRA BONUS «{L}»", "Las palabras con {L} valen ×2."],
        long: ["LARGAS ×1,5", "Las palabras de 7+ letras valen ×1,5."],
        frenzy: ["FRENESÍ", "¡El combo da el doble!"],
      },
      howText: [
        "Escribe palabras válidas (3 letras o más) y pulsa Enter. Puntos = letras², así que las largas valen muchísimo.",
        "Encadena palabras sin fallar: cada una suma +5 de combo (hasta +25). Un error, una repetida o una palabra inventada rompe el combo.",
        "Cada palabra puntúa una sola vez por partida, también contra los rivales, que escriben a la vez que tú. ¡Quédate las buenas antes que ellos!",
        "Cada ronda trae un giro: letra bonus ×2, largas ×1,5 o frenesí de combos.",
        "10 rondas de 20 segundos. Gana XP, sube de nivel y de rating, desbloquea logros y completa el reto diario (igual para todo el mundo) para mantener tu racha 🔥.",
        "Los acentos no importan: «canción» y «cancion» valen igual.",
        "Instalar: en Android y PC usa el botón «Instalar»; en iPhone, Compartir → Añadir a pantalla de inicio.",
      ],
    },
    en: {
      tag: "HYPERLEX 1.0 · LEXICON OVERDRIVE", quick: "⚡ Quick match", daily: "📅 Daily challenge", dailyDone: "✔ done today",
      practice: "🎯 Practice, no rivals", profile: "📊 Profile", how: "❓ How to play", install: "📲 Install",
      level: "Level", rating: "Rating", streak: "Streak", round: "Round", ph: "type a word…",
      dup: "Already used!", short: "Too short", bad: "Not in the dictionary", combo: "COMBO",
      next: "Continue", again: "🔁 Rematch", menu: "Menu", share: "📤 Share", copied: "Copied to clipboard",
      youWon: "🏆 VICTORY!", finished: "Match over", lvlUp: "⬆️ LEVEL UP:", newBest: "🔥 Personal best!",
      name: "Your name", games: "Matches", wins: "Wins", best: "Best score", total: "Words",
      longest: "Longest word", ach: "Achievements", board: "Best matches",
      mut: {
        normal: ["NORMAL", "Points = letters². Long words are gold."],
        letter: ["BONUS LETTER “{L}”", "Words containing {L} are worth ×2."],
        long: ["LONG ×1.5", "Words with 7+ letters are worth ×1.5."],
        frenzy: ["FRENZY", "Combos give double!"],
      },
      howText: [
        "Type valid words (3+ letters) and press Enter. Points = letters², so long words are worth a ton.",
        "Chain words without mistakes: each one adds +5 combo (up to +25). A miss, a repeat or a made-up word breaks the combo.",
        "Each word scores only once per match, rivals included, and they type at the same time as you. Grab the good ones first!",
        "Every round has a twist: bonus letter ×2, long words ×1.5 or combo frenzy.",
        "10 rounds of 20 seconds. Earn XP, level up, raise your rating, unlock achievements and finish the daily challenge (same for everyone) to keep your 🔥 streak.",
        "Accents don’t matter: “canción” and “cancion” count the same.",
        "Install: on Android and PC use the “Install” button; on iPhone, Share → Add to Home Screen.",
      ],
    },
  },
};
