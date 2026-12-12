/* Fotos clicaveis para ampliar (todas as paginas). Fecha com X, clique fora, Esc ou deslizando para baixo; setas / deslizar para os lados trocam de foto. */
(function () {
  "use strict";
  var SEL = 'figure:not([aria-hidden="true"]) img';
  var SKIP = /\/aq-|fotos4|lofts-topo|capa-|poema-/;
  var css = document.createElement("style");
  css.textContent =
    SEL + ':not([src*="assets/aq-"]):not([src*="fotos4"]):not([src*="poema-"]){cursor:zoom-in}' +
    '.kx-lb{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;background:rgba(32,38,26,.92);opacity:0;transition:opacity .25s ease;-webkit-tap-highlight-color:transparent;touch-action:pan-y}' +
    '.kx-lb.on{display:flex}.kx-lb.vis{opacity:1}' +
    '.kx-lb img{max-width:94vw;max-height:86vh;width:auto;height:auto;object-fit:contain;box-shadow:0 18px 50px rgba(0,0,0,.45);border-radius:2px;cursor:zoom-out;user-select:none;-webkit-user-drag:none}' +
    '.kx-lb button{position:absolute;border:0;background:rgba(251,248,238,.16);color:#fbf8ee;width:46px;height:46px;border-radius:50%;font:300 26px/1 Georgia,serif;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .2s}' +
    '.kx-lb button:hover,.kx-lb button:focus-visible{background:rgba(251,248,238,.32);outline:0}' +
    '.kx-lb .x{top:max(14px,env(safe-area-inset-top));right:14px}.kx-lb .p{left:12px;top:50%;margin-top:-23px}.kx-lb .n{right:12px;top:50%;margin-top:-23px}' +
    '@media (max-width:700px){.kx-lb .p,.kx-lb .n{top:auto;bottom:18px;margin:0}.kx-lb .p{left:calc(50% - 56px)}.kx-lb .n{right:calc(50% - 56px)}}' +
    '@media (prefers-reduced-motion:reduce){.kx-lb{transition:none}}';
  document.head.appendChild(css);

  var box, big, list = [], idx = 0, sx = 0, sy = 0;

  function ok(img) {
    if (!img || img.tagName !== "IMG") return false;
    if (img.closest('[aria-hidden="true"], a, button, header')) return false;
    if (!img.closest("figure")) return false;
    var s = img.currentSrc || img.src || "";
    return !SKIP.test(s);
  }
  function photos() {
    return Array.prototype.filter.call(document.querySelectorAll(SEL), function (i) {
      return ok(i) && i.getClientRects().length;
    });
  }
  function build() {
    if (box) return;
    box = document.createElement("div");
    box.className = "kx-lb";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Foto ampliada");
    box.innerHTML = '<img alt=""><button class="x" aria-label="Fechar">&times;</button><button class="p" aria-label="Foto anterior">&#8249;</button><button class="n" aria-label="Próxima foto">&#8250;</button>';
    big = box.querySelector("img");
    document.body.appendChild(box);
    box.addEventListener("click", function (e) {
      if (e.target.classList.contains("p")) return go(-1);
      if (e.target.classList.contains("n")) return go(1);
      close();
    });
    box.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      else if (dy > 80) close();
    }, { passive: true });
  }
  function show() {
    var i = list[idx];
    big.src = i.currentSrc || i.src;
    big.alt = i.alt || "";
    var multi = list.length > 1;
    box.querySelector(".p").style.display = box.querySelector(".n").style.display = multi ? "" : "none";
  }
  function open(img) {
    build();
    list = photos();
    idx = Math.max(0, list.indexOf(img));
    show();
    box.classList.add("on");
    requestAnimationFrame(function () { box.classList.add("vis"); });
    document.documentElement.style.overflow = "hidden";
    box.querySelector(".x").focus({ preventScroll: true });
  }
  function close() {
    if (!box || !box.classList.contains("on")) return;
    box.classList.remove("vis");
    document.documentElement.style.overflow = "";
    setTimeout(function () { box.classList.remove("on"); big.removeAttribute("src"); }, 250);
  }
  function go(d) {
    idx = (idx + d + list.length) % list.length;
    show();
  }
  document.addEventListener("click", function (e) {
    var img = e.target.closest ? e.target.closest("img") : null;
    if (img && ok(img)) { e.preventDefault(); open(img); }
  });
  document.addEventListener("keydown", function (e) {
    if (!box || !box.classList.contains("on")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
  });
})();
