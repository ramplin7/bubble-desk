// Bubble Desk · website: published version, glass nav on scroll, statement that lights up
// as you read it, live clock in the hero mockup, and sections that fade in on arrival.
(function () {
  var doc = document.documentElement;
  doc.classList.add("js");

  // ---- Statement, word by word (key words in lilac).
  var statement = document.getElementById("statement");
  var KEY = /^(bubbles,?|folders|widgets)/i;
  var words = statement.textContent.trim().split(/\s+/).map(function (w) {
    var s = document.createElement("span");
    s.className = "wd" + (KEY.test(w) ? " hl" : "");
    s.textContent = w + " ";
    return s;
  });
  statement.textContent = "";
  words.forEach(function (s) { statement.appendChild(s); });
  function paintStatement() {
    var r = statement.getBoundingClientRect();
    var vh = window.innerHeight;
    // 0 when the sentence enters at the bottom, 1 when it reaches a third of the screen.
    var p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.85 - vh * 0.3 + r.height * 0.5)));
    var n = Math.round(p * words.length);
    words.forEach(function (w, i) { w.classList.toggle("on", i < n); });
  }

  // ---- Inertial scroll: the wheel sets a target and the page glides to it (mouse only;
  //      touch and reduced motion keep the native scroll). Anchor links glide too.
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  var target = window.scrollY, cur = window.scrollY, gliding = false, ease = 0.085;
  function maxY() { return doc.scrollHeight - window.innerHeight; }
  function glide() {
    cur += (target - cur) * ease;
    if (Math.abs(target - cur) < 0.4) { cur = target; gliding = false; }
    window.scrollTo(0, cur);
    if (gliding) requestAnimationFrame(glide);
  }
  function glideTo(y, e) {
    target = Math.max(0, Math.min(maxY(), y));
    ease = e || 0.085;
    if (!gliding) { gliding = true; cur = window.scrollY; requestAnimationFrame(glide); }
  }
  if (!still && fine) {
    doc.classList.add("smooth");
    window.addEventListener("wheel", function (e) {
      if (e.ctrlKey || e.defaultPrevented) return;
      e.preventDefault();
      var d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1);
      if (!gliding) target = window.scrollY;
      glideTo(target + d * 1.1, 0.085);
    }, { passive: false });
    // Keyboard, scrollbar drag or find-in-page: follow the native position.
    window.addEventListener("scroll", function () { if (!gliding) target = cur = window.scrollY; }, { passive: true });
  }
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href").slice(1);
      var el = id ? document.getElementById(id) : null;
      if (!el && id !== "top") return;
      e.preventDefault();
      var y = id === "top" || !el ? 0 : el.getBoundingClientRect().top + window.scrollY - 72;
      if (still) window.scrollTo(0, y); else glideTo(y, 0.06);
      history.replaceState(null, "", "#" + id);
    });
  });

  // ---- Scroll-linked motion: progress line, the big wordmark rising away, the mockup settling in.
  var bar = document.createElement("div");
  bar.className = "sprog";
  document.body.appendChild(bar);
  var mega = document.querySelector(".mega");
  var hero = document.querySelector(".shot-hero");
  function scrollFx() {
    var y = window.scrollY, vh = window.innerHeight;
    bar.style.transform = "scaleX(" + (maxY() > 0 ? y / maxY() : 0) + ")";
    if (still) return;
    if (mega && y < vh * 1.2) {
      if (y > 4) {
        mega.style.transition = "none";
        mega.style.transform = "translate3d(0," + (y * -0.18) + "px,0)";
        mega.style.opacity = Math.max(0, 1 - y / (vh * 0.9));
      } else { mega.style.transform = mega.style.opacity = ""; }
    }
    if (hero) {
      var r = hero.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.9)));
      hero.style.transform = "scale(" + (0.9 + 0.1 * p) + ")";
    }
    // How far an element has travelled into view: 0 at the bottom edge, 1 once it is well in.
    function prog(el, span) {
      var t = el.getBoundingClientRect().top;
      return Math.min(1, Math.max(0, (vh - t) / (vh * (span || 0.75))));
    }
    function out(p) { return 1 - Math.pow(1 - p, 3); }
    // Cards tilt up in 3D and their mockup opens like a window.
    cards.forEach(function (c) {
      var p = out(prog(c, 0.8));
      c.el.style.transform = "perspective(1400px) translate3d(0," + ((1 - p) * 90) + "px,0) rotateX(" + ((1 - p) * 14) + "deg) scale(" + (0.94 + 0.06 * p) + ")";
      c.el.style.opacity = Math.min(1, p * 1.6);
      // (antes también se recortaba la maqueta: repintaba en cada fotograma. Ahora solo
      //  escala, que la GPU hace gratis)
      var q = out(prog(c, 1));
      c.u.style.transform = "scale(" + (1.12 - 0.12 * q).toFixed(4) + ")";
    });
    // Big numbers slide in sideways, alternating direction.
    facts.forEach(function (f, i) {
      var p = out(prog(f, 0.7));
      f.style.transform = "translate3d(" + ((1 - p) * (i % 2 ? 120 : -120)) + "px,0,0)";
    });
    // "Download" closes its letter spacing as it reaches the middle of the screen.
    if (dl) {
      var d = out(prog(dl, 0.6));
      dl.style.letterSpacing = (0.06 - 0.13 * d).toFixed(3) + "em";
    }
    // Ticker leans with scroll speed.
    var v = y - lastY; lastY = y;
    lean += (Math.max(-14, Math.min(14, v * 0.25)) - lean) * 0.2;
    if (track) track.style.transform = "skewX(" + (-lean).toFixed(2) + "deg)";
    if (Math.abs(lean) > 0.05) { cancelAnimationFrame(leanRaf); leanRaf = requestAnimationFrame(scrollFx); }
  }
  var cards = [].slice.call(document.querySelectorAll(".fc")).map(function (el) {
    el.classList.remove("reveal");
    return { el: el, mock: el.querySelector(".mock"), u: el.querySelector(".mock .u"),
      getBoundingClientRect: function () { return el.getBoundingClientRect(); } };
  });
  var facts = [].slice.call(document.querySelectorAll(".facts strong"));
  var dl = document.querySelector(".mega-link > span");
  var track = document.querySelector(".ticker");
  var lastY = window.scrollY, lean = 0, leanRaf = 0;

  // ---- Headings rise word by word from behind a mask when they come into view.
  document.querySelectorAll(".h2, .fc-txt h3").forEach(function (h) {
    var i = 0;
    [].slice.call(h.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
          var o = document.createElement("span"); o.className = "wm";
          var s = document.createElement("span"); s.textContent = w; s.style.setProperty("--i", i++);
          o.appendChild(s); frag.appendChild(o);
        });
        n.parentNode.replaceChild(frag, n);
      } else {
        var o = document.createElement("span"); o.className = "wm";
        n.style.setProperty("--i", i++);
        h.replaceChild(o, n); o.appendChild(n);
      }
    });
    h.classList.add("split");
  });
  if ("IntersectionObserver" in window && !still) {
    var hio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("up"); hio.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -12% 0px" });
    document.querySelectorAll(".split").forEach(function (h) { hio.observe(h); });
  } else {
    document.querySelectorAll(".split").forEach(function (h) { h.classList.add("up"); });
  }

  // ---- Glass nav once you scroll.
  var nav = document.getElementById("nav");
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      nav.classList.toggle("scrolled", window.scrollY > 8);
      paintStatement();
      scrollFx();
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  // ---- Published version (the same file the app checks to update itself).
  fetch("latest.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      if (!j || !j.url) return;
      document.querySelectorAll("[data-dl]").forEach(function (a) { a.href = j.url; });
      var v = document.getElementById("ver");
      if (v) v.textContent = "v" + j.version + " · Windows 11 · 64-bit";
    })
    .catch(function () {});

  // ---- Hero mockup clock shows the real time.
  function tick() {
    var d = new Date();
    var t = document.getElementById("mockTime");
    var f = document.getElementById("mockDate");
    if (t) t.textContent = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    if (f) f.textContent = d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  }
  tick();
  setInterval(tick, 20000);

  // ---- Sections fade in (staggered) as they arrive.
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    var last = null, k = 0;
    els.forEach(function (el) {
      k = el.parentElement === last ? k + 1 : 0;
      last = el.parentElement;
      el.style.transitionDelay = Math.min(k, 5) * 80 + "ms";
      io.observe(el);
    });
  } else {
    els.forEach(function (el) { el.classList.add("in"); });
  }

  // ---- Custom scrollbar (mouse only): a fine rail, a glowing thumb you can drag,
  //      and one dot per section that shows its name on hover and jumps there on click.
  if (fine && window.innerWidth > 700) {
    doc.classList.add("cbar");
    var sb = document.createElement("div");
    sb.className = "sbar";
    sb.innerHTML = '<div class="rail"><i class="thumb"></i></div><div class="marks"></div>';
    document.body.appendChild(sb);
    var rail = sb.querySelector(".rail"), thumb = sb.querySelector(".thumb"), marks = sb.querySelector(".marks");
    var secs = [["top", "Top"], ["features", "Features"], ["performance", "Performance"], ["download", "Download"], ["faq", "FAQ"]].map(function (s) {
      var a = document.createElement("a");
      a.href = "#" + s[0];
      a.innerHTML = "<span>" + s[1] + "</span><i></i>";
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var el = s[0] === "top" ? null : document.getElementById(s[0]);
        var y = el ? el.getBoundingClientRect().top + window.scrollY - 72 : 0;
        if (still) window.scrollTo(0, y); else glideTo(y, 0.06);
      });
      marks.appendChild(a);
      return { a: a, id: s[0] };
    });
    var idle = 0;
    function layoutBar() {
      var H = rail.clientHeight, M = maxY(), y = window.scrollY;
      var th = Math.max(36, H * window.innerHeight / doc.scrollHeight);
      thumb.style.height = th + "px";
      thumb.style.transform = "translateY(" + (M > 0 ? (y / M) * (H - th) : 0) + "px)";
      var active = 0;
      secs.forEach(function (s, i) {
        var el = s.id === "top" ? null : document.getElementById(s.id);
        var sy = el ? Math.min(M, el.offsetTop - 72) : 0;
        s.a.style.top = (M > 0 ? (sy / M) * H : 0) + "px";
        if (y >= sy - window.innerHeight * 0.4) active = i;
      });
      secs.forEach(function (s, i) { s.a.classList.toggle("on", i === active); });
      sb.classList.add("live");
      clearTimeout(idle);
      idle = setTimeout(function () { sb.classList.remove("live"); }, 1200);
    }
    // Press anywhere on the bar and drag: on the thumb it keeps your grip, on the rail the
    // thumb jumps under the pointer first. Section marks keep their own click.
    var drag = null;
    function railTo(clientY) {
      var r = rail.getBoundingClientRect(), th = thumb.offsetHeight;
      var p = Math.min(1, Math.max(0, (clientY - r.top - drag.off) / (r.height - th)));
      window.scrollTo(0, p * maxY());
    }
    sb.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || e.target.closest(".marks a")) return;
      e.preventDefault();
      gliding = false;
      var tr = thumb.getBoundingClientRect();
      var onThumb = e.clientY >= tr.top && e.clientY <= tr.bottom;
      drag = { off: onThumb ? e.clientY - tr.top : thumb.offsetHeight / 2 };
      sb.setPointerCapture(e.pointerId);
      sb.classList.add("grabbing");
      railTo(e.clientY);
    });
    sb.addEventListener("pointermove", function (e) { if (drag) railTo(e.clientY); });
    function endDrag(e) {
      if (!drag) return;
      drag = null;
      sb.classList.remove("grabbing");
      try { sb.releasePointerCapture(e.pointerId); } catch (x) {}
      target = cur = window.scrollY;
    }
    sb.addEventListener("pointerup", endDrag);
    sb.addEventListener("pointercancel", endDrag);
    window.addEventListener("scroll", function () { requestAnimationFrame(layoutBar); }, { passive: true });
    window.addEventListener("resize", layoutBar);
    window.addEventListener("load", layoutBar);
    layoutBar();
  }

  // ---- Footer: the brand symbol drawn as large ASCII art from its real geometry
  //      (violet leaf, lilac bubble, the gap between them kept), static.
  var art = document.querySelector(".ascii");
  if (art) {
    var LEAF = "M36 42 L48 42 C81.137 42 108 68.863 108 102 L108 114 L66 114 C49.431 114 36 100.569 36 84 Z";
    var BUB = "M78.823 43.624 C80.571 39.161 84.917 36 90 36 L102 36 C108.627 36 114 41.373 114 48 L114 60 C114 65.083 110.839 69.429 106.376 71.177 C100.174 59.456 90.544 49.826 78.823 43.624 Z";
    var RAMP = " .:-=+*#%@";
    var preL = art.querySelector(".a-leaf"), preB = art.querySelector(".a-bub");
    var probe = document.createElement("span");
    probe.textContent = "MMMMMMMMMM";
    preL.appendChild(probe);
    var cs = getComputedStyle(preL);
    var aspect = probe.getBoundingClientRect().width / 10 / parseFloat(cs.lineHeight); // cell width / height
    preL.removeChild(probe);
    var COLS = 34, ROWS = Math.round(COLS * aspect), S = 4;
    var cv = document.createElement("canvas");
    cv.width = COLS * S; cv.height = ROWS * S;
    var cx = cv.getContext("2d");
    function cover(d) {
      cx.setTransform(1, 0, 0, 1, 0, 0);
      cx.clearRect(0, 0, cv.width, cv.height);
      cx.setTransform(cv.width / 78, 0, 0, cv.height / 78, -36 * cv.width / 78, -36 * cv.height / 78);
      cx.fillStyle = "#000";
      cx.fill(new Path2D(d));
      var px = cx.getImageData(0, 0, cv.width, cv.height).data, out = [];
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var a = 0;
          for (var yy = 0; yy < S; yy++) for (var xx = 0; xx < S; xx++) a += px[(((r * S + yy) * cv.width) + c * S + xx) * 4 + 3];
          out.push(a / (S * S * 255));
        }
      }
      return out;
    }
    var covL = cover(LEAF), covB = cover(BUB);
    function paint(cov, noise, lo, hi) {
      var s = "";
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var v = cov[r * COLS + c];
          if (v < 0.04) { s += " "; continue; }
          // Diagonal shading like the logo's gradient: dense top-left, lighter bottom-right.
          var g = hi - (hi - lo) * ((c / COLS + r / ROWS) / 2);
          var k = Math.round(Math.min(v, g) * (RAMP.length - 1));
          if (noise && v > 0.5 && Math.random() < noise) k = Math.max(4, k - 1 - Math.floor(Math.random() * 3));
          s += RAMP[Math.max(1, k)];
        }
        s += "\n";
      }
      return s;
    }
    preL.textContent = paint(covL, 0, 0.5, 1); preB.textContent = paint(covB, 0, 0.75, 1);
  }
})();
