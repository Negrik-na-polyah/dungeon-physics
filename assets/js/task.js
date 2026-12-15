/* Dungeon Physics — task + theory page. */
(function () {
  "use strict";

  const DP = window.DP;

  function plainStub(title, text) {
    return (
      '<div class="stub"><span class="stub__title">' +
      DP.escapeHtml(title) +
      "</span><span>" +
      DP.escapeHtml(text) +
      "</span></div>"
    );
  }

  function fill(slotId, markdown, title, fallback) {
    const node = document.getElementById(slotId);
    if (!node) return;
    if (markdown) {
      node.innerHTML = DP.markdownToHtml(markdown);
    } else {
      node.innerHTML = plainStub(title, fallback);
    }
  }

  function hideSection(id, hidden) {
    const node = document.getElementById(id);
    if (node) node.hidden = hidden;
  }

  function render(task, exp) {
    document.title = task.title + " — задание и теория — Dungeon Physics";
    const crumbExam = document.getElementById("crumb-exam");
    const crumbTitle = document.getElementById("crumb-title");
    if (crumbExam) crumbExam.textContent = task.exam + " · №" + task.task_number;
    if (crumbTitle) crumbTitle.textContent = task.title;

    const badges = document.getElementById("task-badges");
    if (badges) {
      badges.innerHTML =
        DP.examBadge(task.exam) +
        '<span class="badge badge--num">№' + DP.escapeHtml(task.task_number) + "</span>" +
        '<span class="badge badge--topic">' + DP.escapeHtml(task.topic) + "</span>" +
        DP.statusBadge(task.status);
    }

    const title = document.getElementById("task-title");
    if (title) title.textContent = task.title;
    const summary = document.getElementById("task-summary");
    if (summary) summary.textContent = task.summary || "";
    const fipi = document.getElementById("task-fipi");
    if (fipi) {
      const has = !!task.fipi_task;
      fipi.textContent = has ? task.fipi_task : "номер появится после публикации";
      fipi.classList.toggle("is-empty", !has);
    }

    const notice = document.getElementById("task-notice");
    if (notice) notice.hidden = task.status === "published";

    const videoHref = "video.html?id=" + encodeURIComponent(task.id);
    ["video-cta", "video-cta-bottom"].forEach(function (id) {
      const cta = document.getElementById(id);
      if (cta) cta.href = videoHref;
    });

    fill(
      "condition-slot",
      task.condition_md,
      "Условие задания появится после публикации",
      "Формулировку переносим из материалов проекта; выдуманных условий на странице нет."
    );
    fill(
      "theory-slot",
      task.theory_md,
      "Теория появится после публикации",
      "Краткая теория по этому заданию пока готовится."
    );

    const equipment = (exp && exp.equipment) || [];
    const equipmentList = document.getElementById("equipment-list");
    if (equipmentList) {
      equipmentList.innerHTML = equipment
        .map(function (name) {
          return "<li>" + DP.escapeHtml(name) + "</li>";
        })
        .join("");
    }
    hideSection("equipment-section", !equipment.length);

    fill(
      "procedure-slot",
      exp && exp.procedure_md,
      "Ход эксперимента появится после съёмки",
      "Последовательность действий и кадры опыта — после съёмки эксперимента."
    );
    hideSection("procedure-section", !(exp && exp.procedure_md));

    fill(
      "errors-slot",
      exp && exp.errors_md,
      "Погрешности появятся после измерений",
      "Оценка абсолютных и относительных погрешностей — после измерений."
    );
    hideSection("errors-section", !(exp && exp.errors_md));

    fill(
      "mistakes-slot",
      exp && exp.mistakes_md,
      "Типовые ошибки появятся после разбора",
      "Разбор типичных ошибок — вместе с видеоразбором."
    );
    hideSection("mistakes-section", !(exp && exp.mistakes_md));

    const loading = document.getElementById("task-loading");
    if (loading) loading.hidden = true;
    const root = document.getElementById("task");
    if (root) root.hidden = false;
  }

  function showError(message) {
    const loading = document.getElementById("task-loading");
    if (loading) loading.hidden = true;
    const box = document.getElementById("task-error");
    const text = document.getElementById("task-error-text");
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
      const tasks = tasksData.tasks || [];
      const task = tasks.find(function (t) {
        return t.id === id;
      });
      if (!task) {
        showError("Задание с идентификатором «" + id + "» не найдено.");
        return;
      }
      let exp = null;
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
      render(task, exp);
    } catch (error) {
      showError(
        (error.message || "Ошибка загрузки") +
          ". Если страница открыта напрямую из файла (file://), запусти локальный сервер: python3 -m http.server"
      );
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
