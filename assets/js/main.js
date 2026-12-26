/* Mohamed Haytham — portfolio interactions
   plain JavaScript, no dependencies */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- intro curtain ---------- */
  var intro = document.getElementById("intro");
  function endIntro() {
    document.body.classList.remove("is-loading");
    if (intro) intro.classList.add("done");
    window.setTimeout(function () {
      if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
    }, 800);
    document.querySelectorAll(".hero .reveal").forEach(function (el, i) {
      window.setTimeout(function () { el.classList.add("in"); }, 90 * i);
    });
  }
  if (reduce) {
    endIntro();
  } else {
    window.setTimeout(endIntro, 1750);
    window.addEventListener("load", function () {
      window.setTimeout(function () {
        if (document.body.classList.contains("is-loading")) endIntro();
      }, 2200);
    });
  }

  /* ---------- scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal:not(.hero .reveal)");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- header + progress ---------- */
  var head = document.getElementById("head");
  var fill = document.getElementById("progressFill");
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (head) head.classList.toggle("stuck", y > 24);
    if (fill) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      fill.style.height = (h > 0 ? Math.min(1, y / h) * 100 : 0) + "%";
    }
    var current = sections[0];
    sections.forEach(function (s) {
      if (s.getBoundingClientRect().top <= window.innerHeight * 0.35) current = s;
    });
    navLinks.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + current.id);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- mobile menu ---------- */
  var btn = document.getElementById("menuBtn");
  var nav = document.getElementById("nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        document.body.classList.remove("nav-open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- role rotator ---------- */
  var roleEl = document.getElementById("roleText");
  var roles = [
    "Front-End Developer",
    "React.js Enthusiast",
    "Future Full-Stack Developer",
    "Computer Science and Engineering Student"
  ];
  if (roleEl && !reduce) {
    var ri = 0, ci = 0, deleting = false;
    (function tick() {
      var word = roles[ri];
      if (!deleting) {
        ci++;
        roleEl.textContent = word.slice(0, ci);
        if (ci === word.length) {
          deleting = true;
          return window.setTimeout(tick, 1900);
        }
        return window.setTimeout(tick, 55 + Math.random() * 45);
      }
      ci--;
      roleEl.textContent = word.slice(0, ci);
      if (ci === 0) {
        deleting = false;
        ri = (ri + 1) % roles.length;
        return window.setTimeout(tick, 320);
      }
      return window.setTimeout(tick, 26);
    })();
  }

  /* ---------- custom cursor ---------- */
  var dot = document.getElementById("cursorDot");
  var ring = document.getElementById("cursorRing");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (dot && ring && fine && !reduce) {
    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = mx, ry = my, seen = false;

    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      if (!seen) {
        seen = true;
        document.body.classList.add("has-cursor");
      }
      dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
    }, { passive: true });

    (function follow() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
      window.requestAnimationFrame(follow);
    })();

    var hot = "a, button, .chips li, .shot";
    document.addEventListener("mouseover", function (e) {
      if (e.target.closest(hot)) document.body.classList.add("cursor-hot");
    });
    document.addEventListener("mouseout", function (e) {
      if (e.target.closest(hot)) document.body.classList.remove("cursor-hot");
    });
    document.addEventListener("mouseleave", function () {
      document.body.classList.remove("has-cursor");
    });
  }

  /* ---------- year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
