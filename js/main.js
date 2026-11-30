/* Nava Aesthetics — site interactions */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // Year
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Promo bar: hides after its end time or when dismissed
  var promo = $("[data-promo]");
  if (promo) {
    var ends = Date.parse(promo.getAttribute("data-ends"));
    var dismissed = false;
    try { dismissed = sessionStorage.getItem("nava-promo") === "1"; } catch (e) {}
    if ((ends && Date.now() > ends) || dismissed) promo.remove();
    else $("[data-promo-close]", promo).addEventListener("click", function () {
      promo.remove();
      try { sessionStorage.setItem("nava-promo", "1"); } catch (e) {}
    });
  }

  // Sticky header border
  var header = $(".header");
  var onScroll = function () { header && header.classList.toggle("scrolled", window.scrollY > 10); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Mobile menu
  var toggle = $(".menu-toggle");
  if (toggle) {
    var setTop = function () {
      document.documentElement.style.setProperty("--menu-top", Math.max(0, header.getBoundingClientRect().bottom) + "px");
    };
    window.addEventListener("resize", function () { if (document.body.classList.contains("menu-open")) setTop(); });
    toggle.addEventListener("click", function () {
      setTop();
      var open = document.body.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", open);
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    $$(".nav-links a").forEach(function (a) {
      a.addEventListener("click", function () { document.body.classList.remove("menu-open"); toggle.setAttribute("aria-expanded", "false"); });
    });
  }

  // Reveal on scroll
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    $$(".reveal").forEach(function (el) { io.observe(el); });

    // Autoplay reels only while visible
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
      });
    }, { threshold: 0.35 });
    $$("video[data-autoplay]").forEach(function (v) { vio.observe(v); });
  } else {
    $$(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  // Today's hours
  var today = new Date().getDay();
  $$("[data-hours] li").forEach(function (li) { if (+li.getAttribute("data-day") === today) li.classList.add("today"); });

  // Category filters (services + portfolio)
  var filterBtns = $$(".filter");
  function applyFilter(cat, scroll) {
    filterBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-filter") === cat); });
    $$("[data-block]").forEach(function (b) { b.hidden = cat !== "all" && b.getAttribute("data-block") !== cat; });
    $$(".g-item").forEach(function (g) { g.classList.toggle("is-hidden", cat !== "all" && g.getAttribute("data-cat") !== cat); });
    if (scroll) { var f = $(".filters"); f && window.scrollTo({ top: f.getBoundingClientRect().top + window.scrollY - 90, behavior: "smooth" }); }
  }
  filterBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      var cat = b.getAttribute("data-filter");
      applyFilter(cat, true);
      if (history.replaceState) history.replaceState(null, "", cat === "all" ? location.pathname : "#" + cat);
    });
  });
  if (filterBtns.length && location.hash) {
    var h = location.hash.slice(1);
    if (filterBtns.some(function (b) { return b.getAttribute("data-filter") === h; })) applyFilter(h, false);
  }

  // Read more on long descriptions
  $$(".read-more").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var d = btn.previousElementSibling;
      var open = d.classList.toggle("clamp") === false;
      btn.textContent = open ? "Show less" : "Read more";
      btn.setAttribute("aria-expanded", open);
    });
  });

  // Lightbox
  var lb = $("[data-lightbox]");
  if (lb) {
    var img = $("img", lb), cap = $("p", lb), list = [], idx = 0, last;
    var show = function (i) {
      idx = (i + list.length) % list.length;
      var b = list[idx];
      img.src = b.getAttribute("data-full");
      img.alt = $("img", b).alt;
      cap.textContent = b.parentElement.querySelector("figcaption").textContent;
    };
    $$(".g-item button").forEach(function (b) {
      b.addEventListener("click", function () {
        list = $$(".g-item:not(.is-hidden) button");
        last = b; show(list.indexOf(b)); lb.classList.add("open"); $(".lb-close", lb).focus();
      });
    });
    var close = function () { lb.classList.remove("open"); last && last.focus(); };
    $(".lb-close", lb).addEventListener("click", close);
    $(".lb-prev", lb).addEventListener("click", function () { show(idx - 1); });
    $(".lb-next", lb).addEventListener("click", function () { show(idx + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
  }

  // Contact form → /api/contact (Vercel function). Falls back to a pre-filled text message.
  var form = $("[data-contact-form]");
  if (form) {
    var status = $(".form-status", form);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      ["name", "email", "message"].forEach(function (n) {
        var f = form.elements[n];
        var bad = !f.value.trim() || (n === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value));
        f.setAttribute("aria-invalid", bad); if (bad) ok = false;
      });
      if (!ok) { status.className = "form-status err"; status.textContent = "Please add your name, a valid email and a message."; return; }
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = String(v).trim(); });
      var btn = $("button[type=submit]", form);
      btn.disabled = true; btn.textContent = "Sending…";
      fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function () {
          form.reset();
          status.className = "form-status ok";
          status.textContent = "Thank you! Your message was sent. We'll be in touch soon.";
        })
        .catch(function () {
          var body = "Hi Linessa, this is " + data.name + ". " + (data.service ? "Question about " + data.service + ": " : "") + data.message;
          status.className = "form-status err";
          status.innerHTML = 'We couldn\'t send your message right now. Please <a href="sms:+17756003994?&body=' +
            encodeURIComponent(body) + '">text us</a> or call <a href="tel:+17756003994">(775) 600-3994</a>.';
        })
        .then(function () { btn.disabled = false; btn.textContent = "Send Message"; });
    });
  }
})();
