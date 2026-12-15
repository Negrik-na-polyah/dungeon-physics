/* Dungeon Physics — ambient effects: hero parallax and scroll reveal. */
(function () {
  "use strict";

  const reduceQuery =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

  function prefersReduced() {
    return !!(reduceQuery && reduceQuery.matches);
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  /* Background parallax: offset is capped at 20 px per layer. */
  function initParallax() {
    const layers = Array.from(document.querySelectorAll("[data-parallax]"));
    if (!layers.length) return;
    const hero = layers[0].closest(".hero") || document.body;
    const finePointer =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;

    function reset() {
      layers.forEach(function (layer) {
        layer.style.transform = "translate3d(0,0,0)";
      });
      curX = 0;
      curY = 0;
      targetX = 0;
      targetY = 0;
    }

    function step() {
      rafId = 0;
      if (prefersReduced()) {
        reset();
        return;
      }
      curX += (targetX - curX) * 0.14;
      curY += (targetY - curY) * 0.14;
      layers.forEach(function (layer) {
        const depth = parseFloat(layer.dataset.depth) || 0.5;
        const x = clamp(curX * depth * 20, -20, 20);
        const y = clamp(curY * depth * 20, -20, 20);
        layer.style.transform =
          "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0)";
      });
      if (Math.abs(targetX - curX) > 0.002 || Math.abs(targetY - curY) > 0.002) {
        schedule();
      }
    }

    function schedule() {
      if (!rafId) rafId = requestAnimationFrame(step);
    }

    function onPointer(event) {
      if (!finePointer || prefersReduced()) return;
      const rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      targetY = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      schedule();
    }

    function onScroll() {
      if (finePointer || prefersReduced()) return;
      targetX = 0;
      targetY = clamp(window.scrollY / Math.max(window.innerHeight, 1) - 0.5, -1, 1);
      schedule();
    }

    hero.addEventListener("pointermove", onPointer, { passive: true });
    hero.addEventListener(
      "pointerleave",
      function () {
        targetX = 0;
        targetY = 0;
        schedule();
      },
      { passive: true }
    );
    window.addEventListener("scroll", onScroll, { passive: true });
    if (reduceQuery && reduceQuery.addEventListener) {
      reduceQuery.addEventListener("change", function () {
        if (prefersReduced()) reset();
      });
    }
    reset();
  }

  /* Cards fade in once when they enter the viewport (IntersectionObserver). */
  function initReveal() {
    const seen = new Set();
    const hasObserver = "IntersectionObserver" in window;
    const observer = hasObserver
      ? new IntersectionObserver(
          function (entries, obs) {
            entries.forEach(function (entry) {
              if (!entry.isIntersecting) return;
              const el = entry.target;
              if (el.dataset.id) seen.add(el.dataset.id);
              el.classList.add("is-visible");
              obs.unobserve(el);
            });
          },
          { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
        )
      : null;

    function revealAllNow() {
      document.querySelectorAll(".reveal").forEach(function (el) {
        if (el.dataset.id) seen.add(el.dataset.id);
        el.classList.add("is-visible");
      });
    }

    function observe(root) {
      const scope = root || document;
      const items = scope.querySelectorAll(".reveal:not(.is-visible)");
      items.forEach(function (el) {
        if (!observer || prefersReduced()) {
          if (el.dataset.id) seen.add(el.dataset.id);
          el.classList.add("is-visible");
          return;
        }
        if (el.dataset.id && seen.has(el.dataset.id)) {
          el.classList.add("is-visible");
          return;
        }
        observer.observe(el);
      });
    }

    document.addEventListener("dp:cards-rendered", function (event) {
      observe(event.detail && event.detail.root ? event.detail.root : document);
    });
    if (reduceQuery && reduceQuery.addEventListener) {
      reduceQuery.addEventListener("change", function () {
        if (prefersReduced()) revealAllNow();
      });
    }
    let ticking = false;
    window.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          ticking = false;
          document.querySelectorAll(".reveal:not(.is-visible)").forEach(function (el) {
            if (el.getBoundingClientRect().bottom < 0) {
              if (el.dataset.id) seen.add(el.dataset.id);
              el.classList.add("is-visible");
              if (observer) observer.unobserve(el);
            }
          });
        });
      },
      { passive: true }
    );
    observe(document);
  }

  function init() {
    initParallax();
    initReveal();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
