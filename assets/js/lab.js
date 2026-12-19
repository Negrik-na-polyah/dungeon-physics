/* Dungeon Physics — virtual lab shell: tabs, interactive assembly, measurements, answer. */
(function () {
  "use strict";

  var DP = window.DP;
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
  function sceneStub(text) {
    return '<div class="scene-stub"><div class="scene-stub__icon" aria-hidden="true"><svg class="scene-stub__icon-svg" viewBox="0 0 16 16"><use href="assets/icons.svg?v=20261220b#icon-workshop"></use></svg></div><div class="scene-stub__title">Опыт не собран</div><p>' + esc(text) + '</p><p class="scene-stub__hint">Вернитесь на шаг «Сборка».</p></div>';
  }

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
        '<p class="exp-section__hint">Сборка свободная: ставьте приборы как хотите, сцепляйте их и смотрите, что из этого выйдет. Правильная установка — на шаге «Ответ».</p>' +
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

  /* ── Sandbox: free-form assembly ───────────────────────── */

  function createSandbox(host, cfg, hooks) {
    var SVG_NS = "http://www.w3.org/2000/svg";
    var partsList = Array.isArray(cfg.parts) ? cfg.parts : Object.keys(cfg.parts).map(function (k) { return cfg.parts[k]; });
    var uidSeq = 1;
    var insts = [];
    var links = [];
    var drag = null;
    var chipDrag = null;
    var wireSel = null;
    var spawnSeq = 0;

    var html =
      '<div class="assembly-layout">' +
        '<div class="assembly-main">' +
          '<div class="assembly-top">' +
            '<div class="assembly-goal"><span class="assembly-goal__kicker">Цель сборки</span><span class="assembly-goal__text">' + esc(cfg.goal) + '</span></div>' +
            '<div class="assembly-tools"><button class="btn btn--small" type="button" data-act="reset">Сбросить стол</button></div>' +
          '</div>' +
          '<div class="assembly-scene" data-scene>' +
            '<svg viewBox="0 0 900 480" class="assembly-svg sandbox-svg" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Стол для свободной сборки">' +
              cfg.decor +
              '<g data-links></g>' +
              '<g data-parts></g>' +
            '</svg>' +
          '</div>' +
          '<p class="lab-stage__caption" data-caption>' + esc(cfg.tip) + '</p>' +
        '</div>' +
        '<aside class="assembly-side">' +
          '<h3>Оборудование</h3>' +
          '<p class="assembly-tip">Перетащите прибор на стол или кликните по нему. Деталь можно двигать; убрать — перетащить обратно в палитру. ' + (cfg.wire ? 'Соединяйте разъёмы: клик по одному, затем по другому. Клик по проводу разрывает его.' : 'Детали сцепляются при сближении крючками и подвесами; клик по нити разрывает сцепку.') + '</p>' +
          '<div class="parts-tray" data-tray></div>' +
          '<div class="assembly-status" data-status aria-live="polite"></div>' +
          '<button class="btn btn--small" type="button" data-act="go-measure">К измерениям →</button>' +
        '</aside>' +
      '</div>';
    host.innerHTML = html;

    var scene = host.querySelector("[data-scene]");
    var svgEl = scene.querySelector("svg");
    var partsG = svgEl.querySelector("[data-parts]");
    var linksG = svgEl.querySelector("[data-links]");
    var tray = host.querySelector("[data-tray]");
    var statusEl = host.querySelector("[data-status]");
    var captionEl = host.querySelector("[data-caption]");

    function setStatus(t, type) {
      statusEl.textContent = t;
      statusEl.className = "assembly-status" + (type ? " is-" + type : "");
    }
    function partDef(pid) { for (var i = 0; i < partsList.length; i += 1) if (partsList[i].id === pid) return partsList[i]; return null; }
    function instByUid(uid) { for (var i = 0; i < insts.length; i += 1) if (insts[i].uid === uid) return insts[i]; return null; }
    function anchorOf(uid, anchorId) {
      var inst = instByUid(uid); if (!inst) return null;
      var arr = partDef(inst.pid).anchors || [];
      for (var i = 0; i < arr.length; i += 1) if (arr[i].id === anchorId) return arr[i];
      return null;
    }
    function anchorWorld(uid, anchorId) {
      var inst = instByUid(uid), a = anchorOf(uid, anchorId);
      if (!inst || !a) return null;
      return { x: inst.x + a.x, y: inst.y + a.y };
    }
    function scenePoint(cx, cy) {
      var r = svgEl.getBoundingClientRect();
      return { x: (cx - r.left) * (900 / r.width), y: (cy - r.top) * (480 / r.height) };
    }
    function notify() { if (hooks && hooks.onChange) hooks.onChange(); }

    function removeLinksTouching(uid, anchorId) {
      links = links.filter(function (L) {
        var touch = (L.from.uid === uid && L.from.anchor === anchorId) || (L.to.uid === uid && L.to.anchor === anchorId);
        return !touch;
      });
    }
    function linkBetween(fUid, fAnch, tUid, tAnch) {
      if (cfg.wire) {
        for (var i = 0; i < links.length; i += 1) {
          var L = links[i];
          if ((L.from.uid === fUid && L.from.anchor === fAnch && L.to.uid === tUid && L.to.anchor === tAnch) ||
              (L.from.uid === tUid && L.from.anchor === tAnch && L.to.uid === fUid && L.to.anchor === fAnch)) return;
        }
      } else {
        removeLinksTouching(fUid, fAnch);
        removeLinksTouching(tUid, tAnch);
      }
      links.push({ from: { uid: fUid, anchor: fAnch }, to: { uid: tUid, anchor: tAnch } });
    }
    function removeLink(L) {
      links = links.filter(function (x) { return x !== L; });
      render(); notify();
    }

    function spawn(pid, x, y) {
      var def = partDef(pid);
      if (def.max && countOf(pid) >= def.max) { setStatus("Все «" + def.label + "» уже на столе.", "warn"); return null; }
      var inst = { uid: "u" + (uidSeq++), pid: pid, x: x, y: y };
      insts.push(inst);
      return inst;
    }
    function countOf(pid) { return insts.filter(function (i) { return i.pid === pid; }).length; }
    var SPOTS = [[60, 60], [60, 180], [60, 300], [320, 60], [320, 180], [320, 300], [560, 60], [560, 180], [560, 300]];
    function autoSpot() {
      spawnSeq += 1;
      var k = (spawnSeq - 1) % SPOTS.length;
      var rep = Math.floor((spawnSeq - 1) / SPOTS.length);
      return { x: SPOTS[k][0] + rep * 18, y: SPOTS[k][1] };
    }

    function render() {
      partsG.innerHTML = "";
      linksG.innerHTML = "";
      insts.forEach(function (inst) {
        var def = partDef(inst.pid);
        var g = document.createElementNS(SVG_NS, "g");
        g.setAttribute("class", "sp-part");
        g.setAttribute("data-uid", inst.uid);
        g.setAttribute("transform", "translate(" + Math.round(inst.x) + "," + Math.round(inst.y) + ")");
        g.innerHTML = def.svg;
        if (cfg.wire) {
          (def.anchors || []).forEach(function (a) {
            var c = document.createElementNS(SVG_NS, "circle");
            c.setAttribute("cx", a.x); c.setAttribute("cy", a.y); c.setAttribute("r", 8);
            c.setAttribute("class", "sp-term" + (wireSel && wireSel.uid === inst.uid && wireSel.anchor === a.id ? " is-sel" : ""));
            c.setAttribute("data-uid", inst.uid);
            c.setAttribute("data-anchor", a.id);
            g.appendChild(c);
          });
        }
        partsG.appendChild(g);
      });
      if (!cfg.wire && drag && drag.moved && drag.inst) {
        var ddef = partDef(drag.inst.pid);
        (ddef.anchors || []).forEach(function (a) {
          var dot = document.createElementNS(SVG_NS, "circle");
          dot.setAttribute("cx", drag.inst.x + a.x); dot.setAttribute("cy", drag.inst.y + a.y);
          dot.setAttribute("r", 6); dot.setAttribute("class", "sp-dot");
          partsG.appendChild(dot);
        });
        insts.forEach(function (other) {
          if (other.uid === drag.inst.uid) return;
          var odef = partDef(other.pid);
          (odef.anchors || []).forEach(function (b) {
            var ok = false;
            (ddef.anchors || []).forEach(function (a) {
              if ((a.kind === "in" && b.kind === "out" && a.pi && a.pi === b.po) ||
                  (a.kind === "out" && b.kind === "in" && a.po && a.po === b.pi)) ok = true;
            });
            if (!ok) return;
            var dot2 = document.createElementNS(SVG_NS, "circle");
            dot2.setAttribute("cx", other.x + b.x); dot2.setAttribute("cy", other.y + b.y);
            dot2.setAttribute("r", 7); dot2.setAttribute("class", "sp-dot sp-dot--target");
            partsG.appendChild(dot2);
          });
        });
      }
      links.forEach(function (L) {
        var ia = instByUid(L.from.uid), ib = instByUid(L.to.uid);
        if (!ia || !ib) return;
        var pa = anchorWorld(L.from.uid, L.from.anchor), pb = anchorWorld(L.to.uid, L.to.anchor);
        if (!pa || !pb) return;
        if (cfg.wire && cfg.isLive && cfg.isLive() && cfg.flow && !cfg.flow(L.from.uid, L.from.anchor, L.to.uid, L.to.anchor)) {
          var sw = pa; pa = pb; pb = sw;
        }
        var line = document.createElementNS(SVG_NS, "line");
        line.setAttribute("x1", pa.x); line.setAttribute("y1", pa.y);
        line.setAttribute("x2", pb.x); line.setAttribute("y2", pb.y);
        if (cfg.wire) {
          line.setAttribute("class", "sp-wire");
          var hit = document.createElementNS(SVG_NS, "line");
          hit.setAttribute("x1", pa.x); hit.setAttribute("y1", pa.y);
          hit.setAttribute("x2", pb.x); hit.setAttribute("y2", pb.y);
          hit.setAttribute("class", "sp-wire-hit");
          hit.addEventListener("click", function () { removeLink(L); });
          linksG.appendChild(hit);
        } else {
          line.setAttribute("class", "sp-link");
          line.addEventListener("click", function () { removeLink(L); });
        }
        linksG.appendChild(line);
      });
    }

    /* chips: click or drag-to-spawn */
    partsList.forEach(function (def) {
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "part-chip";
      chip.setAttribute("data-part", def.id);
      chip.innerHTML = '<span class="part-chip__icon" aria-hidden="true">' + esc(def.glyph) + '</span><span class="part-chip__name">' + esc(def.label) + '</span>';
      chip.addEventListener("pointerdown", function (e) {
        if (def.max && countOf(def.id) >= def.max) { setStatus("Все «" + def.label + "» уже на столе.", "warn"); return; }
        e.preventDefault();
        chipDrag = { pid: def.id, x0: e.clientX, y0: e.clientY, moved: false, ghost: null };
        try { chip.setPointerCapture(e.pointerId); } catch (err) {}
      });
      chip.addEventListener("pointermove", function (e) {
        if (!chipDrag || chipDrag.pid !== def.id) return;
        var dx = e.clientX - chipDrag.x0, dy = e.clientY - chipDrag.y0;
        if (!chipDrag.moved && Math.sqrt(dx * dx + dy * dy) > 5) {
          chipDrag.moved = true;
          var gh = document.createElement("div");
          gh.className = "part-ghost";
          gh.textContent = def.label;
          document.body.appendChild(gh);
          chipDrag.ghost = gh;
          document.body.classList.add("as-dragging");
        }
        if (chipDrag.moved) { chipDrag.ghost.style.left = e.clientX + "px"; chipDrag.ghost.style.top = e.clientY + "px"; }
      });
      chip.addEventListener("pointerup", function (e) {
        if (!chipDrag || chipDrag.pid !== def.id) return;
        var d = chipDrag; chipDrag = null;
        if (d.ghost && d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
        document.body.classList.remove("as-dragging");
        var p = scenePoint(e.clientX, e.clientY);
        var overScene = p.x >= 0 && p.x <= 900 && p.y >= 0 && p.y <= 480 && d.moved;
        var def2 = partDef(d.pid);
        var inst;
        if (overScene) inst = spawn(d.pid, p.x - def2.w / 2, p.y - def2.h / 2);
        else inst = spawn(d.pid, autoSpot().x, autoSpot().y);
        if (inst) { render(); notify(); setStatus("«" + def2.label + "» на столе. Перетаскивайте его, сцепляйте с другими деталями.", ""); }
      });
      chip.addEventListener("pointercancel", function () {
        if (chipDrag && chipDrag.ghost && chipDrag.ghost.parentNode) chipDrag.ghost.parentNode.removeChild(chipDrag.ghost);
        document.body.classList.remove("as-dragging");
        chipDrag = null;
      });
      chip.addEventListener("click", function (e) {
        if (e.detail !== 0) return;
        if (def.max && countOf(def.id) >= def.max) { setStatus("Все «" + def.label + "» уже на столе.", "warn"); return; }
        var sp = autoSpot();
        var inst = spawn(def.id, sp.x, sp.y);
        if (inst) { render(); notify(); setStatus("«" + def.label + "» на столе.", ""); }
      });
      tray.appendChild(chip);
    });

    /* part drag: pointerdown delegation on the scene */
    scene.addEventListener("pointerdown", function (e) {
      var g = e.target.closest ? e.target.closest(".sp-part") : null;
      if (!g) return;
      var inst = instByUid(g.getAttribute("data-uid"));
      if (inst) startPartDrag(inst, e);
    });

    function startPartDrag(inst, ev) {
      var p = scenePoint(ev.clientX, ev.clientY);
      drag = { inst: inst, offX: p.x - inst.x, offY: p.y - inst.y, moved: false, x0: ev.clientX, y0: ev.clientY };
      document.addEventListener("pointermove", movePartDrag);
      document.addEventListener("pointerup", endPartDrag);
      document.addEventListener("pointercancel", clearPartDrag);
    }
    function movePartDrag(ev) {
      if (!drag) return;
      var dx = ev.clientX - drag.x0, dy = ev.clientY - drag.y0;
      if (!drag.moved && Math.sqrt(dx * dx + dy * dy) > 4) drag.moved = true;
      if (!drag.moved) return;
      var def = partDef(drag.inst.pid);
      var p = scenePoint(ev.clientX, ev.clientY);
      drag.inst.x = Math.max(2, Math.min(898 - def.w, p.x - drag.offX));
      drag.inst.y = Math.max(2, Math.min(478 - def.h, p.y - drag.offY));
      render();
    }
    function endPartDrag(ev) {
      if (!drag) return;
      var d = drag;
      clearPartDrag();
      if (!d.moved) return;
      var trayRect = tray.getBoundingClientRect();
      var overTray = ev.clientX >= trayRect.left && ev.clientX <= trayRect.right && ev.clientY >= trayRect.top && ev.clientY <= trayRect.bottom;
      if (overTray) {
        insts = insts.filter(function (i) { return i.uid !== d.inst.uid; });
        links = links.filter(function (L) { return L.from.uid !== d.inst.uid && L.to.uid !== d.inst.uid; });
        render(); notify();
        setStatus("«" + partDef(d.inst.pid).label + "» убран(а) со стола.", "");
        return;
      }
      if (!cfg.wire) {
        var snap = findNearestSnap(d.inst);
        if (snap) {
          d.inst.x = snap.tx - snap.ax;
          d.inst.y = snap.ty - snap.ay;
          linkBetween(snap.fUid, snap.fAnch, snap.tUid, snap.tAnch);
          render(); notify();
          setStatus("«" + partDef(d.inst.pid).label + "» сцеплен(а). Нити показывают соединения; клик по нити разрывает сцепку.", "");
        } else {
          render(); notify();
        }
      } else {
        render(); notify();
      }
    }
    function clearPartDrag() {
      document.removeEventListener("pointermove", movePartDrag);
      document.removeEventListener("pointerup", endPartDrag);
      document.removeEventListener("pointercancel", clearPartDrag);
      drag = null;
    }
    function findNearestSnap(inst) {
      var best = null, bestD = cfg.snapDist || 70;
      var def = partDef(inst.pid);
      (def.anchors || []).forEach(function (a) {
        insts.forEach(function (other) {
          if (other.uid === inst.uid) return;
          var od = partDef(other.pid);
          (od.anchors || []).forEach(function (b) {
            var ok = (a.kind === "in" && b.kind === "out" && a.pi && a.pi === b.po) ||
                      (a.kind === "out" && b.kind === "in" && a.po && a.po === b.pi);
            if (!ok) return;
            var ax = inst.x + a.x, ay = inst.y + a.y;
            var bx = other.x + b.x, by = other.y + b.y;
            var d = Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by));
            if (d < bestD) {
              bestD = d;
              best = { d: d, ax: a.x, ay: a.y, tx: bx, ty: by,
                fUid: a.kind === "out" ? inst.uid : other.uid, fAnch: a.kind === "out" ? a.id : b.id,
                tUid: a.kind === "out" ? other.uid : inst.uid, tAnch: a.kind === "out" ? b.id : a.id };
            }
          });
        });
      });
      return best;
    }

    /* wire mode: terminals and wires */
    if (cfg.wire) {
      scene.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target.closest(".sp-term") : null;
        var w = e.target.closest ? e.target.closest(".sp-wire-hit, .sp-wire") : null;
        if (w) return;
        if (!t) { if (wireSel) { wireSel = null; render(); } return; }
        var uid = t.getAttribute("data-uid"), anch = t.getAttribute("data-anchor");
        if (!wireSel) {
          wireSel = { uid: uid, anchor: anch };
          render();
          setStatus("Разъём выбран. Кликните по другому разъёму, чтобы провести провод.", "");
        } else if (wireSel.uid === uid && wireSel.anchor === anch) {
          wireSel = null; render(); setStatus("Выбор снят.", "");
        } else {
          linkBetween(wireSel.uid, wireSel.anchor, uid, anch);
          wireSel = null; render(); notify();
          setStatus("Провод проложен. Кликните по проводу, чтобы разорвать его.", "");
        }
      });
    }

    /* reset button + go-measure */
    host.querySelectorAll("[data-act]").forEach(function (b) {
      b.addEventListener("click", function () {
        var act = b.getAttribute("data-act");
        if (act === "reset") {
          insts = []; links = []; wireSel = null;
          render(); notify();
          setStatus("Стол очищен. Соберите установку заново.", "");
        } else if (act === "go-measure") {
          if (hooks && hooks.goMeasure) hooks.goMeasure();
        }
      });
    });

    render();

    return {
      insts: function () { return insts.map(function (i) { return { uid: i.uid, pid: i.pid, x: i.x, y: i.y }; }); },
      links: function () { return links.map(function (L) { return { from: { uid: L.from.uid, anchor: L.from.anchor }, to: { uid: L.to.uid, anchor: L.to.anchor } }; }); },
      anchor: anchorOf,
      anchorWorld: anchorWorld,
      pidOf: function (uid) { var i = instByUid(uid); return i ? i.pid : null; },
      count: countOf,
      linkAt: function (uid, anchorId) {
        for (var i = 0; i < links.length; i += 1) {
          var L = links[i];
          if ((L.from.uid === uid && L.from.anchor === anchorId) || (L.to.uid === uid && L.to.anchor === anchorId)) return L;
        }
        return null;
      },
      child: function (uid, anchorId) {
        for (var i = 0; i < links.length; i += 1) {
          var L = links[i];
          if (L.from.uid === uid && L.from.anchor === anchorId) return { uid: L.to.uid, pid: instByUid(L.to.uid) ? instByUid(L.to.uid).pid : null, anchor: L.to.anchor };
        }
        return null;
      },
      parent: function (uid, anchorId) {
        for (var i = 0; i < links.length; i += 1) {
          var L = links[i];
          if (L.to.uid === uid && L.to.anchor === anchorId) return { uid: L.from.uid, pid: instByUid(L.from.uid) ? instByUid(L.from.uid).pid : null, anchor: L.from.anchor };
        }
        return null;
      },
      reset: function () { insts = []; links = []; wireSel = null; render(); notify(); }
    };
  }

  /* ── Friction lab ────────────────────────────────────── */

  function mountFriction(lab, api) {
    /* ── two sandbox windows: Опыт 1 «Штатив» (вес) and Опыт 2 «Рейка» (тяга) ── */
    var fDecor =
      '<rect width="900" height="480" fill="#17110c"/>' +
      '<g stroke="#5c4226" opacity=".14" stroke-width="1"><path d="M0 60H900M0 120H900M0 180H900M0 240H900M0 300H900M0 360H900M0 420H900"/><path d="M60 0V480M180 0V480M300 0V480M420 0V480M540 0V480M660 0V480M780 0V480"/></g>' +
      '<rect x="0" y="474" width="900" height="6" fill="#0f0b08"/><path d="M0 474H900" stroke="#6d4b2b" stroke-width="4"/>';

    function dynSvgF(num, stroke) {
      return '<circle cx="24" cy="8" r="9" stroke="#3b2a18" stroke-width="3" fill="none"/>' +
        '<rect x="2" y="16" width="44" height="176" rx="8" fill="#d7b072" stroke="' + stroke + '" stroke-width="2.2"/>' +
        '<rect x="8" y="26" width="32" height="158" rx="3" fill="#f1e3c2" stroke="#7b5a32" stroke-width="1"/>' +
        '<g stroke="#3b2a18" stroke-width="1"><path d="M8 174h9M8 162h9M8 150h9M8 138h9M8 126h9M8 114h9M8 102h9M8 90h9M8 78h9M8 66h9M8 54h9M8 42h9M8 30h9"/></g>' +
        '<rect x="18" y="192" width="12" height="8" fill="#5c4226"/><path d="M24 200v6" stroke="#2a1d12" stroke-width="3"/>' +
        '<text x="24" y="100" text-anchor="middle" fill="' + stroke + '" font-family="monospace" font-size="12">№' + num + '</text>';
    }
    var blockSvg = '<path d="M32 6c-4 4-14 4-18 10M32 6c4 4 14 4 18 10" stroke="#d8c08e" stroke-width="2"/><rect x="4" y="12" width="56" height="44" rx="4" fill="#b98a52" stroke="#2b1c10" stroke-width="2.2"/><path d="M10 20h44M10 28h44M10 36h44M10 44h44" stroke="#6d4b2b" stroke-width=".7" opacity=".5"/><text x="32" y="40" text-anchor="middle" fill="#f0e2c6" font-family="monospace" font-size="9">брусок</text>';
    var weightSvg = '<rect x="2" y="6" width="40" height="22" rx="2" fill="#595963" stroke="#1b1a20" stroke-width="1.6"/><text x="22" y="21" text-anchor="middle" fill="#f0e2c6" font-family="monospace" font-size="10">гр.</text><rect x="16" y="28" width="12" height="4" fill="#1b1a20"/>';
    var standSvg = '<rect x="10" y="384" width="130" height="14" rx="4" fill="#30231a" stroke="#5c4226" stroke-width="1.6"/><rect x="68" y="10" width="12" height="378" rx="4" fill="#4a3624" stroke="#2a1d12" stroke-width="1.4"/><rect x="78" y="22" width="64" height="9" rx="4" fill="#3b2b1c" stroke="#5c4226" stroke-width="1.4"/><text x="75" y="360" text-anchor="middle" fill="#e6d1a8" font-family="monospace" font-size="10">штатив</text>';
    var railSvg = '<rect x="0" y="4" width="400" height="18" rx="2" fill="#c9ad7d" stroke="#3b2a18" stroke-width="2"/><rect x="2" y="22" width="396" height="12" fill="#2b1c10" opacity=".9"/><g stroke="#5c4226" stroke-width="1.2" opacity=".5"><path d="M20 34l-8 10M52 34l-8 10M84 34l-8 10M116 34l-8 10M148 34l-8 10M180 34l-8 10M212 34l-8 10M244 34l-8 10M276 34l-8 10M308 34l-8 10M340 34l-8 10M372 34l-8 10"/></g><text x="200" y="40" text-anchor="middle" fill="#f0b15f" font-family="monospace" font-size="10">поверхность А</text>';

    var weighParts = {
      stand: { id: "stand", label: "Штатив", glyph: "Ш", w: 150, h: 400,
        anchors: [{ id: "arm", x: 140, y: 18, kind: "out", po: "arm" }], svg: standSvg },
      dyn2: { id: "dyn2", label: "Динамометр №2 — для взвешивания (±0,1 Н)", glyph: "Д2", w: 48, h: 206,
        anchors: [{ id: "top", x: 24, y: 0, kind: "in", pi: "arm" }, { id: "bottom", x: 24, y: 206, kind: "out", po: "hang" }],
        svg: dynSvgF("2", "#4a321c") },
      block: { id: "block", label: "Брусок с крючком", glyph: "Б", w: 64, h: 58,
        anchors: [{ id: "top", x: 32, y: 0, kind: "in", pi: "hang" }, { id: "bottom", x: 32, y: 58, kind: "out", po: "hang" }],
        svg: blockSvg },
      weight: { id: "weight", label: "Груз (100 г)", glyph: "Г", w: 44, h: 32, max: 3,
        anchors: [{ id: "top", x: 22, y: 0, kind: "in", pi: "hang" }, { id: "bottom", x: 22, y: 32, kind: "out", po: "hang" }],
        svg: weightSvg }
    };

    var slideParts = {
      rail: { id: "rail", label: "Рейка · поверхность А", glyph: "Р", w: 400, h: 46,
        anchors: [{ id: "top", x: 200, y: 4, kind: "out", po: "sit" }], svg: railSvg },
      block: { id: "block", label: "Брусок с крючком", glyph: "Б", w: 64, h: 58,
        anchors: [{ id: "top", x: 32, y: 0, kind: "in", pi: "hang" }, { id: "bottom", x: 32, y: 58, kind: "in", pi: "sit" }, { id: "side", x: 64, y: 30, kind: "in", pi: "pull" }],
        svg: blockSvg },
      weight: { id: "weight", label: "Груз (100 г)", glyph: "Г", w: 44, h: 32, max: 3,
        anchors: [{ id: "top", x: 22, y: 0, kind: "in", pi: "hang" }, { id: "bottom", x: 22, y: 32, kind: "out", po: "hang" }],
        svg: weightSvg },
      dyn1: { id: "dyn1", label: "Динамометр №1 — для силы тяги (±0,02 Н)", glyph: "Д1", w: 150, h: 48,
        anchors: [{ id: "hook", x: 0, y: 24, kind: "out", po: "pull" }],
        svg: '<path d="M0 24h18" stroke="#3b2a18" stroke-width="4"/><circle cx="6" cy="24" r="5" stroke="#3b2a18" stroke-width="2.4" fill="none"/>' +
          '<rect x="14" y="6" width="132" height="36" rx="9" fill="#d7b072" stroke="#a34a30" stroke-width="2.2"/>' +
          '<rect x="22" y="12" width="116" height="24" rx="4" fill="#f1e3c2" stroke="#7b5a32" stroke-width="1"/>' +
          '<g stroke="#3b2a18" stroke-width="1"><path d="M30 14v9M42 14v14M54 14v9M66 14v14M78 14v9M90 14v14M102 14v9M114 14v14M126 14v9"/></g>' +
          '<text x="118" y="30" text-anchor="middle" fill="#a34a30" font-family="monospace" font-size="12">№1</text>' }
    };

    var hostAsm = $("panel-assembly");
    hostAsm.innerHTML =
      '<div class="asm-windows">' +
        '<div class="assembly-modes asm-window-tabs" role="tablist" aria-label="Опыты">' +
          '<button class="assembly-mode is-active" type="button" role="tab" aria-selected="true" data-win="weigh">Опыт 1 · Штатив (вес)</button>' +
          '<button class="assembly-mode" type="button" role="tab" aria-selected="false" data-win="slide">Опыт 2 · Рейка (тяга)</button>' +
        '</div>' +
        '<div class="asm-pane" data-pane="weigh"></div>' +
        '<div class="asm-pane is-hidden" data-pane="slide"></div>' +
      '</div>';

    var sbWeigh = createSandbox(hostAsm.querySelector('[data-pane="weigh"]'), {
      parts: weighParts, decor: fDecor, wire: false, snapDist: 72,
      goal: "Опыт 1 · Взвешивание: штатив → динамометр №2 (он для веса, ±0,1 Н) → брусок с грузами. Пока опыт не собран, измерения недоступны.",
      tip: "Точки сцепки подсвечиваются, когда вы тащите деталь. Крючок динамометра цепляется за верхнее кольцо штатива, брусок и грузы — за нижний крючок."
    }, {
      onChange: function () { resetMeasurements("Сборка опыта 1 изменилась — измерение веса сброшено.", "p"); },
      goMeasure: function () { api.go("measure"); }
    });
    var sbSlide = createSandbox(hostAsm.querySelector('[data-pane="slide"]'), {
      parts: slideParts, decor: fDecor, wire: false, snapDist: 72,
      goal: "Опыт 2 · Скольжение: рейка → брусок с грузами на ней → динамометр №1 (он для силы тяги, ±0,02 Н) сбоку. Пока опыт не собран, измерения недоступны.",
      tip: "Сцепите брусок с рейкой, поставьте грузы на брусок и прицепите динамометр №1 крючком к бруску сбоку. Точки сцепки подсвечиваются при перетаскивании."
    }, {
      onChange: function () { resetMeasurements("Сборка опыта 2 изменилась — измерение силы сброшено.", "f"); },
      goMeasure: function () { api.go("measure"); }
    });
    hostAsm.querySelectorAll(".asm-window-tabs .assembly-mode").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-win");
        hostAsm.querySelectorAll(".asm-window-tabs .assembly-mode").forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        hostAsm.querySelectorAll(".asm-pane").forEach(function (pn) {
          pn.classList.toggle("is-hidden", pn.getAttribute("data-pane") !== id);
        });
      });
    });

    function chainFrom(sb, uid, anchorId) {
      var out = [];
      var node = sb.child(uid, anchorId);
      var guard = 0;
      while (node && (node.pid === "block" || node.pid === "weight") && guard < 8) {
        out.push(node);
        node = sb.child(node.uid, "bottom");
        guard += 1;
      }
      return out;
    }
    function weighEval() {
      var dyn = sbWeigh.insts().filter(function (i) { return i.pid === "dyn2"; })[0];
      if (!dyn) return { ok: false, reason: "Опыт 1 не собран: поставьте штатив и подвесьте динамометр №2." };
      var top = sbWeigh.parent(dyn.uid, "top");
      if (!top || top.pid !== "stand") return { ok: false, reason: "Опыт 1 не собран: подвесьте динамометр №2 за верхнее кольцо к штативу." };
      var chain = chainFrom(sbWeigh, dyn.uid, "bottom");
      if (!chain.length) return { ok: false, reason: "Опыт 1 не собран: подвесьте брусок с грузами к нижнему крючку динамометра №2." };
      return { ok: true, P: chain.length * 1.0, chain: chain, dP: 0.1 };
    }
    function slideEval() {
      var rail = sbSlide.insts().filter(function (i) { return i.pid === "rail"; })[0];
      if (!rail) return { ok: false, reason: "Опыт 2 не собран: поставьте на стол рейку (поверхность А)." };
      var blockInst = null;
      sbSlide.insts().forEach(function (i) {
        if (i.pid !== "block") return;
        var par = sbSlide.parent(i.uid, "bottom");
        if (par && par.pid === "rail") blockInst = i;
      });
      if (!blockInst) return { ok: false, reason: "Опыт 2 не собран: поставьте брусок на рейку (сцепите его низ с поверхностью А)." };
      var pull = sbSlide.parent(blockInst.uid, "side");
      if (!pull || pull.pid !== "dyn1") return { ok: false, reason: "Опыт 2 не собран: прицепите динамометр №1 сбоку к бруску (крючок слева — к бруску)." };
      var weights = [];
      var w = sbSlide.parent(blockInst.uid, "top");
      var guard = 0;
      while (w && w.pid === "weight" && guard < 4) { weights.push(w); w = sbSlide.parent(w.uid, "top"); guard += 1; }
      var P = 1.0 + weights.length * 1.0;
      return { ok: true, F: Math.round(0.25 * P * 100) / 100, nWeights: weights.length, dF: 0.02 };
    }

    var measured = { p: null, f: null };
    var busy = false, animToken = 0;
    function el(id) { return document.getElementById(id); }
    function stubHtml(text) {
      return '<div class="scene-stub"><div class="scene-stub__icon" aria-hidden="true"><svg class="scene-stub__icon-svg" viewBox="0 0 16 16"><use href="assets/icons.svg?v=20261220b#icon-workshop"></use></svg></div><div class="scene-stub__title">Опыт не собран</div><p>' + esc(text) + '</p><p class="scene-stub__hint">Вернитесь на шаг «Сборка» — окна «Штатив» и «Рейка».</p></div>';
    }

    function measureSkeleton() {
      return (
        '<div class="measure-layout">' +
          '<div class="lab-stage">' +
            '<div class="lab-stage__top"><span class="lab-badge" id="fm-badge">Шаг 3 · Измерения</span><span class="lab-badge lab-badge--model">Виртуальный опыт</span></div>' +
            '<div id="fm-scene-host"></div>' +
            '<div class="lab-stage__caption" id="fm-caption">Соберите оба опыта на шаге «Сборка», затем измерьте вес P и силу тяги F.</div>' +
          '</div>' +
          '<aside class="lab-panel">' +
            '<div class="exp-checklist" id="fm-exp-status"></div>' +
            '<div class="measure-actions">' +
              '<button class="btn btn--primary" type="button" id="fm-weigh-btn">Измерить вес P (опыт 1)</button>' +
              '<button class="btn btn--primary" type="button" id="fm-slide-btn">Измерить силу F (опыт 2)</button>' +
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

    function resetMeasurements(message, which) {
      which = which || "both";
      var doP = which !== "f", doF = which !== "p";
      if ((!doP || measured.p === null) && (!doF || measured.f === null)) { syncMeasureUI(); return; }
      animToken++;
      busy = false;
      if (doP) {
        measured.p = null;
        if (el("fm-out-p")) el("fm-out-p").textContent = "—";
        if (el("fm-j-p")) el("fm-j-p").textContent = "—";
        setFmPointer("fm-w-pointer", 0); setFmHang(0);
        if (el("fm-w-value")) el("fm-w-value").textContent = "—";
      }
      if (doF) {
        measured.f = null;
        if (el("fm-out-f")) el("fm-out-f").textContent = "—";
        if (el("fm-j-f")) el("fm-j-f").textContent = "—";
        if (el("fm-f-value")) el("fm-f-value").textContent = "—";
        setFmPointerX("fm-f-pointer", 0); setFmRig(0);
      }
      if (el("fm-check-result")) { el("fm-check-result").textContent = ""; el("fm-check-result").className = "self-check__result"; }
      if (el("fm-status") && message) { el("fm-status").textContent = message; el("fm-status").className = "lab-status"; }
      syncMeasureUI();
    }

    function setFmPointer(id, dy) { var p = el(id); if (p) p.setAttribute("transform", "translate(0," + dy.toFixed(2) + ")"); }
    function setFmPointerX(id, dx) { var p = el(id); if (p) p.setAttribute("transform", "translate(" + dx.toFixed(2) + ",0)"); }
    function setFmRig(px) { var r = el("fm-slide-rig"); if (r) r.setAttribute("transform", "translate(" + px.toFixed(1) + ",0)"); }
    function setFmHang(dy) {
      var h = el("fm-w-hang");
      if (h) h.setAttribute("transform", "translate(0," + dy.toFixed(2) + ")");
      var th = el("fm-w-thread");
      if (th) th.setAttribute("d", "M450 270V" + (270 + dy).toFixed(1));
    }

    function weighSceneSvg(wEval) {
      var items = "";
      var y = 270;
      wEval.chain.forEach(function (c) {
        if (c.pid === "block") {
          items += '<rect x="394" y="' + y + '" width="112" height="34" rx="3" fill="#b98a52" stroke="#2b1c10" stroke-width="2"/>' +
            '<text x="450" y="' + (y + 22) + '" text-anchor="middle" fill="#f0e2c6" font-family="monospace" font-size="10">брусок</text>';
          y += 34;
        } else {
          items += '<rect x="414" y="' + y + '" width="72" height="16" rx="2" fill="#595963" stroke="#1b1a20" stroke-width="1.5"/>' +
            '<text x="450" y="' + (y + 12) + '" text-anchor="middle" fill="#f0e2c6" font-family="monospace" font-size="9">гр.</text>';
          y += 16;
        }
      });
      /* spring scale: zero at the top (y=114), 5 N at the bottom, 20 px per N; pointer and the load move together */
      var ticks = "";
      for (var i = 0; i <= 25; i += 1) {
        var ty = 114 + i * 4;
        var major = i % 5 === 0;
        ticks += '<path d="M' + (major ? 452 : 462) + ' ' + ty + 'h' + (major ? 12 : 6) + '" stroke="#3b2a18" stroke-width="' + (major ? 1.2 : 0.9) + '"/>';
        if (major) ticks += '<text x="458" y="' + (ty + 3) + '" text-anchor="end" fill="#3b2a18" font-family="monospace" font-size="8">' + (i / 5) + '</text>';
      }
      return '<svg viewBox="0 0 900 480" class="measure-dials" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Взвешивание бруска с грузами">' +
        '<rect width="900" height="480" fill="#17110c"/><g stroke="#5c4226" opacity=".14"><path d="M0 60H900M0 120H900M0 180H900M0 240H900M0 300H900M0 360H900M0 420H900"/><path d="M60 0V480M180 0V480M300 0V480M420 0V480M540 0V480M660 0V480M780 0V480"/></g>' +
        '<rect x="0" y="436" width="900" height="44" fill="#0f0b08"/><path d="M0 436H900" stroke="#6d4b2b" stroke-width="4"/>' +
        '<text x="70" y="70" fill="#e6d1a8" font-family="Georgia,serif" font-size="18">Опыт 1 · Измерение веса P</text>' +
        '<text x="70" y="94" fill="#b7a28a" font-family="monospace" font-size="12">динамометр №2 (±0,1 Н) · деталей: ' + wEval.chain.length + '</text>' +
        '<rect x="250" y="430" width="120" height="14" rx="3" fill="#3b2b1c" stroke="#7b5a32" stroke-width="1.8"/><rect x="302" y="64" width="12" height="368" rx="4" fill="#4a3624" stroke="#2a1d12" stroke-width="1.4"/><path d="M308 78H430" stroke="#7b5a32" stroke-width="6"/>' +
        '<circle cx="450" cy="84" r="10" stroke="#3b2a18" stroke-width="3" fill="none"/>' +
        '<rect x="414" y="90" width="72" height="172" rx="10" fill="#d7b072" stroke="#4a321c" stroke-width="2.2"/>' +
        '<rect x="421" y="98" width="58" height="156" rx="3" fill="#f1e3c2" stroke="#7b5a32" stroke-width="1"/>' +
        ticks +
        '<g id="fm-w-pointer"><rect x="423" y="113" width="24" height="3" rx="1.5" fill="#a34a30"/></g>' +
        '<text x="450" y="110" text-anchor="middle" fill="#4a321c" font-family="monospace" font-size="9">Н</text>' +
        '<path d="M450 262v8" stroke="#2a1d12" stroke-width="3"/>' +
        '<path id="fm-w-thread" d="M450 270V270" stroke="#c9ad7d" stroke-width="2"/>' +
        '<g id="fm-w-hang">' + items + '</g>' +
        '<rect x="640" y="132" width="190" height="64" rx="6" fill="#2a1d12" stroke="#7b5a32" stroke-width="1.6"/>' +
        '<rect x="652" y="142" width="166" height="30" rx="4" fill="#f1e3c2" stroke="#8b6a3e" stroke-width="1"/>' +
        '<text id="fm-w-value" x="735" y="164" text-anchor="middle" fill="#2b1d12" font-family="monospace" font-size="20">—</text>' +
        '<text x="735" y="188" text-anchor="middle" fill="#b7a28a" font-family="monospace" font-size="10">показание динамометра №2</text>' +
      '</svg>';
    }
    function slideSceneSvg(sEval) {
      var wStack = "";
      for (var k = 0; k < sEval.nWeights; k += 1) {
        var wy = 290 - 16 * (k + 1);
        wStack += '<rect x="115" y="' + wy + '" width="66" height="16" rx="2" fill="#595963" stroke="#1b1a20" stroke-width="1.4"/>' +
          '<text x="148" y="' + (wy + 12) + '" text-anchor="middle" fill="#e6d1a8" font-family="monospace" font-size="8">гр.</text>';
      }
      /* dynamometer is flipped: hook on the left, scale zero on the right (ring side), 2 N on the left; pointer moves left with load */
      var ticks = "";
      for (var i = 0; i <= 20; i += 1) {
        var tx = 494 - i * 7.5;
        var major = i % 5 === 0;
        ticks += '<path d="M' + tx + ' 300v' + (major ? 10 : 5) + '" stroke="#3b2a18" stroke-width="' + (major ? 1.2 : 0.85) + '"/>';
        if (i % 10 === 0) ticks += '<text x="' + tx + '" y="328" text-anchor="middle" fill="#3b2a18" font-family="monospace" font-size="8">' + (i / 10) + '</text>';
      }
      return '<svg viewBox="0 0 900 480" class="measure-dials" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Скольжение бруска по рейке">' +
        '<rect width="900" height="480" fill="#17110c"/><g stroke="#5c4226" opacity=".14"><path d="M0 60H900M0 120H900M0 180H900M0 240H900M0 300H900M0 360H900M0 420H900"/><path d="M60 0V480M180 0V480M300 0V480M420 0V480M540 0V480M660 0V480M780 0V480"/></g>' +
        '<rect x="0" y="436" width="900" height="44" fill="#0f0b08"/><path d="M0 436H900" stroke="#6d4b2b" stroke-width="4"/>' +
        '<text x="70" y="70" fill="#e6d1a8" font-family="Georgia,serif" font-size="18">Опыт 2 · Измерение силы тяги F</text>' +
        '<text x="70" y="94" fill="#b7a28a" font-family="monospace" font-size="12">динамометр №1 (±0,02 Н) тянет брусок · грузов сверху: ' + sEval.nWeights + '</text>' +
        '<rect x="60" y="352" width="790" height="20" rx="2" fill="#c9ad7d" stroke="#3b2a18" stroke-width="2"/><rect x="64" y="372" width="782" height="10" fill="#2b1c10" opacity=".85"/>' +
        '<text x="300" y="404" text-anchor="middle" fill="#f0b15f" font-family="monospace" font-size="13">Поверхность А</text>' +
        '<g id="fm-slide-rig">' +
          '<path d="M210 318H320" stroke="#c9ad7d" stroke-width="2.6"/>' +
          '<circle cx="320" cy="318" r="5" stroke="#3b2a18" stroke-width="2.4" fill="none"/>' +
          wStack +
          '<rect x="86" y="290" width="124" height="58" rx="4" fill="#b98a52" stroke="#2b1c10" stroke-width="2.2"/>' +
          '<path d="M94 300h108M94 310h108M94 320h108M94 330h108" stroke="#6d4b2b" stroke-width=".7" opacity=".45"/>' +
          '<text x="148" y="326" text-anchor="middle" fill="#f0e2c6" font-family="monospace" font-size="10">брусок</text>' +
          '<text x="415" y="284" text-anchor="middle" fill="#b7a28a" font-family="monospace" font-size="11">динамометр №1 (±0,02 Н)</text>' +
          '<rect x="320" y="292" width="190" height="52" rx="10" fill="#d7b072" stroke="#a34a30" stroke-width="2.2"/>' +
          '<rect x="328" y="298" width="174" height="40" rx="4" fill="#f1e3c2" stroke="#7b5a32" stroke-width="1"/>' +
          ticks +
          '<g id="fm-f-pointer"><rect x="492.5" y="300" width="3" height="36" rx="1" fill="#a34a30"/></g>' +
          '<rect x="352" y="232" width="140" height="40" rx="5" fill="#2a1d12" stroke="#7b5a32" stroke-width="1.4"/>' +
          '<rect x="360" y="239" width="124" height="26" rx="3" fill="#f1e3c2" stroke="#8b6a3e" stroke-width="1"/>' +
          '<text id="fm-f-value" x="422" y="258" text-anchor="middle" fill="#2b1d12" font-family="monospace" font-size="17">—</text>' +
        '</g>' +
      '</svg>';
    }
    function renderFmScene(which) {
      var host = el("fm-scene-host");
      if (!host) return;
      var w = weighEval(), sl = slideEval();
      if (which === "slide") {
        host.innerHTML = sl.ok ? slideSceneSvg(sl) : stubHtml(sl.reason);
      } else {
        host.innerHTML = w.ok ? weighSceneSvg(w) : stubHtml(w.reason);
      }
      var b = el("fm-badge");
      if (b) b.textContent = which === "slide" ? "Шаг 3 · Опыт 2 · Рейка" : "Шаг 3 · Опыт 1 · Штатив";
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
      var w = weighEval(), sl = slideEval();
      var wb = el("fm-weigh-btn"), sb = el("fm-slide-btn");
      if (wb) { wb.disabled = !w.ok || measured.p !== null || busy; wb.textContent = measured.p !== null ? "Вес измерен" : "Измерить вес P (опыт 1)"; }
      if (sb) { sb.disabled = !sl.ok || measured.f !== null || busy; sb.textContent = measured.f !== null ? "Сила измерена" : "Измерить силу F (опыт 2)"; }
      var st = el("fm-exp-status");
      if (st) st.innerHTML =
        '<span class="exp-check' + (w.ok ? " is-ok" : "") + '">Опыт 1 · Штатив: ' + (w.ok ? "собран" : "не собран") + '</span>' +
        '<span class="exp-check' + (sl.ok ? " is-ok" : "") + '">Опыт 2 · Рейка: ' + (sl.ok ? "собран" : "не собран") + '</span>';
      var note = el("fm-note");
      if (note) {
        var msgs = [];
        if (!w.ok) msgs.push(w.reason);
        if (!sl.ok) msgs.push(sl.reason);
        note.textContent = msgs.length
          ? msgs.join(" ")
          : (measured.p !== null && measured.f !== null ? "Измерения готовы. Вычислите μ = Fтяги / P и проверьте себя — или откройте шаг «Ответ»." : "Оба опыта собраны. Проведите измерения.");
      }
      if (measured.p === null && measured.f === null) renderFmScene(w.ok ? "weigh" : "weigh");
      else if (measured.p !== null && measured.f === null) renderFmScene("slide");
      var cap = el("fm-caption");
      if (cap) {
        if (!w.ok) cap.textContent = w.reason;
        else if (measured.p === null) cap.textContent = "Нажмите «Измерить вес P» — показание зависит от того, что висит на крючке динамометра №2.";
        else if (!sl.ok) cap.textContent = sl.reason;
        else if (measured.f === null) cap.textContent = "Нажмите «Измерить силу F» — брусок движется равномерно по поверхности А.";
        else cap.textContent = "Опыт завершён: P = " + fmt(measured.p, 1) + " Н, F = " + fmt(measured.f, 2) + " Н. Вычислите μ = Fтяги / P и сверьтесь с ответом.";
      }
    }

    function doWeigh() {
      var w = weighEval();
      if (busy || measured.p !== null || !w.ok) return;
      var pxPerN = 20;
      busy = true; syncMeasureUI(); renderFmScene("weigh");
      setStatusFm("Измеряем вес: на крючке динамометра №2 деталей: " + w.chain.length + "…");
      animate(1500, function (t) {
        var eased = 1 - Math.pow(1 - t, 3);
        var v = Math.max(0, Math.min(5, w.P * eased + Math.sin(t * 24) * 0.06 * (1 - t)));
        setFmPointer("fm-w-pointer", v * pxPerN);
        setFmHang(v * pxPerN);
        if (el("fm-w-value")) el("fm-w-value").textContent = fmt(v, 1) + " Н";
        if (el("fm-out-p")) el("fm-out-p").textContent = fmt(v, 1) + " Н";
      }, function () {
        setFmPointer("fm-w-pointer", w.P * pxPerN);
        setFmHang(w.P * pxPerN);
        if (el("fm-w-value")) el("fm-w-value").textContent = fmt(w.P, 1) + " Н";
        measured.p = w.P;
        busy = false;
        if (el("fm-out-p")) el("fm-out-p").textContent = fmt(w.P, 1) + " Н";
        if (el("fm-j-p")) el("fm-j-p").textContent = "(" + fmt(w.P, 1) + " ± 0,1) Н · дин. №2";
        setStatusFm("Вес P = " + fmt(w.P, 1) + " Н (динамометр №2). Теперь измерьте силу тяги в опыте 2.");
        syncMeasureUI();
      });
    }

    function doSlide() {
      var sl = slideEval();
      if (busy || measured.f !== null || !sl.ok) return;
      busy = true; syncMeasureUI(); renderFmScene("slide");
      setStatusFm("Брусок с " + sl.nWeights + " грузом(ами) движется равномерно по поверхности А…");
      animate(4200, function (t) {
        setFmRig(300 * t);
        var jitter = Math.sin(t * 42) * 0.005;
        var v = Math.max(0, sl.F * Math.min(1, t * 6) + jitter * (t > 0.08 ? 1 : 0));
        setFmPointerX("fm-f-pointer", -v * 75);
        if (el("fm-f-value")) el("fm-f-value").textContent = fmt(v, 2) + " Н";
        if (el("fm-out-f")) el("fm-out-f").textContent = fmt(v, 2) + " Н";
      }, function () {
        setFmRig(300); setFmPointerX("fm-f-pointer", -sl.F * 75);
        if (el("fm-f-value")) el("fm-f-value").textContent = fmt(sl.F, 2) + " Н";
        measured.f = sl.F;
        busy = false;
        if (el("fm-out-f")) el("fm-out-f").textContent = fmt(sl.F, 2) + " Н";
        if (el("fm-j-f")) el("fm-j-f").textContent = "(" + fmt(sl.F, 2) + " ± 0,02) Н · дин. №1";
        setStatusFm("Сила тяги F = " + fmt(sl.F, 2) + " Н (динамометр №1). Вычислите μ = Fтяги / P и проверьте себя.");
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
      var expect = measured.f / measured.p;
      if (Math.abs(val - expect) <= 0.011) {
        res.textContent = "Верно! μ ≈ " + fmt(expect, 2) + ". Полное решение — на шаге «Ответ».";
        res.className = "self-check__result is-ok";
      } else {
        res.textContent = "Не сходится. Проверьте: μ = Fтяги / P — разделите силу тяги на вес.";
        res.className = "self-check__result is-warn";
      }
    }

    function mountMeasure() {
      var host = $("panel-measure");
      host.innerHTML = measureSkeleton();
      renderFmScene("weigh");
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
              '<p class="formula formula--block">Δμ = ε · μ = 0,045 · 0,25 ≈ 0,011 ≈ 0,01</p>' +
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
    /* ── sandbox: instruments + wires ── */
    var eDecor =
      '<rect width="900" height="480" fill="#17110c"/>' +
      '<g stroke="#5c4226" opacity=".14" stroke-width="1"><path d="M0 60H900M0 120H900M0 180H900M0 240H900M0 300H900M0 360H900M0 420H900"/><path d="M60 0V480M180 0V480M300 0V480M420 0V480M540 0V480M660 0V480M780 0V480"/></g>' +
      '<rect x="0" y="474" width="900" height="6" fill="#0f0b08"/><path d="M0 474H900" stroke="#6d4b2b" stroke-width="4"/>';

    function boxSvg(w, h, inner, label) {
      return inner +
        '<text x="' + (w / 2) + '" y="' + (h + 13) + '" text-anchor="middle" fill="#e6d1a8" font-family="monospace" font-size="10">' + label + '</text>' +
        '<rect x="0" y="' + (h / 2 - 5) + '" width="6" height="10" rx="1.5" fill="#c9ad7d" stroke="#3b2a18" stroke-width="1"/>' +
        '<rect x="' + (w - 6) + '" y="' + (h / 2 - 5) + '" width="6" height="10" rx="1.5" fill="#c9ad7d" stroke="#3b2a18" stroke-width="1"/>';
    }

    function meterSvg(w, h, letter, label) {
      var cx = w / 2, cy = 34;
      return boxSvg(w, h,
        '<rect x="8" y="4" width="' + (w - 16) + '" height="60" rx="8" fill="#3b2b1c" stroke="#7b5a32" stroke-width="2"/>' +
        '<rect x="12" y="8" width="' + (w - 24) + '" height="52" rx="6" fill="#e7d5ab" stroke="#4b3620" stroke-width="1.6"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="22" fill="#f6ecd2" stroke="#6b5335" stroke-width="1.6"/>' +
        '<path d="M' + (cx - 15) + ' 41 A17 17 0 0 1 ' + (cx + 15) + ' 41" fill="none" stroke="#3b2a18" stroke-width="1.3"/>' +
        '<path d="M' + (cx - 11) + ' 30 l3 2M' + (cx - 5) + ' 25 l1.5 3M' + (cx + 5) + ' 25 l-1.5 3M' + (cx + 11) + ' 30 l-3 2" fill="none" stroke="#3b2a18" stroke-width="1"/>' +
        '<line x1="' + cx + '" y1="38" x2="' + (cx + 12) + '" y2="22" stroke="#a3371f" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="' + cx + '" cy="38" r="2.6" fill="#3b2a18"/>' +
        '<text x="' + cx + '" y="51" text-anchor="middle" fill="#3b2a18" font-family="Georgia,serif" font-size="11">' + letter + '</text>',
        label);
    }

    var eParts = {
      source: { id: "source", label: "Источник тока (4,5 В)", glyph: "И", w: 96, h: 78, max: 1,
        anchors: [{ id: "p", x: 0, y: 39, kind: "term" }, { id: "n", x: 96, y: 39, kind: "term" }],
        svg: boxSvg(96, 78,
          '<rect x="10" y="8" width="76" height="60" rx="7" fill="#e6d3aa" stroke="#4b3620" stroke-width="2.2"/>' +
          '<rect x="19" y="24" width="27" height="34" rx="3" fill="#caa25c" stroke="#7b5a32" stroke-width="1.4"/>' +
          '<rect x="50" y="24" width="27" height="34" rx="3" fill="#caa25c" stroke="#7b5a32" stroke-width="1.4"/>' +
          '<rect x="19" y="24" width="27" height="6" fill="#8b6a3e"/><rect x="50" y="24" width="27" height="6" fill="#8b6a3e"/>' +
          '<text x="32" y="48" text-anchor="middle" fill="#3b2a18" font-family="monospace" font-size="13">+</text>' +
          '<text x="64" y="48" text-anchor="middle" fill="#3b2a18" font-family="monospace" font-size="15">−</text>' +
          '<text x="48" y="20" text-anchor="middle" fill="#4b3620" font-family="monospace" font-size="9">4,5 В</text>',
          "источник") },
      switch: { id: "switch", label: "Ключ", glyph: "К", w: 78, h: 68, max: 1,
        anchors: [{ id: "a", x: 0, y: 34, kind: "term" }, { id: "b", x: 78, y: 34, kind: "term" }],
        svg: boxSvg(78, 68,
          '<rect x="8" y="44" width="62" height="14" rx="3" fill="#3b2b1c" stroke="#7b5a32" stroke-width="1.6"/>' +
          '<rect x="20" y="32" width="10" height="14" rx="2" fill="#8b6a3e" stroke="#3b2a18" stroke-width="1.2"/>' +
          '<rect x="50" y="32" width="10" height="14" rx="2" fill="#8b6a3e" stroke="#3b2a18" stroke-width="1.2"/>' +
          '<path d="M25 34L58 16" stroke="#c9ad7d" stroke-width="4" stroke-linecap="round"/>' +
          '<circle cx="58" cy="16" r="5" fill="#a3371f" stroke="#3b2a18" stroke-width="1.2"/>' +
          '<circle cx="25" cy="34" r="3.4" fill="#3b2a18"/>',
          "ключ") },
      rheostat: { id: "rheostat", label: "Реостат (0–10 Ом)", glyph: "Р", w: 103, h: 68, max: 1,
        anchors: [{ id: "a", x: 0, y: 34, kind: "term" }, { id: "b", x: 103, y: 34, kind: "term" }],
        svg: boxSvg(103, 68,
          '<rect x="6" y="46" width="91" height="14" rx="3" fill="#3b2b1c" stroke="#7b5a32" stroke-width="1.6"/>' +
          '<rect x="14" y="32" width="9" height="16" rx="2" fill="#8b6a3e" stroke="#3b2a18" stroke-width="1.2"/>' +
          '<rect x="80" y="32" width="9" height="16" rx="2" fill="#8b6a3e" stroke="#3b2a18" stroke-width="1.2"/>' +
          '<path d="M18 46q5-16 10 0t10 0t10 0t10 0t10 0t10 0t10 0" fill="none" stroke="#d8b277" stroke-width="2.4"/>' +
          '<line x1="16" y1="18" x2="87" y2="18" stroke="#7b5a32" stroke-width="3"/>' +
          '<rect x="42" y="8" width="16" height="22" rx="3" fill="#c9ad7d" stroke="#3b2a18" stroke-width="1.4"/>' +
          '<rect x="46" y="4" width="8" height="6" rx="1" fill="#3b2a18"/>',
          "реостат") },
      ammeter: { id: "ammeter", label: "Амперметр", glyph: "A", w: 78, h: 68, max: 1,
        anchors: [{ id: "in", x: 0, y: 34, kind: "term" }, { id: "out", x: 78, y: 34, kind: "term" }],
        svg: meterSvg(78, 68, "A", "амперметр") },
      resistor: { id: "resistor", label: "Резистор R1 (5 Ом)", glyph: "R", w: 88, h: 56, max: 1,
        anchors: [{ id: "a", x: 0, y: 28, kind: "term" }, { id: "b", x: 88, y: 28, kind: "term" }],
        svg: boxSvg(88, 56,
          '<line x1="6" y1="28" x2="25" y2="28" stroke="#8b6a3e" stroke-width="2.6"/><line x1="63" y1="28" x2="82" y2="28" stroke="#8b6a3e" stroke-width="2.6"/>' +
          '<rect x="24" y="14" width="40" height="28" rx="9" fill="#d9c08c" stroke="#4b3620" stroke-width="2"/>' +
          '<rect x="32" y="14" width="5" height="28" fill="#7a4a1e"/><rect x="41" y="14" width="5" height="28" fill="#1b1a20"/><rect x="50" y="14" width="5" height="28" fill="#a3371f"/>' +
          '<text x="44" y="52" text-anchor="middle" fill="#4b3620" font-family="monospace" font-size="9">R1 = 5 Ом</text>',
          "резистор R1") },
      voltmeter: { id: "voltmeter", label: "Вольтметр", glyph: "V", w: 88, h: 68, max: 1,
        anchors: [{ id: "v1", x: 0, y: 34, kind: "term" }, { id: "v2", x: 88, y: 34, kind: "term" }],
        svg: meterSvg(88, 68, "V", "вольтметр") }
    };

    var sandbox = createSandbox($("panel-assembly"), {
      parts: eParts,
      decor: eDecor,
      wire: true,
      isLive: function () { var cs = circuitState(); return cs.loop && !cs.short; },
      flow: function (ua, aa, ub, ab) { return eFlowDir(ua, aa, ub, ab); },
      goal: "Соберите цепь проводами: источник(+) → ключ → реостат → амперметр → резистор R1 → источник(−). Вольтметр подключите параллельно резистору R1.",
      tip: "Расставьте приборы, затем кликайте по разъёмам (кружки на краях): сначала один, потом другой — проложится провод. Клик по проводу разрывает его."
    }, {
      onChange: function () { toggleElectricFlow(); resetElectricMeasurements("Сборка изменилась — измерения сброшены."); },
      goMeasure: function () { api.go("measure"); }
    });

    function eInst(pid) {
      var arr = sandbox.insts().filter(function (i) { return i.pid === pid; });
      return arr.length ? arr[0] : null;
    }
    function eWire(pidA, anchA, pidB, anchB) {
      var a = eInst(pidA), b = eInst(pidB);
      if (!a || !b) return false;
      var Ls = sandbox.links();
      for (var i = 0; i < Ls.length; i += 1) {
        var L = Ls[i];
        if ((L.from.uid === a.uid && L.from.anchor === anchA && L.to.uid === b.uid && L.to.anchor === anchB) ||
            (L.from.uid === b.uid && L.from.anchor === anchB && L.to.uid === a.uid && L.to.anchor === anchA)) return true;
      }
      return false;
    }
    var SERIES_DEV = [["switch", "a", "b"], ["rheostat", "a", "b"], ["ammeter", "in", "out"], ["resistor", "a", "b"]];
    /* series chain check tolerates terminal orientation of двухполюсники (switch, rheostat, ammeter, resistor) and source polarity */
    function seriesMissingSet() {
      var best = null;
      for (var pol = 0; pol < 2; pol += 1) {
        var s1 = pol === 0 ? "p" : "n", s2 = pol === 0 ? "n" : "p";
        for (var mask = 0; mask < 16; mask += 1) {
          var miss = [], prevUid = "source", prevAnc = s1;
          for (var k = 0; k < 4; k += 1) {
            var d = SERIES_DEV[k], flip = (mask >> k) & 1;
            var inA = d[flip ? 2 : 1], outA = d[flip ? 1 : 2];
            if (!eWire(prevUid, prevAnc, d[0], inA)) miss.push(k);
            prevUid = d[0]; prevAnc = outA;
          }
          if (!eWire(prevUid, prevAnc, "source", s2)) miss.push(4);
          if (!best || miss.length < best.length) best = miss;
          if (!best.length) return best;
        }
      }
      return best || [0, 1, 2, 3, 4];
    }
    function missingSeries() { return seriesMissingSet().length; }
    function seriesHint() {
      var names = ["источник → ключ", "ключ → реостат", "реостат → амперметр", "амперметр → резистор R1", "резистор R1 → источник"];
      var miss = seriesMissingSet();
      if (!miss.length) return "";
      return "Не хватает проводов: " + miss.map(function (k) { return names[k]; }).join("; ") + ".";
    }
    function circuitState() {
      var short = eWire("source", "p", "source", "n");
      var loop = seriesMissingSet().length === 0;
      var volt = (eWire("voltmeter", "v1", "resistor", "a") && eWire("voltmeter", "v2", "resistor", "b")) || (eWire("voltmeter", "v1", "resistor", "b") && eWire("voltmeter", "v2", "resistor", "a"));
      return { short: short, loop: loop, volt: volt };
    }
    function toggleElectricFlow() {
      var cs = circuitState();
      var svgEl = document.querySelector("#panel-assembly .sandbox-svg");
      if (svgEl) svgEl.classList.toggle("is-live", cs.loop && !cs.short);
    }
    /* potential order along the external circuit: + → switch → rheostat → ammeter → R1 → − */
    function flowRank(uid, anchor) {
      var pid = sandbox.pidOf(uid);
      var base = { "source:p": 0, "switch:a": 1, "switch:b": 2, "rheostat:a": 3, "rheostat:b": 4, "ammeter:in": 5, "ammeter:out": 6, "resistor:a": 7, "resistor:b": 8, "source:n": 9 };
      var k = pid + ":" + anchor;
      if (base[k] !== undefined) return base[k];
      if (pid === "voltmeter") {
        if (eWire("voltmeter", anchor, "resistor", "a")) return 7.2;
        if (eWire("voltmeter", anchor, "resistor", "b")) return 7.8;
      }
      return 20;
    }
    function eFlowDir(uA, aA, uB, aB) {
      return flowRank(uA, aA) <= flowRank(uB, aB);
    }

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
            '<div class="measure-actions"><button class="btn btn--primary" type="button" id="em-fix-btn" disabled>Зафиксировать измерения</button></div>' +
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
      var cs = circuitState();
      var rr = parseFloat(eel("em-rheo").value);
      var i = cs.short ? null : (cs.loop ? currentFor(rr) : 0);
      var u = (cs.volt && cs.loop && !cs.short) ? voltageFor(currentFor(rr)) : null;
      if (eel("em-rheo-val")) eel("em-rheo-val").textContent = fmt(rr, 1) + " Ом";
      if (eel("em-out-i")) eel("em-out-i").textContent = cs.short ? "КЗ!" : (cs.loop ? fmt(i, 2) + " А" : "0,00 А (цепь разомкнута)");
      if (eel("em-out-u")) eel("em-out-u").textContent = u === null ? "—" : fmt(u, 2) + " В";
      var ni = eel("em-needle-i"), nu = eel("em-needle-u");
      if (ni) ni.setAttribute("transform", "rotate(" + dialAngle(cs.loop && !cs.short ? i : 0, 1.0).toFixed(1) + " 240 220)");
      if (nu) nu.setAttribute("transform", "rotate(" + dialAngle(u === null ? 0 : u, 5.0).toFixed(1) + " 660 220)");
      var ok = !cs.short && cs.loop && Math.abs(currentFor(rr) - E.TARGET_I) <= 0.005;
      var hint = eel("em-target-hint");
      if (hint) {
        var ht;
        if (measured.done) ht = "Измерения зафиксированы";
        else if (cs.short) ht = "Короткое замыкание — разорвите провод между клеммами источника";
        else if (!cs.loop) ht = "Цепь разомкнута — тока нет (проверьте провода)";
        else if (!cs.volt) ht = "Вольтметр не подключён параллельно R1 — напряжения нет";
        else if (ok) ht = "Ток 0,50 А установлен — можно фиксировать измерения";
        else ht = "Ток " + fmt(currentFor(rr), 2) + " А · установите 0,50 А";
        hint.textContent = ht;
        hint.className = "rheo-control__hint" + (ok ? " is-ok" : "");
      }
      var fix = eel("em-fix-btn");
      if (fix) {
        fix.disabled = !(ok && cs.volt) || measured.done;
        fix.textContent = measured.done ? "Измерения зафиксированы" : "Зафиксировать измерения";
      }
      if (eel("em-rheo")) eel("em-rheo").disabled = measured.done;
    }

    function syncElectricUI() {
      if (!eel("panel-measure")) return;
      var cs = circuitState();
      var note = eel("em-note");
      if (note) {
        if (measured.done) note.textContent = "Измерения готовы. Вычислите A = U·I·t и проверьте себя — или откройте шаг «Ответ».";
        else if (cs.short) note.textContent = "Короткое замыкание: источник соединён сам с собой. Разорвите этот провод на шаге «Сборка».";
        else if (!cs.loop) note.textContent = "Цепь разомкнута. " + seriesHint() + " Соедините последовательно: источник(+) → ключ → реостат → амперметр → R1 → источник(−).";
        else if (!cs.volt) note.textContent = "Цепь замкнута, но вольтметр не подключён параллельно резистору R1 — без него не измерить U. Добавьте два провода к вольтметру.";
        else note.textContent = "Цепь собрана верно. Ползунком реостата установите ток 0,50 А.";
      }
      var rheo = eel("em-rheo");
      if (rheo) rheo.disabled = measured.done;
      var cap = eel("em-caption");
      if (cap) {
        cap.textContent = measured.done
          ? "Измерения зафиксированы: I = 0,50 А, U = 2,50 В, t = 5 мин. Вычислите A = U·I·t."
          : (cs.short ? "Короткое замыкание — разорвите лишний провод."
            : (!cs.loop ? ("Цепь разомкнута. " + seriesHint())
              : (!cs.volt ? "Подключите вольтметр параллельно резистору R1 (два провода)."
                : "Ключ замкнут. Ползунком реостата установите силу тока 0,50 А — следите за амперметром.")));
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
      if (measured.done) return;
      var cs = circuitState();
      var rr = parseFloat(eel("em-rheo").value);
      var i = currentFor(rr), u = voltageFor(i);
      if (cs.short) { if (eel("em-status")) { eel("em-status").textContent = "Короткое замыкание — сначала исправьте цепь на шаге «Сборка»."; eel("em-status").className = "lab-status is-warn"; } return; }
      if (!cs.loop) { if (eel("em-status")) { eel("em-status").textContent = "Цепь разомкнута — тока нет. Соберите последовательную цепь."; eel("em-status").className = "lab-status is-warn"; } return; }
      if (!cs.volt) { if (eel("em-status")) { eel("em-status").textContent = "Вольтметр не подключён параллельно R1 — нечем измерить напряжение."; eel("em-status").className = "lab-status is-warn"; } return; }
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
      onShow: function (panel) { if (panel === "measure") syncElectricUI(); else if (panel === "assembly") toggleElectricFlow(); }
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

    /* ── two sandbox windows: Опыт 1 «Весы» (масса) and Опыт 2 «Мензурка» (объём) ── */
    var dDecor =
      '<rect width="900" height="480" fill="#17110c"/>' +
      '<g stroke="#5c4226" opacity=".14" stroke-width="1"><path d="M0 60H900M0 120H900M0 180H900M0 240H900M0 300H900M0 360H900M0 420H900"/><path d="M60 0V480M180 0V480M300 0V480M420 0V480M540 0V480M660 0V480M780 0V480"/></g>' +
      '<rect x="0" y="474" width="900" height="6" fill="#0f0b08"/><path d="M0 474H900" stroke="#6d4b2b" stroke-width="4"/>';

    var balancePart = { id: "balance", label: "Весы", glyph: "В", w: 260, h: 120, max: 1,
      anchors: [{ id: "pan", x: 130, y: 0, kind: "out", po: "pan" }],
      svg: '<rect x="20" y="0" width="220" height="20" rx="5" fill="#4a3624" stroke="#7b5a32" stroke-width="2"/>' +
        '<rect x="40" y="20" width="180" height="88" rx="8" fill="#2a1d12" stroke="#7b5a32" stroke-width="1.8"/>' +
        '<rect x="56" y="32" width="148" height="34" rx="4" fill="#f1e3c2" stroke="#8b6a3e" stroke-width="1"/>' +
        '<text x="130" y="55" text-anchor="middle" fill="#2b1d12" font-family="monospace" font-size="15">0,0 г</text>' +
        '<text x="130" y="100" text-anchor="middle" fill="#e6d1a8" font-family="Georgia,serif" font-size="14">Весы</text>' };
    var menzurkaPart = { id: "menzurka", label: "Мензурка", glyph: "М", w: 110, h: 150, max: 1,
      anchors: [{ id: "rim", x: 55, y: 0, kind: "out", po: "rim" }],
      svg: '<rect x="32" y="0" width="46" height="140" rx="4" fill="rgba(180,210,220,.12)" stroke="#d8c08e" stroke-width="2.2"/>' +
        '<rect x="37" y="86" width="36" height="50" fill="#4f7f8a" opacity=".55"/><path d="M37 86H73" stroke="#9cc7d0" stroke-width="1.4"/>' +
        '<g stroke="#d8c08e" stroke-width="1"><path d="M80 20h14M80 45h10M80 70h14M80 95h10M80 120h14"/></g>' +
        '<text x="55" y="152" text-anchor="middle" fill="#e6d1a8" font-family="monospace" font-size="10">мензурка</text>' };
    var waterPart = { id: "water", label: "Стакан с водой", glyph: "С", w: 110, h: 90, max: 1,
      anchors: [],
      svg: '<path d="M20 4H90L84 88H26Z" fill="rgba(180,210,220,.12)" stroke="#d8c08e" stroke-width="2"/>' +
        '<path d="M24 40H86L81 84H29Z" fill="#4f7f8a" opacity=".6"/><path d="M24 40H86" stroke="#9cc7d0" stroke-width="1.4"/>' +
        '<text x="55" y="100" text-anchor="middle" fill="#e6d1a8" font-family="monospace" font-size="10">вода</text>' };
    var cylSvg = '<rect x="4" y="10" width="48" height="86" rx="6" fill="#8d8d98" stroke="#1b1a20" stroke-width="2.2"/><ellipse cx="28" cy="12" rx="24" ry="6" fill="#a6a6b0" stroke="#1b1a20" stroke-width="1.6"/><text x="28" y="60" text-anchor="middle" fill="#f0e2c6" font-family="monospace" font-size="14">№1</text>';
    var massParts = {
      balance: balancePart,
      cylinder: { id: "cylinder", label: "Цилиндр №1", glyph: "Ц", w: 56, h: 96, max: 1,
        anchors: [{ id: "bottom", x: 28, y: 96, kind: "in", pi: "pan" }], svg: cylSvg }
    };
    menzurkaPart.label = "Мензурка с водой";
    var volParts = {
      menzurka: menzurkaPart,
      cylinder: { id: "cylinder", label: "Цилиндр №1", glyph: "Ц", w: 56, h: 96, max: 1,
        anchors: [{ id: "bottom", x: 28, y: 96, kind: "in", pi: "rim" }], svg: cylSvg }
    };

    var hostAsm = $("panel-assembly");
    hostAsm.innerHTML =
      '<div class="asm-windows">' +
        '<div class="assembly-modes asm-window-tabs" role="tablist" aria-label="Опыты">' +
          '<button class="assembly-mode is-active" type="button" role="tab" aria-selected="true" data-win="mass">Опыт 1 · Весы (масса)</button>' +
          '<button class="assembly-mode" type="button" role="tab" aria-selected="false" data-win="volume">Опыт 2 · Мензурка (объём)</button>' +
        '</div>' +
        '<div class="asm-pane" data-pane="mass"></div>' +
        '<div class="asm-pane is-hidden" data-pane="volume"></div>' +
      '</div>';

    var sbMass = createSandbox(hostAsm.querySelector('[data-pane="mass"]'), {
      parts: massParts, decor: dDecor, wire: false, snapDist: 72,
      goal: "Опыт 1 · Масса: поставьте весы и положите на чашу цилиндр №1. Пока опыт не собран, измерения недоступны.",
      tip: "Перетаскивайте приборы по столу. Нижний торец цилиндра цепляется к чаше весов, когда вы подносите его близко — точка сцепки подсвечивается при перетаскивании."
    }, {
      onChange: function () { resetDenMeasure("Сборка опыта 1 изменилась — измерение массы сброшено.", "m"); },
      goMeasure: function () { api.go("measure"); }
    });
    var sbVol = createSandbox(hostAsm.querySelector('[data-pane="volume"]'), {
      parts: volParts, decor: dDecor, wire: false, snapDist: 72,
      goal: "Опыт 2 · Объём: поставьте мензурку с водой и опустите в неё цилиндр №1. Пока опыт не собран, измерения недоступны.",
      tip: "Нижний торец цилиндра цепляется к горлышку мензурки, когда вы подносите его близко."
    }, {
      onChange: function () { resetDenMeasure("Сборка опыта 2 изменилась — измерение объёма сброшено.", "v"); },
      goMeasure: function () { api.go("measure"); }
    });
    hostAsm.querySelectorAll(".asm-window-tabs .assembly-mode").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-win");
        hostAsm.querySelectorAll(".asm-window-tabs .assembly-mode").forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        hostAsm.querySelectorAll(".asm-pane").forEach(function (pn) {
          pn.classList.toggle("is-hidden", pn.getAttribute("data-pane") !== id);
        });
      });
    });

    function denMassEval() {
      var cyl = sbMass.insts().filter(function (i) { return i.pid === "cylinder"; })[0];
      if (!cyl) return { ok: false, reason: "Опыт 1 не собран: поставьте на стол весы и цилиндр №1." };
      var p = sbMass.parent(cyl.uid, "bottom");
      if (!p || p.pid !== "balance") return { ok: false, reason: "Опыт 1 не собран: положите цилиндр №1 на чашу весов." };
      return { ok: true };
    }
    function denVolEval() {
      var cyl = sbVol.insts().filter(function (i) { return i.pid === "cylinder"; })[0];
      if (!cyl) return { ok: false, reason: "Опыт 2 не собран: поставьте мензурку с водой и цилиндр №1." };
      var p = sbVol.parent(cyl.uid, "bottom");
      if (!p || p.pid !== "menzurka") return { ok: false, reason: "Опыт 2 не собран: опустите цилиндр №1 в мензурку (сцепите низ цилиндра с горлышком)." };
      return { ok: true };
    }

    var D = { M: 54.0, V1: 40, V2: 60, V: 20, RHO: 2.7, D_M: 0.1, D_V: 2, D_RHO: 0.3 };
    var measured = { m: null, v: null };
    var busy = false, animToken = 0;

    function denSVG() {
      /* menzurka scale: 2 ml per minor division (0..100 ml over 280 px = 2.8 px per ml) */
      var ticks = "";
      for (var i = 0; i <= 50; i += 1) {
        var ty = 419 - i * 5.6;
        var major = i % 10 === 0, mid = i % 5 === 0;
        ticks += '<path d="M' + (major ? 484 : (mid ? 488 : 492)) + ' ' + ty.toFixed(1) + 'h' + (major ? 12 : (mid ? 8 : 4)) + '"/>';
      }
      var labels = "";
      for (var k = 0; k <= 100; k += 20) {
        labels += '<text x="504" y="' + (423 - k * 2.8).toFixed(1) + '">' + k + '</text>';
      }
      return '<svg viewBox="0 0 900 480" class="measure-dials" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Измерения: весы и мензурка">' +
        '<rect width="900" height="480" fill="#17110c"/><g stroke="#5c4226" opacity=".14"><path d="M0 60H900M0 120H900M0 180H900M0 240H900M0 300H900M0 360H900M0 420H900"/><path d="M60 0V480M180 0V480M300 0V480M420 0V480M540 0V480M660 0V480M780 0V480"/></g>' +
        '<rect x="0" y="436" width="900" height="44" fill="#0f0b08"/><path d="M0 436H900" stroke="#6d4b2b" stroke-width="4"/>' +
        '<g id="den-scene-mass" class="scene-mode">' +
          '<text x="70" y="70" fill="#e6d1a8" font-family="Georgia,serif" font-size="18">Опыт 1 · Измерение массы цилиндра №1</text>' +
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
          '<text x="70" y="70" fill="#e6d1a8" font-family="Georgia,serif" font-size="18">Опыт 2 · Измерение объёма цилиндра мензуркой</text>' +
          '<text x="70" y="94" fill="#b7a28a" font-family="monospace" font-size="12">вода: V₁ = 40 мл, после погружения V₂ = 60 мл · цена деления 2 мл</text>' +
          '<path d="M442 110V262" stroke="#d8c08e" stroke-width="1.8" stroke-dasharray="4 4"/>' +
          '<g id="den-cyl" transform="translate(0,-120)"><rect x="424" y="262" width="36" height="82" rx="6" fill="#8d8d98" stroke="#1b1a20" stroke-width="2.2"/><ellipse cx="442" cy="264" rx="18" ry="5" fill="#a6a6b0" stroke="#1b1a20" stroke-width="1.4"/><text x="442" y="310" text-anchor="middle" fill="#f0e2c6" font-family="monospace" font-size="12">№1</text></g>' +
          '<rect id="den-water" x="392" y="307" width="96" height="112" fill="#4f7f8a" opacity=".58"/>' +
          '<path d="M392 307H488" stroke="#f0d9a6" stroke-width="1.1" stroke-dasharray="4 4" opacity=".5"/><text x="326" y="311" fill="#d8c08e" font-family="monospace" font-size="12">V₁=40</text>' +
          '<path id="den-surface" d="M392 307H488" stroke="#9cc7d0" stroke-width="1.8"/>' +
          '<rect x="384" y="130" width="112" height="292" rx="8" fill="none" stroke="#d8c08e" stroke-width="2.6"/>' +
          '<path d="M496 130V422" stroke="#d8c08e" stroke-width="1.4"/>' +
          '<g stroke="#d8c08e" stroke-width="1.2">' + ticks + '</g>' +
          '<g font-family="monospace" font-size="11" fill="#d8c08e">' + labels + '</g>' +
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
            '<div class="lab-stage__top"><span class="lab-badge" id="den-badge">Шаг 3 · Измерения</span><span class="lab-badge lab-badge--model">Виртуальный опыт</span></div>' +
            '<div id="den-scene-host"></div>' +
            '<div class="lab-stage__caption" id="den-caption">Соберите оба опыта на шаге «Сборка», затем измерьте массу и объём цилиндра.</div>' +
          '</div>' +
          '<aside class="lab-panel">' +
            '<div class="exp-checklist" id="den-exp-status"></div>' +
            '<div class="measure-actions">' +
              '<button class="btn btn--primary" type="button" id="den-mass-btn">Измерить массу m (опыт 1)</button>' +
              '<button class="btn btn--primary" type="button" id="den-vol-btn">Измерить объём V (опыт 2)</button>' +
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

    function renderDenScene(which) {
      var host = dEl("den-scene-host");
      if (!host) return;
      var b = dEl("den-badge");
      if (b) b.textContent = which === "volume" ? "Шаг 3 · Опыт 2 · Мензурка" : "Шаг 3 · Опыт 1 · Весы";
      var me = denMassEval(), ve = denVolEval();
      if (which === "mass" && !me.ok) { host.innerHTML = sceneStub(me.reason); return; }
      if (which === "volume" && !ve.ok) { host.innerHTML = sceneStub(ve.reason); return; }
      host.innerHTML = denSVG();
      showDenScene(which);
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
      var me = denMassEval(), ve = denVolEval();
      var mb = dEl("den-mass-btn"), vb = dEl("den-vol-btn");
      if (mb) { mb.disabled = !me.ok || measured.m !== null || busy; mb.textContent = measured.m !== null ? "Масса измерена" : "Измерить массу m (опыт 1)"; }
      if (vb) { vb.disabled = !ve.ok || measured.v !== null || busy; vb.textContent = measured.v !== null ? "Объём измерен" : "Измерить объём V (опыт 2)"; }
      var st = dEl("den-exp-status");
      if (st) st.innerHTML =
        '<span class="exp-check' + (me.ok ? " is-ok" : "") + '">Опыт 1 · Весы: ' + (me.ok ? "собран" : "не собран") + '</span>' +
        '<span class="exp-check' + (ve.ok ? " is-ok" : "") + '">Опыт 2 · Мензурка: ' + (ve.ok ? "собран" : "не собран") + '</span>';
      var note = dEl("den-note");
      if (note) {
        var msgs = [];
        if (!me.ok) msgs.push(me.reason);
        if (!ve.ok) msgs.push(ve.reason);
        note.textContent = msgs.length
          ? msgs.join(" ")
          : (measured.m !== null && measured.v !== null ? "Измерения готовы. Вычислите ρ = m / V и проверьте себя — или откройте шаг «Ответ»." : "Оба опыта собраны. Проведите измерения.");
      }
      var cap = dEl("den-caption");
      if (cap) {
        if (!me.ok) cap.textContent = me.reason;
        else if (measured.m === null) cap.textContent = "Нажмите «Измерить массу m»: весы покажут массу цилиндра №1.";
        else if (!ve.ok) cap.textContent = ve.reason;
        else if (measured.v === null) cap.textContent = "Масса измерена. Нажмите «Измерить объём V»: опустите цилиндр в мензурку.";
        else cap.textContent = "Опыт завершён: m = " + fmt(D.M, 1) + " г, V = " + fmt(D.V, 0) + " см³. Вычислите ρ = m / V и сверьтесь с ответом.";
      }
      if (measured.m === null && measured.v === null) renderDenScene("mass");
      else if (measured.m !== null && measured.v === null) renderDenScene("volume");
    }

    function resetDenMeasure(msg, which) {
      which = which || "both";
      var doM = which !== "v", doV = which !== "m";
      if ((!doM || measured.m === null) && (!doV || measured.v === null)) { syncDenUI(); return; }
      animToken++; busy = false;
      if (doM) {
        measured.m = null;
        if (dEl("den-out-m")) dEl("den-out-m").textContent = "—";
        if (dEl("den-j-m")) dEl("den-j-m").textContent = "—";
      }
      if (doV) {
        measured.v = null;
        if (dEl("den-out-v")) dEl("den-out-v").textContent = "—";
        if (dEl("den-j-v")) dEl("den-j-v").textContent = "—";
      }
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
      if (busy || measured.m !== null || !denMassEval().ok) return;
      busy = true; syncDenUI(); renderDenScene("mass");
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
      if (busy || measured.v !== null || !denVolEval().ok) return;
      busy = true; syncDenUI(); renderDenScene("volume");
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
      renderDenScene("mass");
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
              '<p><strong>Для массы:</strong> электронные весы и цилиндр №1 на чаше весов. <strong>Для объёма:</strong> мензурка с водой и цилиндр №1: измеряют начальный объём воды V₁, затем опускают цилиндр и измеряют V₂.</p>' +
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

    /* ── sandbox: штатив, динамометр, цилиндр, сосуд ── */
    var arDecor =
      '<rect width="900" height="480" fill="#17110c"/>' +
      '<g stroke="#5c4226" opacity=".14" stroke-width="1"><path d="M0 60H900M0 120H900M0 180H900M0 240H900M0 300H900M0 360H900M0 420H900"/><path d="M60 0V480M180 0V480M300 0V480M420 0V480M540 0V480M660 0V480M780 0V480"/></g>' +
      '<rect x="0" y="474" width="900" height="6" fill="#0f0b08"/><path d="M0 474H900" stroke="#6d4b2b" stroke-width="4"/>';

    var arParts = {
      stand: { id: "stand", label: "Штатив", glyph: "Ш", w: 140, h: 290, max: 1,
        anchors: [{ id: "arm", x: 130, y: 16, kind: "out", po: "arm" }],
        svg: '<rect x="8" y="274" width="124" height="14" rx="4" fill="#30231a" stroke="#5c4226" stroke-width="1.6"/><rect x="62" y="8" width="12" height="270" rx="4" fill="#4a3624" stroke="#2a1d12" stroke-width="1.4"/><rect x="72" y="16" width="62" height="9" rx="4" fill="#3b2b1c" stroke="#5c4226" stroke-width="1.4"/><text x="70" y="252" text-anchor="middle" fill="#e6d1a8" font-family="monospace" font-size="10">штатив</text>' },
      dyn: { id: "dyn", label: "Динамометр №1 (±0,02 Н)", glyph: "Д", w: 52, h: 120, max: 1,
        anchors: [{ id: "top", x: 26, y: 0, kind: "in", pi: "arm" }, { id: "bottom", x: 26, y: 120, kind: "out", po: "hang" }],
        svg: '<circle cx="26" cy="7" r="8" stroke="#3b2a18" stroke-width="3" fill="none"/>' +
          '<rect x="4" y="14" width="44" height="98" rx="8" fill="#d7b072" stroke="#a34a30" stroke-width="2.2"/>' +
          '<rect x="10" y="22" width="32" height="82" rx="3" fill="#f1e3c2" stroke="#7b5a32" stroke-width="1"/>' +
          '<g stroke="#3b2a18" stroke-width="1"><path d="M10 96h9M10 88h9M10 80h9M10 72h9M10 64h9M10 56h9M10 48h9M10 40h9M10 32h9"/></g>' +
          '<rect x="20" y="112" width="12" height="6" fill="#5c4226"/><path d="M26 118v2" stroke="#2a1d12" stroke-width="3"/>' +
          '<text x="26" y="66" text-anchor="middle" fill="#a34a30" font-family="monospace" font-size="11">№1</text>' },
      cyl: { id: "cyl", label: "Цилиндр №3", glyph: "Ц", w: 44, h: 60, max: 1,
        anchors: [{ id: "top", x: 22, y: 0, kind: "in", pi: "hang" }, { id: "bottom", x: 22, y: 60, kind: "in", pi: "surf" }],
        svg: '<rect x="4" y="6" width="36" height="54" rx="5" fill="#8d8d98" stroke="#1b1a20" stroke-width="2.2"/><ellipse cx="22" cy="8" rx="18" ry="5" fill="#a6a6b0" stroke="#1b1a20" stroke-width="1.6"/><text x="22" y="40" text-anchor="middle" fill="#f0e2c6" font-family="monospace" font-size="12">№3</text>' },
      vessel: { id: "vessel", label: "Сосуд с водой", glyph: "С", w: 240, h: 120, max: 1,
        anchors: [{ id: "surf", x: 120, y: 26, kind: "out", po: "surf" }],
        svg: '<rect x="2" y="8" width="236" height="108" rx="8" fill="none" stroke="#d8c08e" stroke-width="2.4"/>' +
          '<rect x="10" y="42" width="220" height="68" fill="#4f7f8a" opacity=".55"/><path d="M10 42H230" stroke="#9cc7d0" stroke-width="1.8"/>' +
          '<text x="120" y="100" text-anchor="middle" fill="#e6d1a8" font-family="monospace" font-size="10">сосуд с водой</text>' }
    };

    var sandbox = createSandbox($("panel-assembly"), {
      parts: arParts,
      decor: arDecor,
      wire: false,
      snapDist: 72,
      goal: "Подвесьте цилиндр №3 к динамометру №1, измерьте вес в воздухе, затем опускайте цилиндр в сосуд с водой на ¼, ½ и полностью.",
      tip: "Перетаскивайте приборы. Цилиндр цепляется к крючку динамометра, а его низ — к поверхности воды в сосуде; клик по нити разрывает сцепку."
    }, {
      onChange: function () { resetArMeasure("Сборка изменилась — измерения сброшены."); },
      goMeasure: function () { api.go("measure"); }
    });

    function arEval() {
      var cyls = sandbox.insts().filter(function (i) { return i.pid === "cyl"; });
      var dyns = sandbox.insts().filter(function (i) { return i.pid === "dyn"; });
      var vessel = sandbox.insts().some(function (i) { return i.pid === "vessel"; });
      if (!cyls.length) return { attached: false, vessel: vessel };
      var cyl = cyls[0];
      var pt = sandbox.parent(cyl.uid, "top");
      return { attached: !!(dyns.length && pt && pt.pid === "dyn"), vessel: vessel };
    }

    var AR = { PAIR: 2.00, DP: 0.02, DFA: 0.04,
      PW: { q1: 1.80, q2: 1.60, full: 1.20 },
      FA: { q1: 0.20, q2: 0.40, full: 0.80 },
      /* cylinder move so that the submerged part is exactly 1/4, 1/2, 1 of 90 px (water rises by 0.34 of submerged depth) */
      DEPTH: { q1: 14.85, q2: 29.7, full: 59.4 },
      WATER: 0.5151515 };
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
        '<text x="270" y="94" fill="#b7a28a" font-family="monospace" font-size="12">P₀ — вес в воздухе · P_вод — вес в воде · F_A = P₀ − P_вод</text>' +
        '<rect x="206" y="430" width="88" height="16" rx="3" fill="#3b2b1c" stroke="#7b5a32" stroke-width="1.8"/><rect x="244" y="70" width="16" height="360" rx="4" fill="#4a3624" stroke="#7b5a32" stroke-width="1.8"/><path d="M252 110H372" stroke="#7b5a32" stroke-width="6"/>' +
        '<path d="M396 120v-10" stroke="#c9ad7d" stroke-width="3"/><rect x="378" y="120" width="44" height="180" rx="6" fill="#f0e0be" stroke="#4b3620" stroke-width="2.2"/>' +
        '<g stroke="#33241a" stroke-width="1.4"><path d="M386 140h28M386 152h28M386 164h28M386 176h28M386 188h28M386 200h28M386 212h28M386 224h28M386 236h28M386 248h28M386 260h28M386 272h28"/></g>' +
        '<path d="M402 300v-8" stroke="#33241a" stroke-width="3"/>' +
        '<rect x="470" y="150" width="180" height="60" rx="6" fill="#2a1d12" stroke="#7b5a32" stroke-width="1.6"/><rect x="484" y="162" width="152" height="36" rx="4" fill="#f1e3c2" stroke="#8b6a3e" stroke-width="1"/>' +
        '<text id="ar-dyn-text" x="560" y="190" text-anchor="middle" fill="#2b1d12" font-family="monospace" font-size="30">—</text>' +
        '<text x="560" y="222" text-anchor="middle" fill="#b7a28a" font-family="monospace" font-size="11">динамометр №1</text>' +
        '<path id="ar-thread" d="M402 300V340" stroke="#c9ad7d" stroke-width="1.8"/>' +
        '<g id="ar-cyl"><rect x="378" y="260" width="44" height="90" rx="5" fill="#8d8d98" stroke="#1b1a20" stroke-width="2.2"/><ellipse cx="400" cy="262" rx="22" ry="5" fill="#a6a6b0" stroke="#1b1a20" stroke-width="1.6"/><text x="400" y="310" text-anchor="middle" fill="#f0e2c6" font-family="monospace" font-size="13">№3</text></g>' +
        '<g id="ar-vessel">' +
          '<rect id="ar-water" x="258" y="350" width="254" height="90" fill="#4f7f8a" opacity=".55"/>' +
          '<path id="ar-surface" d="M258 350H512" stroke="#9cc7d0" stroke-width="1.8"/>' +
          '<rect x="250" y="300" width="270" height="140" rx="8" fill="none" stroke="#d8c08e" stroke-width="2.4"/>' +
          '<ellipse id="ar-ripple" cx="400" cy="350" rx="26" ry="6" fill="none" stroke="#9cc7d0" stroke-width="2" opacity="0"/>' +
          '<text x="540" y="420" fill="#e6d1a8" font-family="Georgia,serif" font-size="14">сосуд с водой</text>' +
        '</g>' +
        '<text x="600" y="300" fill="#e6d1a8" font-family="Georgia,serif" font-size="14">цилиндр №3</text>' +
      '</svg>';
    }

    function arEl(id) { return document.getElementById(id); }

    function arSkeleton() {
      return (
        '<div class="measure-layout">' +
          '<div class="lab-stage">' +
            '<div class="lab-stage__top"><span class="lab-badge">Шаг 3 · Измерения</span><span class="lab-badge lab-badge--model">Виртуальный опыт</span></div>' +
            '<div id="ar-scene-host"></div>' +
            '<div class="lab-stage__caption" id="ar-caption">Соберите установку на шаге 2, затем измерьте вес в воздухе и при трёх погружениях.</div>' +
          '</div>' +
          '<aside class="lab-panel">' +
            '<div class="measure-actions">' +
              '<button class="btn btn--primary" type="button" id="ar-air-btn">Измерить вес в воздухе P₀</button>' +
              '<button class="btn btn--primary" type="button" id="ar-q1-btn">Погрузить на ¼</button>' +
              '<button class="btn btn--primary" type="button" id="ar-q2-btn">Погрузить на ½</button>' +
              '<button class="btn btn--primary" type="button" id="ar-full-btn">Погрузить полностью</button>' +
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

    function renderArScene() {
      var host = arEl("ar-scene-host");
      if (!host) return;
      var ev = arEval();
      if (!ev.attached) {
        if (!host.querySelector(".scene-stub")) host.innerHTML = sceneStub("Опыт не собран: подвесьте динамометр №1 к штативу, а цилиндр №3 — к крючку динамометра.");
        return;
      }
      if (!host.querySelector("svg")) host.innerHTML = arSVG();
      var ves = host.querySelector("#ar-vessel");
      if (ves) ves.style.display = ev.vessel ? "" : "none";
      setArCyl(arM.depth); setArWater(arM.depth * AR.WATER);
      setArReading(arM.air ? (arM.reading || AR.PAIR) : null);
    }

    function syncArUI() {
      if (!arEl("panel-measure")) return;
      var ev = arEval();
      renderArScene();
      var all = arM.done.q1 && arM.done.q2 && arM.done.full;
      function cfg(id, disabled, label) { var b = arEl(id); if (b) { b.disabled = disabled; b.textContent = label; } }
      cfg("ar-air-btn", !ev.attached || arM.air || busy, arM.air ? "Вес измерен" : "Измерить вес в воздухе P₀");
      FRAC.forEach(function (f) {
        cfg(f.btn, !arM.air || busy || arM.done[f.key], arM.done[f.key] ? f.label : "Погрузить на " + f.label);
      });
      var note = arEl("ar-note");
      if (note) {
        note.textContent = !ev.attached ? "Опыт не собран: на шаге «Сборка» поставьте штатив, подвесьте к нему динамометр №1, а к его крючку — цилиндр №3."
          : !arM.air ? "Нажмите «Измерить вес в воздухе P₀»."
          : (!ev.vessel ? "Сосуда с водой на столе нет — погружение не изменит вес (F_A = 0). Поставьте сосуд, если хотите настоящий опыт."
            : (!all ? "Теперь по очереди погружайте цилиндр на ¼, ½ и полностью, записывая вес в воде."
              : "Все три погружения выполнены. Вычислите F_A = P₀ − P_вод и проверьте себя (или откройте «Ответ»)."));
      }
      var cap = arEl("ar-caption");
      if (cap) {
        cap.textContent = !ev.attached ? "Опыт не собран: подвесьте динамометр №1 к штативу и цилиндр №3 — к его крючку."
          : !arM.air ? "Динамометр №1 держит цилиндр в воздухе. Измерьте вес P₀."
          : (!ev.vessel ? "Сосуда на столе нет — вода не выталкивает цилиндр, показания не изменятся."
            : (!all ? "По очереди погрузите цилиндр: ¼, ½ и полностью. Следите за показанием динамометра."
              : "Опыт завершён: P₀ = 2,00 Н; P_вод: 1,80 / 1,60 / 1,20 Н. Вычислите F_A и проверьте себя."));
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
      if (busy || arM.air || !arEval().attached) return;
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
      var vesselOk = arEval().vessel;
      var fromD = arM.depth, toD = AR.DEPTH[key];
      var fromR = arM.reading, toR = vesselOk ? AR.PW[key] : AR.PAIR;
      var fromW = fromD * AR.WATER, toW = vesselOk ? toD * AR.WATER : 0;
      arAnimate(1800, function (t) {
        var depthE = backOut(t);
        var we = t * t * (3 - 2 * t);
        setArCyl(fromD + (toD - fromD) * depthE);
        setArWater(fromW + (toW - fromW) * we);
        setArReading(fromR + (toR - fromR) * we);
      }, function () {
        arM.reading = toR; arM.done[key] = true; busy = false;
        if (vesselOk) { arM.depth = toD; setArCyl(toD); setArWater(toW); }
        else { arM.depth = 0; setArCyl(0); setArWater(0); }
        setArReading(toR);
        if (!reduceMotion()) {
          var rip = arEl("ar-ripple");
          if (rip) { rip.classList.remove("is-splash"); void rip.getBoundingClientRect(); rip.classList.add("is-splash"); }
        }
        if (arEl("ar-out-pw")) arEl("ar-out-pw").textContent = fmt(toR, 2) + " Н";
        var idx = key === "q1" ? 1 : (key === "q2" ? 2 : 3);
        var pw = arEl("ar-j-pw-" + idx); if (pw) pw.textContent = "(" + fmt(toR, 2) + " ± " + fmt(AR.DP, 2) + ")";
        var all = arM.done.q1 && arM.done.q2 && arM.done.full;
        setArStatus(all ? "Все три погружения измерены. Вычислите F_A = P₀ − P_вод для каждого и проверьте себя."
          : (vesselOk ? "P_вод = " + fmt(toR, 2) + " Н. Вычислите F_A = P₀ − P_вод для этого погружения."
            : "Сосуда с водой нет — выталкивающая сила равна нулю, показание не изменилось (P_вод = " + fmt(toR, 2) + " Н)."));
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
    var fipi = $("lab-fipi");
    if (fipi) {
      var m = String(lab.fipi_task || "").match(/№\s*(\d+)/);
      var num = m ? m[1] : String(lab.task_number || "").replace(/\D/g, "");
      var host2 = lab.exam === "ЕГЭ" ? "phys-ege" : "phys-oge";
      var url = "https://" + host2 + ".sdamgia.ru/problem?id=" + num;
      fipi.innerHTML = '<a class="fipi-link" href="' + url + '" target="_blank" rel="noopener noreferrer">' +
        esc(lab.fipi_task || "—") + ' <svg class="fipi-link__icon" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">' +
        '<use href="assets/icons.svg?v=20261220b#icon-external"></use></svg></a>';
    }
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
