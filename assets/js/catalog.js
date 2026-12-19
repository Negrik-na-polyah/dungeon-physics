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

  function renderExamCards() {
    var grid = $("exam-grid");
    if (!grid) return;
    var oge = state.labs.filter(function (l) { return l.exam === "ОГЭ"; }).length;
    var ege = state.labs.filter(function (l) { return l.exam === "ЕГЭ"; }).length;
    grid.innerHTML =
      '<button class="exam-card' + (state.exam === "ОГЭ" ? " is-active" : "") + '" type="button" data-exam="ОГЭ">' +
        '<span class="exam-card__icon" aria-hidden="true"><svg viewBox="0 0 16 16" shape-rendering="crispEdges"><use href="assets/icons.svg?v=20261220b#icon-oge"></use></svg></span>' +
        '<span class="exam-card__body">' +
          '<span class="exam-card__eyebrow">ОГЭ · задание №17</span>' +
          '<span class="exam-card__title">Экспериментальные задачи</span>' +
          '<span class="exam-card__text">Каталог виртуальных опытов ОГЭ №17: собери установку, проведи измерения и получи ответ.</span>' +
        '</span>' +
        '<span class="exam-card__meta"><span class="exam-card__count">' + oge + ' ' + plural(oge, "опыт", "опыта", "опытов") + '</span><span class="exam-card__go">Смотреть задания →</span></span>' +
      '</button>' +
      '<button class="exam-card' + (state.exam === "ЕГЭ" ? " is-active" : "") + '" type="button" data-exam="ЕГЭ">' +
        '<span class="exam-card__icon" aria-hidden="true"><svg viewBox="0 0 16 16" shape-rendering="crispEdges"><use href="assets/icons.svg?v=20261220b#icon-ege"></use></svg></span>' +
        '<span class="exam-card__body">' +
          '<span class="exam-card__eyebrow">ЕГЭ · задание №21</span>' +
          '<span class="exam-card__title">Экспериментальные задачи</span>' +
          '<span class="exam-card__text">Виртуальные опыты ЕГЭ №21 готовятся. Пока доступны задания ОГЭ №17.</span>' +
        '</span>' +
        '<span class="exam-card__meta"><span class="exam-card__count">' + ege + ' ' + plural(ege, "опыт", "опыта", "опытов") + '</span><span class="exam-card__go">Скоро →</span></span>' +
      '</button>';
    grid.querySelectorAll(".exam-card").forEach(function (card) {
      card.addEventListener("click", function () {
        var exam = card.getAttribute("data-exam");
        state.exam = state.exam === exam ? "all" : exam;
        syncUI();
        render();
      });
    });
  }

  function plural(n, one, few, many) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
    return many;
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

  function cardHTML(lab) {
    var examClass = lab.exam === "ЕГЭ" ? "badge--ege" : "badge--oge";
    var num = lab.fipi_task ? lab.fipi_task.replace(/^Тип\s*\d+\s*/, "") : "№" + lab.task_number;
    var iconId = {
      friction: "mechanics",
      electric: "electricity",
      density: "density",
      archimedes: "archimedes"
    }[lab.lab_type] || "mechanics";
    return (
      '<a class="card" href="' + (lab.id === "friction" ? "lab-friction.html" : "lab.html?id=" + encodeURIComponent(lab.id)) + '">' +
        '<div class="card__top">' +
          '<span class="badge ' + examClass + '">' + esc(lab.exam) + '</span>' +
          '<span class="badge badge--num">' + esc(num) + '</span>' +
          '<span class="badge badge--topic">' + esc(lab.topic) + '</span>' +
          '<span class="badge badge--ready">Виртуальный опыт</span>' +
        '</div>' +
        '<h3 class="card__title">' +
          '<svg class="card__icon" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">' +
            '<use href="assets/icons.svg?v=20261220b#icon-' + iconId + '"></use>' +
          '</svg><span>' + esc(lab.title) + '</span></h3>' +
        '<p class="card__summary">' + esc(lab.summary) + '</p>' +
        '<div class="card__foot">' +
          '<span>Собрать установку →</span>' +
          '<span class="card__seal" aria-hidden="true"><span class="card__seal-arrow">→</span></span>' +
        '</div>' +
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
    cards.innerHTML = list.map(cardHTML).join("");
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
    renderExamCards();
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
