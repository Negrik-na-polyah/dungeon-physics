/* Dungeon Physics — virtual labs catalog. */
(function () {
  "use strict";

  var state = { labs: [], q: "", exam: "all", topic: "all" };

  function $(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function tokenMatches(token, hay) {
    if (hay.indexOf(token) !== -1) return true;
    if (token.length >= 4 && hay.indexOf(token.slice(0, token.length - 2)) !== -1) return true;
    return false;
  }

  function filtered() {
    var q = state.q.trim().toLowerCase().replace(/ё/g, "е");
    var tokens = q ? q.split(/\s+/) : [];
    return state.labs.filter(function (lab) {
      if (state.exam !== "all" && lab.exam !== state.exam) return false;
      if (state.topic !== "all" && lab.topic !== state.topic) return false;
      if (!tokens.length) return true;
      var hay = [lab.title, lab.summary, lab.topic, lab.exam, lab.fipi_task, lab.condition_md, (lab.equipment || []).join(" ")]
        .join(" ").toLowerCase().replace(/ё/g, "е");
      return tokens.every(function (t) { return tokenMatches(t, hay); });
    });
  }

  function cardHTML(lab, idx) {
    var num = lab.fipi_task ? lab.fipi_task.replace(/^Тип\s*\d+\s*/, "") : "№" + lab.task_number;
    var scenes = {
      friction: ["rail", "block", "dyn"],
      "electric-work": ["source", "switch", "meter"],
      density: ["balance", "cylinder", "menzurka"],
      archimedes: ["vessel", "cylinder", "dyn"]
    };
    var icons = (scenes[lab.id] || ["block"]).map(function (name) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="assets/icons-lab.svg?v=20261221b#lab-' + name + '"></use></svg>';
    }).join("");
    return (
      '<a class="hall-door" href="' + (lab.id === "friction" ? "lab-friction.html" : "lab.html?id=" + encodeURIComponent(lab.id)) + '">' +
        '<span class="hall-door__arch">' +
          '<span class="hall-door__scene" aria-hidden="true">' + icons + '</span>' +
          '<span class="hall-door__num">Зал ' + (idx + 1) + '</span>' +
        '</span>' +
        '<span class="hall-door__title">' + esc(lab.title) + '</span>' +
        '<span class="hall-door__meta">' + esc(lab.exam) + ' · ' + esc(num) + ' · ' + esc(lab.topic) + '</span>' +
        '<span class="hall-door__go">Открыть →</span>' +
      '</a>'
    );
  }

  function render() {
    var list = filtered();
    var cards = $("cards");
    var count = $("result-count");
    if (count) count.textContent = "Показано " + list.length + " из " + state.labs.length;
    if (!cards) return;
    if (!list.length) {
      cards.innerHTML =
        '<div class="empty"><h3>Ничего не найдено</h3>' +
        '<p>' + (state.exam === "ЕГЭ" ? "Виртуальные опыты для ЕГЭ №21 ещё готовятся. Выберите ОГЭ №17 или сбросьте фильтры." : "Попробуйте изменить запрос или сбросить фильтры.") + '</p>' +
        '<button class="btn" type="button" id="empty-reset">Сбросить фильтры</button></div>';
      var btn = $("empty-reset");
      if (btn) btn.addEventListener("click", function () {
        state.q = ""; state.exam = "all"; state.topic = "all";
        syncUI(); render();
      });
      return;
    }
    cards.innerHTML = list.map(function (lab) { return cardHTML(lab, state.labs.indexOf(lab)); }).join("");
  }

  function syncUI() {
    var input = $("search-input");
    if (input && input.value !== state.q) input.value = state.q;
    var box = $("search-box");
    if (box) box.classList.toggle("has-value", !!state.q);
    document.querySelectorAll("#exam-filter button").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-exam") === state.exam);
    });
    var sel = $("topic-select");
    if (sel) sel.value = state.topic;
    writeURL();
  }

  function syncFromURL() {
    var p = new URLSearchParams(window.location.search);
    state.q = p.get("q") || "";
    state.exam = p.get("exam") || "all";
    if (state.exam !== "ОГЭ" && state.exam !== "ЕГЭ") state.exam = "all";
    state.topic = p.get("topic") || "all";
  }

  function writeURL() {
    var p = new URLSearchParams();
    if (state.q) p.set("q", state.q);
    if (state.exam !== "all") p.set("exam", state.exam);
    if (state.topic !== "all") p.set("topic", state.topic);
    var qs = p.toString();
    var url = window.location.pathname + (qs ? "?" + qs : "") + (window.location.hash || "");
    try { history.replaceState(null, "", url); } catch (e) {}
  }

  function initTopicSelect() {
    var sel = $("topic-select");
    if (!sel) return;
    var topics = [];
    state.labs.forEach(function (l) { if (l.topic && topics.indexOf(l.topic) === -1) topics.push(l.topic); });
    topics.sort(function (a, b) { return a.localeCompare(b, "ru"); });
    sel.innerHTML = '<option value="all">Все темы</option>' +
      topics.map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join("");
    if (topics.indexOf(state.topic) === -1) state.topic = "all";
    sel.value = state.topic;
    sel.addEventListener("change", function () {
      state.topic = sel.value;
      render();
    });
  }

  function init() {
    var input = $("search-input");
    var clear = $("search-clear");
    var box = $("search-box");
    syncFromURL();

    fetch("data/labs.json", { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (data) {
        state.labs = data.labs || [];
        initTopicSelect();
        syncUI();
        render();
      })
      .catch(function (err) {
        var cards = $("cards");
        if (cards) cards.innerHTML = '<div class="empty"><h3>Не удалось загрузить базу опытов</h3><p>' + esc(err.message) + '</p></div>';
        var count = $("result-count");
        if (count) count.textContent = "Ошибка загрузки";
      });

    if (input) {
      input.addEventListener("input", function () {
        state.q = input.value;
        if (box) box.classList.toggle("has-value", !!state.q);
        render();
        writeURL();
      });
    }
    if (clear) {
      clear.addEventListener("click", function () {
        state.q = "";
        if (input) { input.value = ""; input.focus(); }
        if (box) box.classList.remove("has-value");
        render(); writeURL();
      });
    }
    document.querySelectorAll("#exam-filter button").forEach(function (b) {
      b.addEventListener("click", function () {
        state.exam = b.getAttribute("data-exam");
        syncUI(); render();
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
