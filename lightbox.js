// Click a photo in any .grid to view it full size. Arrow keys move, Esc closes.
(function () {
  const box = document.createElement("div");
  box.className = "lightbox";
  box.innerHTML =
    '<button class="lb-close" aria-label="Close">×</button>' +
    '<button class="lb-prev" aria-label="Previous">‹</button>' +
    '<img alt=""><p></p>' +
    '<button class="lb-next" aria-label="Next">›</button>';
  document.body.appendChild(box);
  const img = box.querySelector("img");
  const cap = box.querySelector("p");
  let items = [], i = 0, opener = null;

  function show() {
    const b = items[i];
    img.src = b.dataset.full;
    img.alt = b.querySelector("img").alt;
    cap.textContent = img.alt;
    // Warm up the neighbors so arrowing through feels instant.
    for (const d of [-1, 1]) new Image().src = items[(i + d + items.length) % items.length].dataset.full;
  }
  function open(btn) {
    items = [...btn.closest(".grid").querySelectorAll("button")];
    i = items.indexOf(btn);
    opener = btn;
    show();
    box.classList.toggle("single", items.length < 2);
    box.classList.add("open");
    document.body.classList.add("lb-open");
    box.querySelector(".lb-close").focus();
  }
  function close() {
    box.classList.remove("open");
    document.body.classList.remove("lb-open");
    img.removeAttribute("src");
    if (opener) opener.focus();
  }
  function step(d) { i = (i + d + items.length) % items.length; show(); }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".grid button");
    if (btn) open(btn);
  });
  box.addEventListener("click", (e) => {
    if (e.target.closest(".lb-prev")) step(-1);
    else if (e.target.closest(".lb-next")) step(1);
    else if (e.target === box || e.target.closest(".lb-close")) close();
  });
  document.addEventListener("keydown", (e) => {
    if (!box.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  // Swipe left/right on phones.
  let x0 = null;
  box.addEventListener("touchstart", (e) => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  box.addEventListener("touchend", (e) => {
    if (x0 === null || items.length < 2) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
    x0 = null;
  });

  // Helper so pages can build grids from data.
  window.photoGrid = function (photos) {
    return '<div class="grid">' + photos.map(([src, alt]) =>
      `<button data-full="photos/${src}.jpg"><img src="photos/${src}_t.jpg" alt="${alt}" loading="lazy"></button>`
    ).join("") + "</div>";
  };
})();
