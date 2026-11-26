(function () {
  "use strict";
  var NUM = "5548988498805";
  var root = document.documentElement;
  root.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var M = window.Motion || {};
  var animate = M.animate, scroll = M.scroll, spring = M.spring;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var EASE = [0.22, 1, 0.36, 1];

  // ---- abertura: portão (a classe gate-on vem do script no <head>) ----
  var GATE = root.classList.contains("gate-on") ? 1.35 : 0; // segundos a somar nas entradas do hero
  if (GATE) {
    var gateEl = document.querySelector(".gate"), done = false;
    var openGate = function () {
      if (done) return; done = true;
      root.classList.remove("gate-on");
      try { sessionStorage.setItem("er-portao", "1"); } catch (e) {}
    };
    // toque, clique ou tecla pulam a abertura; ela some sozinha em 2,5 s
    if (gateEl) gateEl.addEventListener("click", openGate);
    window.addEventListener("keydown", openGate, { once: true });
    setTimeout(openGate, 2500);
  }

  // logo oficial: se o arquivo faltar, fica o nome em texto
  var logo = $(".brand__logo");
  function logoOk(ok) { root.classList.add(ok ? "has-logo" : "no-logo"); }
  if (logo) {
    if (logo.complete) logoOk(logo.naturalWidth > 0);
    else { logo.addEventListener("load", function () { logoOk(true); }); logo.addEventListener("error", function () { logoOk(false); }); }
  }

  // WhatsApp com mensagem pronta
  $$("[data-wa]").forEach(function (a) {
    a.href = "https://wa.me/" + NUM + "?text=" + encodeURIComponent(a.getAttribute("data-wa"));
    a.target = "_blank"; a.rel = "noopener";
  });

  // header ganha fundo depois do hero
  var top = $(".top");
  var onScroll = function () { top.classList.toggle("solid", window.scrollY > window.innerHeight * 0.6); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // barra fixa (celular): some no hero e no contato
  var sticky = $(".sticky-cta");
  if (sticky && "IntersectionObserver" in window) {
    var vis = {};
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { vis[e.target.id] = e.isIntersecting; });
      sticky.classList.toggle("off", !!(vis.inicio || vis.contato));
    }, { threshold: 0.01, rootMargin: "-25% 0px -25% 0px" });
    ["inicio", "contato"].forEach(function (id) { var el = document.getElementById(id); if (el) so.observe(el); });
  }

  if (reduce || !animate) {
    $$(".reveal").forEach(function (e) { e.style.opacity = 1; e.style.transform = "none"; });
    $$(".curtain img").forEach(function (e) { e.style.clipPath = "none"; });
    $$(".ph").forEach(function (e) { e.classList.add("in"); });
    return;
  }

  // ---- entrada do hero ----
  var sp = function (s, d) { return spring ? { type: spring, stiffness: s, damping: d } : { duration: 0.9, ease: EASE }; };
  $$(".ln__i").forEach(function (el, i) {
    el.style.transform = "translateY(108%)";
    animate(el, { transform: ["translateY(108%)", "translateY(0%)"] }, Object.assign({ delay: GATE + 0.25 + i * 0.12 }, sp(80, 17)));
  });
  [".hero__logo", ".hero .eyebrow", ".hero__lead", ".hero__cta", ".hero__tag"].forEach(function (s, i) {
    var el = $(s); if (!el) return;
    el.style.opacity = 0;
    animate(el, { opacity: [0, 1], transform: ["translateY(16px)", "translateY(0px)"] }, { delay: GATE + (s === ".hero__logo" ? 0.05 : 0.55) + i * 0.08, duration: 0.9, ease: EASE });
  });
  var heroImg = $(".hero__bg");
  if (heroImg) {
    animate(heroImg, { transform: ["scale(1.08)", "scale(1)"] }, { duration: 2.4, ease: EASE });
    scroll(function (p) { heroImg.style.translate = "0 " + (p * 14).toFixed(2) + "%"; }, { target: $(".hero"), offset: ["start start", "end start"] });
  }

  // ---- revelações ----
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        // revelação por classe + transição CSS: começa no mesmo quadro em que o elemento entra.
        // (a máscara fica na foto, não na figura: o observador não enxerga elemento recortado por inteiro)
        var el = en.target; io.unobserve(el);
        el.classList.add("in");
      });
    }, { threshold: 0.12 });
    $$(".reveal,.curtain").forEach(function (e) { io.observe(e); });
  }

  // ---- a linha de pesca ----
  // a linha desce do topo conforme a página avança; a boia acompanha a ponta
  // e dá uma "fisgada" (mergulho com mola) ao entrar em cada seção.
  var line = $(".line__s"), float = $(".float");
  var target = 0, shown = 0, raf = 0;
  function draw() {
    shown += (target - shown) * 0.12;
    if (Math.abs(target - shown) < 0.0005) shown = target;
    var y = 8 + shown * 78; // % da altura da janela
    line.setAttribute("y2", y.toFixed(2));
    float.style.top = "calc(" + y.toFixed(2) + "vh - 4px)";
    raf = shown === target ? 0 : requestAnimationFrame(draw);
  }
  if (line && float && scroll) {
    float.style.transform = "none";
    scroll(function (p) { target = clamp(p, 0, 1); if (!raf) raf = requestAnimationFrame(draw); });
    draw();
    var bite = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        animate(float, { transform: ["translateY(0px)", "translateY(12px)", "translateY(0px)"] }, { duration: 0.9, ease: [0.34, 1.56, 0.64, 1] });
      });
    }, { threshold: 0.35 });
    $$(".sec").forEach(function (s) { bite.observe(s); });
  }

  // ---- botões: press e magnetic (só ponteiro fino) ----
  $$(".btn, .sticky-cta").forEach(function (b) {
    b.addEventListener("pointerdown", function () { animate(b, { scale: 0.96 }, { duration: 0.12 }); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) {
      b.addEventListener(ev, function () { animate(b, { scale: 1, x: 0, y: 0 }, sp(300, 18)); });
    });
    if (fine && b.classList.contains("btn--lg")) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        animate(b, { x: (e.clientX - (r.left + r.width / 2)) * 0.18, y: (e.clientY - (r.top + r.height / 2)) * 0.28 }, { duration: 0.2 });
      });
    }
  });
})();
