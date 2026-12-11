/* Tablet (em pé ou deitado) e celular deitado usam o mesmo layout do computador:
   a página é montada com 1120px de largura e reduzida para caber na tela. O zoom com os dedos continua livre. */
(function () {
  var meta = document.querySelector('meta[name="viewport"]');
  if (!meta || !navigator.maxTouchPoints) return;
  var normal = meta.getAttribute('content'), LARGURA = 1120;
  var deitado = window.matchMedia('(orientation: landscape)');
  function ajustar() {
    var menor = Math.min(screen.width, screen.height), maior = Math.max(screen.width, screen.height);
    var tablet = menor >= 600 && menor <= 1100, celularDeitado = menor < 600 && deitado.matches;
    var tela = deitado.matches ? maior : menor;
    /* sem viewport-fit=cover: nos celulares com recorte o texto não passa por baixo da câmera */
    meta.setAttribute('content', (tablet || celularDeitado) && tela < LARGURA ? 'width=' + LARGURA : normal);
  }
  ajustar();
  if (deitado.addEventListener) deitado.addEventListener('change', function () { setTimeout(ajustar, 120); });
  window.addEventListener('orientationchange', function () { setTimeout(ajustar, 120); });
})();
