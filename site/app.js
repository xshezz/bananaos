/* ==========================================================================
   BananaOS tanıtım sitesi — küçük etkileşimler (bağımlılıksız)
   ========================================================================== */
(function () {
  "use strict";

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ── yıl ─────────────────────────────────────────────── */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ── üst menü: kaydırınca zemin ──────────────────────── */
  var header = $("#site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 8);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ── mobil menü ──────────────────────────────────────── */
  var nav = $("#site-nav");
  var toggle = $("#nav-toggle");
  if (nav && toggle) {
    var setNav = function (open) {
      nav.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
    };
    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      setNav(!nav.classList.contains("open"));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false);
    });
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("open") && !nav.contains(e.target) && e.target !== toggle) setNav(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setNav(false);
    });
  }

  /* ── kaydırınca yumuşak görünme ──────────────────────── */
  var reveals = $$("[data-reveal]");
  if (reveals.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add("is-visible"); });
    }
  }

  /* ── ekran görüntüsü ışık kutusu ─────────────────────── */
  var shots = $$("#gallery .shot");
  var lb = $("#lightbox");
  var lbImg = $("#lb-img");
  var lbCap = $("#lb-cap");
  var lbClose = $("#lb-close");
  var lbPrev = $("#lb-prev");
  var lbNext = $("#lb-next");
  var current = -1;
  var lastFocus = null;

  if (shots.length && lb && lbImg) {
    var show = function (index) {
      if (index < 0) index = shots.length - 1;
      if (index >= shots.length) index = 0;
      current = index;
      var btn = shots[index];
      var img = $("img", btn);
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || "";
      lbCap.textContent = btn.getAttribute("data-caption") || img.alt || "";
    };

    var openLb = function (index, source) {
      lastFocus = source || document.activeElement;
      show(index);
      lb.hidden = false;
      document.body.style.overflow = "hidden";
      if (lbClose) lbClose.focus();
    };

    var closeLb = function () {
      lb.hidden = true;
      document.body.style.overflow = "";
      lbImg.src = "";
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
      lastFocus = null;
      current = -1;
    };

    shots.forEach(function (btn, index) {
      btn.addEventListener("click", function () { openLb(index, btn); });
    });

    if (lbClose) lbClose.addEventListener("click", closeLb);
    if (lbPrev) lbPrev.addEventListener("click", function () { show(current - 1); });
    if (lbNext) lbNext.addEventListener("click", function () { show(current + 1); });

    lb.addEventListener("click", function (e) {
      if (e.target === lb) closeLb();
    });

    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") closeLb();
      else if (e.key === "ArrowLeft") show(current - 1);
      else if (e.key === "ArrowRight") show(current + 1);
      else if (e.key === "Tab") {
        /* odak tuzağı: ışık kutusu içindeki düğmeler arasında döngü */
        var focusables = [lbClose, lbPrev, lbNext].filter(Boolean);
        var idx = focusables.indexOf(document.activeElement);
        e.preventDefault();
        var next = e.shiftKey ? idx - 1 : idx + 1;
        if (next < 0) next = focusables.length - 1;
        if (next >= focusables.length) next = 0;
        focusables[next].focus();
      }
    });
  }

  /* ── SHA-256 kopyala ─────────────────────────────────── */
  var copyBtn = $("#copy-sha");
  var shaEl = $("#iso-sha");
  if (copyBtn && shaEl) {
    var resetTimer = null;
    copyBtn.addEventListener("click", function () {
      var text = (shaEl.textContent || "").trim();
      if (!/^[0-9a-f]{64}$/i.test(text)) {
        copyBtn.title = "ISO derlendiğinde kullanılabilir";
        return;
      }
      var done = function () {
        copyBtn.classList.add("copied");
        copyBtn.title = "Kopyalandı";
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          copyBtn.classList.remove("copied");
          copyBtn.title = "Kopyala";
        }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text, done); });
      } else {
        fallbackCopy(text, done);
      }
    });
  }

  function fallbackCopy(text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (err) { /* yok say */ }
    document.body.removeChild(ta);
    done();
  }
})();
