/* Dungeon Physics — visual effects: parallax, torch sparks, scroll reveal. */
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

  /* Torch sparks: at most 26 pixel particles, paused while the tab is hidden. */
  function initTorchSparks(canvas) {
    if (!canvas || typeof canvas.getContext !== "function") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 106;
    const H = 106;
    const MAX_PARTICLES = 26;
    const COLORS = ["#f6d58a", "#f2b34c", "#f08a3c", "#c94a1a"];
    const particles = [];
    let rafId = 0;
    let running = false;
    let last = 0;
    let spawnAcc = 0;

    function setupCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawn() {
      particles.push({
        x: 53 + (Math.random() - 0.5) * 12,
        y: 50 + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 16,
        vy: -(16 + Math.random() * 26),
        age: 0,
        life: 0.55 + Math.random() * 0.75,
        size: Math.random() < 0.4 ? 3 : 2,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    }

    function frame(ts) {
      rafId = 0;
      if (!running) return;
      const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0.016);
      last = ts;

      spawnAcc += dt * 12;
      while (spawnAcc >= 1) {
        spawnAcc -= 1;
        if (particles.length < MAX_PARTICLES) spawn();
      }

      ctx.clearRect(0, 0, W, H);
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.age += dt;
        if (p.age >= p.life) {
          particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 1 - dt * 0.8;
        const k = p.age / p.life;
        ctx.globalAlpha = Math.max(0, 1 - k) * 0.9;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;
      if (running) rafId = requestAnimationFrame(frame);
    }

    function start() {
      if (running || prefersReduced() || document.hidden) return;
      running = true;
      last = 0;
      spawnAcc = 0;
      rafId = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      particles.length = 0;
      ctx.clearRect(0, 0, W, H);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else start();
    });
    window.addEventListener("resize", setupCanvas);
    if (reduceQuery && reduceQuery.addEventListener) {
      reduceQuery.addEventListener("change", function () {
        if (prefersReduced()) stop();
        else start();
      });
    }

    setupCanvas();
    start();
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
    initTorchSparks(document.querySelector(".torch__sparks"));
    initReveal();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
