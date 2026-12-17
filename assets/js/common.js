/* Dungeon Physics — shared utilities (no frameworks). */
(function () {
  "use strict";

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttr(value) {
    return escapeHtml(value);
  }

  /* ── Theme ────────────────────────────────────────── */

  function initTheme() {
    const btn = document.querySelector("[data-theme-toggle]");
    if (!btn) return;
    const apply = function (theme) {
      document.documentElement.setAttribute("data-theme", theme);
      btn.setAttribute(
        "aria-label",
        theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему"
      );
      btn.innerHTML =
        theme === "dark"
          ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
          : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    };
    const stored = localStorage.getItem("dp-theme");
    const current = stored === "light" ? "light" : "dark";
    apply(current);
    btn.addEventListener("click", function () {
      const next =
        document.documentElement.getAttribute("data-theme") === "dark"
          ? "light"
          : "dark";
      localStorage.setItem("dp-theme", next);
      apply(next);
    });
  }

  /* ── Markdown (minimal safe renderer) ─────────────── */

  function renderInline(escaped) {
    const codeSpans = [];
    let text = escaped.replace(/`([^`]+)`/g, function (_, code) {
      codeSpans.push("<code>" + code + "</code>");
      return "\u0000" + (codeSpans.length - 1) + "\u0000";
    });
    text = text.replace(/\[([^\]]+)\]\(([^()\s]+)\)/g, function (_, label, url) {
      if (!/^https?:\/\//i.test(url)) return label;
      return (
        '<a href="' +
        escapeAttr(url) +
        '" target="_blank" rel="noopener noreferrer">' +
        label +
        "</a>"
      );
    });
    text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    text = text.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");
    text = text.replace(/\u0000(\d+)\u0000/g, function (_, idx) {
      return codeSpans[Number(idx)];
    });
    return text;
  }

  function isTableSeparator(line) {
    return /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);
  }

  function splitTableRow(line) {
    return line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map(function (cell) {
        return cell.trim();
      });
  }

  function markdownToHtml(markdown) {
    const lines = String(markdown || "").replace(/\r\n?/g, "\n").split("\n");
    const out = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      if (line.trim() === "") {
        i += 1;
        continue;
      }

      if (/^```/.test(line.trim())) {
        const code = [];
        i += 1;
        while (i < lines.length && !/^```/.test(lines[i].trim())) {
          code.push(lines[i]);
          i += 1;
        }
        i += 1;
        out.push("<pre><code>" + escapeHtml(code.join("\n")) + "</code></pre>");
        continue;
      }

      const heading = line.match(/^(#{1,3})\s+(.+)$/);
      if (heading) {
        const level = heading[1].length;
        out.push(
          "<h" + level + ">" + renderInline(escapeHtml(heading[2])) + "</h" + level + ">"
        );
        i += 1;
        continue;
      }

      if (/^>\s?/.test(line)) {
        const quote = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) {
          quote.push(lines[i].replace(/^>\s?/, ""));
          i += 1;
        }
        out.push(
          "<blockquote>" + renderInline(escapeHtml(quote.join(" "))) + "</blockquote>"
        );
        continue;
      }

      if (
        line.indexOf("|") !== -1 &&
        i + 1 < lines.length &&
        isTableSeparator(lines[i + 1])
      ) {
        const header = splitTableRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].indexOf("|") !== -1 && lines[i].trim() !== "") {
          rows.push(splitTableRow(lines[i]));
          i += 1;
        }
        const html =
          "<table><thead><tr>" +
          header
            .map(function (cell) {
              return "<th>" + renderInline(escapeHtml(cell)) + "</th>";
            })
            .join("") +
          "</tr></thead><tbody>" +
          rows
            .map(function (row) {
              return (
                "<tr>" +
                header
                  .map(function (_, idx) {
                    return (
                      "<td>" + renderInline(escapeHtml(row[idx] == null ? "" : row[idx])) + "</td>"
                    );
                  })
                  .join("") +
                "</tr>"
              );
            })
            .join("") +
          "</tbody></table>";
        out.push(html);
        continue;
      }

      if (/^\s*[-*+]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          items.push(
            "<li>" + renderInline(escapeHtml(lines[i].replace(/^\s*[-*+]\s+/, ""))) + "</li>"
          );
          i += 1;
        }
        out.push("<ul>" + items.join("") + "</ul>");
        continue;
      }

      if (/^\s*\d+[.)]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
          items.push(
            "<li>" + renderInline(escapeHtml(lines[i].replace(/^\s*\d+[.)]\s+/, ""))) + "</li>"
          );
          i += 1;
        }
        out.push("<ol>" + items.join("") + "</ol>");
        continue;
      }

      const paragraph = [];
      while (
        i < lines.length &&
        lines[i].trim() !== "" &&
        !/^```/.test(lines[i].trim()) &&
        !/^#{1,3}\s+/.test(lines[i]) &&
        !/^>\s?/.test(lines[i]) &&
        !/^\s*[-*+]\s+/.test(lines[i]) &&
        !/^\s*\d+[.)]\s+/.test(lines[i])
      ) {
        paragraph.push(lines[i]);
        i += 1;
      }
      out.push("<p>" + renderInline(escapeHtml(paragraph.join(" "))) + "</p>");
    }

    return out.join("\n");
  }

  window.DP = {
    escapeHtml: escapeHtml,
    markdownToHtml: markdownToHtml,
    initTheme: initTheme,
  };

  document.addEventListener("DOMContentLoaded", initTheme);
})();
