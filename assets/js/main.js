(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- loader ---------- */
  function endIntro() {
    document.body.classList.remove('is-loading');
    var intro = document.getElementById('intro');
    if (intro) setTimeout(function () { intro.style.display = 'none'; }, 900);
  }
  window.addEventListener('load', function () { setTimeout(endIntro, reduce ? 0 : 900); });
  setTimeout(endIntro, 3200); // safety net

  /* ---------- scroll progress ---------- */
  var fill = document.getElementById('progressFill');
  var head = document.getElementById('head');
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var p = max > 0 ? (h.scrollTop || document.body.scrollTop) / max : 0;
    if (fill) fill.style.width = (p * 100).toFixed(2) + '%';
    if (head) head.classList.toggle('small', (window.pageYOffset || h.scrollTop) > 40);
    activeLink();
    statement();
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- active nav link ---------- */
  var links = [].slice.call(document.querySelectorAll('.nav a'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  function activeLink() {
    var y = (window.pageYOffset || document.documentElement.scrollTop) + 160;
    var idx = 0;
    sections.forEach(function (s, i) { if (s && s.offsetTop <= y) idx = i; });
    links.forEach(function (a, i) { a.classList.toggle('active', i === idx); });
  }

  /* ---------- mobile menu ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- cursor ---------- */
  var dot = document.getElementById('cursorDot');
  var ring = document.getElementById('cursorRing');
  if (dot && ring && window.matchMedia('(hover:hover)').matches) {
    var rx = 0, ry = 0, tx = 0, ty = 0;
    document.addEventListener('mousemove', function (e) {
      document.body.classList.add('has-cursor');
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = 'translate(' + tx + 'px,' + ty + 'px)';
    });
    (function loop() {
      rx += (tx - rx) * 0.16; ry += (ty - ry) * 0.16;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      requestAnimationFrame(loop);
    })();
    document.addEventListener('mouseover', function (e) {
      var t = e.target;
      var hit = t.closest && t.closest('a,button,.tile,.svc,.proj,.cc');
      document.body.classList.toggle('ring-grow', !!hit);
    });
  }

  /* ---------- typing role ---------- */
  var roles = ['Front-End Developer', 'React.js Developer', 'UI/UX Focused', 'Computer Science Student'];
  var roleEl = document.getElementById('roleText');
  if (roleEl && !reduce) {
    var ri = 0, ci = roles[0].length, deleting = false;
    setTimeout(function tick() {
      var word = roles[ri];
      if (!deleting) {
        ci++;
        if (ci >= word.length) { ci = word.length; deleting = true; roleEl.textContent = word; return setTimeout(tick, 2200); }
      } else {
        ci--;
        if (ci <= 0) { ci = 0; deleting = false; ri = (ri + 1) % roles.length; roleEl.textContent = ''; return setTimeout(tick, 320); }
      }
      roleEl.textContent = word.slice(0, ci);
      setTimeout(tick, deleting ? 38 : 78);
    }, 2600);
  }

  /* ---------- reveal on scroll ---------- */
  var items = [].slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el, i) {
      el.style.transitionDelay = (Math.min(i % 6, 5) * 55) + 'ms';
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- pinned statement ---------- */
  var section = document.querySelector('.statement');
  var steps = [].slice.call(document.querySelectorAll('.stmt'));
  function statement() {
    if (!section || !steps.length) return;
    var rect = section.getBoundingClientRect();
    var total = rect.height - window.innerHeight;
    var p = total > 0 ? (-rect.top) / total : 0;
    p = Math.max(0, Math.min(1, p));
    var idx = Math.min(steps.length - 1, Math.floor(p * steps.length));
    if (p >= 1) idx = steps.length - 1;
    steps.forEach(function (s, i) { s.classList.toggle('is-active', i === idx); });
  }
  statement();
  onScroll();
})();
