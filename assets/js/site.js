/* Agrovet Eunápolis: WhatsApp, horário, menu e fotos da loja. Dados em config.js. */
(function () {
  'use strict';
  var C = window.AGROVET || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function track(name, data) {
    if (window.dataLayer) window.dataLayer.push(Object.assign({ event: name }, data));
    if (typeof window.gtag === 'function') window.gtag('event', name, data);
    if (typeof window.fbq === 'function' && name === 'whatsapp_click') window.fbq('track', 'Contact');
  }

  /* links de WhatsApp saem sempre do número em config.js */
  $$('[data-wa]').forEach(function (a) {
    if (C.whatsapp) a.href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(a.getAttribute('data-wa'));
    a.addEventListener('click', function () { track('whatsapp_click', { location: a.getAttribute('data-where') || '' }); });
  });
  $$('[data-track]').forEach(function (a) {
    a.addEventListener('click', function () { track(a.getAttribute('data-track') + '_click'); });
  });

  /* loja aberta ou fechada, no horário da Bahia (UTC-3, sem horário de verão) */
  function status() {
    var h = C.horario; if (!h) return;
    var d = new Date(Date.now() - 3 * 3600e3);
    var dia = d.getUTCDay(), hora = d.getUTCHours() + d.getUTCMinutes() / 60;
    var faixa = (h[dia] || []).filter(function (f) { return hora >= f[0] && hora < f[1]; })[0];
    var texto = faixa ? 'Aberto agora, até ' + faixa[1] + 'h' : 'Fechado agora';
    if (!faixa) {
      var nomes = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
      for (var i = 0; i < 8; i++) {
        var n = (dia + i) % 7;
        var prox = (h[n] || []).filter(function (f) { return i > 0 || hora < f[0]; })[0];
        if (prox) {
          texto += '. Abre ' + (i === 0 ? 'hoje' : i === 1 ? 'amanhã' : nomes[n]) + ' às ' + prox[0] + 'h';
          break;
        }
      }
    }
    $$('[data-status]').forEach(function (el) {
      el.textContent = texto;
      el.classList.toggle('is-open', !!faixa);
      el.classList.toggle('is-closed', !faixa);
    });
  }
  status();
  setInterval(status, 60000);

  /* cabeçalho e menu */
  var hdr = $('#hdr'), burger = $('#burger');
  function solido() { hdr.classList.toggle('is-solid', window.scrollY > 40); }
  addEventListener('scroll', solido, { passive: true });
  solido();
  function menu(abrir) {
    hdr.classList.toggle('is-open', abrir);
    burger.setAttribute('aria-expanded', abrir);
    burger.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
  }
  burger.addEventListener('click', function () { menu(!hdr.classList.contains('is-open')); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });

  /* fotos da loja ampliadas */
  var lb = $('#lb'), shots = $$('.shot'), atual = 0;
  function mostra(i) {
    atual = (i + shots.length) % shots.length;
    var s = shots[atual];
    $('#lbImg').src = s.getAttribute('data-full');
    $('#lbImg').alt = $('img', s).alt;
    $('#lbCap').textContent = s.getAttribute('data-cap');
  }
  shots.forEach(function (s, i) { s.addEventListener('click', function () { mostra(i); lb.showModal(); }); });
  $('.lb__x').addEventListener('click', function () { lb.close(); });
  $('.lb__p').addEventListener('click', function () { mostra(atual - 1); });
  $('.lb__s').addEventListener('click', function () { mostra(atual + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') mostra(atual - 1);
    if (e.key === 'ArrowRight') mostra(atual + 1);
  });

  /* trilho do Instagram e vídeos (o player só carrega ao tocar) */
  var trilho = $('#trilho'), video = $('#video'), corpo = $('#videoBody');
  $$('[data-rola]').forEach(function (b) {
    b.addEventListener('click', function () { trilho.scrollBy({ left: +b.getAttribute('data-rola') * trilho.clientWidth * .7, behavior: 'smooth' }); });
  });
  $$('[data-reel]').forEach(function (b) {
    b.addEventListener('click', function () {
      var url = 'https://www.instagram.com/reel/' + b.getAttribute('data-reel') + '/';
      $('#videoLink').href = url;
      corpo.innerHTML = '<iframe src="' + url + 'embed/" title="' + b.getAttribute('data-title') + '" allow="autoplay; encrypted-media; fullscreen"></iframe>';
      video.showModal();
      track('play_reel', { reel: b.getAttribute('data-reel') });
    });
  });
  $('#videoX').addEventListener('click', function () { video.close(); });
  video.addEventListener('click', function (e) { if (e.target === video) video.close(); });
  video.addEventListener('close', function () { corpo.innerHTML = ''; });

  var ano = $('#ano');
  if (ano) ano.textContent = new Date().getFullYear();
})();
