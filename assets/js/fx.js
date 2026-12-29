/* Agrovet Eunápolis: efeitos de interação (opcional, sem dependências).
   Para desligar: remova o fx.js e o fx.css do index.html. */
(function () {
  'use strict';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var fine = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  var canWAAPI = typeof Element !== 'undefined' && !!Element.prototype.animate;
  root.classList.add('fx');

  /* ---------- um único ouvinte de rolagem, com rAF ---------- */
  var subs = [], ticking = false;
  function runScroll() {
    ticking = false;
    var y = window.pageYOffset || 0;
    for (var i = 0; i < subs.length; i++) subs[i](y);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(runScroll); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---------- barra de progresso e voltar ao topo ---------- */
  var bar = $('#progress'), toTop = $('#toTop');
  subs.push(function (y) {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0).toFixed(4) + ')';
    if (toTop) toTop.classList.toggle('on', y > 900);
  });
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* ---------- odômetro (números que rolam) ---------- */
  var odos = $$('.odo');
  odos.forEach(function (el) {
    var txt = el.textContent.trim(), ci = 0;
    el.innerHTML = '';
    var sr = document.createElement('span');
    sr.className = 'sr'; sr.textContent = txt;
    el.appendChild(sr);
    txt.split('').forEach(function (ch) {
      var col = document.createElement('span');
      if (/\d/.test(ch)) {
        col.className = 'd'; col.setAttribute('aria-hidden', 'true');
        var r = document.createElement('span');
        r.className = 'r';
        r.style.setProperty('--n', ch);
        r.style.setProperty('--dl', (ci++ * 0.14) + 's');
        for (var k = 0; k < 10; k++) { var s = document.createElement('span'); s.setAttribute('data-d', k); r.appendChild(s); }
        col.appendChild(r);
      } else {
        col.className = 'sep'; col.setAttribute('aria-hidden', 'true'); col.setAttribute('data-d', ch);
      }
      el.appendChild(col);
    });
  });
  if (odos.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      odos.forEach(function (el) { el.classList.add('on'); });
    } else {
      var odoObs = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); odoObs.unobserve(e.target); } });
      }, { threshold: 0.6 });
      odos.forEach(function (el) { odoObs.observe(el); });
    }
  }

  /* ---------- texto que preenche conforme a rolagem ---------- */
  var mani = $('#maniTxt');
  if (mani) {
    var words = [];
    (function split(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span');
            s.className = 'sw'; s.textContent = p;
            frag.appendChild(s); words.push(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) split(n);
      });
    })(mani);
    var lit = -1;
    var fill = function () {
      var n;
      if (reduce) n = words.length;
      else {
        var r = mani.getBoundingClientRect(), vh = window.innerHeight;
        var p = Math.max(0, Math.min(1, (vh * 0.86 - r.top) / (r.height + vh * 0.22)));
        n = Math.floor(p * (words.length + 3));
      }
      if (n === lit) return;
      lit = n;
      words.forEach(function (w, i) { w.classList.toggle('on', i < n); });
    };
    subs.push(fill);
    fill();
  }

  /* ---------- linha do tempo "como funciona" que se desenha ---------- */
  var steps = $('.steps');
  if (steps) {
    var lis = $$('li', steps);
    var tl = function () {
      var p = 1;
      if (!reduce) {
        var r = steps.getBoundingClientRect(), vh = window.innerHeight;
        p = Math.max(0, Math.min(1, (vh * 0.8 - r.top) / (r.height + vh * 0.06)));
      }
      steps.style.setProperty('--tl', p.toFixed(3));
      lis.forEach(function (li, i) { li.classList.toggle('on', p >= (i / lis.length) * 0.82 + 0.05); });
    };
    subs.push(tl);
    tl();
  }

  runScroll();

  if (reduce) return;   // daqui para baixo é só movimento

  /* ---------- título do hero: palavra por palavra ---------- */
  var h1 = $('.hero__h1');
  if (h1) {
    var full = h1.textContent.replace(/\s+/g, ' ').trim(), wi = 0;
    (function split(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'), s = document.createElement('span');
            w.className = 'w'; s.textContent = p; s.style.setProperty('--i', wi++);
            w.appendChild(s); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) split(n);
      });
    })(h1);
    h1.classList.add('is-split');
    h1.setAttribute('aria-label', full);
  }

  /* ---------- letras que embaralham nos rótulos de seção ---------- */
  var LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function shuffle(el) {
    var text = el.getAttribute('data-text') || el.textContent, t0 = performance.now(), dur = 650;
    el.setAttribute('data-text', text);
    (function step(t) {
      var p = Math.min(1, (t - t0) / dur), n = Math.floor(p * text.length), out = '';
      for (var i = 0; i < text.length; i++) {
        var c = text.charAt(i);
        out += (i < n || c === ' ') ? c : LET.charAt((Math.random() * LET.length) | 0);
      }
      el.textContent = p < 1 ? out : text;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  if ('IntersectionObserver' in window) {
    var eyes = $$('.eyebrow');
    var eyeObs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { shuffle(e.target); eyeObs.unobserve(e.target); } });
    }, { threshold: 1 });
    eyes.forEach(function (el) { eyeObs.observe(el); });
  }

  /* ---------- hero: parallax e pólen que foge do mouse ---------- */
  var hero = $('#inicio');
  if (hero) {
    var cx = 0, cy = 0, tx = 0, ty = 0, pRaf = 0;
    var pLoop = function () {
      cx += (tx - cx) * 0.07; cy += (ty - cy) * 0.07;
      hero.style.setProperty('--px', cx.toFixed(4));
      hero.style.setProperty('--py', cy.toFixed(4));
      if (Math.abs(tx - cx) > 0.0008 || Math.abs(ty - cy) > 0.0008) pRaf = requestAnimationFrame(pLoop); else pRaf = 0;
    };
    var mouse = { x: -9999, y: -9999 };
    if (fine) {
      hero.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = hero.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width - 0.5;
        ty = (e.clientY - r.top) / r.height - 0.5;
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
        if (!pRaf) pRaf = requestAnimationFrame(pLoop);
      });
      hero.addEventListener('pointerleave', function () {
        tx = 0; ty = 0; mouse.x = mouse.y = -9999;
        if (!pRaf) pRaf = requestAnimationFrame(pLoop);
      });
    }
    subs.push(function (y) { if (y < hero.offsetHeight) hero.style.setProperty('--sy', (y * 0.16).toFixed(1) + 'px'); });

    /* pólen */
    var cv = document.createElement('canvas');
    cv.className = 'hero__fx'; cv.setAttribute('aria-hidden', 'true');
    hero.insertBefore(cv, $('.hero__main', hero));
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5), P = [];
    var sprite = function (rgb) {
      var c = document.createElement('canvas'); c.width = c.height = 32;
      var g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, 'rgba(' + rgb + ',1)'); gr.addColorStop(0.35, 'rgba(' + rgb + ',.45)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
      return c;
    };
    var spr = [sprite('255,214,140'), sprite('170,242,130')];
    var mk = function (init) {
      return { x: Math.random() * W, y: init ? Math.random() * H : H + 12, r: Math.random() * 1.7 + 0.7, vx: Math.random() * 0.28 + 0.04,
        vy: -(Math.random() * 0.34 + 0.1), a: Math.random() * 0.55 + 0.3, t: Math.random() * 6.28, k: Math.random() < 0.72 ? 0 : 1, ox: 0, oy: 0 };
    };
    var sizeCv = function () {
      var r = hero.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(fine ? 70 : 26, Math.max(20, (W * H) / 42000)));
      while (P.length < n) P.push(mk(true));
      P.length = n;
    };
    sizeCv();
    window.addEventListener('resize', sizeCv);
    var running = false, inView = true, fRaf = 0;
    var frame = function () {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        p.t += 0.012;
        p.x += p.vx + Math.sin(p.t) * 0.16; p.y += p.vy;
        var dx = (p.x + p.ox) - mouse.x, dy = (p.y + p.oy) - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 16900) {
          var d = Math.sqrt(d2) || 1, f = (130 - d) / 130;
          p.ox += dx / d * f * 3.4; p.oy += dy / d * f * 3.4;
        }
        p.ox *= 0.93; p.oy *= 0.93;
        if (p.y < -12 || p.x > W + 12) { P[i] = mk(false); P[i].x = Math.random() * W * 0.9; continue; }
        var s = p.r * 9;
        ctx.globalAlpha = p.a * (0.72 + 0.28 * Math.sin(p.t * 2.2));
        ctx.drawImage(spr[p.k], p.x + p.ox - s / 2, p.y + p.oy - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
      fRaf = requestAnimationFrame(frame);
    };
    var sync = function () {
      var want = inView && !document.hidden;
      if (want && !running) { running = true; fRaf = requestAnimationFrame(frame); }
      if (!want && running) { running = false; cancelAnimationFrame(fRaf); }
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { inView = es[0].isIntersecting; sync(); }).observe(hero);
    }
    document.addEventListener('visibilitychange', sync);
    sync();
  }

  /* ---------- botões magnéticos com volta elástica ---------- */
  if (fine) {
    $$('.btn--lg, .hdr__cta, .cards__cta .btn, .calc__card .btn').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = b.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        b.classList.remove('mag-out');
        b.style.setProperty('--mx', (dx * 16).toFixed(1) + 'px');
        b.style.setProperty('--my', (dy * 11).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', function () {
        b.classList.add('mag-out');
        b.style.setProperty('--mx', '0px');
        b.style.setProperty('--my', '0px');
      });
    });
  }

  /* ---------- confete de folhas ao enviar o formulário ---------- */
  function confetti(el) {
    if (!canWAAPI) return;
    var r = el.getBoundingClientRect(), ox = r.left + r.width / 2, oy = r.top + r.height / 2;
    var cols = ['#2fc43d', '#6ee054', '#b6f0a6', '#f2a93b', '#ffffff'];
    for (var i = 0; i < 36; i++) {
      var p = document.createElement('i');
      p.className = 'cf';
      p.style.background = cols[i % cols.length];
      p.style.left = ox + 'px'; p.style.top = oy + 'px';
      document.body.appendChild(p);
      var ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.35, dist = 90 + Math.random() * 200;
      var dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist, rot = (Math.random() - 0.5) * 760;
      var a = p.animate([
        { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (rot * 0.5) + 'deg) scale(1)', opacity: 1, offset: 0.45 },
        { transform: 'translate(' + (dx * 1.15) + 'px,' + (dy + 270) + 'px) rotate(' + rot + 'deg) scale(.7)', opacity: 0 }
      ], { duration: 1100 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.3,1)' });
      a.onfinish = (function (n) { return function () { n.remove(); }; })(p);
    }
  }
  var lead = $('#leadForm');
  if (lead) {
    lead.addEventListener('submit', function () {
      var nome = $('#fNome');
      if (nome && nome.value.trim().length >= 2) confetti($('button[type="submit"]', lead));
    });
  }
})();
