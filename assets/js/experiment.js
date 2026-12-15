/* Dungeon Physics — experiment page. */
(function () {
  "use strict";

  const DP = window.DP;
  let item = null;
  let activePlatform = null;

  const stubIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/></svg>';

  function stub(title, text) {
    return (
      '<div class="stub">' +
      stubIcon +
      '<span class="stub__title">' +
      DP.escapeHtml(title) +
      "</span>" +
      "<span>" +
      DP.escapeHtml(text) +
      "</span></div>"
    );
  }

  function plainStub(text) {
    return (
      '<div class="stub"><span class="stub__title">Появится после съёмки</span><span>' +
      DP.escapeHtml(text) +
      "</span></div>"
    );
  }

  function renderPlayer() {
    const frame = document.getElementById("player-frame");
    const sources = item.video_sources || [];
    const source =
      sources.find(function (s) {
        return s.platform === activePlatform;
      }) || null;
    const label =
      (source && (source.label || DP.PLATFORM_LABELS[source.platform])) ||
      DP.PLATFORM_LABELS[activePlatform] ||
      "видео";

    const note = document.getElementById("player-note");
    if (source && source.url) {
      const embed = DP.getEmbedUrl(source.platform, source.url);
      if (embed) {
        frame.innerHTML =
          '<iframe src="' +
          DP.escapeHtml(embed) +
          '" title="Видеоразбор: ' +
          DP.escapeHtml(item.title) +
          '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe>';
      } else {
        frame.innerHTML = stub(
          "Не удалось встроить плеер",
          "Видео опубликовано на " + label + " — открой его по прямой ссылке."
        );
      }
      note.hidden = false;
      note.innerHTML =
        'Смотреть на платформе: <a href="' +
        DP.escapeHtml(source.url) +
        '" target="_blank" rel="noopener noreferrer">' +
        DP.escapeHtml(label) +
        " ↗</a>";
    } else {
      frame.innerHTML = stub(
        "Видео на " + label + " появится после съёмки",
        "Плеер переключается между YouTube, Rutube и VK Video — источник выбирается вкладкой выше."
      );
      note.hidden = true;
      note.innerHTML = "";
    }
  }

  function renderSources() {
    const wrap = document.getElementById("player-sources");
    const sources = item.video_sources || [];
    wrap.innerHTML = sources
      .map(function (source) {
        const label = source.label || DP.PLATFORM_LABELS[source.platform] || source.platform;
        return (
          '<button type="button" data-platform="' +
          DP.escapeHtml(source.platform) +
          '" class="' +
          (source.platform === activePlatform ? "is-active" : "") +
          '">' +
          DP.escapeHtml(label) +
          "</button>"
        );
      })
      .join("");
    wrap.addEventListener("click", function (event) {
      const btn = event.target.closest("button[data-platform]");
      if (!btn) return;
      activePlatform = btn.dataset.platform;
      wrap.querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("is-active", b.dataset.platform === activePlatform);
      });
      renderPlayer();
    });
  }

  function renderSchema() {
    const frame = document.getElementById("schema-frame");
    if (item.schema_img) {
      frame.innerHTML =
        '<img src="' +
        DP.escapeHtml(item.schema_img) +
        '" alt="Схема установки: ' +
        DP.escapeHtml(item.title) +
        '">';
    } else {
      frame.innerHTML = stub(
        "Схема установки появится после съёмки",
        "Рисунок установки с подписями приборов добавится сюда вместе с разбором."
      );
    }
  }

  function renderEquipment() {
    const list = document.getElementById("equipment-list");
    const equipment = item.equipment || [];
    if (!equipment.length) {
      list.innerHTML = '<li>Состав оборудования уточняется</li>';
      return;
    }
    list.innerHTML = equipment
      .map(function (name) {
        return "<li>" + DP.escapeHtml(name) + "</li>";
      })
      .join("");
  }

  function renderTable() {
    const slot = document.getElementById("table-slot");
    if (item.table_csv) {
      slot.innerHTML = DP.renderCsvTable(item.table_csv);
    } else {
      slot.innerHTML = stub(
        "Таблица измерений появится после съёмки",
        "Сюда пойдут реальные измерения серии опытов; выдуманных чисел на странице нет."
      );
    }
  }

  function renderSolution() {
    const slot = document.getElementById("solution-slot");
    if (item.solution_md) {
      slot.innerHTML = DP.markdownToHtml(item.solution_md);
    } else {
      slot.innerHTML = stub(
        "Решение появится после съёмки",
        "Текст решения с формулами, подстановкой измерений и итоговым ответом."
      );
    }
  }

  function renderAdvanced() {
    const map = [
      ["errors-slot", item.errors_md, "Оценка абсолютных и относительных погрешностей — после измерений."],
      ["why-slot", item.theory_md, "Вывод расчётной формулы и физический смысл — вместе с разбором."],
      ["mistakes-slot", item.mistakes_md, "Разбор типичных ошибок при выполнении опыта и оформлении решения."],
    ];
    map.forEach(function (entry) {
      const node = document.getElementById(entry[0]);
      if (entry[1]) {
        node.innerHTML = DP.markdownToHtml(entry[1]);
        node.classList.add("prose");
      } else {
        node.innerHTML = plainStub(entry[2]);
      }
    });
  }

  function renderPdf() {
    const slot = document.getElementById("pdf-slot");
    if (item.pdf) {
      slot.innerHTML =
        '<a class="btn btn--primary" href="' +
        DP.escapeHtml(item.pdf) +
        '" target="_blank" rel="noopener">Скачать PDF</a>';
    } else {
      slot.innerHTML =
        '<button class="btn is-disabled" type="button" disabled title="PDF появится после публикации разбора">Скачать PDF — скоро</button>';
    }
  }

  function renderPager(all) {
    const pager = document.getElementById("pager");
    const index = all.findIndex(function (x) {
      return x.id === item.id;
    });
    const prev = index > 0 ? all[index - 1] : null;
    const next = index < all.length - 1 ? all[index + 1] : null;
    const link = function (target, direction) {
      if (!target) {
        return '<a class="pager__empty" aria-hidden="true" tabindex="-1"></a>';
      }
      return (
        '<a class="' +
        (direction === "next" ? "is-next" : "") +
        '" href="experiment.html?id=' +
        encodeURIComponent(target.id) +
        '"><span>' +
        (direction === "next" ? "Следующий →" : "← Предыдущий") +
        "</span><strong>" +
        DP.escapeHtml(target.title) +
        "</strong></a>"
      );
    };
    pager.innerHTML = link(prev, "prev") + link(next, "next");
  }

  function setupMode() {
    const wrap = document.getElementById("mode-switch");
    const hint = document.getElementById("mode-hint");
    const texts = {
      base: "Только необходимое для решения",
      adv: "+ погрешности, теория, типовые ошибки",
    };
    const apply = function (mode) {
      const safe = mode === "adv" ? "adv" : "base";
      document.body.dataset.mode = safe;
      wrap.querySelectorAll("button").forEach(function (btn) {
        const active = btn.dataset.mode === safe;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
      hint.textContent = texts[safe];
      try {
        localStorage.setItem("dp-mode", safe);
      } catch (e) {}
    };
    const saved = (function () {
      try {
        return localStorage.getItem("dp-mode");
      } catch (e) {
        return null;
      }
    })();
    apply(saved || "base");
    wrap.addEventListener("click", function (event) {
      const btn = event.target.closest("button[data-mode]");
      if (btn) apply(btn.dataset.mode);
    });
  }

  function renderExperiment() {
    document.getElementById("crumb-exam").textContent =
      item.exam + " · №" + item.task_number;
    document.getElementById("crumb-title").textContent = item.title;
    document.title = item.title + " — Dungeon Physics";

    document.getElementById("exp-badges").innerHTML =
      DP.examBadge(item.exam) +
      '<span class="badge badge--num">№' + DP.escapeHtml(item.task_number) + "</span>" +
      '<span class="badge badge--topic">' + DP.escapeHtml(item.topic) + "</span>" +
      DP.statusBadge(item.status);

    document.getElementById("exp-title").textContent = item.title;
    document.getElementById("exp-summary").textContent = item.summary || "";

    const notice = document.getElementById("exp-notice");
    notice.hidden = item.status === "published";

    const sources = item.video_sources || [];
    const withUrl = sources.find(function (s) {
      return s.url;
    });
    activePlatform = withUrl
      ? withUrl.platform
      : sources.length
        ? sources[0].platform
        : "youtube";
    renderSources();
    renderPlayer();
    renderSchema();
    renderEquipment();
    document.getElementById("procedure-slot").innerHTML = item.procedure_md
      ? DP.markdownToHtml(item.procedure_md)
      : plainStub("Последовательность действий и кадры опыта — после съёмки эксперимента.");
    if (item.procedure_md) {
      document.getElementById("procedure-slot").classList.add("prose");
    }
    renderTable();
    renderSolution();
    renderAdvanced();
    renderPdf();
    setupMode();

    document.getElementById("exp-loading").hidden = true;
    document.getElementById("exp").hidden = false;
  }

  function showError(message) {
    document.getElementById("exp-loading").hidden = true;
    const box = document.getElementById("exp-error");
    if (message) document.getElementById("exp-error-text").textContent = message;
    box.hidden = false;
  }

  async function init() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    try {
      const data = await DP.loadCatalog();
      const all = data.experiments || [];
      if (!all.length) {
        showError("Каталог пуст: добавь эксперименты в data/experiments.json.");
        return;
      }
      item = id
        ? all.find(function (x) {
            return x.id === id;
          })
        : all[0];
      if (!item) {
        showError("Разбор с идентификатором «" + id + "» не найден.");
        return;
      }
      renderExperiment();
      renderPager(all);
    } catch (error) {
      showError(
        (error.message || "Ошибка загрузки") +
          ". Если страница открыта напрямую из файла (file://), запусти локальный сервер: python -m http.server"
      );
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
