/* Agrovet Eunápolis: comportamento da página (sem dependências) */
(function () {
  'use strict';

  var C = window.AGROVET || {};

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- analytics (usa o que o cliente instalar depois) ---------- */
  function track(name, data) {
    data = data || {};
    try {
      if (window.dataLayer) window.dataLayer.push(Object.assign({ event: name }, data));
      if (typeof window.gtag === 'function') window.gtag('event', name, data);
      if (typeof window.fbq === 'function' && (name === 'whatsapp_click' || name === 'generate_lead')) window.fbq('track', name === 'generate_lead' ? 'Lead' : 'Contact');
    } catch (e) { /* analytics nunca derruba a página */ }
  }

  /* ---------- WhatsApp e links vindos do config ---------- */
  function waUrl(msg) {
    return 'https://wa.me/' + C.whatsapp + (msg ? '?text=' + encodeURIComponent(msg) : '');
  }
  function wireWa(a) {
    a.href = waUrl(a.getAttribute('data-wa'));
    a.target = '_blank';
    a.rel = 'noopener';
  }
  $$('[data-wa]').forEach(function (a) {
    wireWa(a);
    a.addEventListener('click', function () { track('whatsapp_click', { location: a.getAttribute('data-where') || '' }); });
  });
  function setHref(sel, url) { $$(sel).forEach(function (a) { a.href = url; }); }
  setHref('#igCard, #igLink', C.instagram);
  setHref('#gLink, #gLink2', C.mapsUrl);
  setHref('#rotaBtn, #rotaMobile', C.rotaUrl);
  $$('[data-track]').forEach(function (a) {
    a.addEventListener('click', function () { track(a.getAttribute('data-track') + '_click'); });
  });

  /* ---------- revelar ao rolar ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var rvObs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); rvObs.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { rvObs.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- header e menu ---------- */
  var hdr = $('#hdr'), burger = $('#burger'), nav = $('#nav');
  function onScroll() { hdr.classList.toggle('is-solid', window.scrollY > 24); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    hdr.classList.toggle('is-menu', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  if ('IntersectionObserver' in window) {
    var links = $$('a[href^="#"]', nav).filter(function (a) { return !a.classList.contains('btn'); });
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var secObs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          links.forEach(function (l) { l.classList.remove('is-on'); });
          map[e.target.id].classList.add('is-on');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) secObs.observe(s); });
  }

  /* ---------- horário de atendimento (fuso da Bahia, UTC-3) ---------- */
  function bahiaNow() {
    var d = new Date();
    return new Date(d.getTime() + d.getTimezoneOffset() * 60000 - 3 * 3600000);
  }
  function fmtH(h) {
    var hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    return hh + 'h' + (mm ? (mm < 10 ? '0' + mm : mm) : '');
  }
  var DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function openInfo(now) {
    var H = C.horario || {}, day = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
    var today = H[day] || [], i;
    for (i = 0; i < today.length; i++) if (h >= today[i][0] && h < today[i][1]) return { open: true, until: today[i][1] };
    for (i = 0; i < today.length; i++) if (h < today[i][0]) return { open: false, when: 'hoje às ' + fmtH(today[i][0]) };
    for (var k = 1; k <= 7; k++) {
      var d = (day + k) % 7, slots = H[d] || [];
      if (slots.length) return { open: false, when: (k === 1 ? 'amanhã' : DIAS[d] + (d === 0 || d === 6 ? '' : '-feira')) + ' às ' + fmtH(slots[0][0]) };
    }
    return { open: false, when: '' };
  }
  function renderStatus() {
    var info = openInfo(bahiaNow());
    var hero = $('#openNow'), badge = $('#openBadge');
    if (hero) {
      $('.dot', hero).classList.toggle('is-open', info.open);
      $('.t', hero).textContent = info.open
        ? 'Loja aberta agora · fecha às ' + fmtH(info.until)
        : 'Loja fechada · abrimos ' + info.when;
    }
    if (badge) {
      $('.dot', badge).classList.toggle('is-open', info.open);
      $('.t', badge).textContent = info.open ? 'Aberto agora · fecha às ' + fmtH(info.until) : 'Fechado agora · abre ' + info.when;
    }
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------- soluções: um item aberto por vez + foto ao lado ---------- */
  var items = $$('#solList .sol__item'), panelImgs = $$('#solPanel img'), cap = $('#solCap');
  var caps = [
    'Acompanhamento de perto, do pasto ao cocho',
    'IATF: agende o seu protocolo',
    'Suplementos e proteico energético na loja',
    'Linha veterinária completa na prateleira',
    'Sementes de pasto de alta germinação',
    'Botas, baldes, cochos e utilidades rurais'
  ];
  function openItem(it) {
    var idx = +it.getAttribute('data-img');
    items.forEach(function (o) {
      var on = o === it;
      o.classList.toggle('is-open', on);
      $('.sol__btn', o).setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    panelImgs.forEach(function (im, i) { im.classList.toggle('is-on', i === idx); });
    if (cap) cap.textContent = caps[idx] || '';
  }
  items.forEach(function (it) {
    $('.sol__btn', it).addEventListener('click', function () {
      if (it.classList.contains('is-open')) { it.classList.remove('is-open'); $('.sol__btn', it).setAttribute('aria-expanded', 'false'); }
      else { openItem(it); track('solucao_aberta', { item: $('.sol__name', it).textContent }); }
    });
  });

  /* ---------- reels do Instagram (só carrega ao tocar) ---------- */
  var dlg = $('#reelDlg'), body = $('#reelBody');
  $$('.reel').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-reel'), title = b.getAttribute('data-title') || 'Vídeo';
      $('#reelT').textContent = title;
      $('#reelLink').href = 'https://www.instagram.com/reel/' + id + '/';
      body.innerHTML = '<iframe src="https://www.instagram.com/reel/' + id + '/embed/" title="' + title.replace(/"/g, '') + '" allow="autoplay; encrypted-media; fullscreen" scrolling="no"></iframe>';
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      track('play_reel', { reel: id });
    });
  });
  dlg.addEventListener('close', function () { body.innerHTML = ''; });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });

  /* ---------- formulário → WhatsApp ---------- */
  var form = $('#leadForm');
  if (form) {
    var nomeF = $('#fNome');
    nomeF.addEventListener('input', function () { nomeF.closest('.f').classList.remove('has-err'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nome = nomeF.value.trim();
      if (nome.length < 2) { nomeF.closest('.f').classList.add('has-err'); nomeF.focus(); return; }
      var cidade = $('#fCidade').value.trim(), ativ = $('#fAtiv').value, extra = $('#fMsg').value.trim();
      var ints = $$('input[name="int"]:checked', form).map(function (i) { return i.value; });
      var msg = 'Olá! Meu nome é ' + nome + (cidade ? ' (' + cidade + ')' : '') + '.\n' +
        (ints.length ? 'Preciso de: ' + ints.join(', ') + '.' : 'Gostaria de atendimento.') +
        (ativ ? '\nMinha atividade: ' + ativ + '.' : '') +
        (extra ? '\n' + extra : '');
      track('generate_lead', { location: 'formulario', cidade: cidade, atividade: ativ });
      var win = window.open(waUrl(msg), '_blank', 'noopener');
      if (!win) window.location.href = waUrl(msg);
      var btn = $('button[type="submit"] span', form), old = btn.textContent;
      btn.textContent = 'Abrindo o WhatsApp…';
      setTimeout(function () { btn.textContent = old; }, 2600);
    });
  }

  /* ---------- mapa (carrega ao chegar perto) ---------- */
  var mapEl = $('#map');
  function loadMap() {
    if (!mapEl || mapEl.querySelector('iframe')) return;
    mapEl.innerHTML = '<iframe src="' + mapEl.getAttribute('data-src') + '" title="Mapa: Agrovet, Av. Luiz Eduardo Magalhães, 555, Eunápolis" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>';
  }
  if (mapEl) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es, o) { es.forEach(function (e) { if (e.isIntersecting) { loadMap(); o.disconnect(); } }); }, { rootMargin: '500px' }).observe(mapEl);
    } else loadMap();
  }

  /* ---------- botão flutuante e barra mobile: entram depois do hero; balão discreto, uma vez por sessão ---------- */
  var wf = $('#waFloat'), mbar = $('.mbar'), heroEl = $('#inicio'), bubble = $('#waBubble'), bubbleDone = false;
  function showBubble() {
    var seen = false;
    try { seen = sessionStorage.getItem('agrovet_bubble') === '1'; } catch (e) { /* ok */ }
    if (seen || !bubble) return;
    setTimeout(function () {
      bubble.classList.add('show');
      try { sessionStorage.setItem('agrovet_bubble', '1'); } catch (e) { /* ok */ }
      setTimeout(function () { bubble.classList.remove('show'); }, 7000);
    }, 2500);
  }
  function ctaVis() {
    var on = window.scrollY > heroEl.offsetHeight * 0.55;
    wf.classList.toggle('on', on);
    mbar.classList.toggle('on', on);
    if (on && !bubbleDone) { bubbleDone = true; showBubble(); }
  }
  ctaVis();
  window.addEventListener('scroll', ctaVis, { passive: true });

  /* ---------- utilidades: movimento reduzido, travar rolagem sob modal, aviso rápido ---------- */
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var root = document.documentElement;
  function lock(d) {
    root.classList.add('lock');
    d.addEventListener('close', function () { root.classList.remove('lock'); }, { once: true });
  }
  function shut(d) {
    if (d.close) d.close(); else d.removeAttribute('open');
    root.classList.remove('lock');
  }
  var toastEl = $('#toast'), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }
  function fmt(n, d) { return n.toLocaleString('pt-BR', { maximumFractionDigits: d == null ? 1 : d }); }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

  /* ---------- produtos: filtro por categoria + busca, com animação FLIP ---------- */
  var grid = $('#cards'), cards = $$('.card', grid || document), chips = $$('.chip[data-f]'), pSearch = $('#pSearch'), pEmpty = $('#pEmpty');
  var pState = { f: 'all', q: '' }, pTrack;
  function cardMatch(c) {
    if (pState.f !== 'all' && c.getAttribute('data-cat') !== pState.f) return false;
    var toks = norm(pState.q).split(/\s+/).filter(Boolean);
    if (!toks.length) return true;
    var hay = norm(c.textContent + ' ' + (c.getAttribute('data-kw') || ''));
    return toks.every(function (t) { return hay.indexOf(t) > -1; });
  }
  function applyFilter() {
    var first = new Map(), shown = 0;
    cards.forEach(function (c) { c.classList.add('in'); if (!c.hidden) first.set(c, c.getBoundingClientRect()); });
    cards.forEach(function (c) { var m = cardMatch(c); c.hidden = !m; if (m) shown++; });
    if (pEmpty) {
      pEmpty.hidden = shown > 0;
      if (!shown) {
        var q = pState.q.trim();
        $('#pQ').textContent = q ? '“' + q + '”' : 'esse filtro';
        var a = $('#pEmptyWa');
        a.setAttribute('data-wa', 'Olá! Vocês têm: ' + (q || 'produtos de ' + pState.f) + '?');
        wireWa(a);
      }
    }
    if (reduce || !Element.prototype.animate) return;
    cards.forEach(function (c) {
      if (c.hidden) return;
      var r = c.getBoundingClientRect(), f = first.get(c);
      if (f) {
        var dx = f.left - r.left, dy = f.top - r.top;
        if (dx || dy) c.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
      } else {
        c.animate([{ opacity: 0, transform: 'translateY(20px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 440, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
    });
  }
  chips.forEach(function (b) {
    b.addEventListener('click', function () {
      pState.f = b.getAttribute('data-f');
      chips.forEach(function (o) { var on = o === b; o.classList.toggle('is-on', on); o.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      applyFilter();
      track('filtro_produtos', { categoria: pState.f });
    });
  });
  if (pSearch) {
    pSearch.addEventListener('input', function () {
      pState.q = pSearch.value;
      applyFilter();
      clearTimeout(pTrack);
      pTrack = setTimeout(function () { if (pState.q.trim()) track('busca_produto', { termo: pState.q.trim() }); }, 900);
    });
  }

  /* ---------- produtos: janela de detalhes (anterior / próximo) ---------- */
  var pdlg = $('#prodDlg'), pdIdx = 0;
  var catNames = { nutricao: 'Nutrição animal', sanidade: 'Sanidade', pastagem: 'Pastagem', utilidades: 'Utilidades' };
  function visCards() { return cards.filter(function (c) { return !c.hidden; }); }
  function fillProd(c) {
    var im = $('.card__img img', c), wa = $('.btn[data-wa]', c), vis = visCards();
    var pi = $('#pdImg');
    pi.src = im.getAttribute('src'); pi.alt = im.alt; pi.style.objectPosition = im.style.objectPosition || '';
    $('#pdCat').textContent = catNames[c.getAttribute('data-cat')] || 'Produtos';
    $('#pdT').textContent = $('h3', c).textContent;
    $('#pdP').textContent = $('p', c).textContent;
    $('#pdMore').textContent = c.getAttribute('data-more') || '';
    $('#pdTags').innerHTML = $$('.card__tags li', c).map(function (li) { return '<li>' + li.textContent + '</li>'; }).join('');
    var pw = $('#pdWa');
    pw.href = waUrl(wa.getAttribute('data-wa'));
    pw.onclick = function () { track('whatsapp_click', { location: 'modal-' + (wa.getAttribute('data-where') || '') }); };
    $('#pdCount').textContent = (vis.indexOf(c) + 1) + ' de ' + vis.length;
    var body = $('.pdlg__grid', pdlg);
    body.classList.remove('swap'); void body.offsetWidth; body.classList.add('swap');
  }
  function openProd(c) {
    pdIdx = visCards().indexOf(c);
    fillProd(c);
    if (!pdlg.open) { lock(pdlg); if (pdlg.showModal) pdlg.showModal(); else pdlg.setAttribute('open', ''); }
    track('ver_produto', { produto: $('h3', c).textContent });
  }
  function stepProd(d) {
    var vis = visCards();
    if (!vis.length) return;
    pdIdx = (pdIdx + d + vis.length) % vis.length;
    fillProd(vis[pdIdx]);
  }
  if (pdlg) {
    cards.forEach(function (c) {
      var v = $('.card__view', c);
      if (v) v.addEventListener('click', function () { openProd(c); });
      var img = $('.card__img', c);
      if (img) img.addEventListener('click', function (e) { if (!e.target.closest('.card__view')) openProd(c); });
    });
    $('#pdPrev').addEventListener('click', function () { stepProd(-1); });
    $('#pdNext').addEventListener('click', function () { stepProd(1); });
    pdlg.addEventListener('click', function (e) { if (e.target === pdlg || e.target.closest('[data-close]')) shut(pdlg); });
    pdlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') stepProd(-1);
      if (e.key === 'ArrowRight') stepProd(1);
    });
  }

  /* ---------- calculadora de suplementação → WhatsApp ---------- */
  var calc = $('#calc');
  if (calc) {
    var cProd = $('#cProd'), cN = $('#cN'), cNr = $('#cNr'), cG = $('#cG'), cD = $('#cD'), cSaco = $('#cSaco'), cWa = $('#cWa'), sacksEl = $('#sacks');
    var shown = { dia: 0, tot: 0, sacos: 0 }, tw = 0, calcFix = 0, firstCalc = true;
    function setFill(r) { r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); }
    function paintNums(v) {
      $('#oDia').textContent = fmt(v.dia) + ' kg';
      $('#oTot').textContent = fmt(v.tot, v.tot < 100 ? 1 : 0) + ' kg';
      $('#oSacos').textContent = Math.round(v.sacos);
    }
    function showNums(to) {
      cancelAnimationFrame(tw);
      if (reduce || firstCalc) { shown = to; paintNums(to); return; }
      var from = { dia: shown.dia, tot: shown.tot, sacos: shown.sacos }, t0 = performance.now();
      clearTimeout(calcFix);
      calcFix = setTimeout(function () { cancelAnimationFrame(tw); shown = to; paintNums(to); }, 520);   // garante o valor final mesmo se o navegador pausar animações
      (function step(t) {
        var p = Math.min(1, (t - t0) / 420), e = 1 - Math.pow(1 - p, 3);
        paintNums({ dia: from.dia + (to.dia - from.dia) * e, tot: from.tot + (to.tot - from.tot) * e, sacos: from.sacos + (to.sacos - from.sacos) * e });
        if (p < 1) tw = requestAnimationFrame(step); else shown = to;
      })(t0);
    }
    function calcUpdate(userAction) {
      var n = Math.min(20000, Math.max(1, Math.round(+cNr.value) || 1)), g = +cG.value, d = +cD.value, s = +cSaco.value;
      var dia = n * g / 1000, tot = dia * d, sacos = Math.ceil(tot / s);
      $('#cNo').textContent = fmt(n, 0);
      $('#cGo').textContent = fmt(g, 0) + ' g';
      $('#cDo').textContent = d + ' dias';
      $('#oSz').textContent = s;
      [cN, cG, cD].forEach(setFill);
      $$('.dchips .chip', calc).forEach(function (b) { var on = +b.getAttribute('data-d') === d; b.classList.toggle('is-on', on); });
      showNums({ dia: dia, tot: tot, sacos: sacos });
      var shownSacks = Math.min(sacos, 14), html = '';
      for (var i = 0; i < shownSacks; i++) html += '<svg class="ic" style="--i:' + i + '"><use href="#i-package"/></svg>';
      if (sacos > 14) html += '<em>+' + (sacos - 14) + '</em>';
      sacksEl.innerHTML = html;
      cWa.setAttribute('data-wa', 'Olá! Fiz uma simulação no site da Agrovet: ' + fmt(n, 0) + ' animais, ' + g + ' g de ' + cProd.value + ' por animal/dia, durante ' + d + ' dias = cerca de ' + fmt(tot, 0) + ' kg (' + sacos + ' sacos de ' + s + ' kg). Quero um orçamento.');
      wireWa(cWa);
      firstCalc = false;
      if (userAction) { clearTimeout(calc._t); calc._t = setTimeout(function () { track('calculadora', { produto: cProd.value, animais: n, dias: d }); }, 1200); }
    }
    cN.addEventListener('input', function () { cNr.value = cN.value; calcUpdate(true); });
    cNr.addEventListener('input', function () {
      var v = Math.min(20000, Math.max(1, Math.round(+cNr.value) || 1));
      cN.value = Math.min(v, +cN.max);
      calcUpdate(true);
    });
    cProd.addEventListener('change', function () {
      cG.value = cProd.options[cProd.selectedIndex].getAttribute('data-g');
      calcUpdate(true);
    });
    [cG, cD, cSaco].forEach(function (el) { el.addEventListener('input', function () { calcUpdate(true); }); });
    $$('.dchips .chip', calc).forEach(function (b) {
      b.addEventListener('click', function () { cD.value = b.getAttribute('data-d'); calcUpdate(true); });
    });
    calcUpdate(false);
  }

  /* ---------- galeria da loja: arrastar com inércia, setas e ampliação ---------- */
  var rail = $('#galRail');
  if (rail) {
    var gItems = $$('.gal__i', rail), gBar = $('#galBar');
    var gDown = false, gSx = 0, gSl = 0, gMoved = 0, gVx = 0, gLx = 0, gLt = 0, gRaf = 0;
    function gProg() {
      var tot = rail.scrollWidth;
      gBar.style.transform = 'scaleX(' + (tot > 0 ? Math.min(1, (rail.scrollLeft + rail.clientWidth) / tot) : 1) + ')';
    }
    rail.addEventListener('scroll', gProg, { passive: true });
    window.addEventListener('resize', gProg);
    gProg();
    rail.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      gDown = true; gMoved = 0; gSx = e.clientX; gSl = rail.scrollLeft; gLx = e.clientX; gLt = performance.now(); gVx = 0;
      cancelAnimationFrame(gRaf);
      rail.classList.add('is-drag');
    });
    window.addEventListener('pointermove', function (e) {
      if (!gDown) return;
      var dx = e.clientX - gSx, now = performance.now();
      gMoved = Math.max(gMoved, Math.abs(dx));
      rail.scrollLeft = gSl - dx;
      gVx = (e.clientX - gLx) / Math.max(1, now - gLt);
      gLx = e.clientX; gLt = now;
    });
    window.addEventListener('pointerup', function () {
      if (!gDown) return;
      gDown = false;
      rail.classList.remove('is-drag');
      var v = -gVx * 18;
      (function glide() {
        if (Math.abs(v) < 0.4) return;
        rail.scrollLeft += v; v *= 0.94;
        gRaf = requestAnimationFrame(glide);
      })();
    });
    $('#galPrev').addEventListener('click', function () { rail.scrollBy({ left: -rail.clientWidth * 0.8, behavior: 'smooth' }); });
    $('#galNext').addEventListener('click', function () { rail.scrollBy({ left: rail.clientWidth * 0.8, behavior: 'smooth' }); });

    var lb = $('#lbDlg'), lbImg = $('#lbImg'), lbI = 0;
    function showLb(i) {
      lbI = (i + gItems.length) % gItems.length;
      var it = gItems[lbI], im = $('img', it);
      lbImg.classList.remove('in');
      lbImg.src = im.getAttribute('src'); lbImg.alt = im.alt;
      $('#lbCap').textContent = it.getAttribute('data-cap') || im.alt;
      $('#lbCount').textContent = (lbI + 1) + ' / ' + gItems.length;
      requestAnimationFrame(function () { lbImg.classList.add('in'); });
    }
    function openLb(i) {
      showLb(i);
      if (!lb.open) { lock(lb); if (lb.showModal) lb.showModal(); else lb.setAttribute('open', ''); }
      track('galeria_foto', { foto: i + 1 });
    }
    rail.addEventListener('click', function (e) {
      if (gMoved > 6) { e.preventDefault(); e.stopPropagation(); gMoved = 0; return; }
      var it = e.target.closest('.gal__i');
      if (it) openLb(gItems.indexOf(it));
    }, true);
    $('#lbPrev').addEventListener('click', function () { showLb(lbI - 1); });
    $('#lbNext').addEventListener('click', function () { showLb(lbI + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.closest('[data-close]')) shut(lb); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') showLb(lbI - 1);
      if (e.key === 'ArrowRight') showLb(lbI + 1);
    });
    var lbX = null;
    lb.addEventListener('pointerdown', function (e) { lbX = e.clientX; });
    lb.addEventListener('pointerup', function (e) {
      if (lbX == null) return;
      var dx = e.clientX - lbX; lbX = null;
      if (Math.abs(dx) > 60 && e.target.closest('.lbdlg__fig')) showLb(lbI + (dx < 0 ? 1 : -1));
    });
  }

  /* ---------- contato: copiar endereço/telefone e horário de hoje ---------- */
  $$('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-copy');
      function done() {
        toast(b.getAttribute('data-ok') || 'Copiado');
        b.classList.add('ok');
        setTimeout(function () { b.classList.remove('ok'); }, 1600);
        track('copiar_contato', { item: b.getAttribute('aria-label') || '' });
      }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) { /* ok */ }
        ta.remove(); done();
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
    });
  });
  var hoursEl = $('#hours');
  if (hoursEl) {
    var todayRow = $('tr[data-d="' + bahiaNow().getDay() + '"]', hoursEl);
    if (todayRow) { todayRow.classList.add('today'); $('th', todayRow).insertAdjacentHTML('beforeend', ' <small>hoje</small>'); }
  }

  var ano = $('#ano'); if (ano) ano.textContent = new Date().getFullYear();
})();
