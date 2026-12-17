/* Dungeon Physics — interactive virtual friction experiment (OGE task 23921). */
(function () {
  "use strict";

  var MODEL = {
    P: 4.0,
    F: 1.0,
    MU: 0.25,
    D_P: 0.1,
    D_F: 0.02,
    D_MU: 0.01,
    DY2_PX_PER_N: 36,
    DY1_PX_PER_N: 75,
    SLIDE_DIST: 230
  };

  var state = {
    step: "weigh",
    busy: false,
    p: null,
    f: null,
    mu: null,
    animToken: 0
  };

  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function fmt(value, digits) {
    return value.toFixed(digits).replace(".", ",");
  }

  function setDyn2(value) {
    var ptr = $("dyn2-pointer");
    if (ptr) ptr.setAttribute("transform", "translate(0," + (-value * MODEL.DY2_PX_PER_N).toFixed(2) + ")");
  }

  function setDyn1(value) {
    var ptr = $("dyn1-pointer");
    if (ptr) ptr.setAttribute("transform", "translate(" + (value * MODEL.DY1_PX_PER_N).toFixed(2) + ",0)");
  }

  function setRig(offset) {
    var rig = $("slide-rig");
    if (rig) rig.setAttribute("transform", "translate(" + offset.toFixed(1) + ",0)");
  }

  function updateModeUI() {
    var weigh = state.step === "weigh";
    var weighScene = $("scene-weigh");
    var slideScene = $("scene-slide");
    if (weighScene) weighScene.classList.toggle("is-hidden", !weigh);
    if (slideScene) slideScene.classList.toggle("is-hidden", weigh);

    var tabs = document.querySelectorAll(".lab-tab");
    tabs.forEach(function (tab) {
      var active = tab.getAttribute("data-step") === state.step;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });

    var badge = $("lab-step-badge");
    if (badge) badge.textContent = weigh ? "Шаг 1 из 2 · Взвешивание" : "Шаг 2 из 2 · Скольжение";

    var caption = $("scene-caption");
    if (caption) {
      caption.textContent = weigh
        ? "Расположите брусок с грузами на динамометре №2 и измерьте вес P — сила тяжести покажет стрелку прибора."
        : "Тяните брусок динамометром №1 равномерно вдоль поверхности А — при постоянной скорости сила тяги равна силе трения.";
    }

    var run = $("run-step");
    if (run) {
      if (weigh) {
        run.disabled = false;
        run.textContent = state.p !== null ? "→ К измерению трения" : "▶ Измерить вес P";
      } else {
        run.disabled = state.f !== null;
        run.textContent = state.f !== null ? "✓ Опыт завершён" : "▶ Измерить силу F";
      }
    }
  }

  function setStatus(text) {
    var el = $("lab-status");
    if (el) el.textContent = text;
  }

  function renderReadouts() {
    $("out-p").textContent = state.p === null ? "—" : fmt(state.p, 1) + " Н";
    $("out-f").textContent = state.f === null ? "—" : fmt(state.f, 2) + " Н";
    $("out-mu").textContent = state.mu === null ? "—" : fmt(state.mu, 2);
    var muErr = $("out-mu-err");
    if (muErr) muErr.textContent = state.mu === null ? "μ = Fтяги / P" : "Δμ ≈ ±" + fmt(MODEL.D_MU, 2);

    $("journal-p").textContent = state.p === null ? "—" : "(" + fmt(state.p, 1) + " ± " + fmt(MODEL.D_P, 1) + ") Н";
    $("journal-f").textContent = state.f === null ? "—" : "(" + fmt(state.f, 2) + " ± " + fmt(MODEL.D_F, 2) + ") Н";
    $("journal-mu").textContent = state.mu === null ? "—" : fmt(state.mu, 2) + " ± " + fmt(MODEL.D_MU, 2);
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function animate(duration, onFrame, onDone) {
    var token = ++state.animToken;
    if (reduceMotion) {
      onFrame(1);
      onDone();
      return;
    }
    var start = performance.now();
    function frame(now) {
      if (token !== state.animToken) return;
      var t = Math.min(1, (now - start) / duration);
      onFrame(t);
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        onDone();
      }
    }
    requestAnimationFrame(frame);
  }

  function measureWeight() {
    if (state.busy || state.p !== null) return;
    state.busy = true;
    var run = $("run-step");
    if (run) run.disabled = true;
    setStatus("Измеряем вес бруска с грузами динамометром №2…");
    animate(1500, function (t) {
      var eased = easeOutCubic(t);
      var settle = Math.sin(t * 24) * 0.07 * (1 - t);
      var value = Math.max(0, Math.min(5, MODEL.P * eased + settle));
      setDyn2(value);
      $("out-p").textContent = fmt(value, 1) + " Н";
    }, function () {
      setDyn2(MODEL.P);
      state.p = MODEL.P;
      state.busy = false;
      renderReadouts();
      setStatus("Вес P = " + fmt(MODEL.P, 1) + " Н (динамометр №2). Нажмите «К измерению трения».");
      updateModeUI();
    });
  }

  function measureFriction() {
    if (state.busy || state.f !== null) return;
    state.busy = true;
    var run = $("run-step");
    if (run) run.disabled = true;
    setStatus("Брусок движется равномерно по поверхности А…");
    animate(4200, function (t) {
      var offset = MODEL.SLIDE_DIST * t;
      setRig(offset);
      var jitter = Math.sin(t * 42) * 0.006;
      var value = Math.max(0, MODEL.F * Math.min(1, t * 6) + jitter * (t > 0.08 ? 1 : 0));
      setDyn1(value);
      $("out-f").textContent = fmt(value, 2) + " Н";
    }, function () {
      setRig(MODEL.SLIDE_DIST);
      setDyn1(MODEL.F);
      state.f = MODEL.F;
      state.mu = MODEL.MU;
      state.busy = false;
      renderReadouts();
      setStatus("Сила тяги F = " + fmt(MODEL.F, 2) + " Н. μ = " + fmt(MODEL.MU, 2) + ". Опыт завершён — смотрите решение ниже.");
      updateModeUI();
      var status = $("lab-status");
      if (status) status.classList.add("is-done");
    });
  }

  function runCurrentStep() {
    if (state.step === "weigh") {
      if (state.p !== null) {
        selectStep("slide");
        return;
      }
      measureWeight();
    } else {
      measureFriction();
    }
  }

  function resetLab() {
    state.animToken++;
    state.busy = false;
    state.p = null;
    state.f = null;
    state.mu = null;
    state.step = "weigh";
    setDyn2(0);
    setDyn1(0);
    setRig(0);
    var status = $("lab-status");
    if (status) status.classList.remove("is-done");
    renderReadouts();
    updateModeUI();
    setStatus("Шаг 1: измерьте вес бруска с грузами.");
  }

  function selectStep(step) {
    if (state.busy) return;
    state.step = step;
    updateModeUI();
    if (step === "weigh") {
      setStatus(state.p === null ? "Шаг 1: измерьте вес бруска с грузами." : "Вес уже измерен: " + fmt(state.p, 1) + " Н.");
    } else {
      setStatus(
        state.p === null
          ? "Шаг 2: сначала измерьте вес на шаге 1, затем силу трения."
          : state.f === null
            ? "Шаг 2: нажмите «Измерить силу F» — брусок будет двигаться равномерно."
            : "Сила трения измерена: " + fmt(state.f, 2) + " Н. μ = " + fmt(state.mu, 2) + "."
      );
    }
  }

  function init() {
    if (!$("exp-scene")) return;
    var tabs = document.querySelectorAll(".lab-tab");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        selectStep(tab.getAttribute("data-step"));
      });
    });
    var run = $("run-step");
    if (run) run.addEventListener("click", runCurrentStep);
    var reset = $("reset-lab");
    if (reset) reset.addEventListener("click", resetLab);

    resetLab();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
