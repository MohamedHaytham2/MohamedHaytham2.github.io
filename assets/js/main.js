(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* year */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* mobile menu */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  if (burger && nav) {
    var setMenu = function (open) {
      document.body.classList.toggle("menu-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    burger.addEventListener("click", function () {
      setMenu(!document.body.classList.contains("menu-open"));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });
  }

  /* reveal on scroll */
  var revealables = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !reduce) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = Array.prototype.slice.call(el.parentNode.children).filter(function (n) {
          return n.classList && n.classList.contains("reveal");
        });
        var index = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = Math.min(index * 70, 280) + "ms";
        el.classList.add("in");
        revealObserver.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    revealables.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("in"); });
  }

  /* active nav link */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav a[href^='#']"));
  var sections = links.map(function (a) {
    return document.querySelector(a.getAttribute("href"));
  }).filter(Boolean);

  var setActive = function (id) {
    links.forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
    });
  };

  var currentId = null;
  var syncActive = function () {
    var probe = window.innerHeight * 0.35;
    var found = sections[0];
    sections.forEach(function (s) {
      if (s.getBoundingClientRect().top <= probe) found = s;
    });
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 2) {
      found = sections[sections.length - 1];
    }
    if (found && found.id !== currentId) {
      currentId = found.id;
      setActive(currentId);
    }
  };

  /* project image slider */
  var sliders = Array.prototype.slice.call(document.querySelectorAll("[data-slider]"));
  sliders.forEach(function (root) {
    var slides = Array.prototype.slice.call(root.querySelectorAll("img.slide"));
    var dots = Array.prototype.slice.call(root.querySelectorAll(".sl-dot"));
    if (slides.length < 2) return;
    var index = 0;
    var show = function (n) {
      index = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle("is-active", i === index); });
      dots.forEach(function (d, i) {
        d.classList.toggle("is-active", i === index);
        if (i === index) { d.setAttribute("aria-current", "true"); } else { d.removeAttribute("aria-current"); }
      });
    };
    Array.prototype.forEach.call(root.querySelectorAll(".sl-next"), function (b) {
      b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); show(index + 1); });
    });
    Array.prototype.forEach.call(root.querySelectorAll(".sl-prev"), function (b) {
      b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); show(index - 1); });
    });
    dots.forEach(function (d, i) {
      d.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); show(i); });
    });
    var x0 = null, y0 = null;
    root.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) { x0 = null; return; }
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    }, { passive: true });
    root.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var t = e.changedTouches[0];
      var dx = t.clientX - x0, dy = t.clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
    }, { passive: true });
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
    });
  });

  /* fullscreen */
  var fsBtn = document.getElementById("fsToggle");
  var fsRoot = document.documentElement;
  var fsSupported = !!(fsRoot.requestFullscreen || fsRoot.webkitRequestFullscreen);
  var fsElement = function () {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  };
  var syncFs = function () {
    var on = !!fsElement();
    document.body.classList.toggle("is-fullscreen", on);
    if (!fsBtn) return;
    fsBtn.setAttribute("aria-pressed", on ? "true" : "false");
    fsBtn.setAttribute("aria-label", on ? "Exit fullscreen" : "Enter fullscreen");
    fsBtn.setAttribute("title", on ? "Exit fullscreen" : "Fullscreen");
  };
  var goFs = function () {
    if (!fsSupported || fsElement()) return;
    try {
      var req = fsRoot.requestFullscreen ? fsRoot.requestFullscreen({ navigationUI: "hide" }) : fsRoot.webkitRequestFullscreen();
      if (req && req.catch) req.catch(function () {});
    } catch (err) {}
  };
  var exitFs = function () {
    try {
      var out = document.exitFullscreen ? document.exitFullscreen() : (document.webkitExitFullscreen && document.webkitExitFullscreen());
      if (out && out.catch) out.catch(function () {});
    } catch (err) {}
  };
  if (fsBtn) {
    if (!fsSupported) {
      fsBtn.hidden = true;
    } else {
      fsBtn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (fsElement()) exitFs(); else goFs();
      });
    }
  }
  document.addEventListener("fullscreenchange", syncFs);
  document.addEventListener("webkitfullscreenchange", syncFs);
  syncFs();

  /* first tap anywhere opens it full screen, once per session */
  if (fsSupported) {
    var fsAsked = false;
    try { fsAsked = window.sessionStorage.getItem("fsAsked") === "1"; } catch (err) {}
    if (!fsAsked) {
      var askFs = function (e) {
        var t = e.target;
        if (t && t.closest && t.closest("#fsToggle")) return;
        document.removeEventListener("pointerdown", askFs, true);
        try { window.sessionStorage.setItem("fsAsked", "1"); } catch (err) {}
        goFs();
      };
      document.addEventListener("pointerdown", askFs, true);
    }
  }

  /* scroll progress */
  var fill = document.getElementById("progressFill");
  var topbar = document.getElementById("topbar");
  var onScroll = function () {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (fill) fill.style.width = (ratio * 100).toFixed(2) + "%";
    if (topbar) topbar.classList.toggle("is-stuck", window.scrollY > 8);
    syncActive();
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
})();

/* project cards: stills that only change when the visitor presses Next */
(function () {
  var cards = [].slice.call(document.querySelectorAll(".shot--still"));
  cards.forEach(function (card) {
    var strip = card.querySelector(".shot-strip");
    var btn = card.querySelector(".shot-next");
    var dots = [].slice.call(card.querySelectorAll(".shot-dots i"));
    var count = card.querySelector(".shot-count");
    var steps = parseInt(card.getAttribute("data-steps") || "4", 10) || 4;
    /* start on a shot from inside the site, never on the landing hero */
    var i = Math.min(1, steps - 1);
    var show = function (n) {
      i = (n + steps) % steps;
      if (strip) strip.style.transform = "translateY(-" + (i * (100 / steps)) + "%)";
      dots.forEach(function (d, k) { d.classList.toggle("is-on", k === i); });
      if (count) count.textContent = (i + 1) + " / " + steps;
    };
    var vid = card.querySelector(".shot-mp4");
    var play = card.querySelector(".shot-play");
    var setPlay = function (on) {
      if (play) {
        play.setAttribute("aria-pressed", on ? "true" : "false");
        var ico = play.querySelector(".shot-play-ico");
        if (ico) ico.textContent = on ? "\u275A\u275A" : "\u25B6";
        play.setAttribute("aria-label", on ? "Pause the clip" : "Play the clip");
      }
      if (vid) vid.classList.toggle("is-on", on);
    };
    var stopVid = function () {
      if (!vid || vid.paused) return;
      vid.pause();
      try { vid.currentTime = 0; } catch (e) {}
      setPlay(false);
    };
    if (play && vid) {
      play.addEventListener("click", function () {
        if (vid.paused) {
          var pr = vid.play();
          if (pr && pr.catch) pr.catch(function () { setPlay(false); });
          setPlay(true);
        } else { vid.pause(); setPlay(false); }
      });
      vid.addEventListener("ended", function () { setPlay(false); try { vid.currentTime = 0; } catch (e) {} });
      vid.addEventListener("pause", function () { setPlay(false); });
    }
    if (btn) btn.addEventListener("click", function () { stopVid(); show(i + 1); });
    show(i);
  });
})();

/* project cards: his own recordings, played only when the visitor presses */
(function () {
  var cards = [].slice.call(document.querySelectorAll(".shot--clip"));
  cards.forEach(function (card) {
    var vid = card.querySelector(".shot-mp4");
    var play = card.querySelector(".shot-play");
    var count = card.querySelector(".shot-count");
    var len = card.getAttribute("data-len") || "";
    var fmt = function (t) {
      if (!t || !isFinite(t)) return "0:00";
      t = Math.max(0, Math.round(t));
      return "0:" + (t < 10 ? "0" : "") + t;
    };
    var idle = function () { if (count) count.textContent = len; };
    var setPlay = function (on) {
      if (play) {
        play.setAttribute("aria-pressed", on ? "true" : "false");
        var ico = play.querySelector(".shot-play-ico");
        if (ico) ico.textContent = on ? "\u275A\u275A" : "\u25B6";
        play.setAttribute("aria-label", on ? "Pause the clip" : "Play the clip");
      }
      if (vid) vid.classList.toggle("is-on", on);
    };
    idle();
    if (!vid || !play) return;
    play.addEventListener("click", function () {
      if (vid.paused) {
        var pr = vid.play();
        if (pr && pr.catch) pr.catch(function () { setPlay(false); });
        setPlay(true);
      } else {
        vid.pause();
        setPlay(false);
      }
    });
    vid.addEventListener("timeupdate", function () {
      if (count) count.textContent = fmt(vid.currentTime) + " / " + fmt(vid.duration);
    });
    vid.addEventListener("ended", function () {
      setPlay(false);
      try { vid.currentTime = 0; } catch (e) {}
      idle();
    });
    vid.addEventListener("pause", function () { setPlay(false); });
  });
})();

/* the hero gear drifts a little slower than the page */
(function () {
  var gear = document.querySelector(".hero-gear");
  if (!gear || reduce) return;
  if (window.matchMedia("(max-width: 760px)").matches) return;
  var queued = false;
  var move = function () {
    queued = false;
    var y = window.scrollY;
    if (y > 900) return;
    gear.style.transform = "translate3d(0," + (y * 0.09).toFixed(2) + "px,0)";
  };
  window.addEventListener("scroll", function () {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(move);
  }, { passive: true });
  move();
})();
