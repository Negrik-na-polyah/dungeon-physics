/* Dungeon Physics — experiment page. */
(function () {
  "use strict";

  const DP = window.DP;
  let item = null;
  let activePlatform = null;
  let playerState = "preview"; // "preview" | "playing"

  const stubIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/></svg>';

  const playIcon =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M8 5.2v13.6L19 12z"/></svg>';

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

  function activeSource() {
    const sources = item.video_sources || [];
    return (
      sources.find(function (s) {
        return s.platform === activePlatform;
      }) || null
    );
  }

  function sourceLabel(source) {
    return (
      (source && (source.label || DP.PLATFORM_LABELS[source.platform])) ||
      DP.PLATFORM_LABELS[activePlatform] ||
      "видео"
    );
  }

  function renderPlayer() {
    const frame = document.getElementById("player-frame");
    const note = document.getElementById("player-note");
    const back = document.getElementById("video-back");
    const source = activeSource();
    const label = sourceLabel(source);

    if (playerState === "playing") {
      back.hidden = false;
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
          "Нажми «← К превью», чтобы вернуться к описанию."
        );
        note.hidden = true;
        note.innerHTML = "";
      }
      return;
    }

    back.hidden = true;
    note.hidden = true;
    note.innerHTML = "";

    const hasUrl = !!(source && source.url);
    let html = "";
    if (item.video_poster) {
      html +=
        '<img class="player-poster" src="' +
        DP.escapeHtml(item.video_poster) +
        '" alt="Превью видео: ' +
        DP.escapeHtml(item.title) +
        '">';
    }
    const overlayText = hasUrl
      ? "Смотреть на " + label
      : item.video_poster
        ? "Видео появится после съёмки"
        : "Превью появится после съёмки";
    html +=
      '<div class="player-preview' +
      (item.video_poster ? " player-preview--onposter" : "") +
      '" aria-hidden="true">' +
      '<span class="player-preview__play">' +
      playIcon +
      "</span>" +
      '<span class="player-preview__text">' +
      DP.escapeHtml(overlayText) +
      "</span></div>";
    html +=
      '<button class="player-play" type="button" data-action="play"' +
      (hasUrl
        ? ' aria-label="Смотреть видео на ' + DP.escapeHtml(label) + '"'
        : ' disabled aria-disabled="true" title="Видео появится после съёмки" aria-label="Видео ещё не снято"') +
      ">" +
      playIcon +
      "</button>";
    frame.innerHTML = html;
  }

  function bindPlayerControls() {
    const frame = document.getElementById("player-frame");
    const back = document.getElementById("video-back");
    frame.addEventListener("click", function (event) {
      const btn = event.target.closest('button[data-action="play"]');
      if (!btn || btn.disabled) return;
      playerState = "playing";
      renderPlayer();
    });
    back.addEventListener("click", function () {
      playerState = "preview";
      renderPlayer();
    });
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

  function renderFipi() {
    const value = document.getElementById("exp-fipi");
    const has = !!item.fipi_task;
    value.textContent = has ? String(item.fipi_task) : "номер появится после публикации";
    value.classList.toggle("is-empty", !has);
  }

  function renderTask() {
    const slot = document.getElementById("task-slot");
    if (item.task_md) {
      slot.innerHTML = DP.markdownToHtml(item.task_md);
    } else {
      slot.innerHTML = stub(
        "Условие задания появится после публикации",
        "Формулировку переносим из материалов проекта; выдуманных условий на странице нет."
      );
    }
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
      list.innerHTML = "<li>Состав оборудования уточняется</li>";
      return;
    }
    list.innerHTML = equipment
      .map(function (name) {
        return "<li>" + DP.escapeHtml(name) + "</li>";
      })
      .join("");
  }

  function renderMarkdownSlot(id, value, stubText) {
    const node = document.getElementById(id);
    if (value) {
      node.innerHTML = DP.markdownToHtml(value);
    } else {
      node.innerHTML = plainStub(stubText);
    }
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
    renderFipi();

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
    playerState = "preview";
    renderSources();
    renderPlayer();
    renderSchema();
    renderTask();
    renderEquipment();
    renderMarkdownSlot(
      "procedure-slot",
      item.procedure_md,
      "Последовательность действий и кадры опыта — после съёмки эксперимента."
    );
    renderTable();
    renderSolution();
    renderMarkdownSlot(
      "errors-slot",
      item.errors_md,
      "Оценка абсолютных и относительных погрешностей — после измерений."
    );
    renderMarkdownSlot(
      "why-slot",
      item.theory_md,
      "Вывод расчётной формулы и физический смысл — вместе с разбором."
    );
    renderMarkdownSlot(
      "mistakes-slot",
      item.mistakes_md,
      "Разбор типичных ошибок при выполнении опыта и оформлении решения."
    );
    renderPdf();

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
    try {
      localStorage.removeItem("dp-mode");
    } catch (e) {}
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
      bindPlayerControls();
      renderExperiment();
      renderPager(all);
    } catch (error) {
      showError(
        (error.message || "Ошибка загрузки") +
          ". Если страница открыта напрямую из файла (file://), запусти локальный сервер: python3 -m http.server"
      );
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
