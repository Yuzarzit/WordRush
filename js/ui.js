/* Interfaz: pantallas, efectos visuales y flujo de la partida (menú -> rondas -> final). */
WR.ui = (function () {
  const $ = s => document.querySelector(s);
  const app = $("#app"), fxLayer = $("#fx");
  const S = () => WR.store.data, set = () => S().settings;
  const t = k => WR.T[set().ui][k];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let M = null, timer = null, lastKind = "quick", lastShare = "", lastSec = -1, installEv = null;
  const mutText = m => WR.T[set().ui].mut[m.id].map(s => s.replace(/\{L\}/g, m.letter.toUpperCase()));

  /* ---------- Pantallas simples ---------- */
  function menu() {
    clearInterval(timer); M = null;
    const d = S(), lv = WR.store.level(d.xp), a = WR.store.levelStart(lv), b = WR.store.levelStart(lv + 1);
    const pct = Math.round(100 * (d.xp - a) / (b - a)), today = WR.game.today();
    app.innerHTML = `
      <h1 class="logo">WORD<b>RUSH</b></h1><p class="sub">${t("tag")}</p>
      <section class="card stats">
        <div><small>${t("level")}</small><strong>${lv}</strong></div>
        <div><small>${t("rating")}</small><strong>${d.rating}</strong></div>
        <div><small>${t("streak")}</small><strong>🔥${d.streak}</strong></div>
        <div class="bar wide"><i style="width:${pct}%"></i></div>
      </section>
      <div class="seg">${["EN", "ES", "MIX"].map(l => `<button data-act="wl" data-v="${l}" class="${set().lang === l ? "on" : ""}">${l}</button>`).join("")}</div>
      <button class="btn big" data-act="quick">${t("quick")}</button>
      <button class="btn" data-act="daily">${t("daily")}${d.daily[today] ? " · " + t("dailyDone") : ""}</button>
      <button class="btn ghost" data-act="practice">${t("practice")}</button>
      <div class="row">
        <button class="btn ghost" data-act="profile">${t("profile")}</button>
        <button class="btn ghost" data-act="how">${t("how")}</button>
      </div>
      <div class="row">
        <button class="btn ghost sm" data-act="ui">🌐 ${set().ui.toUpperCase()}</button>
        <button class="btn ghost sm" data-act="snd">${set().sound ? "🔊" : "🔇"}</button>
        ${installEv ? `<button class="btn ghost sm" data-act="install">${t("install")}</button>` : ""}
      </div>`;
  }

  function how() {
    app.innerHTML = `<h2>${t("how")}</h2><section class="card">${WR.T[set().ui].howText.map(x => `<p>${x}</p>`).join("")}</section>
      <button class="btn" data-act="menu">← ${t("menu")}</button>`;
  }

  function profile() {
    const d = S(), ui = set().ui;
    app.innerHTML = `<h2>${t("profile")}</h2>
      <label class="card">${t("name")}<input class="txt" data-bind="name" maxlength="16" value="${esc(d.name)}"></label>
      <section class="card grid">
        <div><small>${t("games")}</small><b>${d.games}</b></div><div><small>${t("wins")}</small><b>${d.wins}</b></div>
        <div><small>${t("best")}</small><b>${d.bestScore}</b></div><div><small>${t("total")}</small><b>${d.words}</b></div>
      </section>
      <section class="card"><small>${t("longest")}</small><b class="grid">${esc(d.longest || "—")}</b></section>
      <section class="card"><h3>${t("ach")}</h3>${WR.store.ACH.map(a => `<p class="${d.ach[a.id] ? "" : "lock"}">${a.ico} ${a[ui]}</p>`).join("")}</section>
      <section class="card"><h3>${t("board")}</h3>${d.board.length ? d.board.map((r, i) => `<p>${i + 1}. <b>${r.s}</b> <small>${r.d} · ${r.l}${r.k === "D" ? " · 📅" : ""}</small></p>`).join("") : "<p class='lock'>—</p>"}</section>
      <button class="btn" data-act="menu">← ${t("menu")}</button>`;
  }

  /* ---------- Partida ---------- */
  function start(kind) {
    lastKind = kind;
    const d = S(), daily = kind === "daily", date = WR.game.today(), lang = set().lang;
    M = WR.game.create({
      lang, name: d.name, date, daily, rated: kind !== "practice", rivals: kind === "practice" ? 0 : WR.CFG.bots,
      rating: daily ? 1000 : d.rating, // en el reto diario los rivales son iguales para todo el mundo
      seed: daily ? WR.game.hash("daily-" + lang + "-" + date) : (Math.random() * 4294967296) >>> 0,
    });
    round();
  }

  function round() { // cartel de inicio de ronda con el giro de esta ronda
    const info = mutText(M.startRound());
    app.innerHTML = `<div class="intro"><small>${t("round")} ${M.round}/${M.rounds}</small><h1 class="logo">${info[0]}</h1><p>${info[1]}</p></div>`;
    WR.fx.go();
    setTimeout(play, 1600);
  }

  function play() {
    app.innerHTML = `
      <header class="hud"><span>${t("round")} ${M.round}/${M.rounds}</span><span class="mut">${mutText(M.mut)[0]}</span><b id="tm">${WR.CFG.seconds}</b></header>
      <div class="bar"><i id="bar"></i></div>
      <section class="card" id="sb"></section>
      <div class="hype" id="hype"></div>
      <form id="f"><input id="w" class="txt word" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="${t("ph")}"></form>
      <div id="feed" class="feed"></div>`;
    $("#w").focus();
    M.go(); paintScore();
    clearInterval(timer); timer = setInterval(frame, 100);
  }

  function frame() { // se ejecuta 10 veces por segundo mientras dura la ronda
    const ev = M.tick(), left = M.left(), s = Math.ceil(left);
    ev.forEach(r => feedAdd(esc(r.p.name) + " +" + r.pts, "rival")); // se ven los puntos del rival, no su palabra
    if (ev.length) paintScore();
    $("#tm").textContent = s; $("#tm").classList.toggle("hot", left <= 5);
    $("#bar").style.width = (100 * left / WR.CFG.seconds) + "%";
    if (s <= 5 && s > 0 && s !== lastSec) WR.fx.tick();
    lastSec = s;
    if (left <= 0) { clearInterval(timer); endRound(); }
  }

  function submit(inp) {
    if (!M || !inp || M.left() <= 0) return;
    const raw = inp.value; inp.value = "";
    if (!raw.trim()) return;
    const r = M.submit(raw);
    if (!r.ok) { WR.fx.bad(); shake(); feedAdd(t(r.why), "bad"); return; }
    WR.fx.good(r.w.length);
    feedAdd(esc(r.w.toUpperCase()) + " +" + r.pts + (r.mult > 1 ? " ×" + r.mult : ""), "good");
    burst(r); paintScore();
  }

  function paintScore() {
    $("#sb").innerHTML = M.ranking().map((p, i) => `<div class="pl ${p === M.me ? "me" : ""}"><span>${i + 1}</span><span>${esc(p.name)}${p.combo > 1 ? ` <em>x${p.combo}</em>` : ""}</span><b>${p.score}</b></div>`).join("");
  }
  function feedAdd(html, cls) {
    const f = $("#feed"); if (!f) return;
    f.insertAdjacentHTML("afterbegin", `<p class="${cls}">${html}</p>`);
    while (f.children.length > 6) f.lastChild.remove();
  }

  /* ---------- Efectos ---------- */
  function shake() { app.classList.remove("shake"); void app.offsetWidth; app.classList.add("shake"); }
  function confetti(n) {
    const colors = ["#00f0ff", "#ff2bd6", "#ffe14d", "#3dffa0"];
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.style.cssText = "--x:" + ((Math.random() - 0.5) * 380) + "px;--y:" + (60 - Math.random() * 320) + "px;--c:" + colors[i % 4];
      fxLayer.appendChild(s); setTimeout(() => s.remove(), 900);
    }
  }
  function burst(r) { // reacción HYPE según la longitud y el combo
    const len = r.w.length, tier = len <= 4 ? 0 : len <= 6 ? 1 : len <= 8 ? 2 : 3, H = WR.HYPE[set().ui][tier];
    let msg = H[Math.floor(Math.random() * H.length)];
    if (r.combo >= 3) msg += "  ·  " + t("combo") + " x" + r.combo;
    const h = $("#hype"); h.className = "hype"; h.textContent = msg; void h.offsetWidth; h.className = "hype pop t" + tier;
    confetti(tier * 12);
    if (tier === 3) { document.body.classList.add("flash"); setTimeout(() => document.body.classList.remove("flash"), 300); }
  }
  function toast(msg) {
    const e = document.createElement("div"); e.className = "toast"; e.textContent = msg;
    document.body.appendChild(e); setTimeout(() => e.remove(), 1800);
  }

  /* ---------- Fin de ronda y de partida ---------- */
  function endRound() {
    M.endRound(); WR.fx.end();
    const rows = M.ranking().map((p, i) => `<section class="card"><div class="pl ${p === M.me ? "me" : ""}"><span>${i + 1}</span><span>${esc(p.name)}</span><b>+${p.rs}</b></div>
      <div class="chips">${p.rw.length ? p.rw.map(x => `<i class="${x.w.length >= 7 ? "gold" : ""}">${esc(x.w)} <small>${x.pts}</small></i>`).join("") : "<small>—</small>"}</div></section>`).join("");
    app.innerHTML = `<h2>${t("round")} ${M.round}/${M.rounds}</h2>${rows}<button class="btn big" data-act="next">${M.over ? t("finished") : t("next")} <span id="cd"></span></button>`;
    let c = WR.CFG.pause; $("#cd").textContent = "(" + c + ")";
    clearInterval(timer);
    timer = setInterval(() => { c--; if (c <= 0) next(); else $("#cd").textContent = "(" + c + ")"; }, 1000);
  }
  function next() { clearInterval(timer); if (M.over) finish(); else round(); }

  function finish() {
    const r = M.result(); let res = { gain: 0, newBest: false, levelUp: false, fresh: [] };
    if (M.rated) {
      if (M.daily) r.daily = WR.store.markDaily(M.date); // solo el primer reto del día cuenta para la racha
      res = WR.store.record(r);
    }
    const won = r.rank === 1 && r.rivals > 0;
    const bars = r.rounds.map(s => s < 10 ? "⬛" : s < 40 ? "🟦" : s < 80 ? "🟩" : s < 130 ? "🟨" : "🟥").join("");
    lastShare = `WORDRUSH HYPERLEX ${M.daily ? "📅 " + M.date + " " : ""}[${M.lang}]\n🏆 #${r.rank}/${r.rivals + 1} · ${r.score} pts\n${bars}` +
      (location.protocol.indexOf("http") === 0 ? "\n" + location.origin + location.pathname : "");
    const list = M.ranking().map((p, i) => `<div class="pl ${p === M.me ? "me" : ""}"><span>${["🥇", "🥈", "🥉"][i] || i + 1}</span><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join("");
    const cells = (M.rated ? `<div><small>XP</small><strong>+${res.gain}</strong></div><div><small>${t("rating")}</small><strong>${r.delta >= 0 ? "+" : ""}${r.delta}</strong></div>` : "")
      + `<div><small>${t("longest")}</small><strong>${esc(r.longestWord || "—")}</strong></div>`;
    app.innerHTML = `
      <h1 class="logo">${won ? t("youWon") : t("finished")}</h1>
      <section class="card">${list}</section>
      <section class="card stats">${cells}</section>
      ${res.newBest ? `<p class="hype pop t3">${t("newBest")}</p>` : ""}
      ${res.levelUp ? `<p class="hype pop t3">${t("lvlUp")} ${WR.store.level(S().xp)}</p>` : ""}
      ${res.fresh.map(a => `<p class="card ach">${a.ico} ${a[set().ui]}</p>`).join("")}
      <button class="btn big" data-act="again">${t("again")}</button>
      <div class="row"><button class="btn" data-act="share">${t("share")}</button><button class="btn ghost" data-act="menu">${t("menu")}</button></div>`;
    if (won) { WR.fx.win(); confetti(60); }
  }

  function share() {
    if (navigator.share) navigator.share({ text: lastShare }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(lastShare).then(() => toast(t("copied")));
  }

  /* ---------- Eventos: cada botón lleva data-act="nombre" y aquí se decide qué hace ---------- */
  const acts = {
    menu, how, profile, next, share,
    quick: () => start("quick"), daily: () => start("daily"), practice: () => start("practice"),
    again: () => start(lastKind),
    wl: d => { set().lang = d.v; WR.store.save(); menu(); },
    ui: () => { set().ui = set().ui === "es" ? "en" : "es"; document.documentElement.lang = set().ui; WR.store.save(); menu(); },
    snd: () => { set().sound = !set().sound; WR.store.save(); menu(); },
    install: () => { if (installEv) installEv.prompt(); installEv = null; menu(); },
  };
  app.onclick = e => {
    const b = e.target.closest("[data-act]");
    if (b && acts[b.dataset.act]) acts[b.dataset.act](b.dataset); else if ($("#w")) $("#w").focus();
  };
  app.onsubmit = e => { e.preventDefault(); submit($("#w")); };
  app.onchange = e => { // cambiar el nombre en el perfil
    if (e.target.dataset.bind === "name") { S().name = e.target.value.trim().slice(0, 16) || "Player"; WR.store.save(); }
  };

  return { menu, setInstall: e => { installEv = e; if ($("[data-act=quick]")) menu(); } };
})();
