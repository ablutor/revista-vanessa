// Modelo 01 · Revista

// Dentro do xat (num iframe), o logo do xat cobre o canto de cima da página.
// No computador os textos presos pelo topo descem FAIXA_XAT (em px do desenho).
// O palco continua do mesmo tamanho: a página não encolhe nem ganha margens nas laterais.
var FAIXA_XAT = 40;
// No celular o logo do xat é bem maior e cobre o nome: o conteúdo desce no mínimo
// FAIXA_XAT_CELULAR, e mais se a página encolher (o logo tem tamanho fixo na tela).
var FAIXA_XAT_CELULAR = 56;
// Canto ocupado pelo logo do xat no celular, em px da tela (estimado num print)
var LOGO_XAT_CELULAR = { direita: 254, base: 96 };
(function () {
  var noXat = true;
  try { noXat = window.self !== window.top; } catch (e) {}
  // ?xat no endereço simula o xat fora dele (para conferir no localhost)
  if (/[?&]xat\b/.test(location.search)) noXat = true;
  if (!noXat) return;
  var raiz = document.documentElement;
  raiz.classList.add("xs-no-xat");
  raiz.style.setProperty("--faixa-xat", FAIXA_XAT + "px");
  raiz.style.setProperty("--faixa-xat-celular", FAIXA_XAT_CELULAR + "px");

  function ajustarCelular() {
    var palco = document.querySelector(".mob");
    if (!palco || !raiz.classList.contains("xs-mobile")) return;
    var caixa = palco.getBoundingClientRect();
    var escala = caixa.width / 390;
    if (!escala) return;
    // A tinta do nome começa uns 46 px abaixo do topo do palco; ela precisa ficar abaixo do logo
    var faixa = Math.max(FAIXA_XAT_CELULAR, Math.ceil((LOGO_XAT_CELULAR.base + 4 - caixa.top) / escala) - 46);
    raiz.style.setProperty("--faixa-xat-celular", faixa + "px");

    // "Edição especial" fica à direita, e a bolinha da marca desce para a mesma linha, logo depois dela
    var topo = palco.querySelector(".top");
    var legenda = palco.querySelector(".top > span:first-child");
    var selo = document.querySelector(".xs-marca");
    if (!topo || !legenda) return;
    topo.style.paddingRight = "";
    legenda.style.visibility = "";
    if (selo) {
      var larguraSelo = 28 + 8; // bolinha fechada (28 px no celular) + respiro
      var sobra = legenda.getBoundingClientRect().right - (window.innerWidth - 12 - larguraSelo);
      if (sobra > 0) topo.style.paddingRight = sobra / escala + "px";
    }
    var r = legenda.getBoundingClientRect();
    if (selo) raiz.style.setProperty("--xs-marca-topo-mobile", Math.round(r.top + r.height / 2 - 14) + "px");
    // Se ainda cair por baixo do logo, a legenda sai só nesse caso
    if (r.left < LOGO_XAT_CELULAR.direita + 6 && r.top < LOGO_XAT_CELULAR.base) legenda.style.visibility = "hidden";
  }
  // Roda depois que o motor encaixa o palco na tela, e de novo a cada mudança de tamanho
  Xatspace.aoCarregar(function () { requestAnimationFrame(ajustarCelular); });
  window.addEventListener("load", ajustarCelular);
  window.addEventListener("resize", function () { requestAnimationFrame(ajustarCelular); });
  setTimeout(ajustarCelular, 800);
  setTimeout(ajustarCelular, 2000);
})();
Xatspace.aoCarregar(function () {
  // Nomes longos diminuem para não passar da foto. Mede de novo quando a fonte do nome
  // termina de carregar: medido com a fonte reserva (mais larga), o nome ficava pequeno.
  function ajustarNome() {
    Xatspace.caber(document.querySelector(".desk .mast"), 1000);
    alinharNome();
    encherNomeCelular();
    encostarLista();
    alinharSelo();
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
  var player = document.querySelector(".desk .player");
  if (!selo) return;
  if (!coluna || document.documentElement.classList.contains("xs-mobile")) {
    selo.style.left = "";
    selo.style.bottom = "";
    return;
  }
  // Borda esquerda na coluna de textos; base na mesma linha da base do player (o grid de baixo)
  selo.style.left = coluna.getBoundingClientRect().left + "px";
  if (player) selo.style.bottom = Math.max(0, window.innerHeight - player.getBoundingClientRect().bottom) + "px";
}

// No computador, os três traços (Local, Gosta de, Status) ficam logo abaixo do texto
function encostarLista() {
  var texto = document.querySelector(".desk .lines");
  var lista = document.querySelector(".desk .list");
  if (!texto || !lista) return;
  lista.style.top = (texto.offsetTop + texto.offsetHeight + 40) + "px";
}

// A primeira letra do nome tem uma folga própria à esquerda (o serifado do V, por exemplo).
// Desloca o nome para a tinta da letra começar na mesma linha dos textos de baixo.
function alinharNome() {
  [[".desk .mast", 76]].forEach(function (par) {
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

// No celular o nome ocupa a largura toda da foto (390 px, de ponta a ponta): mede a tinta do
// nome inteiro e calcula o tamanho da fonte para ela ir exatamente de uma borda à outra.
function encherNomeCelular() {
  var el = document.querySelector(".mob .mast");
  if (!el || !el.textContent.trim()) return;
  var LARGURA = 390;
  el.style.fontSize = "";
  el.style.left = "";
  var estilo = getComputedStyle(el);
  var tamanho = parseFloat(estilo.fontSize);
  function medir(t) {
    var ctx = document.createElement("canvas").getContext("2d");
    ctx.font = estilo.fontStyle + " " + estilo.fontWeight + " " + t + "px " + estilo.fontFamily;
    // O nome tem letter-spacing em em: acompanha o tamanho da fonte
    if ("letterSpacing" in ctx) ctx.letterSpacing = (parseFloat(estilo.letterSpacing) || 0) * t / tamanho + "px";
    var m = ctx.measureText(el.textContent.trim());
    return { esquerda: -m.actualBoundingBoxLeft, largura: m.actualBoundingBoxLeft + m.actualBoundingBoxRight };
  }
  var novo = tamanho * LARGURA / medir(tamanho).largura;
  var tinta = medir(novo);
  el.style.whiteSpace = "nowrap";
  el.style.fontSize = novo + "px";
  el.style.left = -tinta.esquerda + "px";
}
