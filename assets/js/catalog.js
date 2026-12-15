/* Dungeon Physics — experiment catalog: filters and search. */
(function () {
  "use strict";

  const DP = window.DP;
  const state = { q: "", exam: "all", topic: "all" };
  let experiments = [];

  const els = {
    cards: document.getElementById("cards"),
    count: document.getElementById("result-count"),
    search: document.getElementById("search-input"),
    searchBox: document.getElementById("search-box"),
    clear: document.getElementById("search-clear"),
    examFilter: document.getElementById("exam-filter"),
    topicFilter: document.getElementById("topic-filter"),
    hudCount: document.getElementById("hud-count"),
    hudOgeNumbers: document.getElementById("hud-oge-numbers"),
    hudEgeNumbers: document.getElementById("hud-ege-numbers"),
  };

  function pluralNumbers(value) {
    const mod10 = value % 10;
    const mod100 = value % 100;
    if (mod10 === 1 && mod100 !== 11) return value + " номер";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
      return value + " номера";
    }
    return value + " номеров";
  }

  function countTaskNumbers(exam) {
    const numbers = new Set();
    experiments.forEach(function (item) {
      if (item.exam === exam) numbers.add(String(item.task_number));
    });
    return numbers.size;
  }

  function normalize(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/ё/g, "е")
      .trim();
  }

  function readStateFromUrl() {
    const params = new URLSearchParams(window.location.search);
    state.q = params.get("q") || "";
    state.exam = params.get("exam") || "all";
    state.topic = params.get("topic") || "all";
    els.search.value = state.q;
    els.searchBox.classList.toggle("has-value", state.q.length > 0);
  }

  function writeStateToUrl() {
    const params = new URLSearchParams();
    if (state.q) params.set("q", state.q);
    if (state.exam !== "all") params.set("exam", state.exam);
    if (state.topic !== "all") params.set("topic", state.topic);
    const query = params.toString();
    const url = window.location.pathname + (query ? "?" + query : "");
    window.history.replaceState(null, "", url);
  }

  function populateTopics() {
    const topics = [];
    experiments.forEach(function (item) {
      if (topics.indexOf(item.topic) === -1) topics.push(item.topic);
    });
    topics.forEach(function (topic) {
      const option = document.createElement("option");
      option.value = topic;
      option.textContent = topic;
      els.topicFilter.appendChild(option);
    });
    if (state.topic !== "all" && topics.indexOf(state.topic) === -1) {
      state.topic = "all";
    }
    els.topicFilter.value = state.topic;
  }

  function tokenMatches(haystack, token) {
    if (haystack.indexOf(token) !== -1) return true;
    if (token.length >= 5) {
      const stem = token.slice(0, token.length - 2);
      if (stem.length >= 3 && haystack.indexOf(stem) !== -1) return true;
    }
    return false;
  }

  function matches(item) {
    if (state.exam !== "all" && item.exam !== state.exam) return false;
    if (state.topic !== "all" && item.topic !== state.topic) return false;
    if (!state.q) return true;
    const haystack = normalize(
      [
        item.title,
        item.summary,
        item.topic,
        item.exam,
        "№" + (item.task_number || ""),
        (item.equipment || []).join(" "),
        item.theory_md || "",
        item.procedure_md || "",
      ].join(" ")
    );
    return state.q
      .split(/\s+/)
      .map(normalize)
      .filter(Boolean)
      .every(function (token) {
        return tokenMatches(haystack, token);
      });
  }

  function cardHtml(item) {
    const equipment = (item.equipment || []).join(", ");
    return (
      '<a class="card reveal" data-id="' +
      DP.escapeHtml(item.id) +
      '" href="experiment.html?id=' +
      encodeURIComponent(item.id) +
      '">' +
      '<div class="card__top">' +
      DP.examBadge(item.exam) +
      '<span class="badge badge--num">№' +
      DP.escapeHtml(item.task_number) +
      "</span>" +
      '<span class="badge badge--topic">' +
      DP.escapeHtml(item.topic) +
      "</span>" +
      "</div>" +
      '<h3 class="card__title">' +
      DP.escapeHtml(item.title) +
      "</h3>" +
      '<p class="card__summary">' +
      DP.escapeHtml(item.summary) +
      "</p>" +
      (equipment
        ? '<p class="card__equipment"><b>Оборудование:</b> ' + DP.escapeHtml(equipment) + "</p>"
        : "") +
      '<div class="card__foot"><span>' +
      (item.status === "published" ? "Открыть разбор" : "Готовится · открыть страницу") +
      "</span>" +
      '<span class="card__seal" aria-hidden="true">' +
      '<span class="card__seal-arrow">→</span>' +
      '<span class="card__seal-half card__seal-half--l"></span>' +
      '<span class="card__seal-half card__seal-half--r"></span>' +
      "</span></div>" +
      "</a>"
    );
  }

  function render() {
    const visible = experiments.filter(matches);
    els.count.textContent =
      "Показано " + visible.length + " из " + experiments.length;

    if (!visible.length) {
      els.cards.innerHTML =
        '<div class="empty"><h3>Ничего не найдено</h3>' +
        "<p>Пока в каталоге только готовящиеся разборы ОГЭ №17. Попробуй изменить запрос или сбросить фильтр.</p>" +
        '<button class="btn" type="button" id="reset-filters">Сбросить фильтры</button></div>';
      const reset = document.getElementById("reset-filters");
      if (reset) {
        reset.addEventListener("click", function () {
          state.q = "";
          state.exam = "all";
          state.topic = "all";
          els.search.value = "";
          els.searchBox.classList.remove("has-value");
          els.topicFilter.value = "all";
          syncExamButtons();
          writeStateToUrl();
          render();
        });
      }
      return;
    }

    els.cards.innerHTML = visible.map(cardHtml).join("");
    document.dispatchEvent(
      new CustomEvent("dp:cards-rendered", { detail: { root: els.cards } })
    );
  }

  function syncExamButtons() {
    els.examFilter.querySelectorAll("button").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.exam === state.exam);
      btn.setAttribute("aria-pressed", btn.dataset.exam === state.exam ? "true" : "false");
    });
  }

  function showLoadError(error) {
    els.count.textContent = "";
    els.cards.innerHTML =
      '<div class="empty"><h3>Каталог не загрузился</h3>' +
      "<p>" +
      DP.escapeHtml(error.message || "Ошибка загрузки") +
      ". Если страница открыта напрямую из файла (file://), запусти локальный сервер: " +
      "<code>python -m http.server</code> в папке проекта и открой <code>http://localhost:8000</code>.</p></div>";
  }

  function bindEvents() {
    els.search.addEventListener("input", function () {
      state.q = els.search.value.trim();
      els.searchBox.classList.toggle("has-value", els.search.value.length > 0);
      writeStateToUrl();
      render();
    });

    els.clear.addEventListener("click", function () {
      els.search.value = "";
      state.q = "";
      els.searchBox.classList.remove("has-value");
      els.search.focus();
      writeStateToUrl();
      render();
    });

    els.examFilter.addEventListener("click", function (event) {
      const btn = event.target.closest("button[data-exam]");
      if (!btn) return;
      state.exam = btn.dataset.exam;
      syncExamButtons();
      writeStateToUrl();
      render();
    });

    els.topicFilter.addEventListener("change", function () {
      state.topic = els.topicFilter.value;
      writeStateToUrl();
      render();
    });
  }

  async function init() {
    readStateFromUrl();
    bindEvents();
    try {
      const data = await DP.loadCatalog();
      experiments = data.experiments || [];
      if (els.hudCount) els.hudCount.textContent = String(experiments.length);
      if (els.hudOgeNumbers) {
        const ogeNumbers = countTaskNumbers("ОГЭ");
        els.hudOgeNumbers.textContent = pluralNumbers(ogeNumbers);
        els.hudOgeNumbers.classList.toggle("is-zero", ogeNumbers === 0);
      }
      if (els.hudEgeNumbers) {
        const egeNumbers = countTaskNumbers("ЕГЭ");
        els.hudEgeNumbers.textContent = pluralNumbers(egeNumbers);
        els.hudEgeNumbers.classList.toggle("is-zero", egeNumbers === 0);
      }
      populateTopics();
      syncExamButtons();
      render();
    } catch (error) {
      showLoadError(error);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
