/* Dungeon Physics — video page: preview, player and experiment breakdown. */
(function () {
  "use strict";

  const DP = window.DP;
  let task = null;
  let exp = null;
  let activePlatform = null;
  let playerState = "preview";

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
      "</span><span>" +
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

  function sources() {
    return (exp && exp.video_sources) || [];
  }

  function activeSource() {
    return (
      sources().find(function (s) {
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
    if (!frame) return;
    const source = activeSource();
    const label = sourceLabel(source);
    const hasSources = sources().length > 0;

    if (playerState === "playing") {
      if (back) back.hidden = false;
      if (source && source.url) {
        const embed = DP.getEmbedUrl(source.platform, source.url);
        if (embed) {
          frame.innerHTML =
            '<iframe src="' +
            DP.escapeHtml(embed) +
            '" title="Видеоразбор: ' +
            DP.escapeHtml(task.title) +
            '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe>';
        } else {
          frame.innerHTML = stub(
            "Не удалось встроить плеер",
            "Видео опубликовано на " + label + " — открой его по прямой ссылке."
          );
        }
        if (note) {
          note.hidden = false;
          note.innerHTML =
            'Смотреть на платформе: <a href="' +
            DP.escapeHtml(source.url) +
            '" target="_blank" rel="noopener noreferrer">' +
            DP.escapeHtml(label) +
            " ↗</a>";
        }
      } else {
        frame.innerHTML = stub(
          "Видео на " + label + " появится после съёмки",
          "Нажми «← К превью», чтобы вернуться к описанию."
        );
        if (note) {
          note.hidden = true;
          note.innerHTML = "";
        }
      }
      return;
    }

    if (back) back.hidden = true;
    if (note) {
      note.hidden = true;
      note.innerHTML = "";
    }

    const hasUrl = !!(source && source.url);
    let html = "";
    if (exp && exp.video_poster) {
      html +=
        '<img class="player-poster" src="' +
        DP.escapeHtml(exp.video_poster) +
        '" alt="Превью видео: ' +
        DP.escapeHtml(task.title) +
        '">';
    }
    const overlayText = hasUrl
      ? "Смотреть на " + label
      : !hasSources
        ? "Видео для этого задания готовится"
        : exp && exp.video_poster
          ? "Видео появится после съёмки"
          : "Превью появится после съёмки";
    html +=
      '<div class="player-preview' +
      (exp && exp.video_poster ? " player-preview--onposter" : "") +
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
        : ' disabled aria-disabled="true" title="Видео ещё не опубликовано" aria-label="Видео ещё не опубликовано"') +
      ">" +
      playIcon +
      "</button>";
    frame.innerHTML = html;
  }

  function bindPlayerControls() {
    const frame = document.getElementById("player-frame");
    const back = document.getElementById("video-back");
    if (frame) {
      frame.addEventListener("click", function (event) {
        const btn = event.target.closest('button[data-action="play"]');
        if (!btn || btn.disabled) return;
        playerState = "playing";
        renderPlayer();
      });
    }
    if (back) {
      back.addEventListener("click", function () {
        playerState = "preview";
        renderPlayer();
      });
    }
  }

  function renderSources() {
    const wrap = document.getElementById("player-sources");
    if (!wrap) return;
    const list = sources();
    wrap.innerHTML = list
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

  function hideSection(id, hidden) {
    const node = document.getElementById(id);
    if (node) node.hidden = hidden;
  }

  function renderSchema() {
    const frame = document.getElementById("schema-frame");
    if (!frame) return;
    if (exp && exp.schema_img) {
      frame.innerHTML =
        '<img src="' +
        DP.escapeHtml(exp.schema_img) +
        '" alt="Схема установки: ' +
        DP.escapeHtml(task.title) +
        '">';
    } else {
      frame.innerHTML = stub(
        "Схема установки появится после съёмки",
        "Рисунок установки с подписями приборов добавится сюда вместе с разбором."
      );
    }
  }

  function renderPdf() {
    const slot = document.getElementById("pdf-slot");
    if (!slot) return;
    if (exp && exp.pdf) {
      slot.innerHTML =
        '<a class="btn btn--primary" href="' +
        DP.escapeHtml(exp.pdf) +
        '" target="_blank" rel="noopener">Скачать PDF</a>';
    } else {
      slot.innerHTML =
        '<button class="btn is-disabled" type="button" disabled title="PDF появится после публикации разбора">Скачать PDF — скоро</button>';
    }
  }

  function render() {
    document.title = "Видеоразбор: " + task.title + " — Dungeon Physics";
    const crumbExam = document.getElementById("crumb-exam");
    const crumbTitle = document.getElementById("crumb-title");
    if (crumbExam) crumbExam.textContent = task.exam + " · №" + task.task_number;
    if (crumbTitle) crumbTitle.textContent = task.title;

    const badges = document.getElementById("video-badges");
    if (badges) {
      badges.innerHTML =
        DP.examBadge(task.exam) +
        '<span class="badge badge--num">№' + DP.escapeHtml(task.task_number) + "</span>" +
        '<span class="badge badge--fipi">' + DP.escapeHtml(task.fipi_task || "ФИПИ: —") + "</span>" +
        DP.statusBadge(task.status);
    }
    const title = document.getElementById("video-title");
    if (title) title.textContent = "Видеоразбор: " + task.title;
    const summary = document.getElementById("video-summary");
    if (summary) summary.textContent = task.summary || "";
    const fipi = document.getElementById("video-fipi");
    if (fipi) {
      fipi.textContent = task.fipi_task || "номер появится после публикации";
      fipi.classList.toggle("is-empty", !task.fipi_task);
    }
    const taskHref = "task.html?id=" + encodeURIComponent(task.id);
    ["back-to-task", "back-to-task2", "back-to-task3"].forEach(function (id) {
      const link = document.getElementById(id);
      if (link) link.href = taskHref;
    });
    const allTasks = document.getElementById("back-to-catalog");
    if (allTasks) allTasks.href = "index.html";

    const list = sources();
    const withUrl = list.find(function (s) {
      return s.url;
    });
    activePlatform = withUrl
      ? withUrl.platform
      : list.length
        ? list[0].platform
        : null;
    playerState = "preview";
    renderSources();
    renderPlayer();

    const hasExperiment = !!exp;
    if (hasExperiment) {
      renderSchema();
      hideSection("schema-section", false);
      hideSection("table-section", false);
      hideSection("solution-section", false);
      hideSection("video-note-section", true);

      const tableSlot = document.getElementById("table-slot");
      if (tableSlot) {
        tableSlot.innerHTML = exp.table_csv
          ? DP.renderCsvTable(exp.table_csv)
          : stub(
              "Таблица измерений появится после съёмки",
              "Сюда пойдут реальные измерения серии опытов; выдуманных чисел на странице нет."
            );
      }
      const solutionSlot = document.getElementById("solution-slot");
      if (solutionSlot) {
        solutionSlot.innerHTML = exp.solution_md
          ? DP.markdownToHtml(exp.solution_md)
          : stub(
              "Решение появится после съёмки",
              "Текст решения с формулами, подстановкой измерений и итоговым ответом."
            );
      }
      renderPdf();
      const pdfWrap = document.getElementById("pdf-wrap");
      if (pdfWrap) pdfWrap.hidden = false;
    } else {
      hideSection("schema-section", true);
      hideSection("table-section", true);
      hideSection("solution-section", true);
      hideSection("video-note-section", false);
      const pdfWrap = document.getElementById("pdf-wrap");
      if (pdfWrap) pdfWrap.hidden = true;
      const note = document.getElementById("video-note");
      if (note) {
        note.innerHTML =
          "Это качественное задание ЕГЭ №21: видеоразбор и схема для него готовятся. Пока можно прочитать условие и теорию на странице задания.";
      }
    }

    const loading = document.getElementById("video-loading");
    if (loading) loading.hidden = true;
    const root = document.getElementById("video-page");
    if (root) root.hidden = false;
  }

  function showError(message) {
    const loading = document.getElementById("video-loading");
    if (loading) loading.hidden = true;
    const box = document.getElementById("video-error");
    const text = document.getElementById("video-error-text");
    if (text && message) text.textContent = message;
    if (box) box.hidden = false;
  }

  async function init() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    if (!id) {
      window.location.replace("index.html");
      return;
    }
    try {
      const tasksData = await DP.loadTasks();
      task = (tasksData.tasks || []).find(function (t) {
        return t.id === id;
      });
      if (!task) {
        showError("Задание с идентификатором «" + id + "» не найдено.");
        return;
      }
      if (task.experiment_id) {
        try {
          const expData = await DP.loadExperiments();
          exp =
            (expData.experiments || []).find(function (e) {
              return e.id === task.experiment_id;
            }) || null;
        } catch (error) {
          exp = null;
        }
      }
      bindPlayerControls();
      render();
    } catch (error) {
      showError(
        (error.message || "Ошибка загрузки") +
          ". Если страница открыта напрямую из файла (file://), запусти локальный сервер: python3 -m http.server"
      );
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
