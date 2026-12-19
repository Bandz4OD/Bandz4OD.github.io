/* Reyes Web Studio site script: open-now hours, click-to-load map, motion (GSAP + ScrollTrigger + Lenis). */
(function () {
  // ---- hours / open now ----
  var el = document.getElementById('hrs');
  if (el) {
    var H = JSON.parse(el.dataset.h), D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { parts[x.type] = x.value; });
    var d = D.indexOf(parts.weekday), m = (+parts.hour % 24) * 60 + (+parts.minute);
    var row = document.querySelector('tr[data-d="' + D[d] + '"]'); if (row) row.classList.add('today');
    var f = function (x) { var h = Math.floor(x / 60) % 24, mi = x % 60, s = h < 12 ? 'AM' : 'PM'; h = h % 12 || 12; return h + (mi ? ':' + String(mi).padStart(2, '0') : '') + ' ' + s; };
    var open = null;
    (H[D[d]] || []).forEach(function (iv) { if (m >= iv[0] && m < iv[1]) open = iv[1]; });
    var msg;
    if (open !== null) msg = open >= 1440 ? 'Open now' : 'Open now · until ' + f(open);
    else {
      msg = 'Closed now';
      for (var i = 0; i < 8; i++) {
        var dd = (d + i) % 7, iv = (H[D[dd]] || []).filter(function (r) { return i > 0 || r[0] > m; });
        if (iv.length) { msg += ' · opens ' + (i === 0 ? '' : i === 1 ? 'tomorrow ' : D[dd] + ' ') + f(iv[0][0]); break; }
      }
    }
    document.querySelectorAll('.status').forEach(function (s) { s.textContent = msg; s.classList.toggle('open', open !== null); });
  }
  // ---- click-to-load map ----
  var mb = document.getElementById('mapbtn');
  if (mb) mb.addEventListener('click', function () {
    var box = document.getElementById('map'), fr = document.createElement('iframe');
    fr.title = box.dataset.t; fr.src = 'https://maps.google.com/maps?q=' + box.dataset.q + '&output=embed';
    fr.referrerPolicy = 'strict-origin-when-cross-origin'; fr.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups');
    box.replaceWith(fr);
  });

  // ---- motion ----
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap) return;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  if (ST) gsap.registerPlugin(ST);
  document.documentElement.classList.add('motion');

  // smooth scroll (Lenis), synced with ScrollTrigger
  if (window.Lenis) {
    var lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
    if (ST) lenis.on('scroll', ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'); if (id.length < 2) return;
        var t = document.querySelector(id); if (!t) return;
        e.preventDefault(); lenis.scrollTo(t, { offset: -64 });
      });
    });
  }

  // hero: headline words rise in, then the rest
  var h1 = document.querySelector('.hero h1');
  if (h1) {
    var txt = h1.textContent; h1.setAttribute('aria-label', txt); h1.textContent = '';
    txt.split(' ').forEach(function (w, i) {
      var o = document.createElement('span'); o.className = 'w'; o.setAttribute('aria-hidden', 'true');
      var inner = document.createElement('span'); inner.textContent = w; o.appendChild(inner);
      h1.appendChild(o); if (i < txt.split(' ').length - 1) h1.appendChild(document.createTextNode(' '));
    });
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hero h1 .w > span', { yPercent: 110, duration: 0.9, stagger: 0.07 })
      .from('.hero .lead', { y: 18, opacity: 0, duration: 0.6 }, '-=0.45')
      .from('.hero .chip, .hero .status', { y: 12, opacity: 0, duration: 0.5, stagger: 0.08 }, '-=0.3')
      .from('.hero .btns .btn', { y: 14, opacity: 0, duration: 0.5, stagger: 0.08 }, '-=0.3');
    gsap.fromTo('.hero .bg', { scale: 1.12 }, { scale: 1, duration: 2.2, ease: 'power2.out' });
  }
  if (!ST) return;
  // hero photo drifts slower than the page
  gsap.to('.hero .bg', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // section headings
  gsap.utils.toArray('main section h2').forEach(function (h) {
    gsap.from(h, { y: 28, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });
  // cards in each group come in one after another
  [['.fact'], ['.svc li'], ['.rev li'], ['.steps li'], ['details']].forEach(function (g) {
    ST.batch(g[0], {
      start: 'top 90%',
      onEnter: function (els) { gsap.fromTo(els, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out', stagger: 0.08, overwrite: true }); }
    });
    gsap.set(g[0], { opacity: 0 });
  });
  // services photo: slow zoom while scrolling
  gsap.utils.toArray('.svc figure img').forEach(function (img) {
    gsap.fromTo(img, { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // rating counts up
  var big = document.querySelector('.big span');
  if (big) {
    var target = parseFloat(big.textContent), o = { v: 0 };
    gsap.to(o, { v: target, duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: big, start: 'top 85%' }, onUpdate: function () { big.textContent = o.v.toFixed(1); } });
  }
  // buttons lean toward the pointer (mouse only)
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.btn').forEach(function (b) {
      var xTo = gsap.quickTo(b, 'x', { duration: 0.4, ease: 'power3' }), yTo = gsap.quickTo(b, 'y', { duration: 0.4, ease: 'power3' });
      b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.25); yTo((e.clientY - r.top - r.height / 2) * 0.35); });
      b.addEventListener('mouseleave', function () { xTo(0); yTo(0); });
    });
  }
})();
