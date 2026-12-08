(() => {
  const C = window.CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const splash = $("splash"), card = $("card"), musicBar = $("music-bar");
  const music = $("music"), video = $("bg-video"), bgImage = $("bg-image");
  const volume = $("volume"), muteBtn = $("mute-btn");
  const accent = C.accent || "#f59e0b";

  // ---------- Basic setup ----------
  document.title = C.name || "Profile";
  document.documentElement.style.setProperty("--accent", accent);
  $("splash-text").textContent = C.splashText || "click to enter";
  $("name").textContent = C.name || "";
  $("name").dataset.text = C.name || "";

  // ---------- Badges ----------
  (C.badges || []).forEach((b, k) => {
    const s = document.createElement("span");
    s.className = "b";
    s.style.setProperty("--k", k);
    s.textContent = b.icon;
    s.title = b.tip || "";
    $("badges").append(s);
  });

  // ---------- Images / background fallbacks ----------
  const pfp = $("pfp");
  pfp.addEventListener("error", () => { pfp.style.visibility = "hidden"; });

  function useImageBackground() {
    video.style.display = "none";
    bgImage.style.backgroundImage = "url('assets/background.jpg')";
    bgImage.classList.add("show");
  }
  video.addEventListener("error", useImageBackground, true);
  video.querySelector("source").addEventListener("error", useImageBackground);

  // ---------- Links ----------
  (C.links || []).forEach((l, k) => {
    const a = document.createElement("a");
    a.className = "link" + (l.iconOnly ? " icon-only" : "");
    a.style.setProperty("--k", k);
    a.href = l.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.title = l.label || "";
    a.setAttribute("aria-label", l.label || l.url);
    if (l.icon) {
      const img = document.createElement("img");
      img.alt = "";
      img.src = `https://cdn.simpleicons.org/${encodeURIComponent(l.icon)}/ffffff`;
      img.addEventListener("error", () => img.remove());
      a.append(img);
    }
    if (!l.iconOnly) a.append(document.createTextNode(l.label || l.url));
    $("links").append(a);
  });

  // ---------- Live local time ----------
  const timeEl = $("time");
  function tickTime() {
    const opts = { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true };
    if (C.timeZone) opts.timeZone = C.timeZone;
    timeEl.textContent = "local time: " + new Date().toLocaleTimeString("en-US", opts);
  }
  tickTime();
  setInterval(tickTime, 1000);

  // ---------- Views count-up ----------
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

  // ---------- More panel ----------
  const moreBtn = $("more-btn"), panel = $("more-panel");
  if (!(C.more || []).length) moreBtn.style.display = "none";
  (C.more || []).forEach((m) => {
    const li = document.createElement("li");
    const b = document.createElement("b");
    b.textContent = m.title;
    li.append(b, document.createTextNode(m.text));
    $("more-list").append(li);
  });
  moreBtn.addEventListener("click", () => {
    const open = panel.hidden;
    panel.hidden = !open;
    moreBtn.setAttribute("aria-expanded", String(open));
    moreBtn.textContent = open ? "Less" : "More";
  });

  // ---------- Discord widget (Lanyard) ----------
  const stColors = { online: "#22c55e", idle: "#f59e0b", dnd: "#ef4444", offline: "#6b7280" };
  async function loadDiscord() {
    if (!C.discordId) return;
    const box = $("discord");
    try {
      const r = await fetch(`https://api.lanyard.rest/v1/users/${C.discordId}`);
      const j = await r.json();
      if (!j.success) throw 0;
      const d = j.data, u = d.discord_user;
      const st = d.discord_status || "offline";
      $("dc-avatar").src = u.avatar
        ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=64` : "";
      $("dc-head").textContent = "discord profile • " + st;
      $("dc-user").textContent = u.global_name || u.username;
      const act = (d.activities || []).find((a) => a.type !== 4);
      const custom = (d.activities || []).find((a) => a.type === 4);
      $("dc-status").textContent = act ? act.name : (custom && custom.state) || st;
      box.style.setProperty("--st", stColors[st]);
      box.hidden = false;
    } catch (e) { box.hidden = true; }
  }
  loadDiscord();
  setInterval(loadDiscord, 30000);

  // ---------- Typewriter bio ----------
  const bioEl = $("bio");
  const lines = Array.isArray(C.bio) ? C.bio : [String(C.bio || "")];
  function typeLoop() {
    let li = 0, ci = 0, deleting = false;
    bioEl.classList.add("typing");
    const tick = () => {
      const full = lines[li];
      if (!deleting) {
        ci++;
        bioEl.firstChild
          ? (bioEl.firstChild.nodeValue = full.slice(0, ci))
          : bioEl.append(document.createTextNode(full.slice(0, ci)));
        if (ci === full.length) {
          if (lines.length === 1) { bioEl.classList.remove("typing"); return; }
          deleting = true;
          return setTimeout(tick, 1800);
        }
        return setTimeout(tick, 60);
      }
      ci--;
      bioEl.firstChild.nodeValue = full.slice(0, ci);
      if (ci === 0) {
        deleting = false;
        li = (li + 1) % lines.length;
        return setTimeout(tick, 350);
      }
      setTimeout(tick, 30);
    };
    tick();
  }

  // ---------- Ember particles ----------
  function embers() {
    if (reduce || C.particles === false) return;
    const cv = $("embers"), ctx = cv.getContext("2d");
    let W, H, ps = [];
    const resize = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
    resize();
    addEventListener("resize", resize);
    const make = (fresh) => ({
      x: Math.random() * W,
      y: fresh ? Math.random() * H : H + 10,
      r: Math.random() * 2 + 0.6,
      vy: Math.random() * 0.6 + 0.2,
      vx: (Math.random() - 0.5) * 0.3,
      ph: Math.random() * 6.28,
      a: Math.random() * 0.6 + 0.2
    });
    const n = Math.min(70, Math.floor(W / 20));
    for (let i = 0; i < n; i++) ps.push(make(true));
    const frame = (t) => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = accent;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 8;
      ps.forEach((p, i) => {
        p.y -= p.vy;
        p.x += p.vx + Math.sin(t / 900 + p.ph) * 0.3;
        if (p.y < -10) ps[i] = make(false);
        ctx.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(t / 400 + p.ph));
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.r * 1.6, p.r * 1.6); // pixel-square embers
      });
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  // ---------- Music controls ----------
  music.volume = typeof C.volume === "number" ? C.volume : 0.3;
  volume.value = music.volume;
  volume.addEventListener("input", () => {
    music.volume = parseFloat(volume.value);
    music.muted = music.volume === 0;
    muteBtn.textContent = music.muted ? "🔇" : "🔊";
  });
  muteBtn.addEventListener("click", () => {
    music.muted = !music.muted;
    muteBtn.textContent = music.muted ? "🔇" : "🔊";
  });

  // ---------- Enter ----------
  let entered = false;
  function enter() {
    if (entered) return;
    entered = true;

    splash.classList.add("gone");
    card.classList.remove("hidden");
    card.classList.add("in");
    setTimeout(() => { try { typeLoop(); } catch (e) { console.error(e); } }, 600);
    setTimeout(countUp, 1200);
    try { embers(); } catch (e) { console.error(e); }

    try { const v = video.play(); if (v && v.catch) v.catch(() => {}); } catch (e) {}

    musicBar.classList.remove("hidden");
    try {
      const p = music.play();
      if (p && p.catch) p.catch(() => musicBar.classList.add("hidden"));
    } catch (e) { musicBar.classList.add("hidden"); }
  }
  splash.addEventListener("click", enter);
  splash.addEventListener("touchend", enter);
  document.addEventListener("keydown", enter);

  // ---------- Cursor glow, click ripple, 3D tilt ----------
  const glow = $("cursor-glow");
  const hoverable = window.matchMedia("(hover: hover)").matches;
  if (hoverable) {
    document.addEventListener("mousemove", (e) => {
      glow.classList.add("on");
      glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      if (card.classList.contains("hidden") || reduce) return;
      const x = (e.clientX / innerWidth - 0.5) * 2;
      const y = (e.clientY / innerHeight - 0.5) * 2;
      card.style.transform =
        `translate(-50%, -50%) perspective(1000px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg)`;
    });
    document.addEventListener("mouseleave", () => {
      glow.classList.remove("on");
      card.style.transform = "translate(-50%, -50%)";
    });
  }
  document.addEventListener("pointerdown", (e) => {
    if (reduce) return;
    const r = document.createElement("span");
    r.className = "ripple";
    r.style.left = e.clientX + "px";
    r.style.top = e.clientY + "px";
    document.body.append(r);
    setTimeout(() => r.remove(), 700);
  });
})();
