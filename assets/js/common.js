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
  };

})();
