(() => {
  const C = window.CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hoverable = matchMedia("(hover: hover)").matches;

  // ---------- helpers ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem("wl_" + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("wl_" + k, JSON.stringify(v)); } catch {} },
    clear() { try { Object.keys(localStorage).filter((k) => k.startsWith("wl_")).forEach((k) => localStorage.removeItem(k)); } catch {} }
  };
  const h = (t, a = {}, ...k) => {
    const e = document.createElement(t);
    for (const x in a) x.startsWith("on") ? e.addEventListener(x.slice(2), a[x]) : e.setAttribute(x, a[x]);
    e.append(...k.filter((n) => n != null));
    return e;
  };
  const chip = (l, on, fn) => h("button", { type: "button", class: "chip" + (on ? " on" : ""), onclick: fn }, l);
  const fmt = (n) => n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1) + "k" : String(Math.floor(n));

  const splash = $("splash"), card = $("card"), musicBar = $("music-bar");
  const music = $("music"), video = $("bg-video"), bgImage = $("bg-image");
  const volume = $("volume"), muteBtn = $("mute-btn");
  const themes = C.themes || [{ n: "ember", c: "#f97316" }];
  let accent = store.get("accent", C.accent || "#f97316");
  const setAccent = (c, temp) => {
    accent = c; document.documentElement.style.setProperty("--accent", c);
    if (!temp) store.set("accent", c);
  };

  // ---------- sound ----------
  let ac, snd = store.get("snd", true);
  const beep = (f = 660, d = 0.12, ty = "square") => {
    if (!snd) return;
    try {
      ac = ac || new AudioContext();
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = ty; o.frequency.value = f; g.gain.value = 0.04;
      o.connect(g); g.connect(ac.destination); o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d); o.stop(ac.currentTime + d);
    } catch {}
  };
  const howl = () => {
    if (!snd) return;
    try {
      ac = ac || new AudioContext();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = "sine";
      o.frequency.setValueAtTime(260, t);
      o.frequency.exponentialRampToValueAtTime(720, t + 0.6);
      o.frequency.exponentialRampToValueAtTime(380, t + 1.7);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(t + 1.8);
    } catch {}
  };

  // ---------- achievements ----------
  const A = {
    welcome: ["welcome", "enter the page"], curious: ["curious", "open the menu"],
    hacker: ["hacker", "open the terminal"], secret: ["nosy", "cat secret.txt in the terminal"],
    oat100: ["oat apprentice", "bake 100 oats"], oat1k: ["oat baron", "bake 1,000 oats"],
    oat50k: ["oat empire", "bake 50,000 oats"], snake: ["snake charmer", "score 10 in snake"],
    react: ["quick paws", "react in under 250ms"], style: ["stylist", "change the accent colour"],
    fx: ["weather machine", "change the background effect"], konami: ["old school", "enter the konami code"],
    name: ["identity crisis", "click the name 10 times"], howl: ["awooo", "click the profile pic 5 times"],
    share: ["sharer", "copy the page link"], night: ["night owl", "visit between midnight and 5am"],
    party: ["party animal", "start party mode"]
  };
  const got = store.get("ach", {});
  const toast = (t, s) => {
    const e = h("div", { class: "toast" }, h("b", {}, "🏆 " + t), h("span", {}, s));
    $("toasts").append(e); setTimeout(() => e.remove(), 3700);
  };
  const unlock = (id) => {
    if (got[id] || !A[id]) return;
    got[id] = 1; store.set("ach", got);
    beep(880, 0.1); setTimeout(() => beep(1175, 0.18), 110);
    toast(A[id][0], A[id][1]);
  };

  // ---------- basic setup ----------
  document.title = C.name || "Profile";
  const baseTitle = document.title;
  setAccent(accent, true);
  $("splash-text").textContent = C.splashText || "click to enter";
  $("name").textContent = C.name || "";
  $("name").dataset.text = C.name || "";
  document.addEventListener("visibilitychange", () => { document.title = document.hidden ? "come back :(" : baseTitle; });

  const pfp = $("pfp");
  pfp.addEventListener("error", () => { pfp.style.visibility = "hidden"; });
  function useImageBackground() {
    video.style.display = "none";
    bgImage.style.backgroundImage = "url('assets/background.jpg')";
    bgImage.classList.add("show");
  }
  video.addEventListener("error", useImageBackground, true);
  video.querySelector("source").addEventListener("error", useImageBackground);

  // ---------- links ----------
  (C.links || []).forEach((l, k) => {
    const a = document.createElement("a");
    a.className = "link" + (l.iconOnly ? " icon-only" : "");
    a.style.setProperty("--k", k);
    a.href = l.url; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.title = l.label || ""; a.setAttribute("aria-label", l.label || l.url);
    if (l.icon) {
      const img = document.createElement("img");
      img.alt = ""; img.src = `https://cdn.simpleicons.org/${encodeURIComponent(l.icon)}/ffffff`;
      img.addEventListener("error", () => img.remove());
      a.append(img);
    }
    if (!l.iconOnly) a.append(document.createTextNode(l.label || l.url));
    $("links").append(a);
  });

  // ---------- time / views ----------
  const timeEl = $("time");
  function tickTime() {
    const o = { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true };
    if (C.timeZone) o.timeZone = C.timeZone;
    timeEl.textContent = "local time: " + new Date().toLocaleTimeString("en-US", o);
  }
  tickTime(); setInterval(tickTime, 1000);

  function countUp() {
    const target = Number(C.views) || 0, el = $("views-num");
    if (reduce || !target) { el.textContent = target.toLocaleString(); return; }
    const start = performance.now(), dur = 1800;
    const step = (t) => {
      const p = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString();
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ---------- discord (Lanyard) ----------
  const stColors = { online: "#22c55e", idle: "#f59e0b", dnd: "#ef4444", offline: "#6b7280" };
  async function loadDiscord() {
    if (!C.discordId) return;
    const box = $("discord");
    try {
      const j = await (await fetch(`https://api.lanyard.rest/v1/users/${C.discordId}`)).json();
      if (!j.success) throw 0;
      const d = j.data, u = d.discord_user, st = d.discord_status || "offline";
      $("dc-avatar").src = u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=64` : "";
      $("dc-head").textContent = "discord profile • " + st;
      $("dc-user").textContent = u.global_name || u.username;
      const act = (d.activities || []).find((a) => a.type !== 4);
      const custom = (d.activities || []).find((a) => a.type === 4);
      $("dc-status").textContent = act ? act.name : (custom && custom.state) || st;
      box.style.setProperty("--st", stColors[st]);
      box.hidden = false;
    } catch (e) { box.hidden = true; }
  }
  loadDiscord(); setInterval(loadDiscord, 30000);

  // ---------- typewriter bio ----------
  const bioEl = $("bio");
  const lines = Array.isArray(C.bio) ? C.bio : [String(C.bio || "")];
  function typeLoop() {
    let li = 0, ci = 0, deleting = false;
    bioEl.classList.add("typing");
    const tick = () => {
      const full = lines[li];
      if (!deleting) {
        ci++;
        bioEl.firstChild ? (bioEl.firstChild.nodeValue = full.slice(0, ci)) : bioEl.append(document.createTextNode(full.slice(0, ci)));
        if (ci === full.length) {
          if (lines.length === 1) { bioEl.classList.remove("typing"); return; }
          deleting = true; return setTimeout(tick, 1800);
        }
        return setTimeout(tick, 60);
      }
      ci--; bioEl.firstChild.nodeValue = full.slice(0, ci);
      if (ci === 0) { deleting = false; li = (li + 1) % lines.length; return setTimeout(tick, 350); }
      setTimeout(tick, 30);
    };
    tick();
  }

  // ---------- background effects: embers / snow / stars / matrix ----------
  let fx = store.get("fx", C.particles === false ? "off" : "embers");
  const cv = $("embers"), ctx = cv.getContext("2d");
  let W, H, ps = [], cols = [], fxOn = false;
  const mk = (fresh) => {
    const base = { x: Math.random() * W, ph: Math.random() * 6.28, a: Math.random() * 0.6 + 0.2 };
    if (fx === "snow") return { ...base, y: fresh ? Math.random() * H : -10, r: Math.random() * 2 + 1, vy: Math.random() * 1 + 0.5, vx: 0 };
    if (fx === "stars") return { ...base, y: Math.random() * H, r: Math.random() * 1.4 + 0.4, vy: 0, vx: 0 };
    return { ...base, y: fresh ? Math.random() * H : H + 10, r: Math.random() * 2 + 0.6, vy: -(Math.random() * 0.6 + 0.2), vx: (Math.random() - 0.5) * 0.3 };
  };
  const seed = () => {
    ps = [];
    const n = fx === "matrix" || fx === "off" ? 0 : Math.min(fx === "stars" ? 110 : 80, Math.floor(W / 14));
    for (let i = 0; i < n; i++) ps.push(mk(true));
    cols = Array.from({ length: Math.floor(W / 16) }, () => -Math.random() * 40);
  };
  const resize = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = accent; ctx.shadowColor = accent; ctx.shadowBlur = 8;
    if (fx === "matrix") {
      ctx.font = "14px monospace"; ctx.shadowBlur = 6;
      cols.forEach((c, i) => {
        cols[i] += 0.12 + (i % 5) * 0.04;
        for (let k = 0; k < 12; k++) {
          ctx.globalAlpha = (1 - k / 12) * 0.75;
          ctx.fillText(String.fromCharCode(0x30a0 + ((i * 31 + Math.floor(c * 3) + k * 17) % 90)), i * 16, (c - k) * 16);
        }
        if ((c - 12) * 16 > H) cols[i] = -Math.random() * 20;
      });
    } else {
      ps.forEach((p, i) => {
        p.y += p.vy; p.x += p.vx + (fx === "stars" ? 0 : Math.sin(t / 900 + p.ph) * 0.3);
        if (p.y < -10 || p.y > H + 10) ps[i] = mk(false);
        ctx.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(t / (fx === "stars" ? 700 : 400) + p.ph));
        if (fx === "snow") { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.3); ctx.fill(); }
        else ctx.fillRect(Math.round(p.x), Math.round(p.y), p.r * 1.6, p.r * 1.6);
      });
    }
    requestAnimationFrame(frame);
  }
  function startFx() {
    if (reduce || fxOn) return;
    fxOn = true; resize(); seed(); addEventListener("resize", () => { resize(); seed(); });
    requestAnimationFrame(frame);
  }
  const setFx = (m) => { fx = m; store.set("fx", m); if (fxOn) seed(); else startFx(); unlock("fx"); };

  // ---------- confetti + party ----------
  const cc = $("confetti"), cx = cc.getContext("2d");
  let bits = [], cr = 0;
  function cf() {
    cx.clearRect(0, 0, cc.width, cc.height);
    bits = bits.filter((b) => b.y < cc.height + 20);
    bits.forEach((b) => {
      b.vy += 0.35; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.r += 0.2;
      cx.fillStyle = b.c; cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r);
      cx.fillRect(-b.s / 2, -b.s / 2, b.s, b.s * 0.6); cx.restore();
    });
    if (bits.length) requestAnimationFrame(cf); else { cr = 0; cx.clearRect(0, 0, cc.width, cc.height); }
  }
  function confetti(n = 140, x = innerWidth / 2, y = innerHeight / 3) {
    if (reduce) return;
    cc.width = innerWidth; cc.height = innerHeight;
    for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4, s: Math.random() * 6 + 4, r: Math.random() * 6, c: `hsl(${Math.random() * 360} 90% 60%)` });
    if (!cr) { cr = 1; requestAnimationFrame(cf); }
  }
  let pt = 0;
  function party() {
    if (pt) { clearInterval(pt); pt = 0; setAccent(store.get("accent", C.accent || "#f97316")); return; }
    unlock("party"); confetti(220); howl();
    let hue = 0; pt = setInterval(() => setAccent(`hsl(${(hue = (hue + 6) % 360)} 90% 60%)`, true), 60);
  }

  // ---------- oat clicker state ----------
  const U = [
    { id: "paw", n: "strong paw", d: "+1 per click", c: 25 },
    { id: "farm", n: "oat farmer", d: "+1 per sec", c: 15, ps: 1 },
    { id: "field", n: "oat field", d: "+6 per sec", c: 120, ps: 6 },
    { id: "mill", n: "oat mill", d: "+30 per sec", c: 800, ps: 30 },
    { id: "moon", n: "moon harvest", d: "+200 per sec", c: 5000, ps: 200 },
    { id: "wolf", n: "wolf pack", d: "+1,500 per sec", c: 40000, ps: 1500 }
  ];
  const S = Object.assign({ o: 0, t: 0, u: {} }, store.get("oat", {}));
  const lvl = (u) => S.u[u.id] || 0;
  const cost = (u) => Math.ceil(u.c * Math.pow(1.18, lvl(u)));
  const pc = () => 1 + (S.u.paw || 0);
  const pps = () => U.reduce((a, u) => a + (u.ps || 0) * lvl(u), 0);
  const chk = () => { if (S.t >= 100) unlock("oat100"); if (S.t >= 1000) unlock("oat1k"); if (S.t >= 50000) unlock("oat50k"); };
  let uiFn = null;
  setInterval(() => { const p = pps(); if (p) { S.o += p / 4; S.t += p / 4; chk(); } if (uiFn) uiFn(); }, 250);
  setInterval(() => store.set("oat", S), 4000);
  addEventListener("beforeunload", () => store.set("oat", S));

  function clicker(b) {
    const num = h("div", { class: "big" }), rate = h("div", { class: "muted" });
    const btn = h("button", { class: "oat", type: "button", "aria-label": "bake an oat" }, "🌾");
    const wrap = h("div", { class: "oatwrap" }, btn), ups = h("div", { class: "ups" });
    const rows = U.map((u) => {
      const bb = h("b"), cc2 = h("i"), r = h("button", { class: "up", type: "button" }, bb, h("span", {}, u.d), cc2);
      r.addEventListener("click", () => {
        const c = cost(u); if (S.o < c) return;
        S.o -= c; S.u[u.id] = lvl(u) + 1; beep(520, 0.08); store.set("oat", S); ui();
      });
      ups.append(r); return { u, r, bb, cc2 };
    });
    btn.addEventListener("click", () => {
      const p = pc(); S.o += p; S.t += p; chk(); beep(300 + Math.random() * 200, 0.05);
      const f = h("span", { class: "plus" }, "+" + p); f.style.left = 30 + Math.random() * 40 + "%";
      wrap.append(f); setTimeout(() => f.remove(), 800); ui();
    });
    const ui = () => {
      num.textContent = "🌾 " + fmt(S.o);
      rate.textContent = fmt(pc()) + " per click · " + fmt(pps()) + " per sec · " + fmt(S.t) + " baked total";
      rows.forEach(({ u, r, bb, cc2 }) => { const c = cost(u); r.disabled = S.o < c; bb.textContent = u.n + " ×" + lvl(u); cc2.textContent = fmt(c); });
    };
    b.append(num, rate, wrap, ups); ui(); uiFn = ui;
  }

  // ---------- snake ----------
  function snake(b) {
    const N = 14, Z = 20, cvs = h("canvas", { width: N * Z, height: N * Z, class: "game" }), x = cvs.getContext("2d");
    const info = h("div", { class: "muted" });
    let s, dr, nd, f, sc, t = 0, best = store.get("snake", 0);
    const rf = () => { do f = { x: (Math.random() * N) | 0, y: (Math.random() * N) | 0 }; while (s.some((p) => p.x === f.x && p.y === f.y)); };
    const draw = () => {
      x.clearRect(0, 0, N * Z, N * Z);
      x.fillStyle = "#fff"; x.fillRect(f.x * Z + 5, f.y * Z + 5, Z - 10, Z - 10);
      x.fillStyle = accent; s.forEach((p, i) => { x.globalAlpha = i ? 0.75 : 1; x.fillRect(p.x * Z + 1, p.y * Z + 1, Z - 2, Z - 2); });
      x.globalAlpha = 1;
      info.textContent = "score " + sc + " · best " + best;
    };
    const reset = () => { s = [{ x: 7, y: 7 }]; dr = nd = { x: 1, y: 0 }; sc = 0; rf(); draw(); };
    const over = () => {
      clearInterval(t); t = 0; beep(120, 0.3, "sawtooth");
      if (sc > best) { best = sc; store.set("snake", best); }
      info.textContent = "game over · score " + sc + " · best " + best + " · press a direction to retry";
    };
    const step = () => {
      dr = nd;
      const hd = { x: (s[0].x + dr.x + N) % N, y: (s[0].y + dr.y + N) % N };
      if (s.some((p) => p.x === hd.x && p.y === hd.y)) return over();
      s.unshift(hd);
      if (hd.x === f.x && hd.y === f.y) { sc++; beep(700, 0.06); rf(); if (sc >= 10) unlock("snake"); } else s.pop();
      draw();
    };
    const dir = (dx, dy) => {
      if (!t) { reset(); t = setInterval(step, 110); }
      if (dx + dr.x || dy + dr.y) nd = { x: dx, y: dy };
    };
    const keys = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };
    const kh = (e) => { const m = keys[e.key]; if (m) { e.preventDefault(); dir(...m); } };
    document.addEventListener("keydown", kh);
    let sx, sy;
    cvs.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    cvs.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
      Math.abs(dx) > Math.abs(dy) ? dir(Math.sign(dx), 0) : dir(0, Math.sign(dy));
    });
    const pad = h("div", { class: "pad" }, h("span"), chip("▲", 0, () => dir(0, -1)), h("span"),
      chip("◀", 0, () => dir(-1, 0)), chip("▼", 0, () => dir(0, 1)), chip("▶", 0, () => dir(1, 0)));
    reset(); b.append(cvs, info, pad);
    cleanup = () => { clearInterval(t); document.removeEventListener("keydown", kh); };
  }

  // ---------- reaction test ----------
  function react(b) {
    const bx = h("button", { class: "react", type: "button" }, "click to start"), info = h("div", { class: "muted" });
    let st = 0, t0 = 0, to, best = store.get("react", 0);
    const upd = () => { info.textContent = "best: " + (best ? best + "ms" : "—") + " · wait for orange, then click"; };
    bx.addEventListener("click", () => {
      if (st === 0 || st === 3) {
        st = 1; bx.className = "react wait"; bx.textContent = "wait for it...";
        to = setTimeout(() => { st = 2; t0 = performance.now(); bx.className = "react go"; bx.textContent = "CLICK!"; }, 1000 + Math.random() * 3000);
      } else if (st === 1) {
        clearTimeout(to); st = 3; bx.className = "react"; bx.textContent = "too early. click to retry";
      } else {
        const ms = Math.round(performance.now() - t0);
        st = 3; bx.className = "react"; bx.textContent = ms + "ms. click to retry"; beep(600, 0.1);
        if (!best || ms < best) { best = ms; store.set("react", ms); }
        if (ms < 250) unlock("react");
        upd();
      }
    });
    upd(); b.append(bx, info); cleanup = () => clearTimeout(to);
  }

  // ---------- menu hub ----------
  const more = $("more"), term = $("term");
  const TABS = ["interests", "games", "trophies", "settings"];
  let view = "interests", ci = 0, ii = 0, gi = 0, cleanup = () => {};

  const V = {
    interests(b) {
      const d = C.interests || [];
      b.append(h("div", { class: "chips" }, ...d.map((c, i) => chip(c.category, i === ci, () => { ci = i; ii = 0; render(); }))));
      const list = (d[ci] && d[ci].items) || [], it = list[ii];
      b.append(h("div", { class: "chips sub" }, ...list.map((x, i) => chip(x.title, i === ii, () => { ii = i; render(); }))));
      const img = it && it.image ? h("img", { id: "more-img", alt: it.title, src: it.image, onerror: (e) => e.target.remove() }) : null;
      b.append(h("article", { id: "more-detail" }, img, h("div", { class: "more-text" },
        h("h3", {}, it ? it.title : "nothing here yet"), h("p", {}, it ? it.desc || "" : "add interests in config.js"))));
    },
    games(b) {
      b.append(h("div", { class: "chips" }, ...["oat clicker", "snake", "reaction test"].map((n, i) => chip(n, i === gi, () => { gi = i; render(); }))));
      [clicker, snake, react][gi](b);
    },
    trophies(b) {
      const n = Object.keys(A).length, c = Object.keys(got).length;
      b.append(h("div", { class: "muted" }, c + " / " + n + " unlocked"),
        h("div", { class: "bar" }, h("i", { style: "width:" + (c / n) * 100 + "%" })),
        h("div", { class: "tgrid" }, ...Object.entries(A).map(([k, [t, d]]) =>
          h("div", { class: "tcard" + (got[k] ? " on" : "") }, h("b", {}, (got[k] ? "🏆 " : "🔒 ") + t), h("span", {}, d)))));
    },
    settings(b) {
      const on = (v) => (v ? "on" : "off");
      b.append(
        h("h4", {}, "accent colour"),
        h("div", { class: "chips" }, ...themes.map((t) => h("button", { type: "button", class: "swatch" + (t.c === accent ? " on" : ""), style: "--c:" + t.c, title: t.n, "aria-label": t.n,
          onclick: () => { if (pt) party(); setAccent(t.c); unlock("style"); render(); } }))),
        h("h4", {}, "background effect"),
        h("div", { class: "chips" }, ...["embers", "snow", "stars", "matrix", "off"].map((m) => chip(m, fx === m, () => { setFx(m); render(); }))),
        h("h4", {}, "extras"),
        h("div", { class: "chips" },
          chip("cursor trail: " + on(trail), trail, () => { trail = !trail; store.set("trail", trail); render(); }),
          chip("sound fx: " + on(snd), snd, () => { snd = !snd; store.set("snd", snd); render(); }),
          chip("party mode", !!pt, () => { party(); render(); }),
          chip("awooo", false, () => { howl(); confetti(60); })),
        h("h4", {}, "danger zone"),
        h("div", { class: "chips" }, chip("reset all progress", false, (e) => {
          if (e.target.dataset.s) { store.clear(); location.reload(); } else { e.target.dataset.s = 1; e.target.textContent = "really? click again"; }
        })));
    }
  };

  function render() {
    cleanup(); cleanup = () => {}; uiFn = null;
    $("more-tabs").replaceChildren(...TABS.map((n) => chip(n, n === view, () => { view = n; render(); })));
    $("more-h").textContent = view;
    const b = $("more-body"); b.replaceChildren(); V[view](b);
  }
  function show(w) {
    term.classList.toggle("off", w !== "term");
    more.classList.toggle("off", w !== "more");
    card.classList.toggle("away", !!w);
    if (w !== "more") { cleanup(); cleanup = () => {}; uiFn = null; }
    if (w === "term") { openTerm(); $("term-in").focus(); }
    if (w === "more") $("more-back").focus();
  }
  function openPanel(v) { view = v; render(); show("more"); unlock("curious"); }

  $("more-back").addEventListener("click", () => show(null));
  const dock = $("dock");
  [["interests", "interests"], ["games", "games"], ["trophies", "trophies"], ["settings", "settings"]].forEach(([l, v]) =>
    dock.append(chip(l, 0, () => openPanel(v))));
  dock.append(chip("copy link", 0, () => {
    const done = () => { toast("link copied", "go share the oat"); unlock("share"); };
    navigator.clipboard ? navigator.clipboard.writeText(location.href).then(done, () => {}) : 0;
  }));

  // ---------- terminal ----------
  const tout = $("term-out"), tin = $("term-in");
  let hist = [], hi = 0, booted = false;
  const say = (t, c = "") => { tout.append(h("div", { class: c }, t)); tout.scrollTop = tout.scrollHeight; };
  function openTerm() {
    unlock("hacker");
    if (!booted) { booted = true; say("wolf.lol terminal. type 'help' to see what you can do."); }
  }
  const cmds = {
    help() { say("commands: " + Object.keys(cmds).join(", ")); },
    about() { say(C.about || (C.bio || []).join(" ")); },
    whoami() { say("a very good visitor."); },
    links() { (C.links || []).forEach((l) => say(l.label + ": " + l.url)); },
    interests() { (C.interests || []).forEach((c) => say(c.category + ": " + c.items.map((i) => i.title).join(", "))); },
    time() { say(new Date().toString()); },
    fortune() { const f = C.fortunes || ["the oat provides."]; say("🔮 " + f[(Math.random() * f.length) | 0]); },
    echo(a) { say(a.join(" ")); },
    theme(a) {
      const t = themes.find((x) => x.n === a[0] || x.c === a[0]);
      if (!t) return say("themes: " + themes.map((x) => x.n).join(", ") + " (usage: theme grape)");
      if (pt) party(); setAccent(t.c); unlock("style"); say("accent set to " + t.n);
    },
    fx(a) {
      const m = ["embers", "snow", "stars", "matrix", "off"];
      if (!m.includes(a[0])) return say("effects: " + m.join(", "));
      setFx(a[0]); say("effect: " + a[0]);
    },
    confetti() { confetti(200); },
    party() { party(); say(pt ? "party mode on" : "party mode off"); },
    howl() { howl(); say("awooooo"); },
    play() { openPanel("games"); },
    trophies() { openPanel("trophies"); },
    music(a) {
      if (a[0] === "off") music.pause(); else music.play().catch(() => {});
      say("music " + (a[0] === "off" ? "off" : "on"));
    },
    neofetch() {
      say(`  /\\_/\\     ${C.name || "wolf"}\n ( o.o )    os: oatOS 1.0\n  > ^ <     trophies: ${Object.keys(got).length}/${Object.keys(A).length}\n            oats baked: ${fmt(S.t)}\n            effect: ${fx}`, "pre");
    },
    ls() { say("secret.txt  oat.png  README.md"); },
    cat(a) {
      if (a[0] === "secret.txt") { say("the oat was inside you all along."); unlock("secret"); }
      else if (a[0] === "README.md") say("press ` anywhere to open this terminal. try the konami code.");
      else say("cat: " + (a[0] || "?") + ": no such file");
    },
    sudo() { say("nice try. you are not in the sudoers file. this incident will be reported to the oat."); },
    clear() { tout.replaceChildren(); },
    exit() { show(null); }
  };
  function run(v) {
    const [c, ...a] = v.trim().split(/\s+/);
    cmds[c] && Object.prototype.hasOwnProperty.call(cmds, c) ? cmds[c](a) : say("command not found: " + c + " (try 'help')");
  }
  tin.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const v = tin.value; tin.value = ""; say("$ " + v, "cmd");
      if (v.trim()) { hist.push(v); hi = hist.length; run(v); }
    } else if (e.key === "ArrowUp") { e.preventDefault(); hi = Math.max(0, hi - 1); tin.value = hist[hi] || ""; }
    else if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); tin.value = hist[hi] || ""; }
    else if (e.key === "Tab") { e.preventDefault(); const m = Object.keys(cmds).filter((k) => k.startsWith(tin.value)); if (m.length === 1) tin.value = m[0]; }
  });
  term.addEventListener("click", () => tin.focus());
  $("term-btn").addEventListener("click", () => show("term"));

  // ---------- music ----------
  music.volume = typeof C.volume === "number" ? C.volume : 0.3;
  volume.value = music.volume;
  const syncViz = () => musicBar.classList.toggle("paused", music.paused || music.muted);
  ["play", "pause", "volumechange"].forEach((ev) => music.addEventListener(ev, syncViz));
  volume.addEventListener("input", () => {
    music.volume = parseFloat(volume.value); music.muted = music.volume === 0;
    muteBtn.textContent = music.muted ? "🔇" : "🔊";
  });
  muteBtn.addEventListener("click", () => { music.muted = !music.muted; muteBtn.textContent = music.muted ? "🔇" : "🔊"; });

  // ---------- enter ----------
  let entered = false;
  function enter() {
    if (entered) return;
    entered = true;
    splash.classList.add("gone"); card.classList.remove("hidden"); card.classList.add("in");
    setTimeout(() => { try { typeLoop(); } catch (e) { console.error(e); } }, 600);
    setTimeout(countUp, 1200);
    try { startFx(); } catch (e) { console.error(e); }
    try { const v = video.play(); if (v && v.catch) v.catch(() => {}); } catch (e) {}
    musicBar.classList.remove("hidden");
    try { const p = music.play(); if (p && p.catch) p.catch(() => musicBar.classList.add("hidden")); } catch (e) { musicBar.classList.add("hidden"); }
    unlock("welcome"); if (new Date().getHours() < 5) unlock("night");
  }
  splash.addEventListener("click", enter);
  splash.addEventListener("touchend", enter);

  // ---------- keyboard: terminal, escape, konami ----------
  const KO = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let ki = 0;
  document.addEventListener("keydown", (e) => {
    if (!entered) return enter();
    const typing = e.target.tagName === "INPUT" && e.target.type !== "range";
    if (e.key === "Escape") return show(null);
    if (e.key === "`" || e.key === "~") {
      e.preventDefault();
      return show(term.classList.contains("off") ? "term" : null);
    }
    if (typing) return;
    ki = e.key === KO[ki] ? ki + 1 : e.key === KO[0] ? 1 : 0;
    if (ki === KO.length) { ki = 0; unlock("konami"); party(); }
  });

  // ---------- name / pfp easter eggs ----------
  let nc = 0, pcn = 0;
  $("name").addEventListener("click", () => { if (++nc >= 10) { nc = 0; unlock("name"); confetti(100); } });
  pfp.addEventListener("click", (e) => { if (++pcn >= 5) { pcn = 0; unlock("howl"); howl(); confetti(120, e.clientX, e.clientY); } });

  // ---------- cursor glow, trail, ripple, tilt ----------
  const glow = $("cursor-glow");
  let trail = store.get("trail", true), lastTrail = 0;
  if (hoverable) {
    document.addEventListener("mousemove", (e) => {
      glow.classList.add("on");
      glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      if (trail && !reduce && e.timeStamp - lastTrail > 45) {
        lastTrail = e.timeStamp;
        const d = h("span", { class: "trail" }); d.style.left = e.clientX + "px"; d.style.top = e.clientY + "px";
        document.body.append(d); setTimeout(() => d.remove(), 600);
      }
      if (card.classList.contains("hidden") || reduce) return;
      const x = (e.clientX / innerWidth - 0.5) * 2, y = (e.clientY / innerHeight - 0.5) * 2;
      card.style.transform = `translate(-50%, -50%) perspective(1000px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg)`;
    });
    document.addEventListener("mouseleave", () => { glow.classList.remove("on"); card.style.transform = "translate(-50%, -50%)"; });
  }
  document.addEventListener("pointerdown", (e) => {
    if (reduce) return;
    const r = document.createElement("span");
    r.className = "ripple"; r.style.left = e.clientX + "px"; r.style.top = e.clientY + "px";
    document.body.append(r); setTimeout(() => r.remove(), 700);
  });
})();
