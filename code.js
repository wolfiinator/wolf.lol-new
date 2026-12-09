(() => {
  const C = window.CONFIG || {};
  const data = C.interests || [];
  const $ = (id) => document.getElementById(id);
  const card = $("card"), more = $("more");
  let ci = 0, ii = 0;

  const chip = (label, on, fn) => {
    const b = document.createElement("button");
    b.className = "chip" + (on ? " on" : "");
    b.textContent = label;
    b.addEventListener("click", fn);
    return b;
  };

  function render() {
    const cats = $("more-cats"), items = $("more-items");
    cats.replaceChildren(); items.replaceChildren();
    data.forEach((c, i) => cats.append(chip(c.category, i === ci, () => { ci = i; ii = 0; render(); })));
    const list = (data[ci] && data[ci].items) || [];
    list.forEach((it, i) => items.append(chip(it.title, i === ii, () => { ii = i; render(); })));

    const it = list[ii];
    const img = $("more-img");
    $("more-title").textContent = it ? it.title : "nothing here yet";
    $("more-desc").textContent = it ? it.desc || "" : "add interests in config.js";
    img.onerror = () => { img.hidden = true; $("more-detail").classList.add("no-img"); };
    img.hidden = !(it && it.image);
    $("more-detail").classList.toggle("no-img", img.hidden);
    if (!img.hidden) img.src = it.image;
    img.alt = it ? it.title : "";
  }

  function open() { render(); card.classList.add("away"); more.classList.remove("off"); $("more-back").focus(); }
  function close() { more.classList.add("off"); card.classList.remove("away"); $("more-btn").focus(); }

  $("more-btn").addEventListener("click", open);
  $("more-back").addEventListener("click", close);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !more.classList.contains("off")) close(); });
})();
