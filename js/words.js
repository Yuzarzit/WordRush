/* Diccionarios: normalización, validación y selección de palabras para los rivales. */
WR.words = (function () {
  const sets = {}, pools = {};

  /* Minúsculas y sin acentos (la ñ se conserva): "canción" y "cancion" valen igual. */
  function norm(s) {
    return String(s).toLowerCase().trim().replace(/ñ/g, "\u0001")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\u0001/g, "ñ");
  }

  /* Cada diccionario es "palabras base | palabras extra". Las base también las usan los rivales. */
  function load(lang) {
    if (sets[lang]) return;
    const parts = (WR.DICT[lang] || "").split("|");
    const base = parts[0] ? parts[0].split("\n") : [];
    const extra = parts[1] ? parts[1].split("\n") : [];
    sets[lang] = new Set(base.concat(extra));
    pools[lang] = {};
    base.forEach(function (w) { (pools[lang][w.length] = pools[lang][w.length] || []).push(w); });
  }

  const langsOf = mode => (mode === "MIX" ? ["en", "es"] : [mode.toLowerCase()]);
  const warm = mode => langsOf(mode).forEach(load);

  function valid(word, mode) {
    return /^[a-zñ]+$/.test(word) && langsOf(mode).some(l => { load(l); return sets[l].has(word); });
  }

  /* Palabra al azar con (casi) la longitud pedida. rnd = generador aleatorio con semilla. */
  function pick(mode, len, rnd) {
    const ls = langsOf(mode), l = ls[Math.floor(rnd() * ls.length)];
    load(l);
    for (const n of [len, len - 1, len + 1, len - 2, len + 2]) {
      const list = pools[l][n];
      if (list && list.length) return list[Math.floor(rnd() * list.length)];
    }
    return null;
  }

  return { norm, valid, pick, warm };
})();
