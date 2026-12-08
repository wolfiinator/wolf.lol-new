(() => {
  const C = window.CONFIG || {};
  const $ = (id) => document.getElementById(id);

  const splash = $("splash");
  const card = $("card");
  const musicBar = $("music-bar");
  const music = $("music");
  const video = $("bg-video");
  const bgImage = $("bg-image");
  const volume = $("volume");
  const muteBtn = $("mute-btn");

  // ---------- Basic setup from config ----------
  document.title = C.name || "Profile";
  document.documentElement.style.setProperty("--accent", C.accent || "#8b5cf6");
  $("splash-text").textContent = C.splashText || "click to enter";
  $("name").innerHTML = "";
  $("name").append(document.createTextNode(C.name || ""));
  if (C.badge) {
    const b = document.createElement("span");
    b.className = "badge";
    b.textContent = C.badge;
    $("name").append(b);
  }

  // ---------- Images with graceful fallbacks ----------
  const pfp = $("pfp");
  pfp.addEventListener("error", () => {
    pfp.removeAttribute("src");
    pfp.style.visibility = "hidden";
  });

  const banner = $("banner");
  if (C.useBanner === false) {
    banner.style.display = "none";
    pfp.style.marginTop = "28px";
  } else {
    const test = new Image();
    test.onload = () => { banner.style.backgroundImage = "url('assets/banner.png')"; };
    test.src = "assets/banner.png"; // falls back to the gradient if missing
  }

  // If the mp4 is missing or can't play, use background.jpg instead
  function useImageBackground() {
    video.style.display = "none";
    bgImage.style.backgroundImage = "url('assets/background.jpg')";
    bgImage.classList.add("show");
  }
  video.addEventListener("error", useImageBackground, true);
  video.querySelector("source").addEventListener("error", useImageBackground);

  // ---------- Links ----------
  const linksEl = $("links");
  (C.links || []).forEach((l) => {
    const a = document.createElement("a");
    a.className = "link" + (l.iconOnly ? " icon-only" : "");
    a.href = l.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.title = l.label || "";
    if (l.icon) {
      const img = document.createElement("img");
      img.alt = "";
      img.src = `https://cdn.simpleicons.org/${encodeURIComponent(l.icon)}/ffffff`;
      img.addEventListener("error", () => img.remove());
      a.append(img);
    }
    if (!l.iconOnly) a.append(document.createTextNode(l.label || l.url));
    linksEl.append(a);
  });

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

    // Reveal the page first so nothing below can block it
    splash.classList.add("gone");
    card.classList.remove("hidden");
    try { typeLoop(); } catch (e) { console.error(e); }

    // Then try to start media; failures here must never break entering
    try {
      const v = video.play();
      if (v && v.catch) v.catch(() => {});
    } catch (e) { /* ignore */ }

    // Show the sound controls as soon as there's an audio source to control
    musicBar.classList.remove("hidden");
    try {
      const p = music.play();
      if (p && p.catch) {
        p.catch(() => musicBar.classList.add("hidden")); // no music.mp3 or blocked
      }
    } catch (e) {
      musicBar.classList.add("hidden");
    }
  }
  splash.addEventListener("click", enter);
  splash.addEventListener("touchend", enter);
  document.addEventListener("keydown", enter);

  // ---------- Subtle 3D tilt on desktop ----------
  if (window.matchMedia("(hover: hover)").matches) {
    document.addEventListener("mousemove", (e) => {
      if (card.classList.contains("hidden")) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      card.style.transform =
        `translate(-50%, -50%) perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
    });
    document.addEventListener("mouseleave", () => {
      card.style.transform = "translate(-50%, -50%)";
    });
  }
})();
