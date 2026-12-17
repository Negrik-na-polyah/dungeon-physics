/* Dungeon Physics — virtual lab shell: tabs, interactive assembly, measurements, answer. */
(function () {
  "use strict";

  var DP = window.DP;
  var SVG_FRICTION_MEASURE = `<svg id="exp-scene" class="exp-scene" viewBox="0 0 900 480" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Виртуальная установка: брусок с тремя грузами, рейка А и два динамометра">
              <defs>
                <linearGradient id="lab-brass" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stop-color="#e2b56c"/><stop offset=".5" stop-color="#b07a3b"/><stop offset="1" stop-color="#7b5226"/>
                </linearGradient>
                <linearGradient id="lab-wood" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stop-color="#b98a52"/><stop offset="1" stop-color="#6f4a26"/>
                </linearGradient>
                <linearGradient id="lab-rail" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stop-color="#c9ad7d"/><stop offset="1" stop-color="#8a6a3a"/>
                </linearGradient>
                <linearGradient id="lab-steel" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stop-color="#7b7b86"/><stop offset="1" stop-color="#3b3b43"/>
                </linearGradient>
                <linearGradient id="lab-paper" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stop-color="#f7ecd2"/><stop offset="1" stop-color="#e0ca9f"/>
                </linearGradient>
                <radialGradient id="lab-light" cx="50%" cy="30%" r="70%">
                  <stop offset="0" stop-color="#ffb45c" stop-opacity=".22"/><stop offset="1" stop-color="#d88a32" stop-opacity="0"/>
                </radialGradient>
              </defs>

              <rect x="0" y="0" width="900" height="480" fill="#17110c"/>
              <rect x="0" y="0" width="900" height="480" fill="url(#lab-light)"/>
              <g stroke="#5c4226" opacity=".16" stroke-width="1">
                <path d="M0 60H900M0 120H900M0 180H900M0 240H900M0 300H900M0 360H900M0 420H900"/>
                <path d="M60 0V480M180 0V480M300 0V480M420 0V480M540 0V480M660 0V480M780 0V480"/>
              </g>

              <!-- стол -->
              <rect x="0" y="436" width="900" height="44" fill="#0f0b08"/>
              <path d="M0 436H900" stroke="#6d4b2b" stroke-width="4"/>
              <path d="M0 444H900" stroke="#2b1d12" stroke-width="8" opacity=".9"/>
              <path d="M0 454H900" stroke="#070504" stroke-width="2"/>

              <!-- ── РЕЖИМ 1: ВЗВЕШИВАНИЕ ── -->
              <g id="scene-weigh" class="scene-mode">
                <!-- штатив -->
                <rect x="316" y="420" width="268" height="16" rx="4" fill="#30231a" stroke="#5c4226" stroke-width="1.6"/>
                <rect x="330" y="70" width="12" height="352" rx="4" fill="#4a3624" stroke="#2a1d12" stroke-width="1.4"/>
                <rect x="340" y="82" width="116" height="11" rx="4" fill="#3b2b1c" stroke="#5c4226" stroke-width="1.4"/>
                <circle cx="340" cy="88" r="8" fill="#2a1d12" stroke="#8a622f" stroke-width="1.4"/>
                <!-- динамометр №2 (вертикальный) -->
                <circle cx="450" cy="96" r="11" stroke="#3b2a18" stroke-width="3"/>
                <rect x="414" y="104" width="72" height="224" rx="10" fill="url(#lab-brass)" stroke="#4a321c" stroke-width="2.2"/>
                <rect x="424" y="116" width="52" height="188" rx="3" fill="url(#lab-paper)" stroke="#7b5a32" stroke-width="1"/>
                <!-- шкала 0..5 Н -->
                <g stroke="#3b2a18" stroke-width="1.2"><path d="M424 292.0h20"/><path d="M424 284.8h10"/><path d="M424 277.6h10"/><path d="M424 270.4h10"/><path d="M424 263.2h10"/><path d="M424 256.0h20"/><path d="M424 248.8h10"/><path d="M424 241.6h10"/><path d="M424 234.4h10"/><path d="M424 227.2h10"/><path d="M424 220.0h20"/><path d="M424 212.8h10"/><path d="M424 205.6h10"/><path d="M424 198.4h10"/><path d="M424 191.2h10"/><path d="M424 184.0h20"/><path d="M424 176.8h10"/><path d="M424 169.6h10"/><path d="M424 162.4h10"/><path d="M424 155.2h10"/><path d="M424 148.0h20"/><path d="M424 140.8h10"/><path d="M424 133.6h10"/><path d="M424 126.4h10"/><path d="M424 119.2h10"/><path d="M424 112.0h20"/></g>
                <g font-family="monospace" font-size="10" fill="#3b2a18" text-anchor="end"><text x="470" y="295">0</text><text x="470" y="259">1</text><text x="470" y="223">2</text><text x="470" y="187">3</text><text x="470" y="151">4</text><text x="470" y="115">5</text></g>
                <text x="456" y="104" font-family="monospace" font-size="10" fill="#5f4a31">Н</text>
                <!-- стрелка динамометра №2 -->
                <g id="dyn2-pointer" transform="translate(0,0)">
                  <path d="M420 292h32" stroke="#9a4b18" stroke-width="2.4"/>
                  <path d="M424 286l8 6-8 6z" fill="#9a4b18"/>
                </g>
                <!-- пружина и крюк -->
                <rect x="444" y="328" width="12" height="16" fill="#5c4226"/>
                <path d="M450 344v10" stroke="#2a1d12" stroke-width="3"/>
                <path d="M450 354c-10 6-44 6-58 18M450 354c10 6 44 6 58 18" stroke="#d8c08e" stroke-width="2" opacity=".85"/>
                <!-- подвешенный брусок с грузами -->
                <rect x="384" y="376" width="132" height="46" rx="4" fill="url(#lab-wood)" stroke="#2b1c10" stroke-width="2.2"/>
                <path d="M392 384h116M392 392h116M392 400h116" stroke="#6d4b2b" stroke-width=".7" opacity=".5"/>
                <rect x="408" y="362" width="84" height="14" rx="2" fill="#4c4c55" stroke="#1b1a20" stroke-width="1.4"/>
                <rect x="408" y="348" width="84" height="14" rx="2" fill="#595963" stroke="#1b1a20" stroke-width="1.4"/>
                <rect x="408" y="334" width="84" height="14" rx="2" fill="#666672" stroke="#1b1a20" stroke-width="1.4"/>
                <text x="450" y="387" text-anchor="middle" fill="#f0e2c6" font-size="10" font-family="monospace">брусок</text>
                <text x="450" y="373" text-anchor="middle" fill="#f0e2c6" font-size="9" font-family="monospace">1</text>
                <text x="450" y="359" text-anchor="middle" fill="#f0e2c6" font-size="9" font-family="monospace">2</text>
                <text x="450" y="345" text-anchor="middle" fill="#f0e2c6" font-size="9" font-family="monospace">3</text>
                <!-- подписи -->
                <text x="500" y="140" fill="#e6d1a8" font-size="16" font-family="Georgia, serif">Динамометр №2</text>
                <text x="500" y="162" fill="#b7a28a" font-size="13" font-family="monospace">вес P · ±0,1 Н</text>
                <path d="M498 152h-16" stroke="#8a622f" stroke-width="1.2"/>
                <text x="560" y="400" fill="#e6d1a8" font-size="15" font-family="Georgia, serif">Брусок + грузы №1–3</text>
                <text x="560" y="420" fill="#b7a28a" font-size="12" font-family="monospace">измеряем вес P</text>
              </g>

              <!-- ── РЕЖИМ 2: СКОЛЬЖЕНИЕ ── -->
              <g id="scene-slide" class="scene-mode is-hidden">
                <!-- рейка -->
                <rect x="60" y="352" width="790" height="20" rx="2" fill="url(#lab-rail)" stroke="#3b2a18" stroke-width="2"/>
                <path d="M66 358H844" stroke="#e6d1a8" stroke-width="1" opacity=".35"/>
                <g stroke="#3b2a18" stroke-width="1" opacity=".45">
                  <path d="M84 362v10M116 362v10M148 362v10M180 362v10M212 362v10M244 362v10M276 362v10M308 362v10M340 362v10M372 362v10M404 362v10M436 362v10M468 362v10M500 362v10M532 362v10M564 362v10M596 362v10M628 362v10M660 362v10M692 362v10M724 362v10M756 362v10M788 362v10M820 362v10"/>
                </g>
                <rect x="64" y="372" width="782" height="10" fill="#2b1c10" opacity=".85"/>
                <g stroke="#5c4226" stroke-width="1.2" opacity=".5">
                  <path d="M74 382l-8 12M106 382l-8 12M138 382l-8 12M170 382l-8 12M202 382l-8 12M234 382l-8 12M266 382l-8 12M298 382l-8 12M330 382l-8 12M362 382l-8 12M394 382l-8 12M426 382l-8 12M458 382l-8 12M490 382l-8 12M522 382l-8 12M554 382l-8 12M586 382l-8 12M618 382l-8 12M650 382l-8 12M682 382l-8 12M714 382l-8 12M746 382l-8 12M778 382l-8 12M810 382l-8 12M842 382l-8 12"/>
                </g>
                <rect x="704" y="398" width="128" height="28" rx="2" fill="#2e2117" stroke="#8a622f" stroke-width="1.4"/>
                <text x="768" y="417" text-anchor="middle" fill="#f0b15f" font-size="13" font-family="monospace">Поверхность А</text>

                <g id="slide-rig" transform="translate(0,0)">
                  <ellipse cx="212" cy="354" rx="70" ry="6" fill="#000" opacity=".45"/>
                  <!-- брусок -->
                  <rect x="150" y="288" width="124" height="64" rx="4" fill="url(#lab-wood)" stroke="#2b1c10" stroke-width="2.2"/>
                  <path d="M158 298h108M158 308h108M158 318h108M158 328h108M158 338h108" stroke="#6d4b2b" stroke-width=".7" opacity=".45"/>
                  <!-- грузы -->
                  <rect x="170" y="268" width="84" height="20" rx="2" fill="#4c4c55" stroke="#1b1a20" stroke-width="1.5"/>
                  <rect x="170" y="248" width="84" height="20" rx="2" fill="#595963" stroke="#1b1a20" stroke-width="1.5"/>
                  <rect x="170" y="228" width="84" height="20" rx="2" fill="#666672" stroke="#1b1a20" stroke-width="1.5"/>
                  <text x="212" y="282" text-anchor="middle" fill="#f0e2c6" font-size="11" font-family="monospace">1</text>
                  <text x="212" y="262" text-anchor="middle" fill="#f0e2c6" font-size="11" font-family="monospace">2</text>
                  <text x="212" y="242" text-anchor="middle" fill="#f0e2c6" font-size="11" font-family="monospace">3</text>
                  <!-- силы и скорость -->
                  <g font-family="monospace" font-size="12">
                    <path d="M162 208H116" stroke="#e08a6a" stroke-width="2.2"/>
                    <path d="M122 202l-8 6 8 6" stroke="#e08a6a" stroke-width="2.2"/>
                    <text x="74" y="199" fill="#f0c0a0">Fтр</text>
                    <path d="M262 208H308" stroke="#ffb15f" stroke-width="2.2"/>
                    <path d="M302 202l8 6-8 6" stroke="#ffb15f" stroke-width="2.2"/>
                    <text x="314" y="199" fill="#ffd28a">Fтяги</text>
                    <text x="188" y="199" fill="#b7a28a">v →</text>
                  </g>
                  <!-- крюк бруска и сцепка -->
                  <path d="M274 320h14" stroke="#2b1c10" stroke-width="3"/>
                  <path d="M288 320h12" stroke="#3b2a18" stroke-width="2.4"/>
                  <!-- динамометр №1 -->
                  <rect x="310" y="294" width="190" height="52" rx="10" fill="url(#lab-brass)" stroke="#4a321c" stroke-width="2.2"/>
                  <rect x="322" y="302" width="166" height="36" rx="4" fill="url(#lab-paper)" stroke="#7b5a32" stroke-width="1"/>
                  <g stroke="#3b2a18" stroke-width="1">
                    <path d="M334 304v10M341 304v7M349 304v7M356 304v7M364 304v7M371 304v10M379 304v7M386 304v7M394 304v7M401 304v7M409 304v10M416 304v7M424 304v7M431 304v7M439 304v7M446 304v10M454 304v7M461 304v7M469 304v7M476 304v7M484 304v10"/>
                  </g>
                  <g font-family="monospace" font-size="9" fill="#3b2a18" text-anchor="middle">
                    <text x="334" y="334">0</text><text x="371" y="334">0,5</text><text x="409" y="334">1,0</text><text x="446" y="334">1,5</text><text x="484" y="334">2,0</text>
                  </g>
                  <g id="dyn1-pointer" transform="translate(0,0)">
                    <path d="M334 304v10" stroke="#9a4b18" stroke-width="1"/>
                    <path d="M329 312l5-10 5 10z" fill="#9a4b18"/>
                  </g>
                  <path d="M500 320h14" stroke="#2b1c10" stroke-width="2.6"/>
                  <circle cx="522" cy="320" r="10" stroke="#3b2a18" stroke-width="2.6"/>
                  <path d="M532 320h12" stroke="#3b2a18" stroke-width="2.6"/>
                  <rect x="544" y="308" width="26" height="24" rx="5" fill="#4a3624" stroke="#2a1d12" stroke-width="1.6"/>
                  <text x="405" y="286" text-anchor="middle" fill="#e6d1a8" font-size="13" font-family="Georgia, serif">Динамометр №1 · ±0,02 Н</text>
                </g>

                <!-- подсказки -->
                <g id="slide-hint">
                  <text x="80" y="418" fill="#b7a28a" font-size="13" font-family="monospace">равномерное движение →</text>
                  <path d="M260 412h72" stroke="#d88a32" stroke-width="1.4"/>
                  <path d="M324 406l9 6-9 6" stroke="#d88a32" stroke-width="1.4"/>
                </g>
                <text x="80" y="120" fill="#e6d1a8" font-size="16" font-family="Georgia, serif">Опыт 2 · сила трения при равномерном скольжении</text>
                <text x="80" y="144" fill="#b7a28a" font-size="13" font-family="monospace">тянем динамометром №1 вдоль поверхности А</text>
              </g>
            </svg>`;
  var SVG_FRICTION_SOLUTION = `<svg viewBox="0 0 520 170" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Схема установки: брусок с тремя грузами на рейке А, динамометр №1 тянет брусок горизонтально; динамометр №2 измеряет вес">
                  <rect x="1" y="1" width="518" height="168" stroke="#8b6a3e" stroke-width="1"/>
                  <rect x="28" y="112" width="330" height="12" fill="#c9ad7d" stroke="#4b3620" stroke-width="1.4"/>
                  <text x="368" y="132" font-family="monospace" font-size="10" fill="#4b3620">Поверхность А</text>
                  <rect x="54" y="74" width="82" height="38" fill="#b98a52" stroke="#2b1d12" stroke-width="1.4"/>
                  <rect x="62" y="60" width="66" height="14" fill="#666672" stroke="#1b1a20" stroke-width="1"/>
                  <rect x="62" y="46" width="66" height="14" fill="#595963" stroke="#1b1a20" stroke-width="1"/>
                  <rect x="62" y="32" width="66" height="14" fill="#4c4c55" stroke="#1b1a20" stroke-width="1"/>
                  <text x="95" y="43" text-anchor="middle" font-family="monospace" font-size="8" fill="#f0e2c6">1</text>
                  <text x="95" y="57" text-anchor="middle" font-family="monospace" font-size="8" fill="#f0e2c6">2</text>
                  <text x="95" y="71" text-anchor="middle" font-family="monospace" font-size="8" fill="#f0e2c6">3</text>
                  <path d="M136 93h20" stroke="#2b1d12" stroke-width="2"/>
                  <rect x="162" y="76" width="150" height="34" rx="6" fill="#d7b072" stroke="#4b3620" stroke-width="1.4"/>
                  <rect x="170" y="81" width="134" height="24" fill="#f1e3c2" stroke="#8b6a3e" stroke-width=".8"/>
                  <g stroke="#4b3620" stroke-width=".8"><path d="M178 82v8M190 82v5M202 82v8M214 82v5M226 82v8M238 82v5M250 82v8M262 82v5M274 82v1M286 82v5M296 82v8"/></g>
                  <path d="M226 83l-4 6h8z" fill="#9a4b18"/>
                  <path d="M312 93h14" stroke="#2b1d12" stroke-width="2"/>
                  <circle cx="332" cy="93" r="6" stroke="#2b1d12" stroke-width="1.6"/>
                  <text x="162" y="122" font-family="monospace" font-size="9.5" fill="#3b2a18">Динамометр №1 (сила тяги F, ±0,02 Н)</text>

                  <g transform="translate(392,4)">
                    <rect x="0" y="12" width="6" height="132" fill="#4a3624"/>
                    <rect x="0" y="144" width="80" height="8" fill="#30231a"/>
                    <rect x="8" y="12" width="16" height="8" fill="#3b2b1c"/>
                    <circle cx="22" cy="26" r="5" stroke="#2b1d12" stroke-width="1.6"/>
                    <rect x="4" y="30" width="36" height="84" rx="5" fill="#d7b072" stroke="#4b3620" stroke-width="1.4"/>
                    <rect x="9" y="36" width="26" height="70" fill="#f1e3c2" stroke="#8b6a3e" stroke-width=".8"/>
                    <g stroke="#4b3620" stroke-width=".8"><path d="M9 100h10M9 92h6M9 84h6M9 76h6M9 68h6M9 60h6M9 52h6M9 44h10"/></g>
                    <path d="M9 56h26" stroke="#9a4b18" stroke-width="1.4"/>
                    <text x="44" y="48" font-family="monospace" font-size="8.5" fill="#3b2a18">Динамометр №2</text>
                    <text x="44" y="60" font-family="monospace" font-size="8.5" fill="#3b2a18">вес P, ±0,1 Н</text>
                    <path d="M22 114v8" stroke="#2b1d12" stroke-width="1.6"/>
                    <rect x="2" y="122" width="40" height="18" fill="#b98a52" stroke="#2b1d12" stroke-width="1.2"/>
                    <text x="22" y="134" text-anchor="middle" font-family="monospace" font-size="7" fill="#2b1d12">брусок+грузы</text>
                  </g>
                </svg>`;

  var state = {
    labs: [], lab: null, module: null, panel: "condition",
    panelOrder: ["condition", "assembly", "measure", "answer"]
  };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function fmt(v, d) { return Number(v).toFixed(d).replace(".", ","); }
  function reduceMotion() { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function backOut(t) { var s = 1.70158; return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); }

  /* ── Shell: steps, condition, navigation ─────────────── */

  function fillCondition(lab) {
    var host = $("panel-condition");
    if (!host) return;
    var md = DP && DP.markdownToHtml ? DP.markdownToHtml(lab.condition_md || "") : "<p>" + esc(lab.condition_md) + "</p>";
    var eq = (lab.equipment || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
    host.innerHTML =
      '<section class="exp-section exp-section--manuscript lab-condition">' +
        '<h2>Условие задания</h2>' +
        '<div class="prose">' + md + '</div>' +
      '</section>' +
      '<section class="exp-section">' +
        '<h2>Оборудование</h2>' +
        '<ul class="equipment-list">' + eq + '</ul>' +
        '<p class="exp-section__hint">Переходите к сборке: приборы нужно расставить по своим местам. Ошибиться не страшно — подсказка и пояснения помогут.</p>' +
        '<div class="lab-actions"><button class="btn btn--primary" type="button" data-goto="assembly">Начать сборку →</button></div>' +
      '</section>';
    host.querySelectorAll("[data-goto]").forEach(function (b) {
      b.addEventListener("click", function () { showPanel(b.getAttribute("data-goto")); });
    });
  }

  function showPanel(name) {
    if (state.panelOrder.indexOf(name) === -1) return;
    state.panel = name;
    document.querySelectorAll(".lab-step").forEach(function (tab) {
      var active = tab.getAttribute("data-panel") === name;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".lab-window").forEach(function (p) {
      p.hidden = p.getAttribute("data-panel") !== name;
    });
    var idx = state.panelOrder.indexOf(name);
    var prev = $("step-prev"), next = $("step-next");
    if (prev) prev.disabled = idx === 0;
    if (next) {
      next.disabled = idx === state.panelOrder.length - 1;
      next.textContent = idx === state.panelOrder.length - 2 ? "К ответу →" : "Далее →";
    }
    if (state.module && state.module.onShow) state.module.onShow(name);
    var root = $("lab-root");
    if (root) root.scrollIntoView({ block: "start", behavior: reduceMotion() ? "auto" : "smooth" });
  }

  function initShellTabs() {
    document.querySelectorAll(".lab-step").forEach(function (tab) {
      tab.addEventListener("click", function () { showPanel(tab.getAttribute("data-panel")); });
    });
    var prev = $("step-prev"), next = $("step-next");
    if (prev) prev.addEventListener("click", function () {
      var i = state.panelOrder.indexOf(state.panel);
      if (i > 0) showPanel(state.panelOrder[i - 1]);
    });
    if (next) next.addEventListener("click", function () {
      var i = state.panelOrder.indexOf(state.panel);
      if (i < state.panelOrder.length - 1) showPanel(state.panelOrder[i + 1]);
    });
  }

  /* ── Generic drag & drop assembly ─────────────────────── */

  function createAssembly(host, cfg, hooks) {
    var partsById = {};
    cfg.parts.forEach(function (p) { partsById[p.id] = p; });
    var modesById = {};
    cfg.modes.forEach(function (m) { modesById[m.id] = m; });
    var currentMode = cfg.modes[0].id;
    var assignments = {};
    cfg.modes.forEach(function (m) { assignments[m.id] = {}; });
    var selectedPart = null;
    var drag = null;
    var SVG_NS = "http://www.w3.org/2000/svg";

    var html =
      '<div class="assembly-layout">' +
        '<div class="assembly-main">' +
          '<div class="assembly-top">' +
            (cfg.modes.length > 1 ? '<div class="assembly-modes" role="tablist" aria-label="Этапы сборки">' +
              cfg.modes.map(function (m) {
                return '<button class="assembly-mode' + (m.id === currentMode ? ' is-active' : '') + '" type="button" role="tab" aria-selected="' + (m.id === currentMode ? 'true' : 'false') + '" data-mode="' + m.id + '">' + esc(m.label) + '</button>';
              }).join('') + '</div>' : '<div class="assembly-modes"></div>') +
            '<div class="assembly-tools">' +
              '<button class="btn btn--small" type="button" data-act="hint">Подсказка</button>' +
              '<button class="btn btn--small" type="button" data-act="reset">Сбросить</button>' +
            '</div>' +
          '</div>' +
          '<div class="assembly-scene" data-scene>' +
            cfg.modes.map(function (m) {
              return '<div class="assembly-mode-layer" data-layer="' + m.id + '">' + m.svg + '</div>';
            }).join('') +
          '</div>' +
          '<p class="lab-stage__caption" data-caption></p>' +
        '</div>' +
        '<aside class="assembly-side">' +
          '<h3>Палитра оборудования</h3>' +
          '<p class="assembly-tip">Перетащите деталь на схему или выберите её и нажмите на нужное место. Чтобы убрать деталь, нажмите на неё на схеме.</p>' +
          '<div class="parts-tray" data-tray></div>' +
          '<div class="assembly-status" data-status aria-live="polite"></div>' +
          '<div class="assembly-progress" data-progress></div>' +
          '<button class="btn btn--small" type="button" data-act="go-measure">К измерениям →</button>' +
        '</aside>' +
      '</div>';
    host.innerHTML = html;

    var scene = host.querySelector("[data-scene]");
    var tray = host.querySelector("[data-tray]");
    var statusEl = host.querySelector("[data-status]");
    var progressEl = host.querySelector("[data-progress]");
    var captionEl = host.querySelector("[data-caption]");
    var modesEl = host.querySelector(".assembly-modes");

    function setStatus(text, type) {
      statusEl.textContent = text;
      statusEl.className = "assembly-status" + (type ? " is-" + type : "");
    }

    function modeValid(modeId) {
      var mode = modesById[modeId];
      var a = assignments[modeId];
      return Object.keys(mode.slots).every(function (sid) { return a[sid] === mode.slots[sid].expected; });
    }

    function activeLayer() {
      return host.querySelector('.assembly-mode-layer[data-layer="' + currentMode + '"]');
    }

    function clearDrag() {
      if (drag && drag.ghost && drag.ghost.parentNode) drag.ghost.parentNode.removeChild(drag.ghost);
      document.body.classList.remove("as-dragging");
      host.querySelectorAll(".is-drop-hover").forEach(function (n) { n.classList.remove("is-drop-hover"); });
      document.removeEventListener("pointermove", moveChipDrag);
      document.removeEventListener("pointerup", endPlacedDrag);
      document.removeEventListener("pointercancel", clearDrag);
      drag = null;
    }

    function startPlacedDrag(group, ev) {
      if (group.classList.contains("is-hidden")) return;
      drag = { kind: "placed", partId: group.getAttribute("data-part"), fromSlot: group.getAttribute("data-slot"), el: group, x0: ev.clientX, y0: ev.clientY, moved: false, ghost: null };
      document.addEventListener("pointermove", moveChipDrag);
      document.addEventListener("pointerup", endPlacedDrag);
      document.addEventListener("pointercancel", clearDrag);
    }

    function endPlacedDrag(ev) {
      if (!drag || drag.kind !== "placed") return;
      var d = drag;
      if (!d.moved) { drag = null; return; }
      var slotEl = slotUnderPoint(ev.clientX, ev.clientY);
      var trayRect = tray.getBoundingClientRect();
      var overTray = ev.clientX >= trayRect.left && ev.clientX <= trayRect.right && ev.clientY >= trayRect.top && ev.clientY <= trayRect.bottom;
      clearDrag();
      if (slotEl) {
        var targetSlot = slotEl.getAttribute("data-slot");
        if (targetSlot !== d.fromSlot) placePart(targetSlot, d.partId);
      } else if (overTray) {
        removePart(d.fromSlot);
      } else {
        setStatus("Отпустите деталь на зоне схемы или верните её в палитру, чтобы снять.", "");
      }
    }

    host.querySelectorAll(".as-placed").forEach(function (g) {
      g.addEventListener("pointerdown", function (e) { startPlacedDrag(g, e); });
    });

    function syncWrongTokens(layer) {
      layer.querySelectorAll(".as-wrong-token").forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
      var mode = modesById[currentMode];
      var a = assignments[currentMode];
      Object.keys(mode.slots).forEach(function (sid) {
        var filled = a[sid];
        if (!filled || filled === mode.slots[sid].expected) return;
        var slotEl = layer.querySelector('.as-slot[data-slot="' + sid + '"]');
        if (!slotEl) return;
        var rect = slotEl.querySelector("rect");
        if (!rect) return;
        var x = parseFloat(rect.getAttribute("x")), y = parseFloat(rect.getAttribute("y"));
        var w = parseFloat(rect.getAttribute("width")), h = parseFloat(rect.getAttribute("height"));
        var prt = partsById[filled];
        var g = document.createElementNS(SVG_NS, "g");
        g.setAttribute("class", "as-wrong-token");
        g.setAttribute("data-slot", sid);
        g.setAttribute("data-part", filled);
        g.innerHTML =
          '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="rgba(226,92,74,.13)" stroke="#e25c4a" stroke-width="2" stroke-dasharray="6 4"/>' +
          '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 5) + '" text-anchor="middle" fill="#f0b15f" font-family="monospace" font-size="13">' + esc(prt.glyph) + " · " + esc(prt.label) + '</text>';
        g.addEventListener("pointerdown", function (e) { startPlacedDrag(g, e); });
        g.addEventListener("click", function () { removePart(sid); });
        var svgEl = layer.querySelector("svg");
        if (svgEl) svgEl.appendChild(g); else layer.appendChild(g);
      });
    }

    function render() {
      var mode = modesById[currentMode];
      var a = assignments[currentMode];
    if (modesEl) {
        modesEl.querySelectorAll(".assembly-mode").forEach(function (b) {
          var mid = b.getAttribute("data-mode");
          var active = mid === currentMode;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
          b.classList.toggle("is-done", modeValid(mid));
        });
      }
      host.querySelectorAll(".assembly-mode-layer").forEach(function (layer) {
        layer.classList.toggle("is-hidden", layer.getAttribute("data-layer") !== currentMode);
      });
      var layer = activeLayer();
      if (!layer) return;
      Object.keys(mode.slots).forEach(function (sid) {
        var slotDef = mode.slots[sid];
        var slotEl = layer.querySelector('.as-slot[data-slot="' + sid + '"]');
        var placed = a[sid];
        if (slotEl) slotEl.classList.toggle("is-hidden", !!placed);
        layer.querySelectorAll('.as-placed[data-slot="' + sid + '"]').forEach(function (g) {
          var show = g.getAttribute("data-part") === placed;
          g.classList.toggle("is-hidden", !show);
          g.classList.toggle("is-wrong", show && placed !== slotDef.expected);
        });
      });

      syncWrongTokens(layer);

      // palette
      var used = Object.keys(a).map(function (sid) { return a[sid]; });
      tray.querySelectorAll(".part-chip").forEach(function (chip) {
        var pid = chip.getAttribute("data-part");
        var isUsed = used.indexOf(pid) !== -1;
        chip.classList.toggle("is-used", isUsed);
        chip.classList.toggle("is-selected", selectedPart === pid && !isUsed);
        chip.disabled = isUsed;
        chip.setAttribute("aria-disabled", isUsed ? "true" : "false");
      });

      // caption and progress
      captionEl.textContent = mode.caption || "";
      var slots = Object.keys(mode.slots);
      var okCount = slots.filter(function (sid) { return a[sid] === mode.slots[sid].expected; }).length;
      progressEl.innerHTML =
        '<span class="assembly-progress__count">Собрано: ' + okCount + ' из ' + slots.length + '</span>' +
        '<span class="assembly-progress__slots">' +
          slots.map(function (sid) {
            var def = mode.slots[sid];
            var filled = a[sid];
            var ok = filled === def.expected;
            var label = def.short || def.name;
            return '<span class="slot-mark' + (ok ? " is-ok" : (filled ? " is-wrong" : "")) + '">' + esc(label) + '</span>';
          }).join('') +
        '</span>';
    }

    function notifyChange() {
      var validMap = {};
      cfg.modes.forEach(function (m) { validMap[m.id] = modeValid(m.id); });
      hooks.onChange(currentMode, validMap, assignments);
    }

    function placePart(slotId, partId) {
      var mode = modesById[currentMode];
      var slotDef = mode.slots[slotId];
      if (!slotDef) return;
      var a = assignments[currentMode];
      // remove this part from any other slot in the current mode
      Object.keys(a).forEach(function (sid) { if (a[sid] === partId) delete a[sid]; });
      // if the target slot is occupied by another part, send it back to the palette
      var displaced = (a[slotId] && a[slotId] !== partId) ? a[slotId] : null;
      if (displaced) delete a[slotId];
      a[slotId] = partId;
      selectedPart = null;
      render();
      notifyChange();
      var expected = slotDef.expected;
      if (partId !== expected) {
        var hint = slotDef.reject && slotDef.reject[partId] ? slotDef.reject[partId] : "сюда нужна «" + partsById[expected].label + "».";
        setStatus("«" + partsById[partId].label + "» поставлен(а) в зону «" + slotDef.name + "», но " + hint + " Деталь можно переставить или снять.", "warn");
      } else if (modeValid(currentMode)) {
        setStatus("Установка «" + mode.label.toLowerCase() + "» собрана верно — можно переходить к измерениям.", "ok");
      } else {
        setStatus("«" + partsById[partId].label + "» установлен(а). Продолжайте сборку.", "ok");
      }
    }

    function removePart(slotId) {
      var a = assignments[currentMode];
      if (!a[slotId]) return;
      var pid = a[slotId];
      delete a[slotId];
      render();
      notifyChange();
      setStatus("«" + partsById[pid].label + "» снят(а) со схемы.", "");
    }

    function selectPart(partId) {
      if (selectedPart === partId) {
        selectedPart = null;
        render();
        setStatus("Выбор снят.", "");
        return;
      }
      selectedPart = partId;
      render();
      setStatus("Выбрана деталь «" + partsById[partId].label + "». Нажмите на нужное место на схеме.", "");
    }

    function slotUnderPoint(x, y) {
      var el = document.elementFromPoint(x, y);
      if (!el || !el.closest) return null;
      var layer = activeLayer();
      if (!layer) return null;
      if (!layer.contains(el)) return null;
      var slot = el.closest(".as-slot");
      if (slot) return slot;
      var placed = el.closest(".as-placed");
      if (placed) return layer.querySelector('.as-slot[data-slot="' + placed.getAttribute("data-slot") + '"]');
      var wrong = el.closest(".as-wrong-token");
      if (wrong) return layer.querySelector('.as-slot[data-slot="' + wrong.getAttribute("data-slot") + '"]');
      return null;
    }

    function makeGhost(partId) {
      var g = document.createElement("div");
      g.className = "part-ghost";
      g.textContent = partsById[partId].label;
      document.body.appendChild(g);
      return g;
    }

    function startChipDrag(chip, partId, ev) {
      if (chip.disabled) return;
      ev.preventDefault();
      drag = { partId: partId, chip: chip, x0: ev.clientX, y0: ev.clientY, moved: false, ghost: null };
      try { chip.setPointerCapture(ev.pointerId); } catch (e) {}
    }

    function moveChipDrag(ev) {
      if (!drag) return;
      var dx = ev.clientX - drag.x0, dy = ev.clientY - drag.y0;
      if (!drag.moved && Math.sqrt(dx * dx + dy * dy) > 5) {
        drag.moved = true;
        drag.ghost = makeGhost(drag.partId);
        document.body.classList.add("as-dragging");
      }
      if (!drag.moved) return;
      drag.ghost.style.left = ev.clientX + "px";
      drag.ghost.style.top = ev.clientY + "px";
      host.querySelectorAll(".is-drop-hover").forEach(function (n) { n.classList.remove("is-drop-hover"); });
      var slotEl = slotUnderPoint(ev.clientX, ev.clientY);
      if (slotEl) slotEl.classList.add("is-drop-hover");
    }

    function endChipDrag(ev) {
      if (!drag) return;
      var d = drag;
      if (!d.moved) {
        drag = null;
        selectPart(d.partId);
        return;
      }
      var slotEl = slotUnderPoint(ev.clientX, ev.clientY);
      clearDrag();
      if (slotEl) placePart(slotEl.getAttribute("data-slot"), d.partId);
      else setStatus("Отпустите деталь на подсвеченной зоне схемы.", "warn");
    }

    // palette chips
    cfg.parts.forEach(function (p) {
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "part-chip";
      chip.setAttribute("data-part", p.id);
      chip.innerHTML = '<span class="part-chip__icon" aria-hidden="true">' + esc(p.glyph || "•") + '</span><span class="part-chip__name">' + esc(p.label) + '</span>';
      chip.addEventListener("pointerdown", function (e) { startChipDrag(chip, p.id, e); });
      chip.addEventListener("pointermove", moveChipDrag);
      chip.addEventListener("pointerup", endChipDrag);
      chip.addEventListener("pointercancel", clearDrag);
      chip.addEventListener("click", function (e) {
        if (e.detail === 0 && !chip.disabled) selectPart(p.id); // keyboard activation
      });
      tray.appendChild(chip);
    });

    // scene clicks: select + place or remove
    scene.addEventListener("click", function (e) {
      var layer = activeLayer();
      if (!layer || !e.target.closest) return;
      var placed = e.target.closest(".as-placed");
      if (placed && layer.contains(placed)) {
        if (!placed.classList.contains("is-hidden")) removePart(placed.getAttribute("data-slot"));
        return;
      }
      var slot = e.target.closest(".as-slot");
      if (slot && layer.contains(slot)) {
        var sid = slot.getAttribute("data-slot");
        if (selectedPart) placePart(sid, selectedPart);
        else setStatus("Выберите деталь в палитре или перетащите её на схему.", "");
      }
    });

    if (modesEl) {
      modesEl.querySelectorAll(".assembly-mode").forEach(function (b) {
        b.addEventListener("click", function () {
          var mid = b.getAttribute("data-mode");
          if (mid === currentMode) return;
          currentMode = mid;
          selectedPart = null;
          setStatus("Сборка: «" + modesById[mid].label + "». Перетащите нужные приборы на схему.", "");
          render();
        });
      });
    }

    host.querySelectorAll("[data-act]").forEach(function (b) {
      b.addEventListener("click", function () {
        var act = b.getAttribute("data-act");
        if (act === "reset") {
          assignments[currentMode] = {};
          selectedPart = null;
          render(); notifyChange();
          setStatus("Сборка «" + modesById[currentMode].label.toLowerCase() + "» сброшена.", "");
        } else if (act === "hint") {
          var mode = modesById[currentMode];
          var a = assignments[currentMode];
          var issue = null;
          Object.keys(mode.slots).some(function (sid) {
            var def = mode.slots[sid];
            if (!a[sid]) { issue = "Зона «" + def.name + "» пуста — перетащите сюда «" + partsById[def.expected].label + "»."; return true; }
            if (a[sid] !== def.expected) { issue = "В зоне «" + def.name + "» неверная деталь — нужен(на) «" + partsById[def.expected].label + "»."; return true; }
            return false;
          });
          setStatus(issue || "Всё собрано верно — можно переходить к измерениям.", issue ? "warn" : "ok");
        } else if (act === "go-measure") {
          if (hooks.goMeasure) hooks.goMeasure();
        }
      });
    });

    render();
    setStatus(cfg.hint || "Перетащите приборы из палитры на схему.", "");
    return {
      getModeValid: modeValid,
      getAllValid: function () { return cfg.modes.every(function (m) { return modeValid(m.id); }); },
      getCurrentMode: function () { return currentMode; },
      setStatus: setStatus
    };
  }

  /* ── Friction lab ────────────────────────────────────── */

  function mountFriction(lab, api) {
    var frictionParts = [
      { id: "stand", label: "Штатив", glyph: "Ш" },
      { id: "rail", label: "Рейка (поверхность А)", glyph: "Р" },
      { id: "block", label: "Брусок с крючком", glyph: "Б" },
      { id: "weights", label: "Грузы №1–3", glyph: "Г" },
      { id: "dyn1", label: "Динамометр №1 (±0,02 Н)", glyph: "Д1" },
      { id: "dyn2", label: "Динамометр №2 (±0,1 Н)", glyph: "Д2" }
    ];

    var weighSvg =
      '<svg viewBox="0 0 900 480" class="assembly-svg" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Стол для сборки: взвешивание">' +
        '<rect width="900" height="480" fill="#17110c"/>' +
        '<g stroke="#5c4226" opacity=".14" stroke-width="1"><path d="M0 60H900M0 120H900M0 180H900M0 240H900M0 300H900M0 360H900M0 420H900"/><path d="M60 0V480M180 0V480M300 0V480M420 0V480M540 0V480M660 0V480M780 0V480"/></g>' +
        '<rect x="0" y="436" width="900" height="44" fill="#0f0b08"/><path d="M0 436H900" stroke="#6d4b2b" stroke-width="4"/><path d="M0 444H900" stroke="#2b1d12" stroke-width="8" opacity=".9"/>' +
        '<g class="as-slot" data-slot="stand"><rect x="306" y="62" width="86" height="374" rx="10" fill="rgba(216,138,50,.04)" stroke="#a66b29" stroke-width="1.6" stroke-dasharray="8 6"/><text x="349" y="250" text-anchor="middle" fill="#b7a28a" font-family="Georgia,serif" font-size="16">Штатив</text><text x="349" y="272" text-anchor="middle" fill="#8f7c64" font-family="ui-monospace,monospace" font-size="11">зона 1</text></g>' +
        '<g class="as-placed is-hidden" data-slot="stand" data-part="stand">' +
          '<rect x="316" y="420" width="268" height="16" rx="4" fill="#30231a" stroke="#5c4226" stroke-width="1.6"/><rect x="330" y="70" width="12" height="352" rx="4" fill="#4a3624" stroke="#2a1d12" stroke-width="1.4"/><rect x="340" y="82" width="116" height="11" rx="4" fill="#3b2b1c" stroke="#5c4226" stroke-width="1.4"/><circle cx="340" cy="88" r="8" fill="#2a1d12" stroke="#8a622f" stroke-width="1.4"/>' +
        '</g>' +
        '<g class="as-slot" data-slot="dyn"><rect x="398" y="88" width="104" height="200" rx="12" fill="rgba(216,138,50,.04)" stroke="#a66b29" stroke-width="1.6" stroke-dasharray="8 6"/><text x="450" y="178" text-anchor="middle" fill="#b7a28a" font-family="Georgia,serif" font-size="15">Динамометр</text><text x="450" y="198" text-anchor="middle" fill="#8f7c64" font-family="ui-monospace,monospace" font-size="11">для взвешивания</text></g>' +
        '<g class="as-placed is-hidden" data-slot="dyn" data-part="dyn2">' +
          '<circle cx="450" cy="96" r="11" stroke="#3b2a18" stroke-width="3"/><rect x="414" y="104" width="72" height="224" rx="10" fill="#d7b072" stroke="#4a321c" stroke-width="2.2"/><rect x="424" y="116" width="52" height="188" rx="3" fill="#f1e3c2" stroke="#7b5a32" stroke-width="1"/>' +
          '<g stroke="#3b2a18" stroke-width="1.2"><path d="M424 292h20M424 284.8h10M424 277.6h10M424 270.4h10M424 263.2h10M424 256h20M424 248.8h10M424 241.6h10M424 234.4h10M424 227.2h10M424 220h20M424 212.8h10M424 205.6h10M424 198.4h10M424 191.2h10M424 184h20M424 176.8h10M424 169.6h10M424 162.4h10M424 155.2h10M424 148h20M424 140.8h10M424 133.6h10M424 126.4h10M424 119.2h10M424 112h20"/></g>' +
          '<g font-family="monospace" font-size="10" fill="#3b2a18" text-anchor="end"><text x="470" y="295">0</text><text x="470" y="259">1</text><text x="470" y="223">2</text><text x="470" y="187">3</text><text x="470" y="151">4</text><text x="470" y="115">5</text></g>' +
          '<rect x="444" y="328" width="12" height="16" fill="#5c4226"/><path d="M450 344v10" stroke="#2a1d12" stroke-width="3"/><text x="500" y="150" fill="#e6d1a8" font-size="15" font-family="Georgia,serif">Динамометр №2</text><text x="500" y="170" fill="#b7a28a" font-size="12" font-family="monospace">вес P · ±0,1 Н</text>' +
        '</g>' +
        '<g class="as-placed is-hidden" data-slot="dyn" data-part="dyn1">' +
          '<circle cx="450" cy="96" r="11" stroke="#3b2a18" stroke-width="3"/><rect x="414" y="104" width="72" height="224" rx="10" fill="#d7b072" stroke="#a34a30" stroke-width="2.2"/><rect x="424" y="116" width="52" height="188" rx="3" fill="#f1e3c2" stroke="#7b5a32" stroke-width="1"/>' +
          '<text x="450" y="200" text-anchor="middle" fill="#9a4b18" font-family="monospace" font-size="14">№1</text><text x="450" y="222" text-anchor="middle" fill="#5f4a31" font-family="monospace" font-size="10">±0,02 Н</text><text x="500" y="150" fill="#f0c0a0" font-size="15" font-family="Georgia,serif">Динамометр №1</text><text x="500" y="170" fill="#b7a28a" font-size="12" font-family="monospace">не для взвешивания</text>' +
        '</g>' +
        '<g class="as-slot" data-slot="block"><rect x="374" y="360" width="152" height="76" rx="8" fill="rgba(216,138,50,.04)" stroke="#a66b29" stroke-width="1.6" stroke-dasharray="8 6"/><text x="450" y="403" text-anchor="middle" fill="#b7a28a" font-family="Georgia,serif" font-size="16">Брусок</text></g>' +
        '<g class="as-placed is-hidden" data-slot="block" data-part="block">' +
          '<path d="M450 354c-10 6-44 6-58 18M450 354c10 6 44 6 58 18" stroke="#d8c08e" stroke-width="2" opacity=".85"/>' +
          '<rect x="384" y="376" width="132" height="46" rx="4" fill="#b98a52" stroke="#2b1c10" stroke-width="2.2"/><path d="M392 384h116M392 392h116M392 400h116" stroke="#6d4b2b" stroke-width=".7" opacity=".5"/><text x="450" y="405" text-anchor="middle" fill="#f0e2c6" font-size="11" font-family="monospace">брусок с крючком</text>' +
        '</g>' +
        '<g class="as-slot" data-slot="weights"><rect x="396" y="294" width="108" height="61" rx="8" fill="rgba(216,138,50,.04)" stroke="#a66b29" stroke-width="1.6" stroke-dasharray="8 6"/><text x="450" y="331" text-anchor="middle" fill="#b7a28a" font-family="Georgia,serif" font-size="15">Грузы</text></g>' +
        '<g class="as-placed is-hidden" data-slot="weights" data-part="weights">' +
          '<rect x="408" y="362" width="84" height="14" rx="2" fill="#4c4c55" stroke="#1b1a20" stroke-width="1.4"/><rect x="408" y="348" width="84" height="14" rx="2" fill="#595963" stroke="#1b1a20" stroke-width="1.4"/><rect x="408" y="334" width="84" height="14" rx="2" fill="#666672" stroke="#1b1a20" stroke-width="1.4"/><text x="450" y="373" text-anchor="middle" fill="#f0e2c6" font-size="9" font-family="monospace">1</text><text x="450" y="359" text-anchor="middle" fill="#f0e2c6" font-size="9" font-family="monospace">2</text><text x="450" y="345" text-anchor="middle" fill="#f0e2c6" font-size="9" font-family="monospace">3</text>' +
        '</g>' +
      '</svg>';

    var slideSvg =
      '<svg viewBox="0 0 900 480" class="assembly-svg" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Стол для сборки: скольжение">' +
        '<rect width="900" height="480" fill="#17110c"/>' +
        '<g stroke="#5c4226" opacity=".14" stroke-width="1"><path d="M0 60H900M0 120H900M0 180H900M0 240H900M0 300H900M0 360H900M0 420H900"/><path d="M60 0V480M180 0V480M300 0V480M420 0V480M540 0V480M660 0V480M780 0V480"/></g>' +
        '<rect x="0" y="436" width="900" height="44" fill="#0f0b08"/><path d="M0 436H900" stroke="#6d4b2b" stroke-width="4"/><path d="M0 444H900" stroke="#2b1d12" stroke-width="8" opacity=".9"/>' +
        '<g class="as-slot" data-slot="surface"><rect x="52" y="356" width="800" height="48" rx="8" fill="rgba(216,138,50,.04)" stroke="#a66b29" stroke-width="1.6" stroke-dasharray="8 6"/><text x="452" y="386" text-anchor="middle" fill="#b7a28a" font-family="Georgia,serif" font-size="16">Рейка · поверхность А</text></g>' +
        '<g class="as-placed is-hidden" data-slot="surface" data-part="rail">' +
          '<rect x="60" y="352" width="790" height="20" rx="2" fill="#c9ad7d" stroke="#3b2a18" stroke-width="2"/><path d="M66 358H844" stroke="#e6d1a8" stroke-width="1" opacity=".35"/><g stroke="#3b2a18" stroke-width="1" opacity=".45"><path d="M84 362v10M116 362v10M148 362v10M180 362v10M212 362v10M244 362v10M276 362v10M308 362v10M340 362v10M372 362v10M404 362v10M436 362v10M468 362v10M500 362v10M532 362v10M564 362v10M596 362v10M628 362v10M660 362v10M692 362v10M724 362v10M756 362v10M788 362v10M820 362v10"/></g>' +
          '<rect x="64" y="372" width="782" height="10" fill="#2b1c10" opacity=".85"/><g stroke="#5c4226" stroke-width="1.2" opacity=".5"><path d="M74 382l-8 12M106 382l-8 12M138 382l-8 12M170 382l-8 12M202 382l-8 12M234 382l-8 12M266 382l-8 12M298 382l-8 12M330 382l-8 12M362 382l-8 12M394 382l-8 12M426 382l-8 12M458 382l-8 12M490 382l-8 12M522 382l-8 12M554 382l-8 12M586 382l-8 12M618 382l-8 12M650 382l-8 12M682 382l-8 12M714 382l-8 12M746 382l-8 12M778 382l-8 12M810 382l-8 12M842 382l-8 12"/></g>' +
          '<rect x="704" y="398" width="128" height="28" rx="2" fill="#2e2117" stroke="#8a622f" stroke-width="1.4"/><text x="768" y="417" text-anchor="middle" fill="#f0b15f" font-size="13" font-family="monospace">Поверхность А</text>' +
        '</g>' +
        '<g class="as-slot" data-slot="block"><rect x="144" y="286" width="136" height="60" rx="8" fill="rgba(216,138,50,.04)" stroke="#a66b29" stroke-width="1.6" stroke-dasharray="8 6"/><text x="212" y="322" text-anchor="middle" fill="#b7a28a" font-family="Georgia,serif" font-size="15">Брусок</text></g>' +
        '<g class="as-placed is-hidden" data-slot="block" data-part="block">' +
          '<rect x="150" y="288" width="124" height="64" rx="4" fill="#b98a52" stroke="#2b1c10" stroke-width="2.2"/><path d="M158 298h108M158 308h108M158 318h108M158 328h108M158 338h108" stroke="#6d4b2b" stroke-width=".7" opacity=".45"/><path d="M274 320h26" stroke="#2b1c10" stroke-width="3"/>' +
        '</g>' +
        '<g class="as-slot" data-slot="weights"><rect x="164" y="222" width="96" height="58" rx="8" fill="rgba(216,138,50,.04)" stroke="#a66b29" stroke-width="1.6" stroke-dasharray="8 6"/><text x="212" y="256" text-anchor="middle" fill="#b7a28a" font-family="Georgia,serif" font-size="14">Грузы №1–3</text></g>' +
        '<g class="as-placed is-hidden" data-slot="weights" data-part="weights">' +
          '<rect x="170" y="268" width="84" height="20" rx="2" fill="#4c4c55" stroke="#1b1a20" stroke-width="1.5"/><rect x="170" y="248" width="84" height="20" rx="2" fill="#595963" stroke="#1b1a20" stroke-width="1.5"/><rect x="170" y="228" width="84" height="20" rx="2" fill="#666672" stroke="#1b1a20" stroke-width="1.5"/><text x="212" y="282" text-anchor="middle" fill="#f0e2c6" font-size="11" font-family="monospace">1</text><text x="212" y="262" text-anchor="middle" fill="#f0e2c6" font-size="11" font-family="monospace">2</text><text x="212" y="242" text-anchor="middle" fill="#f0e2c6" font-size="11" font-family="monospace">3</text>' +
        '</g>' +
        '<g class="as-slot" data-slot="pull"><rect x="306" y="284" width="270" height="58" rx="8" fill="rgba(216,138,50,.04)" stroke="#a66b29" stroke-width="1.6" stroke-dasharray="8 6"/><text x="441" y="308" text-anchor="middle" fill="#b7a28a" font-family="Georgia,serif" font-size="15">Динамометр</text><text x="441" y="327" text-anchor="middle" fill="#8f7c64" font-family="ui-monospace,monospace" font-size="11">для силы тяги</text></g>' +
        '<g class="as-placed is-hidden" data-slot="pull" data-part="dyn1">' +
          '<path d="M300 320h14" stroke="#2b1c10" stroke-width="3"/><rect x="310" y="294" width="190" height="52" rx="10" fill="#d7b072" stroke="#4a321c" stroke-width="2.2"/><rect x="322" y="302" width="166" height="36" rx="4" fill="#f1e3c2" stroke="#7b5a32" stroke-width="1"/>' +
          '<g stroke="#3b2a18" stroke-width="1"><path d="M334 304v10M341 304v7M349 304v7M356 304v7M364 304v7M371 304v10M379 304v7M386 304v7M394 304v7M401 304v7M409 304v10M416 304v7M424 304v7M431 304v7M439 304v7M446 304v10M454 304v7M461 304v7M469 304v7M476 304v7M484 304v10"/></g>' +
          '<g font-family="monospace" font-size="9" fill="#3b2a18" text-anchor="middle"><text x="334" y="334">0</text><text x="371" y="334">0,5</text><text x="409" y="334">1,0</text><text x="446" y="334">1,5</text><text x="484" y="334">2,0</text></g>' +
          '<path d="M500 320h14" stroke="#2b1c10" stroke-width="2.6"/><circle cx="522" cy="320" r="10" stroke="#3b2a18" stroke-width="2.6"/><path d="M532 320h12" stroke="#3b2a18" stroke-width="2.6"/><rect x="544" y="308" width="26" height="24" rx="5" fill="#4a3624" stroke="#2a1d12" stroke-width="1.6"/>' +
          '<text x="405" y="280" text-anchor="middle" fill="#e6d1a8" font-size="13" font-family="Georgia,serif">Динамометр №1 · ±0,02 Н</text>' +
        '</g>' +
        '<g class="as-placed is-hidden" data-slot="pull" data-part="dyn2">' +
          '<rect x="310" y="294" width="190" height="52" rx="10" fill="#d7b072" stroke="#a34a30" stroke-width="2.2"/><rect x="322" y="302" width="166" height="36" rx="4" fill="#f1e3c2" stroke="#7b5a32" stroke-width="1"/><text x="405" y="326" text-anchor="middle" fill="#9a4b18" font-family="monospace" font-size="14">№2 · ±0,1 Н</text><text x="405" y="280" text-anchor="middle" fill="#f0c0a0" font-size="13" font-family="Georgia,serif">Динамометр №2</text>' +
        '</g>' +
      '</svg>';

    var frictionCfg = {
      parts: frictionParts,
      modes: [
        {
          id: "weigh", label: "Взвешивание",
          caption: "Соберите установку для взвешивания: штатив, динамометр для измерения веса, брусок и грузы №1–3 на нём.",
          slots: {
            stand: { expected: "stand", accepts: ["stand"], name: "Штатив", short: "Штатив", reject: { rail: "Рейка не нужна: брусок с грузами подвешивают на штативе.", block: "Сначала закрепите штатив.", weights: "Грузы ставят на брусок.", dyn1: "Приборы размещают в своих зонах.", dyn2: "Приборы размещают в своих зонах." } },
            dyn: { expected: "dyn2", accepts: ["dyn1", "dyn2"], name: "Динамометр для взвешивания", short: "Динамометр", wrong: { dyn1: "Динамометр №1 рассчитан на 2 Н и имеет погрешность ±0,02 Н — им измеряют силу тяги. Для взвешивания нужен динамометр №2 (±0,1 Н)." }, reject: { stand: "Штатив уже занял своё место.", rail: "Рейка здесь не нужна.", block: "Брусок подвешивают отдельно.", weights: "Грузы ставят на брусок." } },
            block: { expected: "block", accepts: ["block"], name: "Брусок", short: "Брусок", reject: { rail: "Рейка здесь не нужна: брусок подвешен к динамометру.", stand: "Штатив — в свою зону.", weights: "Грузы ставят на брусок.", dyn1: "Динамометр — в свою зону.", dyn2: "Динамометр — в свою зону." } },
            weights: { expected: "weights", accepts: ["weights"], name: "Грузы №1–3", short: "Грузы", reject: { rail: "Рейка здесь не нужна.", stand: "Штатив — в свою зону.", block: "Сначала закрепите брусок.", dyn1: "Динамометр — в свою зону.", dyn2: "Динамометр — в свою зону." } }
          },
          svg: weighSvg
        },
        {
          id: "slide", label: "Скольжение",
          caption: "Соберите установку для скольжения: рейка (поверхность А), брусок с грузами на рейке и динамометр для силы тяги справа.",
          slots: {
            surface: { expected: "rail", accepts: ["rail"], name: "Рейка · поверхность А", short: "Рейка А", reject: { stand: "Штатив нужен для взвешивания, а не для скольжения.", block: "Брусок ставят на рейку.", weights: "Грузы ставят на брусок.", dyn1: "Динамометр — правее бруска.", dyn2: "Динамометр — правее бруска." } },
            block: { expected: "block", accepts: ["block"], name: "Брусок на рейке", short: "Брусок", reject: { rail: "Рейка уже на месте.", stand: "Штатив здесь не нужен.", weights: "Грузы ставят на брусок.", dyn1: "Динамометр — правее бруска.", dyn2: "Динамометр — правее бруска." } },
            weights: { expected: "weights", accepts: ["weights"], name: "Грузы №1–3 на бруске", short: "Грузы", reject: { rail: "Рейка уже на месте.", stand: "Штатив здесь не нужен.", block: "Сначала поставьте брусок на рейку.", dyn1: "Динамометр — правее бруска.", dyn2: "Динамометр — правее бруска." } },
            pull: { expected: "dyn1", accepts: ["dyn1", "dyn2"], name: "Динамометр для силы тяги", short: "Динамометр", wrong: { dyn2: "Динамометр №2 (±0,1 Н) предназначен для взвешивания. Для измерения силы тяги нужен динамометр №1 — он точнее (±0,02 Н)." }, reject: { rail: "Рейка уже на месте.", stand: "Штатив здесь не нужен.", block: "Брусок ставят на рейку.", weights: "Грузы ставят на брусок." } }
          },
          svg: slideSvg
        }
      ],
      hint: "Перетащите детали из палитры в подсвеченные зоны на схеме."
    };

    var assembly = createAssembly($("panel-assembly"), frictionCfg, {
      onChange: function () {
        resetMeasurements("Сборка изменилась — измерения сброшены.");
      },
      goMeasure: function () { api.go("measure"); }
    });

    /* measurements */
    var measured = { p: null, f: null };
    var busy = false;
    var animToken = 0;
    var M = { P: 4.0, F: 1.0, MU: 0.25, D_P: 0.1, D_F: 0.02, D_MU: 0.01 };

    function measureSkeleton() {
      return (
        '<div class="measure-layout">' +
          '<div class="lab-stage">' +
            '<div class="lab-stage__top"><span class="lab-badge" id="fm-badge">Шаг 3 · Измерения</span><span class="lab-badge lab-badge--model">Виртуальный опыт</span></div>' +
            SVG_FRICTION_MEASURE +
            '<div class="lab-stage__caption" id="fm-caption">Соберите установку на шаге 2, затем измерьте вес P и силу тяги F.</div>' +
          '</div>' +
          '<aside class="lab-panel">' +
            '<div class="measure-actions">' +
              '<button class="btn btn--primary" type="button" id="fm-weigh-btn">▶ Измерить вес P</button>' +
              '<button class="btn btn--primary" type="button" id="fm-slide-btn">▶ Измерить силу F</button>' +
            '</div>' +
            '<div class="readout-grid">' +
              '<div class="readout"><span class="readout__label">Динамометр №2 · вес P</span><span class="readout__value" id="fm-out-p">—</span><span class="readout__err">ΔP = ±0,1 Н</span></div>' +
              '<div class="readout"><span class="readout__label">Динамометр №1 · сила тяги F</span><span class="readout__value" id="fm-out-f">—</span><span class="readout__err">ΔF = ±0,02 Н</span></div>' +
              '<div class="readout readout--accent"><span class="readout__label">Формула коэффициента трения</span><span class="readout__value">μ = Fтяги / P</span><span class="readout__err">посчитайте сами</span></div>' +
            '</div>' +
            '<div class="lab-journal"><h3>Журнал измерений</h3><table><tbody>' +
              '<tr><th>Вес бруска с грузами P</th><td id="fm-j-p">—</td></tr>' +
              '<tr><th>Сила тяги F при равномерном движении</th><td id="fm-j-f">—</td></tr>' +
            '</tbody></table></div>' +
            '<div class="self-check">' +
              '<label class="self-check__label" for="fm-mu-input">Ваш ответ μ</label>' +
              '<div class="self-check__row"><input id="fm-mu-input" type="text" inputmode="decimal" placeholder="например, 0,25" autocomplete="off"><button class="btn btn--small" type="button" id="fm-check-btn">Проверить</button></div>' +
              '<p class="self-check__result" id="fm-check-result" aria-live="polite"></p>' +
            '</div>' +
            '<p class="lab-status" id="fm-status" aria-live="polite"></p>' +
            '<p class="measure-note" id="fm-note"></p>' +
          '</aside>' +
        '</div>'
      );
    }

    function el(id) { return document.getElementById(id); }

    function resetMeasurements(message) {
      if (measured.p === null && measured.f === null) { syncMeasureUI(); return; }
      animToken++;
      busy = false;
      measured.p = null;
      measured.f = null;
      if (el("fm-out-p")) el("fm-out-p").textContent = "—";
      if (el("fm-out-f")) el("fm-out-f").textContent = "—";
      if (el("fm-j-p")) el("fm-j-p").textContent = "—";
      if (el("fm-j-f")) el("fm-j-f").textContent = "—";
      if (el("fm-check-result")) el("fm-check-result").textContent = "";
      if (el("fm-check-result")) el("fm-check-result").className = "self-check__result";
      if (el("fm-status") && message) { el("fm-status").textContent = message; el("fm-status").className = "lab-status"; }
      setDyn2(0); setDyn1(0); setRig(0);
      syncMeasureUI();
    }

    function setDyn2(v) { var p = el("dyn2-pointer"); if (p) p.setAttribute("transform", "translate(0," + (-v * 36).toFixed(2) + ")"); }
    function setDyn1(v) { var p = el("dyn1-pointer"); if (p) p.setAttribute("transform", "translate(" + (v * 75).toFixed(2) + ",0)"); }
    function setRig(px) { var r = el("slide-rig"); if (r) r.setAttribute("transform", "translate(" + px.toFixed(1) + ",0)"); }
    function showMeasureScene(which) {
      var w = el("scene-weigh"), s = el("scene-slide");
      if (w) w.classList.toggle("is-hidden", which !== "weigh");
      if (s) s.classList.toggle("is-hidden", which !== "slide");
      var b = el("fm-badge");
      if (b) b.textContent = which === "weigh" ? "Шаг 3 · Взвешивание" : "Шаг 3 · Скольжение";
    }

    function animate(duration, onFrame, onDone) {
      var token = ++animToken;
      if (reduceMotion()) { onFrame(1); onDone(); return; }
      var start = performance.now();
      function frame(now) {
        if (token !== animToken) return;
        var t = Math.min(1, (now - start) / duration);
        onFrame(t);
        if (t < 1) requestAnimationFrame(frame); else onDone();
      }
      requestAnimationFrame(frame);
    }

    function syncMeasureUI() {
      if (!el("panel-measure")) return;
      var vWeigh = assembly.getModeValid("weigh");
      var vSlide = assembly.getModeValid("slide");
      var wb = el("fm-weigh-btn"), sb = el("fm-slide-btn");
      if (wb) { wb.disabled = !vWeigh || measured.p !== null || busy; wb.textContent = measured.p !== null ? "✓ Вес измерен" : "▶ Измерить вес P"; }
      if (sb) { sb.disabled = !vSlide || measured.f !== null || busy; sb.textContent = measured.f !== null ? "✓ Сила измерена" : "▶ Измерить силу F"; }
      var note = el("fm-note");
      if (note) {
        var missing = [];
        if (!vWeigh) missing.push("взвешивание");
        if (!vSlide) missing.push("скольжение");
        note.textContent = missing.length
          ? "Сначала соберите правильно установку на шаге «Сборка»: " + missing.join(" и ") + "."
          : (measured.p !== null && measured.f !== null ? "Измерения готовы. Вычислите μ = Fтяги / P и проверьте себя — или откройте шаг «Ответ»." : "Установка собрана. Проведите оба измерения.");
      }
      if (!vWeigh && measured.p === null) showMeasureScene("weigh");
      var cap = el("fm-caption");
      if (cap) {
        if (missing.length) cap.textContent = "Сначала соберите установку на шаге «Сборка»: " + missing.join(" и ") + ".";
        else if (measured.p === null) cap.textContent = "Нажмите «Измерить вес P»: брусок с грузами подвешен к динамометру №2.";
        else if (measured.f === null) cap.textContent = "Вес P измерен. Нажмите «Измерить силу F»: динамометр №1 тянет брусок равномерно по поверхности А.";
        else cap.textContent = "Опыт завершён: P = " + fmt(M.P, 1) + " Н, F = " + fmt(M.F, 2) + " Н. Вычислите μ = Fтяги / P и сверьтесь с ответом.";
      }
    }

    function doWeigh() {
      if (busy || measured.p !== null || !assembly.getModeValid("weigh")) return;
      busy = true; syncMeasureUI(); showMeasureScene("weigh");
      setStatusFm("Измеряем вес бруска с грузами динамометром №2…");
      animate(1500, function (t) {
        var eased = 1 - Math.pow(1 - t, 3);
        var v = Math.max(0, Math.min(5, M.P * eased + Math.sin(t * 24) * 0.07 * (1 - t)));
        setDyn2(v);
        if (el("fm-out-p")) el("fm-out-p").textContent = fmt(v, 1) + " Н";
      }, function () {
        setDyn2(M.P);
        measured.p = M.P;
        busy = false;
        if (el("fm-out-p")) el("fm-out-p").textContent = fmt(M.P, 1) + " Н";
        if (el("fm-j-p")) el("fm-j-p").textContent = "(" + fmt(M.P, 1) + " ± " + fmt(M.D_P, 1) + ") Н";
        setStatusFm("Вес P = " + fmt(M.P, 1) + " Н. Теперь измерьте силу тяги F при равномерном движении.");
        syncMeasureUI();
      });
    }

    function doSlide() {
      if (busy || measured.f !== null || !assembly.getModeValid("slide")) return;
      busy = true; syncMeasureUI(); showMeasureScene("slide");
      setStatusFm("Брусок движется равномерно по поверхности А…");
      animate(4200, function (t) {
        setRig(230 * t);
        var jitter = Math.sin(t * 42) * 0.006;
        var v = Math.max(0, M.F * Math.min(1, t * 6) + jitter * (t > 0.08 ? 1 : 0));
        setDyn1(v);
        if (el("fm-out-f")) el("fm-out-f").textContent = fmt(v, 2) + " Н";
      }, function () {
        setRig(230); setDyn1(M.F);
        measured.f = M.F;
        busy = false;
        if (el("fm-out-f")) el("fm-out-f").textContent = fmt(M.F, 2) + " Н";
        if (el("fm-j-f")) el("fm-j-f").textContent = "(" + fmt(M.F, 2) + " ± " + fmt(M.D_F, 2) + ") Н";
        setStatusFm("Сила тяги F = " + fmt(M.F, 2) + " Н. Вычислите μ = Fтяги / P и проверьте себя.");
        syncMeasureUI();
      });
    }

    function setStatusFm(text, type) {
      var s = el("fm-status");
      if (!s) return;
      s.textContent = text;
      s.className = "lab-status" + (type ? " is-" + type : "");
    }

    function checkFriction() {
      var inp = el("fm-mu-input");
      var res = el("fm-check-result");
      if (!inp || !res) return;
      if (measured.p === null || measured.f === null) {
        res.textContent = "Сначала выполните оба измерения.";
        res.className = "self-check__result is-warn";
        return;
      }
      var val = parseFloat(String(inp.value).replace(",", "."));
      if (!isFinite(val)) {
        res.textContent = "Введите число, например 0,25.";
        res.className = "self-check__result is-warn";
        return;
      }
      if (Math.abs(val - M.MU) <= 0.011) {
        res.textContent = "Верно! μ ≈ " + fmt(M.MU, 2) + ". Полное решение — на шаге «Ответ».";
        res.className = "self-check__result is-ok";
      } else {
        res.textContent = "Не сходится. Проверьте: μ = Fтяги / P — разделите силу тяги на вес.";
        res.className = "self-check__result is-warn";
      }
    }

    function mountMeasure() {
      var host = $("panel-measure");
      host.innerHTML = measureSkeleton();
      showMeasureScene("weigh");
      if (el("fm-weigh-btn")) el("fm-weigh-btn").addEventListener("click", doWeigh);
      if (el("fm-slide-btn")) el("fm-slide-btn").addEventListener("click", doSlide);
      if (el("fm-check-btn")) el("fm-check-btn").addEventListener("click", checkFriction);
      if (el("fm-mu-input")) el("fm-mu-input").addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); checkFriction(); }
      });
      syncMeasureUI();
    }

    function answerHTML() {
      return (
        '<article class="solution-sheet">' +
          '<div class="solution-head"><span class="badge badge--oge">ОГЭ</span><span class="badge badge--num">№ 23921</span><span class="badge badge--topic">Механика</span><span class="badge badge--draft">Виртуальный опыт</span></div>' +
          '<h3 class="solution-title">Коэффициент трения скольжения</h3>' +
          '<p class="solution-lead">Правильная сборка установки, измерения и полное решение задания ОГЭ №17 № 23921 с погрешностями.</p>' +
          '<div class="solution-steps">' +
            '<section class="solution-step"><h4><span>1</span> Правильная сборка установки</h4>' +
              '<div class="solution-figure">' + SVG_FRICTION_SOLUTION + '</div>' +
              '<p><strong>Взвешивание:</strong> штатив → динамометр №2 (±0,1 Н) → брусок с грузами №1–3. Брусок с грузами подвешен к динамометру, который показывает вес P.</p>' +
              '<p><strong>Скольжение:</strong> рейка (поверхность А) → брусок с грузами №1–3 на рейке → динамометр №1 (±0,02 Н) прикреплён к крюку бруска и тянет его горизонтально.</p>' +
            '</section>' +
            '<section class="solution-step"><h4><span>2</span> Формула для расчёта</h4>' +
              '<p>При равномерном движении бруска сила тяги равна силе трения скольжения: <em>Fтяги = Fтр</em>. На горизонтальной рейке сила нормального давления равна весу бруска с грузами: <em>N = P</em>. Тогда:</p>' +
              '<p class="formula formula--block">Fтр = μN,&nbsp;&nbsp; μ = Fтр / P = Fтяги / P</p>' +
            '</section>' +
            '<section class="solution-step"><h4><span>3</span> Результаты измерений</h4>' +
              '<div class="table-wrap"><table><thead><tr><th>Измеряемая величина</th><th>Прибор</th><th>Результат с погрешностью</th></tr></thead><tbody>' +
                '<tr><td>Вес бруска с грузами P</td><td>Динамометр №2, Δ = ±0,1 Н</td><td><strong>(4,0 ± 0,1) Н</strong></td></tr>' +
                '<tr><td>Сила тяги (трения) Fтяги</td><td>Динамометр №1, Δ = ±0,02 Н</td><td><strong>(1,00 ± 0,02) Н</strong></td></tr>' +
              '</tbody></table></div>' +
              '<p class="solution-hint">В опыте: брусок 100 г + три груза по 100 г; g = 10 Н/кг, поэтому P = m·g = 0,4·10 = 4,0 Н.</p>' +
            '</section>' +
            '<section class="solution-step"><h4><span>4</span> Вычисление коэффициента трения</h4>' +
              '<p class="formula formula--block">μ = Fтяги / P = 1,00 / 4,0 = 0,25</p>' +
              '<p>Относительная погрешность:</p>' +
              '<p class="formula formula--block">ε = ΔF / F + ΔP / P = 0,02 / 1,00 + 0,1 / 4,0 = 0,045 ≈ 4,5 %</p>' +
              '<p>Абсолютная погрешность коэффициента:</p>' +
              '<p class="formula formula--block">Δμ = ε · μ ≈ 0,045 · 0,25 ≈ 0,01</p>' +
            '</section>' +
            '<section class="solution-step solution-step--answer"><h4><span>5</span> Ответ</h4>' +
              '<p class="solution-answer">μ = 0,25 <span>(с учётом погрешности: μ = 0,25 ± 0,01)</span></p>' +
              '<p>Коэффициент трения скольжения между бруском с тремя грузами и поверхностью рейки А равен <strong>0,25</strong>.</p>' +
            '</section>' +
          '</div>' +
          '<div class="solution-foot"><p class="solution-note">Правильная сборка и расчёт соответствуют заданию № 23921; погрешности приборов взяты из условия (±0,02 Н и ±0,1 Н).</p><button class="btn btn--primary" type="button" data-goto="assembly">↑ К сборке</button></div>' +
        '</article>'
      );
    }

    function mountAnswer() {
      var host = $("panel-answer");
      host.innerHTML = answerHTML();
      host.querySelectorAll("[data-goto]").forEach(function (b) {
        b.addEventListener("click", function () { api.go(b.getAttribute("data-goto")); });
      });
    }

    function initMeasure() {
      mountMeasure();
      mountAnswer();
    }

    // initial build
    mountMeasure();
    mountAnswer();

    return {
      onShow: function (panel) {
        if (panel === "measure") syncMeasureUI();
      }
    };
  }

  /* ── Electric lab ────────────────────────────────────── */

  function dialSvg(id, cx, cy, label, unit, max, majors) {
    var R = 118, inner = 88;
    var s = '';
    for (var i = 0; i <= 10; i++) {
      var frac = i / 10;
      var ang = (-90 + frac * 180) * Math.PI / 180;
      var x1 = cx + Math.sin(ang) * inner, y1 = cy - Math.cos(ang) * inner;
      var x2 = cx + Math.sin(ang) * R, y2 = cy - Math.cos(ang) * R;
      s += '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" stroke="#3b2a18" stroke-width="' + (i % 5 === 0 ? 2.4 : 1.2) + '"/>';
    }
    majors.forEach(function (m) {
      var frac = m / max;
      var ang = (-90 + frac * 180) * Math.PI / 180;
      var lx = cx + Math.sin(ang) * 136, ly = cy - Math.cos(ang) * 136 + 4;
      s += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" font-family="monospace" font-size="12" fill="#3b2a18">' + String(m).replace('.', ',') + '</text>';
    });
    return '<g class="dial" data-dial="' + id + '">' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="146" fill="#f0e0be" stroke="#8b6a3e" stroke-width="4"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="132" fill="none" stroke="#b08f5b" stroke-width="1"/>' +
      '<path d="M' + (cx - 108) + ' ' + (cy + 42) + ' A114 114 0 0 1 ' + (cx + 108) + ' ' + (cy + 42) + '" fill="none" stroke="#8b6a3e" stroke-width="2"/>' +
      s +
      '<line id="' + id + '" x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="' + (cy - 104) + '" stroke="#9a4b18" stroke-width="4" stroke-linecap="round" transform="rotate(-90 ' + cx + ' ' + cy + ')"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="10" fill="#4a3320" stroke="#2a1d12" stroke-width="2"/>' +
      '<text x="' + cx + '" y="' + (cy + 84) + '" text-anchor="middle" fill="#33241a" font-family="Georgia,serif" font-size="20">' + label + '</text>' +
      '<text x="' + cx + '" y="' + (cy + 106) + '" text-anchor="middle" fill="#6b5335" font-family="monospace" font-size="13">' + unit + '</text>' +
    '</g>';
  }

  function circuitSchemeSvg() {
    return '<svg viewBox="0 0 940 440" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Электрическая схема: источник, ключ, реостат, амперметр, резистор R1 последовательно; вольтметр параллельно резистору">' +
      '<rect x="1" y="1" width="938" height="438" stroke="#8b6a3e" stroke-width="1"/>' +
      '<g stroke="#4b3620" stroke-width="3" stroke-linecap="round">' +
        '<path d="M110 150H220M290 150H365M460 150H540M610 150H720M720 150V210M720 300V360M720 360H140M140 360V290M140 210V150"/>' +
        '<path d="M720 200H850V250M850 330V340H720"/>' +
      '</g>' +
      '<g fill="#f0e0be" stroke="#4b3620" stroke-width="2">' +
        '<rect x="105" y="235" width="70" height="55" rx="4"/><rect x="220" y="120" width="70" height="60" rx="4"/><rect x="365" y="120" width="95" height="60" rx="4"/><rect x="540" y="120" width="70" height="60" rx="4"/><rect x="685" y="240" width="70" height="48" rx="4"/><circle cx="850" cy="290" r="42"/>' +
      '</g>' +
      '<g fill="none" stroke="#33241a" stroke-width="2.4">' +
        '<path d="M120 247v30M132 240v44M144 247v30M156 240v44M168 247v30"/>' +
        '<path d="M232 150l30-16M262 134l16 16"/><circle cx="232" cy="150" r="4" fill="#33241a"/><circle cx="276" cy="150" r="4" fill="#33241a"/>' +
        '<path d="M385 165l24-28M409 137l30 12"/><circle cx="409" cy="137" r="4" fill="#33241a"/>' +
      '</g>' +
      '<g font-family="Georgia,serif" font-size="20" fill="#33241a" text-anchor="middle">' +
        '<text x="575" y="156">A</text><text x="850" y="298">V</text><text x="720" y="268" font-family="monospace" font-size="14">R1</text>' +
      '</g>' +
      '<g font-family="monospace" font-size="13" fill="#33241a">' +
        '<text x="140" y="322">источник</text><text x="255" y="204">ключ</text><text x="412" y="204">реостат</text><text x="575" y="204">амперметр</text><text x="690" y="322">резистор R1</text><text x="818" y="358">вольтметр</text>' +
      '</g></svg>';
  }

  function mountElectric(lab, api) {
    var parts = [
      { id: "source", label: "Источник тока", glyph: "И" },
      { id: "switch", label: "Ключ", glyph: "К" },
      { id: "rheostat", label: "Реостат", glyph: "Р" },
      { id: "ammeter", label: "Амперметр", glyph: "A" },
      { id: "resistor", label: "Резистор R1", glyph: "R" },
      { id: "voltmeter", label: "Вольтметр", glyph: "V" }
    ];

    function toggleElectricFlow(on) {
      var f = document.querySelector("#panel-assembly .current-flow");
      if (f) f.classList.toggle("is-on", !!on);
    }

    function slotBox(sid, x, y, w, h, label, sub) {
      return '<g class="as-slot" data-slot="' + sid + '"><rect x="' + (x - 6) + '" y="' + (y - 6) + '" width="' + (w + 12) + '" height="' + (h + 12) + '" rx="10" fill="rgba(216,138,50,.05)" stroke="#a66b29" stroke-width="1.6" stroke-dasharray="7 5"/><text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 5) + '" text-anchor="middle" fill="#b7a28a" font-family="Georgia,serif" font-size="15">' + label + '</text>' + (sub ? '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 24) + '" text-anchor="middle" fill="#8f7c64" font-family="monospace" font-size="10">' + sub + '</text>' : '') + '</g>';
    }
    function placed(sid, part, inner) {
      return '<g class="as-placed is-hidden" data-slot="' + sid + '" data-part="' + part + '">' + inner + '</g>';
    }

    var wires = '<g stroke="#5c4226" stroke-width="7" stroke-linecap="round"><path d="M140 150H220M290 150H365M460 150H540M610 150H720M720 150V210M720 330V360M720 360H140M140 360V280M140 240V150"/><path d="M720 200H810V240M810 340V360H720" stroke-width="5"/></g>' +
      '<g stroke="#d8b277" stroke-width="2.4" stroke-linecap="round"><path d="M140 150H220M290 150H365M460 150H540M610 150H720M720 150V210M720 330V360M720 360H140M140 360V280M140 240V150"/><path d="M720 200H810V240M810 340V360H720" stroke-width="2"/></g>';

    var circuitSvg =
      '<svg viewBox="0 0 900 480" class="assembly-svg" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Сборка электрической цепи">' +
        '<rect width="900" height="480" fill="#17110c"/><g stroke="#5c4226" opacity=".14" stroke-width="1"><path d="M0 60H900M0 120H900M0 180H900M0 240H900M0 300H900M0 360H900M0 420H900"/><path d="M60 0V480M180 0V480M300 0V480M420 0V480M540 0V480M660 0V480M780 0V480"/></g>' +
        '<rect x="0" y="436" width="900" height="44" fill="#0f0b08"/><path d="M0 436H900" stroke="#6d4b2b" stroke-width="4"/>' +
        wires +
        slotBox("source", 100, 240, 80, 70, "Источник", "последовательно") +
        '<g class="as-placed is-hidden" data-slot="source" data-part="source"><rect x="96" y="236" width="88" height="78" rx="5" fill="#f0e0be" stroke="#4b3620" stroke-width="2.2"/><g stroke="#33241a" stroke-width="2.4"><path d="M110 252v46M122 242v66M134 252v46M146 242v66M158 252v46M170 252v46"/></g><text x="130" y="334" text-anchor="middle" fill="#f0b15f" font-family="monospace" font-size="12">источник</text></g>' +
        slotBox("switch", 220, 120, 70, 60, "Ключ", "замыкает цепь") +
        '<g class="as-placed is-hidden" data-slot="switch" data-part="switch"><rect x="216" y="116" width="78" height="68" rx="5" fill="#f0e0be" stroke="#4b3620" stroke-width="2.2"/><path d="M228 158l32-26" stroke="#33241a" stroke-width="3"/><circle cx="228" cy="158" r="5" fill="#33241a"/><circle cx="260" cy="132" r="5" fill="#33241a"/><text x="255" y="204" text-anchor="middle" fill="#e6d1a8" font-family="monospace" font-size="12">ключ</text></g>' +
        slotBox("rheostat", 365, 120, 95, 60, "Реостат", "меняет сопротивление") +
        '<g class="as-placed is-hidden" data-slot="rheostat" data-part="rheostat"><rect x="361" y="116" width="103" height="68" rx="5" fill="#f0e0be" stroke="#4b3620" stroke-width="2.2"/><path d="M374 166l34-30 34 12" stroke="#33241a" stroke-width="2.6" fill="none"/><circle cx="442" cy="148" r="5" fill="#33241a"/><text x="412" y="204" text-anchor="middle" fill="#e6d1a8" font-family="monospace" font-size="12">реостат</text></g>' +
        slotBox("ammeter", 540, 120, 70, 60, "Амперметр", "последовательно") +
        '<g class="as-placed is-hidden" data-slot="ammeter" data-part="ammeter"><rect x="536" y="116" width="78" height="68" rx="5" fill="#f0e0be" stroke="#4b3620" stroke-width="2.2"/><circle cx="575" cy="150" r="23" fill="none" stroke="#33241a" stroke-width="2.4"/><text x="575" y="158" text-anchor="middle" fill="#33241a" font-family="Georgia,serif" font-size="22">A</text><text x="575" y="204" text-anchor="middle" fill="#e6d1a8" font-family="monospace" font-size="12">амперметр</text></g>' +
        slotBox("resistor", 652, 238, 96, 96, "Резистор R1", "принимает ток") +
        '<g class="as-placed is-hidden" data-slot="resistor" data-part="resistor"><rect x="656" y="236" width="128" height="98" rx="5" fill="#f0e0be" stroke="#4b3620" stroke-width="2.2"/><rect x="688" y="252" width="64" height="34" fill="none" stroke="#33241a" stroke-width="2.4"/><text x="720" y="278" text-anchor="middle" fill="#33241a" font-family="monospace" font-size="16">R1</text><text x="720" y="352" text-anchor="middle" fill="#e6d1a8" font-family="monospace" font-size="12">резистор R1</text></g>' +
        slotBox("voltmeter", 766, 250, 108, 80, "Вольтметр", "параллельно R1") +
        '<g class="as-placed is-hidden" data-slot="voltmeter" data-part="voltmeter"><rect x="772" y="246" width="114" height="92" rx="5" fill="#f0e0be" stroke="#4b3620" stroke-width="2.2"/><circle cx="829" cy="286" r="26" fill="none" stroke="#33241a" stroke-width="2.4"/><text x="829" y="296" text-anchor="middle" fill="#33241a" font-family="Georgia,serif" font-size="24">V</text><text x="829" y="356" text-anchor="middle" fill="#e6d1a8" font-family="monospace" font-size="12">вольтметр</text></g>' +
        '<path class="current-flow" d="M140 150H220M290 150H365M460 150H540M610 150H720V210M720 330V360H140V280M140 240V150"/>' +
        '<text x="70" y="70" fill="#e6d1a8" font-family="Georgia,serif" font-size="18">Соберите электрическую цепь: приборы — на свои места</text>' +
        '<text x="70" y="94" fill="#b7a28a" font-family="monospace" font-size="12">вольтметр — параллельно резистору R1, амперметр — последовательно</text>' +
      '</svg>';

    var eCfg = {
      parts: parts,
      modes: [{
        id: "circuit", label: "Цепь",
        caption: "Соберите цепь: источник, ключ, реостат, амперметр и резистор R1 — последовательно; вольтметр — параллельно резистору R1.",
        slots: {
          source: { expected: "source", accepts: ["source"], name: "Источник тока", short: "Источник", reject: { switch: "Ключ ставят в разрыв цепи сверху.", rheostat: "Реостат — в верхнюю ветвь.", ammeter: "Амперметр включают последовательно.", resistor: "Резистор R1 — на правой ветви.", voltmeter: "Вольтметр — параллельно резистору R1." } },
          switch: { expected: "switch", accepts: ["switch"], name: "Ключ", short: "Ключ", reject: { source: "Источник — на левой ветви.", rheostat: "Реостат — правее ключа.", ammeter: "Амперметр — правее реостата.", resistor: "Резистор R1 — на правой ветви.", voltmeter: "Вольтметр — параллельно резистору R1." } },
          rheostat: { expected: "rheostat", accepts: ["rheostat"], name: "Реостат", short: "Реостат", reject: { source: "Источник — слева.", switch: "Ключ — левее реостата.", ammeter: "Амперметр — правее реостата.", resistor: "Резистор R1 — на правой ветви.", voltmeter: "Вольтметр — параллельно резистору R1." } },
          ammeter: { expected: "ammeter", accepts: ["ammeter"], name: "Амперметр", short: "Амперметр", reject: { source: "Источник — слева.", switch: "Ключ — левее.", rheostat: "Реостат — левее амперметра.", resistor: "Резистор R1 — на правой ветви.", voltmeter: "Вольтметр включают параллельно резистору R1, а не в разрыв цепи." } },
          resistor: { expected: "resistor", accepts: ["resistor"], name: "Резистор R1", short: "R1", reject: { source: "Источник — слева.", switch: "Ключ — в верхней ветви.", rheostat: "Реостат — в верхней ветви.", ammeter: "Амперметр — в верхней ветви.", voltmeter: "Вольтметр — в параллельной ветви справа." } },
          voltmeter: { expected: "voltmeter", accepts: ["voltmeter"], name: "Вольтметр", short: "Вольтметр", reject: { source: "Источник — слева.", switch: "Ключ — в верхней ветви.", rheostat: "Реостат — в верхней ветви.", ammeter: "Амперметр включают последовательно, а вольтметр — параллельно резистору R1.", resistor: "Резистор R1 — на основной правой ветви." } }
        },
        svg: circuitSvg
      }],
      hint: "Перетащите приборы из палитры на отмеченные места схемы."
    };

    var assembly = createAssembly($("panel-assembly"), eCfg, {
      onChange: function (mode, validMap) { toggleElectricFlow(validMap && validMap[mode]); resetElectricMeasurements("Сборка изменилась — измерения сброшены."); },
      goMeasure: function () { api.go("measure"); }
    });

    /* electric measurements */
    var E = { EMF: 4.5, R1: 5.0, RHEO_MAX: 10, TARGET_I: 0.5, D_I: 0.02, D_U: 0.1, T: 300 };
    var measured = { i: null, u: null, done: false };

    function electricMeasureSkeleton() {
      var svg =
        '<svg viewBox="0 0 900 420" class="measure-dials" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Показания амперметра и вольтметра">' +
          '<rect width="900" height="420" fill="#17110c"/>' +
          '<g stroke="#5c4226" opacity=".14"><path d="M0 60H900M0 120H900M0 180H900M0 240H900M0 300H900M0 360H900"/><path d="M60 0V420M180 0V420M300 0V420M420 0V420M540 0V420M660 0V420M780 0V420"/></g>' +
          dialSvg("em-needle-i", 240, 220, "Амперметр", "A · предел 1 А", 1.0, [0, 0.5, 1]) +
          dialSvg("em-needle-u", 660, 220, "Вольтметр", "V · предел 5 В", 5.0, [0, 2.5, 5]) +
        '</svg>';
      return (
        '<div class="measure-layout">' +
          '<div class="lab-stage">' +
            '<div class="lab-stage__top"><span class="lab-badge">Шаг 3 · Измерения</span><span class="lab-badge lab-badge--model">Виртуальный опыт</span></div>' +
            svg +
            '<div class="lab-stage__caption" id="em-caption">Соберите цепь на шаге 2 и замкните ключ. Ползунком реостата установите силу тока 0,50 А.</div>' +
          '</div>' +
          '<aside class="lab-panel">' +
            '<div class="rheo-control">' +
              '<label for="em-rheo" class="rheo-control__label">Ползунок реостата: <strong id="em-rheo-val">10,0 Ом</strong></label>' +
              '<input id="em-rheo" type="range" min="0" max="10" step="0.5" value="10" aria-label="Сопротивление реостата">' +
              '<div class="rheo-control__hint" id="em-target-hint">Установите ток 0,50 А</div>' +
            '</div>' +
            '<div class="readout-grid">' +
              '<div class="readout"><span class="readout__label">Амперметр · сила тока I</span><span class="readout__value" id="em-out-i">—</span><span class="readout__err">ΔI = ±0,02 А</span></div>' +
              '<div class="readout"><span class="readout__label">Вольтметр · напряжение U на R1</span><span class="readout__value" id="em-out-u">—</span><span class="readout__err">ΔU = ±0,1 В</span></div>' +
              '<div class="readout readout--accent"><span class="readout__label">Работа тока</span><span class="readout__value">A = U · I · t</span><span class="readout__err">t = 5 мин = 300 с</span></div>' +
            '</div>' +
            '<div class="measure-actions"><button class="btn btn--primary" type="button" id="em-fix-btn" disabled>▶ Зафиксировать измерения</button></div>' +
            '<div class="lab-journal"><h3>Журнал измерений</h3><table><tbody>' +
              '<tr><th>Сила тока I</th><td id="em-j-i">—</td></tr>' +
              '<tr><th>Напряжение U</th><td id="em-j-u">—</td></tr>' +
              '<tr><th>Время t</th><td id="em-j-t">5 мин = 300 с</td></tr>' +
            '</tbody></table></div>' +
            '<div class="self-check">' +
              '<label class="self-check__label" for="em-a-input">Ваш ответ A, Дж</label>' +
              '<div class="self-check__row"><input id="em-a-input" type="text" inputmode="decimal" placeholder="например, 375" autocomplete="off"><button class="btn btn--small" type="button" id="em-check-btn">Проверить</button></div>' +
              '<p class="self-check__result" id="em-check-result" aria-live="polite"></p>' +
            '</div>' +
            '<p class="lab-status" id="em-status" aria-live="polite"></p>' +
            '<p class="measure-note" id="em-note"></p>' +
          '</aside>' +
        '</div>'
      );
    }

    function eel(id) { return document.getElementById(id); }

    function currentFor(rheo) { return E.EMF / (E.R1 + rheo); }
    function voltageFor(i) { return i * E.R1; }

    function dialAngle(value, max) { return -90 + Math.max(0, Math.min(1, value / max)) * 180; }

    function updateLiveMeters() {
      if (!eel("em-rheo")) return;
      var rr = parseFloat(eel("em-rheo").value);
      var i = currentFor(rr);
      var u = voltageFor(i);
      if (eel("em-rheo-val")) eel("em-rheo-val").textContent = fmt(rr, 1) + " Ом";
      if (eel("em-out-i")) eel("em-out-i").textContent = fmt(i, 2) + " А";
      if (eel("em-out-u")) eel("em-out-u").textContent = fmt(u, 2) + " В";
      var ni = eel("em-needle-i"), nu = eel("em-needle-u");
      if (ni) ni.setAttribute("transform", "rotate(" + dialAngle(i, 1.0).toFixed(1) + " 240 220)");
      if (nu) nu.setAttribute("transform", "rotate(" + dialAngle(u, 5.0).toFixed(1) + " 660 220)");
      var ok = Math.abs(i - E.TARGET_I) <= 0.005;
      var hint = eel("em-target-hint");
      if (hint) {
        hint.textContent = measured.done ? "Измерения зафиксированы" : (ok ? "Ток 0,50 А установлен — можно фиксировать измерения" : "Ток " + fmt(i, 2) + " А · установите 0,50 А");
        hint.className = "rheo-control__hint" + (ok ? " is-ok" : "");
      }
      var fix = eel("em-fix-btn");
      if (fix) {
        var validAss = assembly.getModeValid("circuit");
        fix.disabled = !validAss || !ok || measured.done;
        fix.textContent = measured.done ? "✓ Измерения зафиксированы" : "▶ Зафиксировать измерения";
      }
      if (eel("em-rheo")) eel("em-rheo").disabled = measured.done || !assembly.getModeValid("circuit");
    }

    function syncElectricUI() {
      if (!eel("panel-measure")) return;
      var valid = assembly.getModeValid("circuit");
      var note = eel("em-note");
      if (note) note.textContent = valid ? (measured.done ? "Измерения готовы. Вычислите A = U·I·t и проверьте себя — или откройте шаг «Ответ»." : "Цепь собрана. Замкните ключ (он уже в цепи) и установите ток 0,50 А ползунком реостата.") : "Сначала соберите правильно электрическую цепь на шаге «Сборка».";
      var rheo = eel("em-rheo");
      if (rheo) rheo.disabled = measured.done || !valid;
      var cap = eel("em-caption");
      if (cap) {
        cap.textContent = !valid
          ? "Сначала соберите электрическую цепь на шаге «Сборка»."
          : (measured.done
            ? "Измерения зафиксированы: I = 0,50 А, U = 2,50 В, t = 5 мин. Вычислите A = U·I·t."
            : "Ключ замкнут. Ползунком реостата установите силу тока 0,50 А — следите за амперметром.");
      }
      updateLiveMeters();
    }

    function resetElectricMeasurements(msg) {
      if (!measured.done && measured.i === null) { syncElectricUI(); return; }
      measured = { i: null, u: null, done: false };
      if (eel("em-j-i")) eel("em-j-i").textContent = "—";
      if (eel("em-j-u")) eel("em-j-u").textContent = "—";
      if (eel("em-j-t")) eel("em-j-t").textContent = "5 мин = 300 с";
      if (eel("em-rheo")) eel("em-rheo").value = "10";
      if (eel("em-check-result")) { eel("em-check-result").textContent = ""; eel("em-check-result").className = "self-check__result"; }
      if (eel("em-status") && msg) { eel("em-status").textContent = msg; eel("em-status").className = "lab-status"; }
      syncElectricUI();
    }

    function fixElectric() {
      if (measured.done || !assembly.getModeValid("circuit")) return;
      var rr = parseFloat(eel("em-rheo").value);
      var i = currentFor(rr), u = voltageFor(i);
      if (Math.abs(i - E.TARGET_I) > 0.005) {
        if (eel("em-status")) { eel("em-status").textContent = "Сначала установите силу тока 0,50 А с помощью реостата."; eel("em-status").className = "lab-status is-warn"; }
        return;
      }
      measured.i = E.TARGET_I;
      measured.u = voltageFor(E.TARGET_I);
      measured.done = true;
      if (eel("em-j-i")) eel("em-j-i").textContent = "(" + fmt(measured.i, 2) + " ± " + fmt(E.D_I, 2) + ") А";
      if (eel("em-j-u")) eel("em-j-u").textContent = "(" + fmt(measured.u, 2) + " ± " + fmt(E.D_U, 2) + ") В";
      if (eel("em-status")) { eel("em-status").textContent = "Сила тока I = 0,50 А, напряжение U = 2,50 В, t = 5 мин. Вычислите работу тока A = U·I·t."; eel("em-status").className = "lab-status"; }
      syncElectricUI();
    }

    function checkElectric() {
      var inp = eel("em-a-input"), res = eel("em-check-result");
      if (!inp || !res) return;
      if (!measured.done) { res.textContent = "Сначала зафиксируйте измерения."; res.className = "self-check__result is-warn"; return; }
      var val = parseFloat(String(inp.value).replace(",", ".").replace(/\s/g, ""));
      if (!isFinite(val)) { res.textContent = "Введите число в джоулях, например 375."; res.className = "self-check__result is-warn"; return; }
      var correct = measured.u * measured.i * E.T; // 375
      if (Math.abs(val - correct) <= 30) {
        res.textContent = "Верно! A ≈ " + fmt(correct, 0) + " Дж (с учётом погрешности ±30 Дж). Полное решение — на шаге «Ответ».";
        res.className = "self-check__result is-ok";
      } else {
        res.textContent = "Не сходится. Проверьте: A = U·I·t, время 5 мин переведите в секунды.";
        res.className = "self-check__result is-warn";
      }
    }

    function mountElectricMeasure() {
      var host = $("panel-measure");
      host.innerHTML = electricMeasureSkeleton();
      var rheo = eel("em-rheo");
      if (rheo) rheo.addEventListener("input", function () { if (!measured.done) updateLiveMeters(); });
      if (eel("em-fix-btn")) eel("em-fix-btn").addEventListener("click", fixElectric);
      if (eel("em-check-btn")) eel("em-check-btn").addEventListener("click", checkElectric);
      if (eel("em-a-input")) eel("em-a-input").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); checkElectric(); } });
      syncElectricUI();
    }

    function electricAnswerHTML() {
      return (
        '<article class="solution-sheet">' +
          '<div class="solution-head"><span class="badge badge--oge">ОГЭ</span><span class="badge badge--num">№ 23966</span><span class="badge badge--topic">Электродинамика</span><span class="badge badge--draft">Виртуальный опыт</span></div>' +
          '<h3 class="solution-title">Работа электрического тока</h3>' +
          '<p class="solution-lead">Правильная сборка цепи, измерения и полное решение задания ОГЭ №17 № 23966.</p>' +
          '<div class="solution-steps">' +
            '<section class="solution-step"><h4><span>1</span> Правильная сборка цепи</h4>' +
              '<div class="solution-figure">' + circuitSchemeSvg() + '</div>' +
              '<p><strong>Последовательно:</strong> источник тока → ключ → реостат → амперметр → резистор R1. <strong>Вольтметр</strong> подключён параллельно резистору R1. Ключ замыкает цепь, ползунок реостата задаёт силу тока.</p>' +
            '</section>' +
            '<section class="solution-step"><h4><span>2</span> Формула для расчёта</h4>' +
              '<p>Работа электрического тока на участке цепи равна произведению напряжения на этом участке, силы тока и времени:</p>' +
              '<p class="formula formula--block">A = U · I · t</p>' +
              '<p>Время переводим в секунды: <em>t = 5 мин = 300 с</em>.</p>' +
            '</section>' +
            '<section class="solution-step"><h4><span>3</span> Результаты измерений</h4>' +
              '<div class="table-wrap"><table><thead><tr><th>Измеряемая величина</th><th>Прибор</th><th>Результат с погрешностью</th></tr></thead><tbody>' +
                '<tr><td>Сила тока I в цепи</td><td>Амперметр, Δ = ±0,02 А</td><td><strong>(0,50 ± 0,02) А</strong></td></tr>' +
                '<tr><td>Напряжение U на резисторе R1</td><td>Вольтметр, Δ = ±0,1 В</td><td><strong>(2,50 ± 0,10) В</strong></td></tr>' +
                '<tr><td>Время t</td><td>—</td><td><strong>5 мин = 300 с</strong></td></tr>' +
              '</tbody></table></div>' +
              '<p class="solution-hint">Резистор R1 = 5 Ом; при силе тока 0,50 А напряжение U = I·R1 = 2,5 В (в модели).</p>' +
            '</section>' +
            '<section class="solution-step"><h4><span>4</span> Вычисление работы тока</h4>' +
              '<p class="formula formula--block">A = U · I · t = 2,50 · 0,50 · 300 = 375 Дж</p>' +
              '<p>Относительная погрешность (время задано точно):</p>' +
              '<p class="formula formula--block">ε = ΔU / U + ΔI / I = 0,10 / 2,50 + 0,02 / 0,50 = 0,04 + 0,04 = 0,08 = 8 %</p>' +
              '<p>Абсолютная погрешность работы:</p>' +
              '<p class="formula formula--block">ΔA = ε · A = 0,08 · 375 = 30 Дж</p>' +
            '</section>' +
            '<section class="solution-step solution-step--answer"><h4><span>5</span> Ответ</h4>' +
              '<p class="solution-answer">A = 375 Дж <span>(≈ 3,8 · 10² Дж; с учётом погрешности A = 375 ± 30 Дж)</span></p>' +
              '<p>Работа электрического тока, протекающего через резистор R1 за 5 минут при силе тока 0,5 А, равна <strong>375 Дж</strong>.</p>' +
            '</section>' +
          '</div>' +
          '<div class="solution-foot"><p class="solution-note">Правильная сборка и расчёт соответствуют заданию № 23966; погрешности приборов взяты из условия (±0,1 В и ±0,02 А).</p><button class="btn btn--primary" type="button" data-goto="assembly">↑ К сборке</button></div>' +
        '</article>'
      );
    }

    function mountElectricAnswer() {
      var host = $("panel-answer");
      host.innerHTML = electricAnswerHTML();
      host.querySelectorAll("[data-goto]").forEach(function (b) {
        b.addEventListener("click", function () { api.go(b.getAttribute("data-goto")); });
      });
    }

    mountElectricMeasure();
    mountElectricAnswer();

    return {
      onShow: function (panel) { if (panel === "measure") syncElectricUI(); else if (panel === "assembly") toggleElectricFlow(assembly.getModeValid("circuit")); }
    };
  }


  /* ── Density lab ─────────────────────────────────────── */

  function mountDensity(lab, api) {
    var parts = [
      { id: "balance", label: "Весы", glyph: "В" },
      { id: "menzurka", label: "Мензурка", glyph: "М" },
      { id: "water", label: "Стакан с водой", glyph: "С" },
      { id: "cylinder", label: "Цилиндр №1", glyph: "Ц" }
    ];

    var massSvg =
      '<svg viewBox="0 0 900 480" class="assembly-svg" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Сборка: измерение массы цилиндра">' +
        '<rect width="900" height="480" fill="#17110c"/><g stroke="#5c4226" opacity=".14" stroke-width="1"><path d="M0 60H900M0 120H900M0 180H900M0 240H900M0 300H900M0 360H900M0 420H900"/><path d="M60 0V480M180 0V480M300 0V480M420 0V480M540 0V480M660 0V480M780 0V480"/></g>' +
        '<rect x="0" y="436" width="900" height="44" fill="#0f0b08"/><path d="M0 436H900" stroke="#6d4b2b" stroke-width="4"/><path d="M0 444H900" stroke="#2b1d12" stroke-width="8" opacity=".9"/>' +
        '<g class="as-slot" data-slot="cylinder"><rect x="398" y="204" width="104" height="124" rx="10" fill="rgba(216,138,50,.04)" stroke="#a66b29" stroke-width="1.6" stroke-dasharray="8 6"/><text x="450" y="262" text-anchor="middle" fill="#b7a28a" font-family="Georgia,serif" font-size="16">Цилиндр</text><text x="450" y="283" text-anchor="middle" fill="#8f7c64" font-family="ui-monospace,monospace" font-size="11">на чашу весов</text></g>' +
        '<g class="as-placed is-hidden" data-slot="cylinder" data-part="cylinder">' +
          '<rect x="422" y="238" width="56" height="96" rx="7" fill="#8d8d98" stroke="#1b1a20" stroke-width="2.2"/><ellipse cx="450" cy="240" rx="28" ry="7" fill="#a6a6b0" stroke="#1b1a20" stroke-width="1.6"/><path d="M436 252v68M444 252v68" stroke="#c8c8d2" stroke-width="1.2" opacity=".5"/><text x="450" y="293" text-anchor="middle" fill="#f0e2c6" font-family="monospace" font-size="15">№1</text><path d="M450 238V222" stroke="#c9ad7d" stroke-width="2"/>' +
        '</g>' +
        '<g class="as-slot" data-slot="balance"><rect x="250" y="336" width="400" height="96" rx="10" fill="rgba(216,138,50,.04)" stroke="#a66b29" stroke-width="1.6" stroke-dasharray="8 6"/><text x="450" y="384" text-anchor="middle" fill="#b7a28a" font-family="Georgia,serif" font-size="17">Весы</text></g>' +
        '<g class="as-placed is-hidden" data-slot="balance" data-part="balance">' +
          '<rect x="308" y="334" width="284" height="24" rx="5" fill="#3b2b1c" stroke="#7b5a32" stroke-width="1.8"/><rect x="330" y="358" width="240" height="66" rx="8" fill="#2a1d12" stroke="#7b5a32" stroke-width="1.8"/><rect x="352" y="370" width="196" height="42" rx="4" fill="#f1e3c2" stroke="#8b6a3e" stroke-width="1"/><text x="562" y="378" fill="#e6d1a8" font-family="Georgia,serif" font-size="15">Весы</text>' +
        '</g>' +
        '<text x="70" y="70" fill="#e6d1a8" font-family="Georgia,serif" font-size="18">Соберите установку для измерения массы цилиндра</text>' +
        '<text x="70" y="94" fill="#b7a28a" font-family="monospace" font-size="12">цилиндр кладут на чашу весов</text>' +
      '</svg>';

    var volSvg =
      '<svg viewBox="0 0 900 480" class="assembly-svg" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Сборка: измерение объёма цилиндра">' +
        '<rect width="900" height="480" fill="#17110c"/><g stroke="#5c4226" opacity=".14" stroke-width="1"><path d="M0 60H900M0 120H900M0 180H900M0 240H900M0 300H900M0 360H900M0 420H900"/><path d="M60 0V480M180 0V480M300 0V480M420 0V480M540 0V480M660 0V480M780 0V480"/></g>' +
        '<rect x="0" y="436" width="900" height="44" fill="#0f0b08"/><path d="M0 436H900" stroke="#6d4b2b" stroke-width="4"/><path d="M0 444H900" stroke="#2b1d12" stroke-width="8" opacity=".9"/>' +
        '<g class="as-slot" data-slot="menzurka"><rect x="352" y="150" width="180" height="282" rx="10" fill="rgba(216,138,50,.04)" stroke="#a66b29" stroke-width="1.6" stroke-dasharray="8 6"/><text x="442" y="294" text-anchor="middle" fill="#b7a28a" font-family="Georgia,serif" font-size="17">Мензурка</text></g>' +
        '<g class="as-placed is-hidden" data-slot="menzurka" data-part="menzurka">' +
          '<rect x="390" y="170" width="100" height="248" rx="6" fill="rgba(180,210,220,.12)" stroke="#d8c08e" stroke-width="2.2"/><rect x="396" y="312" width="88" height="100" fill="#4f7f8a" opacity=".55"/><path d="M396 312H484" stroke="#9cc7d0" stroke-width="1.6"/><g stroke="#d8c08e" stroke-width="1" opacity=".8"><path d="M474 200h16M474 225h10M474 250h16M474 275h10M474 300h16M474 325h10M474 350h16M474 375h10"/></g><text x="352" y="200" fill="#e6d1a8" font-family="Georgia,serif" font-size="14">Мензурка</text>' +
        '</g>' +
        '<g class="as-slot" data-slot="water"><rect x="558" y="270" width="150" height="158" rx="10" fill="rgba(216,138,50,.04)" stroke="#a66b29" stroke-width="1.6" stroke-dasharray="8 6"/><text x="633" y="344" text-anchor="middle" fill="#b7a28a" font-family="Georgia,serif" font-size="16">Стакан</text><text x="633" y="364" text-anchor="middle" fill="#8f7c64" font-family="ui-monospace,monospace" font-size="11">с водой</text></g>' +
        '<g class="as-placed is-hidden" data-slot="water" data-part="water">' +
          '<path d="M584 282H672L664 414H592Z" fill="rgba(180,210,220,.12)" stroke="#d8c08e" stroke-width="2"/><path d="M588 330H668L662 410H594Z" fill="#4f7f8a" opacity=".6"/><path d="M588 330H668" stroke="#9cc7d0" stroke-width="1.4"/><text x="628" y="440" text-anchor="middle" fill="#e6d1a8" font-family="Georgia,serif" font-size="14">стакан с водой</text>' +
        '</g>' +
        '<g class="as-slot" data-slot="cylinder"><rect x="388" y="74" width="108" height="68" rx="10" fill="rgba(216,138,50,.04)" stroke="#a66b29" stroke-width="1.6" stroke-dasharray="8 6"/><text x="442" y="112" text-anchor="middle" fill="#b7a28a" font-family="Georgia,serif" font-size="16">Цилиндр</text></g>' +
        '<g class="as-placed is-hidden" data-slot="cylinder" data-part="cylinder">' +
          '<path d="M442 70V150" stroke="#d8c08e" stroke-width="1.6" stroke-dasharray="3 3"/><rect x="424" y="150" width="36" height="74" rx="6" fill="#8d8d98" stroke="#1b1a20" stroke-width="2"/><text x="442" y="193" text-anchor="middle" fill="#f0e2c6" font-family="monospace" font-size="11">№1</text>' +
        '</g>' +
        '<text x="70" y="70" fill="#e6d1a8" font-family="Georgia,serif" font-size="18">Соберите установку для измерения объёма цилиндра</text>' +
        '<text x="70" y="94" fill="#b7a28a" font-family="monospace" font-size="12">цилиндр опускают в мензурку с водой из стакана</text>' +
      '</svg>';

    var denCfg = {
      parts: parts,
      modes: [
        {
          id: "mass", label: "Масса",
          caption: "Соберите установку для измерения массы: весы и цилиндр на чаше весов.",
          slots: {
            cylinder: { expected: "cylinder", accepts: ["cylinder"], name: "Цилиндр на чаше весов", short: "Цилиндр", reject: { balance: "Весы — в свою зону.", menzurka: "Мензурка нужна для объёма, а не для массы.", water: "Стакан с водой нужен для измерения объёма." } },
            balance: { expected: "balance", accepts: ["balance"], name: "Весы", short: "Весы", reject: { cylinder: "Цилиндр кладут на чашу.", menzurka: "Мензурка здесь не нужна.", water: "Стакан с водой здесь не нужен." } }
          },
          svg: massSvg
        },
        {
          id: "volume", label: "Объём",
          caption: "Соберите установку для измерения объёма: мензурка, стакан с водой и цилиндр №1.",
          slots: {
            menzurka: { expected: "menzurka", accepts: ["menzurka"], name: "Мензурка", short: "Мензурка", reject: { balance: "Весы нужны для массы.", water: "Стакан ставят отдельно.", cylinder: "Цилиндр опускают в мензурку." } },
            water: { expected: "water", accepts: ["water"], name: "Стакан с водой", short: "Стакан", reject: { balance: "Весы здесь не нужны.", menzurka: "Мензурка уже на месте.", cylinder: "Цилиндр опускают в мензурку." } },
            cylinder: { expected: "cylinder", accepts: ["cylinder"], name: "Цилиндр №1", short: "Цилиндр", reject: { balance: "Весы здесь не нужны.", menzurka: "Мензурка уже на месте.", water: "Стакан уже на месте." } }
          },
          svg: volSvg
        }
      ],
      hint: "Перетащите нужные приборы из палитры на места."
    };

    var assembly = createAssembly($("panel-assembly"), denCfg, {
      onChange: function () { resetDenMeasure("Сборка изменилась — измерения сброшены."); },
      goMeasure: function () { api.go("measure"); }
    });

    var D = { M: 54.0, V1: 40, V2: 60, V: 20, RHO: 2.7, D_M: 0.1, D_V: 2, D_RHO: 0.3 };
    var measured = { m: null, v: null };
    var busy = false, animToken = 0;

    function denSVG() {
      return '<svg viewBox="0 0 900 480" class="measure-dials" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Измерения: весы и мензурка">' +
        '<rect width="900" height="480" fill="#17110c"/><g stroke="#5c4226" opacity=".14"><path d="M0 60H900M0 120H900M0 180H900M0 240H900M0 300H900M0 360H900M0 420H900"/><path d="M60 0V480M180 0V480M300 0V480M420 0V480M540 0V480M660 0V480M780 0V480"/></g>' +
        '<rect x="0" y="436" width="900" height="44" fill="#0f0b08"/><path d="M0 436H900" stroke="#6d4b2b" stroke-width="4"/>' +
        '<g id="den-scene-mass" class="scene-mode">' +
          '<text x="70" y="70" fill="#e6d1a8" font-family="Georgia,serif" font-size="18">Измерение массы цилиндра №1</text>' +
          '<text x="70" y="94" fill="#b7a28a" font-family="monospace" font-size="12">электронные весы · погрешность ±0,1 г</text>' +
          '<rect x="316" y="420" width="268" height="18" rx="4" fill="#2a1d12" stroke="#7b5a32" stroke-width="1.6"/>' +
          '<rect x="340" y="356" width="220" height="66" rx="8" fill="#2a1d12" stroke="#7b5a32" stroke-width="1.8"/>' +
          '<rect x="358" y="367" width="184" height="44" rx="4" fill="#f1e3c2" stroke="#8b6a3e" stroke-width="1.2"/>' +
          '<text id="den-mass-text" x="450" y="400" text-anchor="middle" fill="#2b1d12" font-family="monospace" font-size="34">0,0 г</text>' +
          '<rect x="316" y="334" width="268" height="24" rx="6" fill="#4a3624" stroke="#7b5a32" stroke-width="1.8"/>' +
          '<rect x="422" y="240" width="56" height="94" rx="7" fill="#8d8d98" stroke="#1b1a20" stroke-width="2.2"/><ellipse cx="450" cy="242" rx="28" ry="7" fill="#a6a6b0" stroke="#1b1a20" stroke-width="1.6"/><text x="450" y="292" text-anchor="middle" fill="#f0e2c6" font-family="monospace" font-size="15">№1</text>' +
          '<text x="560" y="286" fill="#b7a28a" font-family="monospace" font-size="13">цилиндр №1</text>' +
        '</g>' +
        '<g id="den-scene-volume" class="scene-mode is-hidden">' +
          '<text x="70" y="70" fill="#e6d1a8" font-family="Georgia,serif" font-size="18">Измерение объёма цилиндра мензуркой</text>' +
          '<text x="70" y="94" fill="#b7a28a" font-family="monospace" font-size="12">вода: V₁ = 40 мл, после погружения V₂ = 60 мл · цена деления 10 мл</text>' +
          '<path d="M442 110V262" stroke="#d8c08e" stroke-width="1.8" stroke-dasharray="4 4"/>' +
          '<g id="den-cyl" transform="translate(0,-120)"><rect x="424" y="262" width="36" height="82" rx="6" fill="#8d8d98" stroke="#1b1a20" stroke-width="2.2"/><ellipse cx="442" cy="264" rx="18" ry="5" fill="#a6a6b0" stroke="#1b1a20" stroke-width="1.4"/><text x="442" y="310" text-anchor="middle" fill="#f0e2c6" font-family="monospace" font-size="12">№1</text></g>' +
          '<rect id="den-water" x="392" y="307" width="96" height="112" fill="#4f7f8a" opacity=".58"/>' +
          '<path d="M392 307H488" stroke="#f0d9a6" stroke-width="1.1" stroke-dasharray="4 4" opacity=".5"/><text x="326" y="311" fill="#d8c08e" font-family="monospace" font-size="12">V₁=40</text>' +
          '<path id="den-surface" d="M392 307H488" stroke="#9cc7d0" stroke-width="1.8"/>' +
          '<rect x="384" y="130" width="112" height="292" rx="8" fill="none" stroke="#d8c08e" stroke-width="2.6"/>' +
          '<path d="M496 130V422" stroke="#d8c08e" stroke-width="1.4"/>' +
          '<g stroke="#d8c08e" stroke-width="1.2"><path d="M484 419h12M484 391h8M484 363h12M484 335h8M484 307h12M484 279h8M484 251h12M484 223h8M484 195h12M484 167h8M484 139h12"/></g>' +
          '<g font-family="monospace" font-size="11" fill="#d8c08e"><text x="504" y="423">0</text><text x="504" y="367">20</text><text x="504" y="311">40</text><text x="504" y="255">60</text><text x="504" y="199">80</text><text x="504" y="143">100</text></g>' +
          '<text x="620" y="300" fill="#e6d1a8" font-family="Georgia,serif" font-size="15">Мензурка</text>' +
          '<text x="620" y="324" fill="#b7a28a" font-family="monospace" font-size="12">1 мл = 1 см³</text>' +
        '</g>' +
      '</svg>';
    }

    function dEl(id) { return document.getElementById(id); }

    function denSkeleton() {
      return (
        '<div class="measure-layout">' +
          '<div class="lab-stage">' +
            '<div class="lab-stage__top"><span class="lab-badge">Шаг 3 · Измерения</span><span class="lab-badge lab-badge--model">Виртуальный опыт</span></div>' +
            denSVG() +
            '<div class="lab-stage__caption" id="den-caption">Соберите установки на шаге 2, затем измерьте массу и объём цилиндра.</div>' +
          '</div>' +
          '<aside class="lab-panel">' +
            '<div class="measure-actions">' +
              '<button class="btn btn--primary" type="button" id="den-mass-btn">▶ Измерить массу m</button>' +
              '<button class="btn btn--primary" type="button" id="den-vol-btn">▶ Измерить объём V</button>' +
            '</div>' +
            '<div class="readout-grid">' +
              '<div class="readout"><span class="readout__label">Масса цилиндра m</span><span class="readout__value" id="den-out-m">—</span><span class="readout__err">Δm = ±0,1 г</span></div>' +
              '<div class="readout"><span class="readout__label">Объём цилиндра V</span><span class="readout__value" id="den-out-v">—</span><span class="readout__err">ΔV = ±2 см³</span></div>' +
              '<div class="readout readout--accent"><span class="readout__label">Формула плотности</span><span class="readout__value">ρ = m / V</span><span class="readout__err">посчитайте сами</span></div>' +
            '</div>' +
            '<div class="lab-journal"><h3>Журнал измерений</h3><table><tbody>' +
              '<tr><th>Масса цилиндра m</th><td id="den-j-m">—</td></tr>' +
              '<tr><th>Объём цилиндра V</th><td id="den-j-v">—</td></tr>' +
            '</tbody></table></div>' +
            '<div class="self-check">' +
              '<label class="self-check__label" for="den-rho-input">Ваш ответ ρ, г/см³</label>' +
              '<div class="self-check__row"><input id="den-rho-input" type="text" inputmode="decimal" placeholder="например, 2,5" autocomplete="off"><button class="btn btn--small" type="button" id="den-check-btn">Проверить</button></div>' +
              '<p class="self-check__result" id="den-check-result" aria-live="polite"></p>' +
            '</div>' +
            '<p class="lab-status" id="den-status" aria-live="polite"></p>' +
            '<p class="measure-note" id="den-note"></p>' +
          '</aside>' +
        '</div>'
      );
    }

    function showDenScene(which) {
      var m = dEl("den-scene-mass"), v = dEl("den-scene-volume");
      if (m) m.classList.toggle("is-hidden", which !== "mass");
      if (v) v.classList.toggle("is-hidden", which !== "volume");
    }

    function denAnimate(duration, onFrame, onDone) {
      var token = ++animToken;
      if (reduceMotion()) { onFrame(1); onDone(); return; }
      var start = performance.now();
      function frame(now) {
        if (token !== animToken) return;
        var t = Math.min(1, (now - start) / duration);
        onFrame(t);
        if (t < 1) requestAnimationFrame(frame); else onDone();
      }
      requestAnimationFrame(frame);
    }

    function setDenStatus(text) { var s = dEl("den-status"); if (s) s.textContent = text; }

    function syncDenUI() {
      if (!dEl("panel-measure")) return;
      var vm = assembly.getModeValid("mass"), vv = assembly.getModeValid("volume");
      var mb = dEl("den-mass-btn"), vb = dEl("den-vol-btn");
      if (mb) { mb.disabled = !vm || measured.m !== null || busy; mb.textContent = measured.m !== null ? "✓ Масса измерена" : "▶ Измерить массу m"; }
      if (vb) { vb.disabled = !vv || measured.v !== null || busy; vb.textContent = measured.v !== null ? "✓ Объём измерен" : "▶ Измерить объём V"; }
      var note = dEl("den-note");
      if (note) {
        var missing = [];
        if (!vm) missing.push("массу");
        if (!vv) missing.push("объём");
        note.textContent = missing.length
          ? "Сначала соберите правильно установку на шаге «Сборка»: " + missing.join(" и ") + "."
          : (measured.m !== null && measured.v !== null ? "Измерения готовы. Вычислите ρ = m / V и проверьте себя — или откройте шаг «Ответ»." : "Установки собраны. Проведите оба измерения.");
      }
      var cap = dEl("den-caption");
      if (cap) {
        cap.textContent = !vm ? "Соберите установку для измерения массы на шаге «Сборка»."
          : !vv ? "Установка для массы собрана. Соберите установку для объёма на шаге «Сборка»."
          : (measured.m === null ? "Нажмите «Измерить массу m»: весы покажут массу цилиндра №1."
            : measured.v === null ? "Масса измерена. Нажмите «Измерить объём V»: опустите цилиндр в мензурку."
            : "Опыт завершён: m = " + fmt(D.M, 1) + " г, V = " + fmt(D.V, 0) + " см³. Вычислите ρ = m / V и сверьтесь с ответом.");
      }
      if (measured.m === null && vm) showDenScene("mass");
      else if (measured.m === null && !vm && vv) showDenScene("volume");
    }

    function resetDenMeasure(msg) {
      if (measured.m === null && measured.v === null) { syncDenUI(); return; }
      animToken++; busy = false; measured.m = null; measured.v = null;
      if (dEl("den-out-m")) dEl("den-out-m").textContent = "—";
      if (dEl("den-out-v")) dEl("den-out-v").textContent = "—";
      if (dEl("den-j-m")) dEl("den-j-m").textContent = "—";
      if (dEl("den-j-v")) dEl("den-j-v").textContent = "—";
      if (dEl("den-mass-text")) dEl("den-mass-text").textContent = "0,0 г";
      if (dEl("den-cyl")) dEl("den-cyl").setAttribute("transform", "translate(0,-120)");
      setDenWater(40);
      if (dEl("den-check-result")) { dEl("den-check-result").textContent = ""; dEl("den-check-result").className = "self-check__result"; }
      if (dEl("den-status") && msg) dEl("den-status").textContent = msg;
      syncDenUI();
    }

    function setDenWater(ml) {
      var y = 419 - ml * 2.8;
      var rect = dEl("den-water"), surf = dEl("den-surface");
      if (rect) { rect.setAttribute("y", y.toFixed(1)); rect.setAttribute("height", (419 - y).toFixed(1)); }
      if (surf) surf.setAttribute("d", "M392 " + y.toFixed(1) + "H488");
    }

    function doDenMass() {
      if (busy || measured.m !== null || !assembly.getModeValid("mass")) return;
      busy = true; syncDenUI(); showDenScene("mass");
      setDenStatus("Взвешиваем цилиндр №1 на электронных весах…");
      denAnimate(1400, function (t) {
        var eased = 1 - Math.pow(1 - t, 3);
        var v = D.M * eased + Math.sin(t * 22) * 0.05 * (1 - t);
        if (dEl("den-mass-text")) dEl("den-mass-text").textContent = fmt(Math.max(0, v), 1) + " г";
      }, function () {
        if (dEl("den-mass-text")) dEl("den-mass-text").textContent = fmt(D.M, 1) + " г";
        measured.m = D.M;
        busy = false;
        if (dEl("den-out-m")) dEl("den-out-m").textContent = fmt(D.M, 1) + " г";
        if (dEl("den-j-m")) dEl("den-j-m").textContent = "(" + fmt(D.M, 1) + " ± " + fmt(D.D_M, 1) + ") г";
        setDenStatus("Масса m = " + fmt(D.M, 1) + " г. Теперь измерьте объём цилиндра мензуркой.");
        syncDenUI();
      });
    }

    function doDenVol() {
      if (busy || measured.v !== null || !assembly.getModeValid("volume")) return;
      busy = true; syncDenUI(); showDenScene("volume");
      setDenStatus("Опускаем цилиндр в мензурку с водой…");
      denAnimate(2800, function (t) {
        var cylEase = backOut(t);
        var eased = t * t * (3 - 2 * t);
        var cyl = dEl("den-cyl");
        if (cyl) cyl.setAttribute("transform", "translate(0," + (-120 * (1 - Math.min(1, cylEase * 1.35))).toFixed(1) + ")");
        var ml = D.V1 + (D.V2 - D.V1) * eased;
        setDenWater(ml);
        if (dEl("den-out-v")) dEl("den-out-v").textContent = "V₁ = 40 мл → " + fmt(ml, 0) + " мл";
      }, function () {
        var cyl = dEl("den-cyl");
        if (cyl) cyl.setAttribute("transform", "translate(0,0)");
        setDenWater(D.V2);
        measured.v = D.V;
        busy = false;
        if (dEl("den-out-v")) dEl("den-out-v").textContent = fmt(D.V, 0) + " см³";
        if (dEl("den-j-v")) dEl("den-j-v").textContent = "(V₂ − V₁ = 60 − 40 = " + fmt(D.V, 0) + " ± " + fmt(D.D_V, 0) + ") см³";
        setDenStatus("Объём V = 20 см³ (V₂ − V₁ = 60 − 40). Вычислите ρ = m / V и проверьте себя.");
        syncDenUI();
      });
    }

    function checkDensity() {
      var inp = dEl("den-rho-input"), res = dEl("den-check-result");
      if (!inp || !res) return;
      if (measured.m === null || measured.v === null) { res.textContent = "Сначала выполните оба измерения."; res.className = "self-check__result is-warn"; return; }
      var val = parseFloat(String(inp.value).replace(",", "."));
      if (!isFinite(val)) { res.textContent = "Введите число, например 2,7."; res.className = "self-check__result is-warn"; return; }
      if (Math.abs(val - D.RHO) <= 0.11) {
        res.textContent = "Верно! ρ ≈ 2,7 г/см³. Полное решение — на шаге «Ответ».";
        res.className = "self-check__result is-ok";
      } else {
        res.textContent = "Не сходится. Проверьте: ρ = m / V — разделите массу в граммах на объём в см³.";
        res.className = "self-check__result is-warn";
      }
    }

    function mountDenMeasure() {
      var host = $("panel-measure");
      host.innerHTML = denSkeleton();
      showDenScene("mass");
      if (dEl("den-mass-btn")) dEl("den-mass-btn").addEventListener("click", doDenMass);
      if (dEl("den-vol-btn")) dEl("den-vol-btn").addEventListener("click", doDenVol);
      if (dEl("den-check-btn")) dEl("den-check-btn").addEventListener("click", checkDensity);
      if (dEl("den-rho-input")) dEl("den-rho-input").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); checkDensity(); } });
      syncDenUI();
    }

    function densitySolutionSvg() {
      return '<svg viewBox="0 0 760 300" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Правильная сборка: весы с цилиндром и мензурка с водой">' +
        '<rect x="1" y="1" width="758" height="298" stroke="#8b6a3e" stroke-width="1"/>' +
        '<text x="24" y="32" fill="#4b3620" font-family="monospace" font-size="13">1. Масса цилиндра на весах</text>' +
        '<rect x="78" y="228" width="210" height="14" rx="3" fill="#2a1d12" stroke="#4b3620" stroke-width="1.4"/>' +
        '<rect x="96" y="186" width="174" height="44" rx="6" fill="#2a1d12" stroke="#4b3620" stroke-width="1.5"/>' +
        '<rect x="110" y="195" width="146" height="28" rx="3" fill="#f1e3c2" stroke="#8b6a3e" stroke-width="1"/>' +
        '<text x="183" y="216" text-anchor="middle" fill="#2b1d12" font-family="monospace" font-size="20">54,0 г</text>' +
        '<rect x="78" y="170" width="210" height="16" rx="4" fill="#4a3624" stroke="#4b3620" stroke-width="1.4"/>' +
        '<rect x="160" y="104" width="46" height="66" rx="6" fill="#8d8d98" stroke="#1b1a20" stroke-width="2"/><ellipse cx="183" cy="106" rx="23" ry="6" fill="#a6a6b0" stroke="#1b1a20" stroke-width="1.4"/><text x="183" y="146" text-anchor="middle" fill="#f0e2c6" font-family="monospace" font-size="12">№1</text>' +
        '<text x="184" y="284" text-anchor="middle" fill="#4b3620" font-family="monospace" font-size="13">m = (54,0 ± 0,1) г</text>' +
        '<text x="500" y="32" fill="#4b3620" font-family="monospace" font-size="13">2. Объём цилиндра мензуркой</text>' +
        '<rect x="512" y="74" width="108" height="198" rx="8" fill="rgba(180,210,220,.15)" stroke="#8b6a3e" stroke-width="2.2"/>' +
        '<rect x="520" y="176" width="92" height="92" fill="#4f7f8a" opacity=".55"/><path d="M520 176H612" stroke="#52707a" stroke-width="1.6"/>' +
        '<g stroke="#8b6a3e" stroke-width="1"><path d="M588 90h22M588 110h14M588 130h22M588 150h14M588 170h22M588 190h14M588 210h22M588 230h14M588 250h22"/></g>' +
        '<g font-family="monospace" font-size="11" fill="#4b3620"><text x="636" y="96">100</text><text x="636" y="136">80</text><text x="636" y="176">60</text><text x="636" y="216">40</text><text x="636" y="256">20</text></g>' +
        '<rect x="540" y="184" width="30" height="84" rx="5" fill="#8d8d98" stroke="#1b1a20" stroke-width="1.8"/><ellipse cx="555" cy="186" rx="15" ry="4" fill="#a6a6b0" stroke="#1b1a20" stroke-width="1.2"/><path d="M555 184V92" stroke="#8b6a3e" stroke-width="1.4" stroke-dasharray="3 3"/>' +
        '<text x="555" y="292" text-anchor="middle" fill="#4b3620" font-family="monospace" font-size="13">V = V₂ − V₁ = 60 − 40 = 20 см³</text>' +
      '</svg>';
    }

    function densityAnswerHTML() {
      return (
        '<article class="solution-sheet">' +
          '<div class="solution-head"><span class="badge badge--oge">ОГЭ</span><span class="badge badge--num">№ 23924</span><span class="badge badge--topic">Молекулярная физика</span><span class="badge badge--draft">Виртуальный опыт</span></div>' +
          '<h3 class="solution-title">Плотность материала цилиндра</h3>' +
          '<p class="solution-lead">Правильная сборка установок, измерения и полное решение задания ОГЭ №17 № 23924.</p>' +
          '<div class="solution-steps">' +
            '<section class="solution-step"><h4><span>1</span> Правильная сборка установок</h4>' +
              '<div class="solution-figure">' + densitySolutionSvg() + '</div>' +
              '<p><strong>Для массы:</strong> электронные весы и цилиндр №1 на чаше весов. <strong>Для объёма:</strong> мензурка, стакан с водой и цилиндр №1: воду из стакана наливают в мензурку, измеряют начальный объём V₁, затем опускают цилиндр и измеряют V₂.</p>' +
            '</section>' +
            '<section class="solution-step"><h4><span>2</span> Формула для расчёта</h4>' +
              '<p>Плотность — отношение массы тела к его объёму:</p>' +
              '<p class="formula formula--block">ρ = m / V</p>' +
              '<p>Объём цилиндра находят по разности уровней воды в мензурке: <em>V = V₂ − V₁</em>; 1 мл = 1 см³.</p>' +
            '</section>' +
            '<section class="solution-step"><h4><span>3</span> Результаты измерений</h4>' +
              '<div class="table-wrap"><table><thead><tr><th>Измеряемая величина</th><th>Прибор</th><th>Результат с погрешностью</th></tr></thead><tbody>' +
                '<tr><td>Масса цилиндра m</td><td>Весы, Δ = ±0,1 г</td><td><strong>(54,0 ± 0,1) г</strong></td></tr>' +
                '<tr><td>Объём цилиндра V = V₂ − V₁</td><td>Мензурка, Δ = ±2 см³</td><td><strong>(20 ± 2) см³</strong></td></tr>' +
              '</tbody></table></div>' +
              '<p class="solution-hint">В опыте: V₁ = 40 мл, V₂ = 60 мл, поэтому V = 60 − 40 = 20 мл = 20 см³.</p>' +
            '</section>' +
            '<section class="solution-step"><h4><span>4</span> Вычисление плотности</h4>' +
              '<p class="formula formula--block">ρ = m / V = 54,0 / 20 = 2,7 г/см³ = 2700 кг/м³</p>' +
              '<p>Относительная погрешность:</p>' +
              '<p class="formula formula--block">ε = Δm / m + ΔV / V = 0,1 / 54,0 + 2 / 20 ≈ 0,002 + 0,10 = 0,102 ≈ 10,2 %</p>' +
              '<p>Абсолютная погрешность плотности:</p>' +
              '<p class="formula formula--block">Δρ = ε · ρ ≈ 0,102 · 2,7 ≈ 0,28 ≈ 0,3 г/см³</p>' +
            '</section>' +
            '<section class="solution-step solution-step--answer"><h4><span>5</span> Ответ</h4>' +
              '<p class="solution-answer">ρ = 2,7 г/см³ <span>(2700 кг/м³; с учётом погрешности ρ = 2,7 ± 0,3 г/см³)</span></p>' +
              '<p>Материал цилиндра №1 имеет плотность <strong>2,7 г/см³</strong> — это алюминий.</p>' +
            '</section>' +
          '</div>' +
          '<div class="solution-foot"><p class="solution-note">Правильная сборка и расчёт соответствуют заданию № 23924; погрешности взяты из условия (±0,1 г и ±2 см³).</p><button class="btn btn--primary" type="button" data-goto="assembly">↑ К сборке</button></div>' +
        '</article>'
      );
    }

    function mountDenAnswer() {
      var host = $("panel-answer");
      host.innerHTML = densityAnswerHTML();
      host.querySelectorAll("[data-goto]").forEach(function (b) {
        b.addEventListener("click", function () { api.go(b.getAttribute("data-goto")); });
      });
    }

    mountDenMeasure();
    mountDenAnswer();

    return {
      onShow: function (panel) { if (panel === "measure") syncDenUI(); }
    };
  }


  /* ── Archimedes lab ───────────────────────────────────── */

  function mountArchimedes(lab, api) {
    var parts = [
      { id: "stand", label: "Штатив", glyph: "Ш" },
      { id: "dyn", label: "Динамометр №1", glyph: "Д" },
      { id: "cyl", label: "Цилиндр №3", glyph: "Ц" },
      { id: "vessel", label: "Сосуд с водой", glyph: "С" }
    ];

    var assemSvg =
      '<svg viewBox="0 0 900 480" class="assembly-svg" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Сборка установки для опыта Архимеда">' +
        '<rect width="900" height="480" fill="#17110c"/><g stroke="#5c4226" opacity=".14" stroke-width="1"><path d="M0 60H900M0 120H900M0 180H900M0 240H900M0 300H900M0 360H900M0 420H900"/><path d="M60 0V480M180 0V480M300 0V480M420 0V480M540 0V480M660 0V480M780 0V480"/></g>' +
        '<rect x="0" y="436" width="900" height="44" fill="#0f0b08"/><path d="M0 436H900" stroke="#6d4b2b" stroke-width="4"/><path d="M0 444H900" stroke="#2b1d12" stroke-width="8" opacity=".9"/>' +
        '<g class="as-slot" data-slot="stand"><rect x="210" y="60" width="88" height="366" rx="10" fill="rgba(216,138,50,.04)" stroke="#a66b29" stroke-width="1.6" stroke-dasharray="8 6"/><text x="254" y="240" text-anchor="middle" fill="#b7a28a" font-family="Georgia,serif" font-size="16">Штатив</text></g>' +
        '<g class="as-slot" data-slot="dyn"><rect x="360" y="96" width="120" height="210" rx="10" fill="rgba(216,138,50,.04)" stroke="#a66b29" stroke-width="1.6" stroke-dasharray="8 6"/><text x="420" y="196" text-anchor="middle" fill="#b7a28a" font-family="Georgia,serif" font-size="15">Динамометр</text><text x="420" y="218" text-anchor="middle" fill="#8f7c64" font-family="ui-monospace,monospace" font-size="11">№1, ±0,02 Н</text></g>' +
        '<g class="as-slot" data-slot="cyl"><rect x="352" y="314" width="96" height="72" rx="10" fill="rgba(216,138,50,.04)" stroke="#a66b29" stroke-width="1.6" stroke-dasharray="8 6"/><text x="400" y="354" text-anchor="middle" fill="#b7a28a" font-family="Georgia,serif" font-size="16">Цилиндр №3</text></g>' +
        '<g class="as-slot" data-slot="vessel"><rect x="250" y="394" width="360" height="42" rx="10" fill="rgba(216,138,50,.04)" stroke="#a66b29" stroke-width="1.6" stroke-dasharray="8 6"/><text x="430" y="421" text-anchor="middle" fill="#b7a28a" font-family="Georgia,serif" font-size="16">Сосуд с водой</text></g>' +
        '<g class="as-placed is-hidden" data-slot="stand" data-part="stand"><rect x="206" y="430" width="88" height="16" rx="3" fill="#3b2b1c" stroke="#7b5a32" stroke-width="1.8"/><rect x="244" y="70" width="16" height="360" rx="4" fill="#4a3624" stroke="#7b5a32" stroke-width="1.8"/><path d="M252 110H372" stroke="#7b5a32" stroke-width="6"/><text x="254" y="452" text-anchor="middle" fill="#e6d1a8" font-family="monospace" font-size="11">штатив</text></g>' +
        '<g class="as-placed is-hidden" data-slot="dyn" data-part="dyn"><path d="M396 120v-10" stroke="#c9ad7d" stroke-width="3"/><rect x="378" y="120" width="44" height="180" rx="6" fill="#f0e0be" stroke="#4b3620" stroke-width="2.2"/><g stroke="#33241a" stroke-width="1.4"><path d="M386 140h28M386 152h28M386 164h28M386 176h28M386 188h28M386 200h28M386 212h28M386 224h28M386 236h28M386 248h28M386 260h28M386 272h28"/></g><path d="M402 300v-8" stroke="#33241a" stroke-width="3"/><text x="430" y="160" fill="#33241a" font-family="Georgia,serif" font-size="13">№1</text></g>' +
        '<g class="as-placed is-hidden" data-slot="cyl" data-part="cyl"><path d="M400 322V314" stroke="#c9ad7d" stroke-width="2"/><rect x="378" y="322" width="44" height="64" rx="5" fill="#8d8d98" stroke="#1b1a20" stroke-width="2.2"/><ellipse cx="400" cy="324" rx="22" ry="5" fill="#a6a6b0" stroke="#1b1a20" stroke-width="1.6"/><text x="400" y="360" text-anchor="middle" fill="#f0e2c6" font-family="monospace" font-size="13">№3</text></g>' +
        '<g class="as-placed is-hidden" data-slot="vessel" data-part="vessel"><rect x="250" y="390" width="270" height="44" rx="6" fill="rgba(180,210,220,.12)" stroke="#d8c08e" stroke-width="2"/><rect x="258" y="396" width="254" height="34" fill="#4f7f8a" opacity=".55"/><text x="385" y="452" text-anchor="middle" fill="#e6d1a8" font-family="monospace" font-size="11">сосуд с водой</text></g>' +
        '<text x="70" y="70" fill="#e6d1a8" font-family="Georgia,serif" font-size="18">Соберите установку для опыта Архимеда</text>' +
        '<text x="70" y="94" fill="#b7a28a" font-family="monospace" font-size="12">динамометр №1 держит цилиндр №3 над сосудом с водой</text>' +
      '</svg>';

    var arCfg = {
      parts: parts,
      modes: [
        {
          id: "setup", label: "Сборка",
          caption: "Соберите установку: штатив, динамометр №1, цилиндр №3 и сосуд с водой.",
          slots: {
            stand: { expected: "stand", accepts: ["stand"], name: "Штатив", short: "Штатив", reject: { dyn: "Динамометр подвешивают к штативу, а не сюда.", cyl: "Цилиндр подвешивают к динамометру.", vessel: "Сосуд ставят под цилиндр." } },
            dyn: { expected: "dyn", accepts: ["dyn"], name: "Динамометр №1", short: "Динамометр", reject: { stand: "Штатив уже на месте.", cyl: "Цилиндр подвешивают к динамометру, а не сюда.", vessel: "Сосуд ставят под цилиндр." } },
            cyl: { expected: "cyl", accepts: ["cyl"], name: "Цилиндр №3", short: "Цилиндр", reject: { stand: "Штатив уже на месте.", dyn: "Динамометр уже подвешен.", vessel: "Сосуд ставят под цилиндр, отдельно." } },
            vessel: { expected: "vessel", accepts: ["vessel"], name: "Сосуд с водой", short: "Сосуд", reject: { stand: "Штатив уже на месте.", dyn: "Динамометр уже подвешен.", cyl: "Цилиндр подвешивают к динамометру." } }
          },
          svg: assemSvg
        }
      ],
      hint: "Перетащите приборы из палитры на места: штатив держит динамометр, тот — цилиндр, а сосуд с водой стоит под цилиндром."
    };

    var assembly = createAssembly($("panel-assembly"), arCfg, {
      onChange: function () { resetArMeasure("Сборка изменилась — измерения сброшены."); },
      goMeasure: function () { api.go("measure"); }
    });

    var AR = { PAIR: 2.00, DP: 0.02, DFA: 0.04,
      PW: { q1: 1.80, q2: 1.60, full: 1.20 },
      FA: { q1: 0.20, q2: 0.40, full: 0.80 },
      DEPTH: { q1: 22.5, q2: 45, full: 90 },
      RISE: 0.34 };
    var arM = { air: false, depth: 0, reading: 0, done: { q1: false, q2: false, full: false } };
    var busy = false, animToken = 0;
    var FRAC = [{ key: "q1", label: "¼ объёма", btn: "ar-q1-btn", jpw: "ar-j-pw-1" },
                { key: "q2", label: "½ объёма", btn: "ar-q2-btn", jpw: "ar-j-pw-2" },
                { key: "full", label: "полностью", btn: "ar-full-btn", jpw: "ar-j-pw-3" }];

    function arSVG() {
      return '<svg viewBox="0 0 900 480" class="measure-dials" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Измерения: динамометр, цилиндр и сосуд с водой">' +
        '<rect width="900" height="480" fill="#17110c"/><g stroke="#5c4226" opacity=".14"><path d="M0 60H900M0 120H900M0 180H900M0 240H900M0 300H900M0 360H900M0 420H900"/><path d="M60 0V480M180 0V480M300 0V480M420 0V480M540 0V480M660 0V480M780 0V480"/></g>' +
        '<rect x="0" y="436" width="900" height="44" fill="#0f0b08"/><path d="M0 436H900" stroke="#6d4b2b" stroke-width="4"/>' +
        '<text x="70" y="70" fill="#e6d1a8" font-family="Georgia,serif" font-size="18">Сила Архимеда: динамометр, цилиндр и вода</text>' +
        '<text x="70" y="94" fill="#b7a28a" font-family="monospace" font-size="12">P₀ — вес в воздухе · P_вод — вес в воде · F_A = P₀ − P_вод</text>' +
        '<rect x="206" y="430" width="88" height="16" rx="3" fill="#3b2b1c" stroke="#7b5a32" stroke-width="1.8"/><rect x="244" y="70" width="16" height="360" rx="4" fill="#4a3624" stroke="#7b5a32" stroke-width="1.8"/><path d="M252 110H372" stroke="#7b5a32" stroke-width="6"/>' +
        '<path d="M396 120v-10" stroke="#c9ad7d" stroke-width="3"/><rect x="378" y="120" width="44" height="180" rx="6" fill="#f0e0be" stroke="#4b3620" stroke-width="2.2"/>' +
        '<g stroke="#33241a" stroke-width="1.4"><path d="M386 140h28M386 152h28M386 164h28M386 176h28M386 188h28M386 200h28M386 212h28M386 224h28M386 236h28M386 248h28M386 260h28M386 272h28"/></g>' +
        '<path d="M402 300v-8" stroke="#33241a" stroke-width="3"/>' +
        '<rect x="470" y="150" width="180" height="60" rx="6" fill="#2a1d12" stroke="#7b5a32" stroke-width="1.6"/><rect x="484" y="162" width="152" height="36" rx="4" fill="#f1e3c2" stroke="#8b6a3e" stroke-width="1"/>' +
        '<text id="ar-dyn-text" x="560" y="190" text-anchor="middle" fill="#2b1d12" font-family="monospace" font-size="30">—</text>' +
        '<text x="560" y="222" text-anchor="middle" fill="#b7a28a" font-family="monospace" font-size="11">динамометр №1</text>' +
        '<path id="ar-thread" d="M402 300V340" stroke="#c9ad7d" stroke-width="1.8"/>' +
        '<g id="ar-cyl"><rect x="378" y="260" width="44" height="90" rx="5" fill="#8d8d98" stroke="#1b1a20" stroke-width="2.2"/><ellipse cx="400" cy="262" rx="22" ry="5" fill="#a6a6b0" stroke="#1b1a20" stroke-width="1.6"/><text x="400" y="310" text-anchor="middle" fill="#f0e2c6" font-family="monospace" font-size="13">№3</text></g>' +
        '<rect id="ar-water" x="258" y="350" width="254" height="90" fill="#4f7f8a" opacity=".55"/>' +
        '<path id="ar-surface" d="M258 350H512" stroke="#9cc7d0" stroke-width="1.8"/>' +
        '<rect x="250" y="300" width="270" height="140" rx="8" fill="none" stroke="#d8c08e" stroke-width="2.4"/>' +
        '<ellipse id="ar-ripple" cx="400" cy="350" rx="26" ry="6" fill="none" stroke="#9cc7d0" stroke-width="2" opacity="0"/>' +
        '<text x="540" y="420" fill="#e6d1a8" font-family="Georgia,serif" font-size="14">сосуд с водой</text>' +
        '<text x="600" y="300" fill="#e6d1a8" font-family="Georgia,serif" font-size="14">цилиндр №3</text>' +
      '</svg>';
    }

    function arEl(id) { return document.getElementById(id); }

    function arSkeleton() {
      return (
        '<div class="measure-layout">' +
          '<div class="lab-stage">' +
            '<div class="lab-stage__top"><span class="lab-badge">Шаг 3 · Измерения</span><span class="lab-badge lab-badge--model">Виртуальный опыт</span></div>' +
            arSVG() +
            '<div class="lab-stage__caption" id="ar-caption">Соберите установку на шаге 2, затем измерьте вес в воздухе и при трёх погружениях.</div>' +
          '</div>' +
          '<aside class="lab-panel">' +
            '<div class="measure-actions">' +
              '<button class="btn btn--primary" type="button" id="ar-air-btn">▶ Измерить вес в воздухе P₀</button>' +
              '<button class="btn btn--primary" type="button" id="ar-q1-btn">▶ Погрузить на ¼</button>' +
              '<button class="btn btn--primary" type="button" id="ar-q2-btn">▶ Погрузить на ½</button>' +
              '<button class="btn btn--primary" type="button" id="ar-full-btn">▶ Погрузить полностью</button>' +
            '</div>' +
            '<div class="readout-grid">' +
              '<div class="readout"><span class="readout__label">Вес в воздухе P₀</span><span class="readout__value" id="ar-out-p0">—</span><span class="readout__err">ΔP = ±0,02 Н</span></div>' +
              '<div class="readout"><span class="readout__label">Вес в воде P_вод</span><span class="readout__value" id="ar-out-pw">—</span><span class="readout__err">ΔP = ±0,02 Н</span></div>' +
              '<div class="readout readout--accent"><span class="readout__label">Формула выталкивающей силы</span><span class="readout__value">F_A = P₀ − P_вод</span><span class="readout__err">ΔF_A = ±0,04 Н</span></div>' +
            '</div>' +
            '<div class="lab-journal"><h3>Журнал измерений</h3><table><thead><tr><th>Погружение</th><th>P в воздухе, Н</th><th>P в воде, Н</th><th>F_A, Н</th></tr></thead><tbody>' +
              '<tr><td>¼ объёма</td><td id="ar-j-p0-1">—</td><td id="ar-j-pw-1">—</td><td id="ar-j-fa-1">—</td></tr>' +
              '<tr><td>½ объёма</td><td id="ar-j-p0-2">—</td><td id="ar-j-pw-2">—</td><td id="ar-j-fa-2">—</td></tr>' +
              '<tr><td>полностью</td><td id="ar-j-p0-3">—</td><td id="ar-j-pw-3">—</td><td id="ar-j-fa-3">—</td></tr>' +
            '</tbody></table></div>' +
            '<div class="self-check">' +
              '<label class="self-check__label" for="ar-fa-input">F_A при полном погружении, Н</label>' +
              '<div class="self-check__row"><input id="ar-fa-input" type="text" inputmode="decimal" placeholder="например, 0,80" autocomplete="off"><button class="btn btn--small" type="button" id="ar-check-btn">Проверить</button></div>' +
              '<p class="self-check__result" id="ar-check-result" aria-live="polite"></p>' +
            '</div>' +
            '<p class="lab-status" id="ar-status" aria-live="polite"></p>' +
            '<p class="measure-note" id="ar-note"></p>' +
          '</aside>' +
        '</div>'
      );
    }

    function setArStatus(t) { var el = arEl("ar-status"); if (el) el.textContent = t; }
    function setArWater(rise) {
      var y = 350 - rise;
      var w = arEl("ar-water"), sf = arEl("ar-surface");
      if (w) { w.setAttribute("y", y.toFixed(1)); w.setAttribute("height", (440 - y).toFixed(1)); }
      if (sf) sf.setAttribute("d", "M258 " + y.toFixed(1) + "H512");
    }
    function setArCyl(d) {
      var c = arEl("ar-cyl"), th = arEl("ar-thread");
      if (c) c.setAttribute("transform", "translate(0," + d.toFixed(1) + ")");
      if (th) th.setAttribute("d", "M402 300V" + (340 + d).toFixed(1));
    }
    function setArReading(v) {
      var t = arEl("ar-dyn-text");
      if (t) t.textContent = (v === null ? "—" : fmt(v, 2) + " Н");
    }

    function syncArUI() {
      if (!arEl("panel-measure")) return;
      var valid = assembly.getModeValid("setup");
      var all = arM.done.q1 && arM.done.q2 && arM.done.full;
      function cfg(id, disabled, label) { var b = arEl(id); if (b) { b.disabled = disabled; b.textContent = label; } }
      cfg("ar-air-btn", !valid || arM.air || busy, arM.air ? "✓ Вес измерен" : "▶ Измерить вес в воздухе P₀");
      FRAC.forEach(function (f) {
        cfg(f.btn, !arM.air || busy || arM.done[f.key], arM.done[f.key] ? "✓ " + f.label : "▶ Погрузить на " + f.label);
      });
      var note = arEl("ar-note");
      if (note) {
        note.textContent = !valid ? "Сначала соберите установку на шаге «Сборка»."
          : !arM.air ? "Нажмите «Измерить вес в воздухе P₀»."
          : !all ? "Теперь по очереди погружайте цилиндр на ¼, ½ и полностью, записывая вес в воде."
          : "Все три погружения выполнены. Вычислите F_A = P₀ − P_вод и проверьте себя (или откройте «Ответ»).";
      }
      var cap = arEl("ar-caption");
      if (cap) {
        cap.textContent = !valid ? "Соберите установку на шаге «Сборка»."
          : !arM.air ? "Динамометр №1 держит цилиндр в воздухе. Измерьте вес P₀."
          : !all ? "По очереди погрузите цилиндр: ¼, ½ и полностью. Следите за показанием динамометра."
          : "Опыт завершён: P₀ = 2,00 Н; P_вод: 1,80 / 1,60 / 1,20 Н. Вычислите F_A и проверьте себя.";
      }
    }

    function resetArMeasure(msg) {
      animToken++; busy = false;
      arM.air = false; arM.depth = 0; arM.reading = 0;
      arM.done = { q1: false, q2: false, full: false };
      if (arEl("ar-out-p0")) arEl("ar-out-p0").textContent = "—";
      if (arEl("ar-out-pw")) arEl("ar-out-pw").textContent = "—";
      FRAC.forEach(function (f) { if (arEl(f.jpw)) arEl(f.jpw).textContent = "—"; });
      for (var i = 1; i <= 3; i++) { var c = arEl("ar-j-p0-" + i); if (c) c.textContent = "—"; var fa = arEl("ar-j-fa-" + i); if (fa) fa.textContent = "—"; }
      setArReading(null); setArCyl(0); setArWater(0);
      if (arEl("ar-check-result")) { arEl("ar-check-result").textContent = ""; arEl("ar-check-result").className = "self-check__result"; }
      if (msg) setArStatus(msg);
      syncArUI();
    }

    function arAnimate(duration, onFrame, onDone) {
      var token = ++animToken;
      if (reduceMotion()) { onFrame(1); onDone(); return; }
      var start = performance.now();
      function frame(now) {
        if (token !== animToken) return;
        var t = Math.min(1, (now - start) / duration);
        onFrame(t);
        if (t < 1) requestAnimationFrame(frame); else onDone();
      }
      requestAnimationFrame(frame);
    }

    function doArAir() {
      if (busy || arM.air || !assembly.getModeValid("setup")) return;
      busy = true; syncArUI();
      setArStatus("Взвешиваем цилиндр №3 в воздухе…");
      arAnimate(1200, function (t) {
        var v = AR.PAIR * (1 - Math.pow(1 - t, 3));
        setArReading(v);
      }, function () {
        arM.air = true; arM.reading = AR.PAIR; busy = false;
        setArReading(AR.PAIR);
        if (arEl("ar-out-p0")) arEl("ar-out-p0").textContent = fmt(AR.PAIR, 2) + " Н";
        for (var i = 1; i <= 3; i++) { var c = arEl("ar-j-p0-" + i); if (c) c.textContent = "(" + fmt(AR.PAIR, 2) + " ± " + fmt(AR.DP, 2) + ")"; }
        setArStatus("P₀ = 2,00 Н. Теперь погружайте цилиндр в воду.");
        syncArUI();
      });
    }

    function doArImmersion(key) {
      if (busy || !arM.air || arM.done[key]) return;
      var label = key === "full" ? "полностью" : (key === "q1" ? "¼ объёма" : "½ объёма");
      busy = true; syncArUI();
      setArStatus("Погружаем цилиндр на " + label + "…");
      var fromD = arM.depth, toD = AR.DEPTH[key];
      var fromR = arM.reading, toR = AR.PW[key];
      var fromW = fromD * AR.RISE, toW = toD * AR.RISE;
      arAnimate(1800, function (t) {
        var depthE = backOut(t);
        var we = t * t * (3 - 2 * t);
        setArCyl(fromD + (toD - fromD) * depthE);
        setArWater(fromW + (toW - fromW) * we);
        setArReading(fromR + (toR - fromR) * we);
      }, function () {
        arM.depth = toD; arM.reading = toR; arM.done[key] = true; busy = false;
        setArCyl(toD); setArWater(toW); setArReading(toR);
        if (!reduceMotion()) {
          var rip = arEl("ar-ripple");
          if (rip) { rip.classList.remove("is-splash"); void rip.getBoundingClientRect(); rip.classList.add("is-splash"); }
        }
        if (arEl("ar-out-pw")) arEl("ar-out-pw").textContent = fmt(toR, 2) + " Н";
        var idx = key === "q1" ? 1 : (key === "q2" ? 2 : 3);
        var pw = arEl("ar-j-pw-" + idx); if (pw) pw.textContent = "(" + fmt(toR, 2) + " ± " + fmt(AR.DP, 2) + ")";
        var all = arM.done.q1 && arM.done.q2 && arM.done.full;
        setArStatus(all ? "Все три погружения измерены. Вычислите F_A = P₀ − P_вод для каждого и проверьте себя."
          : "P_вод = " + fmt(toR, 2) + " Н. Вычислите F_A = P₀ − P_вод для этого погружения.");
        syncArUI();
      });
    }

    function checkArchimedes() {
      var inp = arEl("ar-fa-input"), res = arEl("ar-check-result");
      if (!inp || !res) return;
      if (!(arM.done.q1 && arM.done.q2 && arM.done.full)) { res.textContent = "Сначала выполните все три погружения."; res.className = "self-check__result is-warn"; return; }
      var val = parseFloat(String(inp.value).replace(",", "."));
      if (!isFinite(val)) { res.textContent = "Введите число, например 0,80."; res.className = "self-check__result is-warn"; return; }
      if (Math.abs(val - AR.FA.full) <= AR.DFA) {
        res.textContent = "Верно! F_A(полн) ≈ 0,80 Н. Вывод: выталкивающая сила растёт пропорционально объёму погружённой части. Полное решение — на шаге «Ответ».";
        res.className = "self-check__result is-ok";
      } else {
        res.textContent = "Не сходится. Проверьте: F_A = P₀ − P_вод; при полном погружении P_вод = 1,20 Н.";
        res.className = "self-check__result is-warn";
      }
    }

    function mountArMeasure() {
      var host = $("panel-measure");
      host.innerHTML = arSkeleton();
      setArWater(0); setArCyl(0); setArReading(null);
      if (arEl("ar-air-btn")) arEl("ar-air-btn").addEventListener("click", doArAir);
      if (arEl("ar-q1-btn")) arEl("ar-q1-btn").addEventListener("click", function () { doArImmersion("q1"); });
      if (arEl("ar-q2-btn")) arEl("ar-q2-btn").addEventListener("click", function () { doArImmersion("q2"); });
      if (arEl("ar-full-btn")) arEl("ar-full-btn").addEventListener("click", function () { doArImmersion("full"); });
      if (arEl("ar-check-btn")) arEl("ar-check-btn").addEventListener("click", checkArchimedes);
      if (arEl("ar-fa-input")) arEl("ar-fa-input").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); checkArchimedes(); } });
      syncArUI();
    }

    function archimedesSolutionSvg() {
      return '<svg viewBox="0 0 760 300" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Правильная сборка: динамометр с цилиндром над сосудом с водой">' +
        '<rect x="1" y="1" width="758" height="298" stroke="#8b6a3e" stroke-width="1"/>' +
        '<text x="24" y="30" fill="#4b3620" font-family="monospace" font-size="13">1. Вес цилиндра в воздухе</text>' +
        '<rect x="56" y="250" width="60" height="12" rx="3" fill="#3b2b1c" stroke="#4b3620" stroke-width="1.4"/><rect x="78" y="54" width="12" height="200" rx="4" fill="#4a3624" stroke="#4b3620" stroke-width="1.4"/><path d="M84 84H250" stroke="#7b5a32" stroke-width="5"/>' +
        '<rect x="130" y="90" width="34" height="120" rx="5" fill="#f0e0be" stroke="#4b3620" stroke-width="1.8"/><path d="M147 90v-6" stroke="#c9ad7d" stroke-width="2.4"/>' +
        '<path d="M147 210V240" stroke="#c9ad7d" stroke-width="1.6"/><rect x="126" y="240" width="42" height="40" rx="5" fill="#8d8d98" stroke="#1b1a20" stroke-width="1.8"/><text x="147" y="264" text-anchor="middle" fill="#f0e2c6" font-family="monospace" font-size="12">№3</text>' +
        '<text x="180" y="150" fill="#f0b15f" font-family="monospace" font-size="30">2,00 Н</text>' +
        '<text x="147" y="300" text-anchor="middle" fill="#4b3620" font-family="monospace" font-size="13">P₀ = (2,00 ± 0,02) Н</text>' +
        '<text x="420" y="30" fill="#4b3620" font-family="monospace" font-size="13">2. Вес цилиндра в воде (полное погружение)</text>' +
        '<rect x="440" y="120" width="260" height="150" rx="8" fill="rgba(180,210,220,.15)" stroke="#8b6a3e" stroke-width="2"/>' +
        '<rect x="448" y="160" width="244" height="104" fill="#4f7f8a" opacity=".55"/><path d="M448 160H692" stroke="#52707a" stroke-width="1.6"/>' +
        '<path d="M452 100v60" stroke="#c9ad7d" stroke-width="1.6"/><rect x="430" y="160" width="44" height="88" rx="5" fill="#8d8d98" stroke="#1b1a20" stroke-width="1.8"/><ellipse cx="452" cy="162" rx="22" ry="5" fill="#a6a6b0" stroke="#1b1a20" stroke-width="1.4"/><text x="452" y="210" text-anchor="middle" fill="#f0e2c6" font-family="monospace" font-size="12">№3</text>' +
        '<text x="452" y="300" text-anchor="middle" fill="#4b3620" font-family="monospace" font-size="13">P_вод = (1,20 ± 0,02) Н</text>' +
      '</svg>';
    }

    function archimedesAnswerHTML() {
      return (
        '<article class="solution-sheet">' +
          '<div class="solution-head"><span class="badge badge--oge">ОГЭ</span><span class="badge badge--num">№ 23926</span><span class="badge badge--topic">Гидростатика</span><span class="badge badge--draft">Виртуальный опыт</span></div>' +
          '<h3 class="solution-title">Выталкивающая сила и объём погружения</h3>' +
          '<p class="solution-lead">Правильная сборка установки, измерения и полное решение задания ОГЭ №17 № 23926.</p>' +
          '<div class="solution-steps">' +
            '<section class="solution-step"><h4><span>1</span> Правильная сборка установки</h4>' +
              '<div class="solution-figure">' + archimedesSolutionSvg() + '</div>' +
              '<p><strong>Сборка:</strong> штатив → динамометр №1 → цилиндр №3, подвешенный на нити к крючку динамометра; под цилиндром — сосуд с водой. Сначала измеряют вес в воздухе, затем цилиндр погружают на ¼, ½ и полностью.</p>' +
            '</section>' +
            '<section class="solution-step"><h4><span>2</span> Формула выталкивающей силы</h4>' +
              '<p>Выталкивающая (архимедова) сила равна разности веса тела в воздухе и в воде:</p>' +
              '<p class="formula formula--block">F_A = P₀ − P_вод</p>' +
            '</section>' +
            '<section class="solution-step"><h4><span>3</span> Результаты измерений</h4>' +
              '<div class="table-wrap"><table><thead><tr><th>Погружение</th><th>P в воздухе, Н</th><th>P в воде, Н</th><th>F_A = P₀ − P_вод, Н</th></tr></thead><tbody>' +
                '<tr><td>¼ объёма</td><td>(2,00 ± 0,02)</td><td>(1,80 ± 0,02)</td><td><strong>(0,20 ± 0,04)</strong></td></tr>' +
                '<tr><td>½ объёма</td><td>(2,00 ± 0,02)</td><td>(1,60 ± 0,02)</td><td><strong>(0,40 ± 0,04)</strong></td></tr>' +
                '<tr><td>полностью</td><td>(2,00 ± 0,02)</td><td>(1,20 ± 0,02)</td><td><strong>(0,80 ± 0,04)</strong></td></tr>' +
              '</tbody></table></div>' +
              '<p class="solution-hint">Погрешности из условия: ΔP = ±0,02 Н, ΔF_A = ±0,04 Н.</p>' +
            '</section>' +
            '<section class="solution-step"><h4><span>4</span> Вывод</h4>' +
              '<p>При погружении на ¼ объёма F_A = 0,20 Н, на ½ — 0,40 Н, полностью — 0,80 Н. Значения относятся как 1 : 2 : 4, то есть как объёмы погружённой части.</p>' +
              '<p class="formula formula--block">F_A ~ V_погр</p>' +
              '<p>Выталкивающая сила прямо пропорциональна объёму погружённой части тела (и не зависит от материала и глубины при полном погружении).</p>' +
            '</section>' +
            '<section class="solution-step solution-step--answer"><h4><span>5</span> Ответ</h4>' +
              '<p class="solution-answer">F_A(¼) = 0,20 Н · F_A(½) = 0,40 Н · F_A(полн) = 0,80 Н</p>' +
              '<p>Выталкивающая сила прямо пропорциональна объёму погружённой части цилиндра.</p>' +
            '</section>' +
          '</div>' +
          '<div class="solution-foot"><p class="solution-note">Сборка и расчёт соответствуют заданию № 23926; погрешности взяты из условия (±0,02 Н и ±0,04 Н).</p><button class="btn btn--primary" type="button" data-goto="assembly">↑ К сборке</button></div>' +
        '</article>'
      );
    }

    function mountArAnswer() {
      var host = $("panel-answer");
      host.innerHTML = archimedesAnswerHTML();
      host.querySelectorAll("[data-goto]").forEach(function (b) {
        b.addEventListener("click", function () { api.go(b.getAttribute("data-goto")); });
      });
    }

    mountArMeasure();
    mountArAnswer();

    return {
      onShow: function (panel) { if (panel === "measure") syncArUI(); }
    };
  }

  /* ── Init ────────────────────────────────────────────── */

  function renderHeader(lab) {
    document.title = lab.title + " — виртуальная лаборатория — Dungeon Physics";
    var crumbExam = $("crumb-exam");
    var crumbTitle = $("crumb-title");
    if (crumbExam) crumbExam.textContent = lab.exam + " · №" + lab.task_number;
    if (crumbTitle) crumbTitle.textContent = lab.title;
    var badges = $("lab-badges");
    if (badges) {
      badges.innerHTML =
        '<span class="badge ' + (lab.exam === "ЕГЭ" ? "badge--ege" : "badge--oge") + '">' + esc(lab.exam) + '</span>' +
        '<span class="badge badge--num">№ ' + esc(lab.task_number) + '</span>' +
        '<span class="badge badge--topic">' + esc(lab.topic) + '</span>' +
        '<span class="badge badge--ready">Виртуальный опыт</span>';
    }
    var title = $("lab-title"); if (title) title.textContent = lab.title;
    var summary = $("lab-summary"); if (summary) summary.textContent = lab.summary || "";
    var fipi = $("lab-fipi"); if (fipi) fipi.textContent = lab.fipi_task || "—";
  }

  function showError(message) {
    var loading = $("lab-loading"), err = $("lab-error"), root = $("lab-root");
    if (loading) loading.hidden = true;
    if (root) root.hidden = true;
    if (err) err.hidden = false;
    var text = $("lab-error-text"); if (text && message) text.textContent = message;
  }

  function init() {
    var params = new URLSearchParams(window.location.search);
    var id = params.get("id");
    if (!id) { window.location.replace("index.html"); return; }
    initShellTabs();
    fetch("data/labs.json", { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (data) {
        var labs = data.labs || [];
        var lab = labs.find(function (l) { return l.id === id; });
        if (!lab) { showError("Опыт с идентификатором «" + id + "» не найден."); return; }
        state.lab = lab;
        renderHeader(lab);
        fillCondition(lab);
        var api = { go: showPanel, data: lab };
        var host = $("panel-assembly");
        if (lab.lab_type === "friction") state.module = mountFriction(lab, api);
        else if (lab.lab_type === "electric") state.module = mountElectric(lab, api);
        else if (lab.lab_type === "density") state.module = mountDensity(lab, api);
        else if (lab.lab_type === "archimedes") state.module = mountArchimedes(lab, api);
        else { showError("Для этого опыта пока нет виртуальной лаборатории."); return; }
        if ($("lab-loading")) $("lab-loading").hidden = true;
        if ($("lab-root")) $("lab-root").hidden = false;
        showPanel("condition");
      })
      .catch(function (err) {
        showError((err.message || "Ошибка загрузки") + ". Если страница открыта из файла (file://), запустите локальный сервер: python3 -m http.server");
      });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
