/* Dungeon Physics — task catalog: filters, search, HUD counters. */
(function () {
  "use strict";

  const DP = window.DP;
  const state = { q: "", exam: "all", topic: "all" };
  let tasks = [];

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
    examCards: Array.from(document.querySelectorAll("[data-exam-card]")),
    examCountOge: document.getElementById("exam-count-oge"),
    examCountEge: document.getElementById("exam-count-ege"),
  };

  function pluralTasks(value) {
    const mod10 = value % 10;
    const mod100 = value % 100;
    if (mod10 === 1 && mod100 !== 11) return value + " задание";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
      return value + " задания";
    }
    return value + " заданий";
  }

  function countByExam(exam) {
    return tasks.filter(function (task) {
      return task.exam === exam;
    }).length;
  }

  function setHudValue(node, value) {
    if (!node) return;
    node.textContent = pluralTasks(value);
    node.classList.toggle("is-zero", value === 0);
  }

  function normalize(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/ё/g, "е")
      .trim();
  }

  function tokenMatches(haystack, token) {
    if (haystack.indexOf(token) !== -1) return true;
    if (token.length >= 5) {
      const stem = token.slice(0, token.length - 2);
      if (stem.length >= 3 && haystack.indexOf(stem) !== -1) return true;
    }
    return false;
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
    window.history.replaceState(
      null,
      "",
      window.location.pathname + (query ? "?" + query : "")
    );
  }

  function populateTopics() {
    const topics = [];
    tasks.forEach(function (task) {
      if (topics.indexOf(task.topic) === -1) topics.push(task.topic);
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

  function matches(task) {
    if (state.exam !== "all" && task.exam !== state.exam) return false;
    if (state.topic !== "all" && task.topic !== state.topic) return false;
    if (!state.q) return true;
    const haystack = normalize(
      [
        task.title,
        task.summary,
        task.topic,
        task.exam,
        task.fipi_task || "",
        "№" + (task.task_number || ""),
        task.condition_md || "",
        task.theory_md || "",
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

  function cardHtml(task) {
    return (
      '<a class="card reveal" data-id="' +
      DP.escapeHtml(task.id) +
      '" href="task.html?id=' +
      encodeURIComponent(task.id) +
      '">' +
      '<div class="card__top">' +
      DP.examBadge(task.exam) +
      '<span class="badge badge--fipi">' +
      DP.escapeHtml(task.fipi_task || "ФИПИ: —") +
      "</span>" +
      '<span class="badge badge--topic">' +
      DP.escapeHtml(task.topic) +
      "</span>" +
      "</div>" +
      '<h3 class="card__title">' +
      DP.escapeHtml(task.title) +
      "</h3>" +
      '<p class="card__summary">' +
      DP.escapeHtml(task.summary) +
      "</p>" +
      '<div class="card__foot"><span>Задание и теория</span>' +
      '<span class="card__seal" aria-hidden="true">' +
      '<span class="card__seal-arrow">→</span>' +
      '<span class="card__seal-half card__seal-half--l"></span>' +
      '<span class="card__seal-half card__seal-half--r"></span>' +
      "</span></div>" +
      "</a>"
    );
  }

  function render() {
    const visible = tasks.filter(matches);
    els.count.textContent = "Показано " + visible.length + " из " + tasks.length;

    if (!visible.length) {
      els.cards.innerHTML =
        '<div class="empty"><h3>Ничего не найдено</h3>' +
        "<p>Измени запрос или сбрось фильтр — в каталоге есть задания ОГЭ №17 и ЕГЭ №21.</p>" +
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
    if (els.examFilter) {
      els.examFilter.querySelectorAll("button").forEach(function (btn) {
        btn.classList.toggle("is-active", btn.dataset.exam === state.exam);
        btn.setAttribute(
          "aria-pressed",
          btn.dataset.exam === state.exam ? "true" : "false"
        );
      });
    }
    els.examCards.forEach(function (card) {
      card.classList.toggle("is-active", card.dataset.examCard === state.exam);
      card.setAttribute(
        "aria-pressed",
        card.dataset.examCard === state.exam ? "true" : "false"
      );
    });
  }

  function showLoadError(error) {
    els.count.textContent = "";
    els.cards.innerHTML =
      '<div class="empty"><h3>Каталог не загрузился</h3>' +
      "<p>" +
      DP.escapeHtml(error.message || "Ошибка загрузки") +
      ". Если страница открыта напрямую из файла (file://), запусти локальный сервер: " +
      "<code>python3 -m http.server</code> в папке проекта и открой <code>http://localhost:8000</code>.</p></div>";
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

    els.examCards.forEach(function (card) {
      card.addEventListener("click", function () {
        const exam = card.dataset.examCard;
        state.exam = state.exam === exam ? "all" : exam;
        syncExamButtons();
        writeStateToUrl();
        render();
        const catalog = document.getElementById("catalog");
        if (catalog && catalog.scrollIntoView) {
          catalog.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  async function init() {
    readStateFromUrl();
    bindEvents();
    try {
      const data = await DP.loadTasks();
      tasks = data.tasks || [];
      if (els.hudCount) els.hudCount.textContent = String(tasks.length);
      setHudValue(els.hudOgeNumbers, countByExam("ОГЭ"));
      setHudValue(els.hudEgeNumbers, countByExam("ЕГЭ"));
      if (els.examCountOge) els.examCountOge.textContent = pluralTasks(countByExam("ОГЭ"));
      if (els.examCountEge) els.examCountEge.textContent = pluralTasks(countByExam("ЕГЭ"));
      populateTopics();
      syncExamButtons();
      render();
    } catch (error) {
      showLoadError(error);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
