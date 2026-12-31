// Modelo 01 · Revista

// Dentro do xat (num iframe), o logo e a barra azul do xat cobrem o topo da página.
// No computador o palco ganha uma faixa vazia em cima (FAIXA_XAT, em px do desenho)
// e o conteúdo desce junto; o player, preso embaixo, continua no lugar.
var FAIXA_XAT = 40;
(function () {
  var noXat = true;
  try { noXat = window.self !== window.top; } catch (e) {}
  if (!noXat) return;
  document.documentElement.classList.add("xs-no-xat");
  document.documentElement.style.setProperty("--faixa-xat", FAIXA_XAT + "px");
  var desk = document.querySelector(".desk");
  if (desk) desk.dataset.altura = Number(desk.dataset.altura) + FAIXA_XAT;
})();
Xatspace.aoCarregar(function () {
  // Nomes longos diminuem para não passar da foto. Mede de novo quando a fonte do nome
  // termina de carregar: medido com a fonte reserva (mais larga), o nome ficava pequeno.
  function ajustarNome() {
    Xatspace.caber(document.querySelector(".desk .mast"), 1000);
    Xatspace.caber(document.querySelector(".mob .mast"), 362);
    alinharNome();
  }
  ajustarNome();
  if (document.fonts) {
    document.fonts.ready.then(ajustarNome);
    document.fonts.addEventListener("loadingdone", ajustarNome);
  }
  window.addEventListener("load", ajustarNome);

  // O selo do canto é fixo na janela, fora do palco: acompanha a linha dos textos
  // conforme o palco muda de escala
  setTimeout(alinharSelo, 50);
  window.addEventListener("resize", function () { requestAnimationFrame(alinharSelo); });
});

// No computador, a borda do selo fica na mesma linha da coluna de textos (76 px no desenho)
function alinharSelo() {
  var selo = document.querySelector(".xs-marca");
  var coluna = document.querySelector(".desk .lines");
  if (!selo) return;
  if (!coluna || document.documentElement.classList.contains("xs-mobile")) {
    selo.style.left = "";
    return;
  }
  selo.style.left = coluna.getBoundingClientRect().left + "px";
}

// A primeira letra do nome tem uma folga própria à esquerda (o serifado do V, por exemplo).
// Desloca o nome para a tinta da letra começar na mesma linha dos textos de baixo.
function alinharNome() {
  [[".desk .mast", 76], [".mob .mast", 20]].forEach(function (par) {
    var el = document.querySelector(par[0]);
    if (!el || !el.textContent) return;
    var estilo = getComputedStyle(el);
    var ctx = document.createElement("canvas").getContext("2d");
    ctx.font = estilo.fontStyle + " " + estilo.fontWeight + " " + estilo.fontSize + " " + estilo.fontFamily;
    var folga = -ctx.measureText(el.textContent.trim().charAt(0)).actualBoundingBoxLeft;
    el.style.left = (par[1] - folga) + "px";
  });
}

Xatspace.aoCarregar(function (d) {
  statusNoXat(d);
});

// Consulta o status no xat pelo ID do cliente.
// Sem ID, ou se o usuário não existe, o status não aparece.
function statusNoXat(d, pronto) {
  if (!d.xat) return;
  fetch("https://api.xatools.net/v1/user/" + encodeURIComponent(d.xat) + "/online")
    .then(function (r) { return r.json(); })
    .then(function (res) {
      if (!res || res.code !== 200 || !res.data) return;
      var ligado = !!res.data.online;
      document.querySelectorAll("[data-xs-se='online']").forEach(function (el) {
        if (!ligado) marcarOffline(el);
        el.hidden = false;
      });
      if (pronto) pronto(ligado);
    })
    .catch(function () {});
}

function marcarOffline(el) {
  var textos = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  var pedaco;
  while ((pedaco = textos.nextNode())) {
    pedaco.nodeValue = pedaco.nodeValue.replace(/\bonline\b/gi, function (m) {
      if (m === m.toUpperCase()) return "OFFLINE";
      if (m.charAt(0) === m.charAt(0).toUpperCase()) return "Offline";
      return "offline";
    });
  }
  el.classList.add("xs-off");
}
