/* Barra de consulta de disponibilidade (página Nossos Lofts-Spa) */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  if (!$("bar3")) return;
  function iso(d) { return d.toISOString().slice(0, 10); }
  // datas sugeridas: próxima sexta a domingo
  var t = new Date(), base = new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()));
  var fri = new Date(base); fri.setUTCDate(base.getUTCDate() + ((5 - base.getUTCDay() + 7) % 7 || 7));
  var sun = new Date(fri); sun.setUTCDate(fri.getUTCDate() + 2);
  $("d-in").value = iso(fri); $("d-out").value = iso(sun); $("d-in").min = $("d-out").min = iso(base);
  $("d-in").addEventListener("input", function () {
    if ($("d-out").value <= $("d-in").value) { var d = new Date($("d-in").value + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + 2); $("d-out").value = iso(d); }
  });
  function aviso(html, cls) { var box = $("res-d"); box.hidden = false; box.className = "bres " + (cls || ""); box.innerHTML = html; }
  $("bar3").addEventListener("submit", function (e) {
    e.preventDefault();
    var K = window.KAA, A = $("d-in").value, B = $("d-out").value, G = +$("d-g").value, sel = $("d-loft").value;
    var keys = sel ? Object.keys(K.LOFTS).filter(function (k) { return K.LOFTS[k].nome === sel; }) : Object.keys(K.LOFTS), rows = [], any = false, err = null;
    keys.forEach(function (k) {
      var r = K.check(k, A, B), L = K.LOFTS[k];
      if (r.erro) { err = r.erro; return; }
      var free = r.ok && G <= L.max; if (free) any = true;
      var why = !r.ok ? "reservado de " + K.fmt(r.conflito[0]) + " a " + K.fmt(r.conflito[1]) : (G > L.max ? "recebe até " + L.max + " hóspedes" : "");
      rows.push('<li><b>' + L.nome + '</b>: ' + (free ? '<span class="tg">disponível</span> · <a href="reservar.html?' + new URLSearchParams({ loft: k, "in": A, out: B, g: G }) + '">Reserve Já</a>' : '<span class="tr">indisponível</span> (' + why + ')') + '</li>');
    });
    aviso(err ? "<p>" + err + "</p>" : "<ul>" + rows.join("") + "</ul>" + (any ? "" : "<p>Tente outras datas ou outro loft.</p>"), err ? "" : (any ? "ok" : "no"));
  });
  // Marca em cada card se o loft está livre nas datas escolhidas
  var marcando = false;
  function marcarCards(A, B) {
    var K = window.KAA;
    document.querySelectorAll(".card[data-loft]").forEach(function (c) {
      var r = K.check(c.getAttribute("data-loft"), A, B), p = c.querySelector(".card-disp"), bt = c.querySelector("a.btn");
      if (r.erro) return;
      p.hidden = false;
      p.className = "card-disp " + (r.ok ? "sim" : "nao");
      p.textContent = r.ok ? "Disponível para suas datas" : "Já reservado para suas datas";
      bt.textContent = r.ok ? "Conheça e Reserve" : "Consulte outra data";
      bt.classList.toggle("reservado", !r.ok);
    });
  }
  $("bar3").addEventListener("submit", function () { if (marcando) marcarCards($("d-in").value, $("d-out").value); });
  // chegou da página inicial com as datas na URL
  var q = new URLSearchParams(location.search), qa = q.get("in"), qb = q.get("out"), dt = /^\d{4}-\d{2}-\d{2}$/;
  if (dt.test(qa || "") && dt.test(qb || "") && qb > qa) {
    $("d-in").value = qa; $("d-out").value = qb;
    if (q.get("g") === "1" || q.get("g") === "2") $("d-g").value = q.get("g");
    marcando = true;
    $("bar3").dispatchEvent(new Event("submit", { cancelable: true }));
  }
  // Reservar → página de pagamento, levando loft, datas e hóspedes
  document.querySelector("#bar3 [data-pay]").addEventListener("click", function (e) {
    e.preventDefault();
    var K = window.KAA, v = $("d-loft").value, A = $("d-in").value, B = $("d-out").value, u = new URLSearchParams();
    if (!A || !B || B <= A) { aviso("<p>Escolha uma partida posterior à chegada.</p>"); return; }
    Object.keys(K.LOFTS).forEach(function (x) { if (K.LOFTS[x].nome === v) u.set("loft", x); });
    u.set("in", A); u.set("out", B); u.set("g", $("d-g").value);
    location.href = "reservar.html?" + u.toString();
  });
})();
