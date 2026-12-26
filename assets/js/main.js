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
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
    revealables.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("in"); });
  }

  /* project filter tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab[data-cat]"));
  var cards = Array.prototype.slice.call(document.querySelectorAll("#projGrid [data-cat]"));
  var empty = document.getElementById("projEmpty");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var cat = tab.getAttribute("data-cat");
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-pressed", on ? "true" : "false");
      });
      var shown = 0;
      cards.forEach(function (card) {
        var match = cat === "all" || card.getAttribute("data-cat") === cat;
        card.classList.toggle("is-hidden", !match);
        if (match) {
          shown += 1;
          card.classList.add("in");
        }
      });
      if (empty) empty.hidden = shown > 0;
    });
  });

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

  /* message form: compose a mailto with the text filled in */
  var form = document.getElementById("msgForm");
  if (form) {
    var note = document.getElementById("formNote");
    var baseNote = note ? note.textContent : "";
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (document.getElementById("fName").value || "").trim();
      var mail = (document.getElementById("fMail").value || "").trim();
      var msg = (document.getElementById("fMsg").value || "").trim();
      if (!name || !mail || !msg) {
        if (note) {
          note.textContent = "Fill in your name, your email and a message first.";
          note.classList.add("is-error");
        }
        return;
      }
      var subject = "Website message from " + name;
      var body = msg + "\n\n— " + name + "\n" + mail;
      var href = "mailto:mohamed.haitham2077@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      if (note) {
        note.classList.remove("is-error");
        note.textContent = "Opening your mail app with the message filled in. If nothing opens, the address is mohamed.haitham2077@gmail.com.";
      }
      window.location.href = href;
    });
    form.addEventListener("input", function () {
      if (!note) return;
      note.classList.remove("is-error");
      note.textContent = baseNote;
    });
  }

  /* copy the email address */
  var copyBtn = document.getElementById("copyMail");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var value = copyBtn.getAttribute("data-mail") || "";
      var done = function () {
        copyBtn.textContent = "Copied";
        copyBtn.classList.add("is-done");
        setTimeout(function () {
          copyBtn.textContent = "Copy";
          copyBtn.classList.remove("is-done");
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done, function () {});
      } else {
        var tmp = document.createElement("textarea");
        tmp.value = value;
        document.body.appendChild(tmp);
        tmp.select();
        try { document.execCommand("copy"); done(); } catch (err) {}
        document.body.removeChild(tmp);
      }
    });
  }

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

  /* scroll progress + sticky state */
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
