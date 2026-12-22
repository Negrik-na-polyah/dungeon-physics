/* Dungeon Physics — свободные песочницы: электрика, плотность, Архимед.
   Единый каркас страницы lab.html (условие → сцена → журнал → решение). */
(function () {
  'use strict';

  const W = 640, H = 480, FLOOR = 392;
  const FONT = '"Old Standard TT", Georgia, serif';
  const FONT_NUM = '"IBM Plex Mono", Consolas, monospace';
  const $ = (id) => document.getElementById(id);
  const fmt = (v, d = 1) => Number(v).toFixed(d).replace('.', ',');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* A second finger can press «Замер» while the first one is dragging a part.
     Do not rely on click synthesis for non-primary touch pointers. */
  function bindPress(el, fn) {
    if (!el) return;
    let touchAt = 0;
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
      if (e.isPrimary) return;
      touchAt = performance.now();
      e.preventDefault();
      fn();
    });
    el.addEventListener('click', () => {
      if (performance.now() - touchAt < 700) return;
      fn();
    });
  }

  /* ── Canvas helpers ─────────────────────────────── */

  function hash(n) {
    n = Math.imul(n ^ (n >>> 15), 2246822519);
    n = Math.imul(n ^ (n >>> 13), 3266489917);
    return (n ^ (n >>> 16)) >>> 0;
  }
  function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function vgrad(ctx, y0, y1, stops) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    stops.forEach((s) => g.addColorStop(s[0], s[1]));
    return g;
  }
  function hgrad(ctx, x0, x1, stops) {
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    stops.forEach((s) => g.addColorStop(s[0], s[1]));
    return g;
  }
  function label(ctx, text, x, y, size = 16, color = '#33241a', align = 'center', weight = 700, font = null) {
    const map = { '#f0e2c6': '#33241a', '#e6d1a8': '#4b3620', '#2c1f12': '#2b1d12', '#f0d9a8': '#6b4a2a' };
    ctx.save();
    ctx.font = weight + ' ' + size + 'px ' + (font || FONT);
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(3, size * 0.26);
    ctx.strokeStyle = 'rgba(246, 238, 218, .92)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = map[color] || color;
    ctx.fillText(text, x, y);
    ctx.restore();
  }
  function sceneText(ctx, text, x, y, size = 15, align = 'center', weight = 600) {
    ctx.save();
    ctx.font = weight + ' ' + size + 'px ' + FONT;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(10, 8, 6, .82)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = '#eadab8';
    ctx.fillText(text, x, y);
    ctx.restore();
  }
  function worldPoint(cv, e) {
    const r = cv.getBoundingClientRect();
    const k = Math.min(r.width / W, r.height / H);
    const dw = W * k, dh = H * k;
    const ox = r.left + (r.width - dw) / 2, oy = r.top + (r.height - dh) / 2;
    return { x: (e.clientX - ox) / k, y: (e.clientY - oy) / k };
  }

  /* ── Декорации: подземелье, факел, стол ─────────── */

  function drawTorch(ctx, x, y, t) {
    const fl = 0.5 + 0.5 * Math.sin(t * 0.011) + 0.25 * Math.sin(t * 0.027);
    const rad = 205 + 18 * fl;
    const g = ctx.createRadialGradient(x, y - 6, 10, x, y - 6, rad);
    g.addColorStop(0, 'rgba(255,170,70,.30)');
    g.addColorStop(0.45, 'rgba(255,150,60,.11)');
    g.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y - 6, rad, 0, 7); ctx.fill();

    ctx.fillStyle = '#3a2c20'; rrect(ctx, x - 16, y + 18, 32, 8, 3); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,170,.22)'; ctx.fillRect(x - 14, y + 19, 28, 1.6);
    ctx.fillStyle = vgrad(ctx, y + 2, y + 32, [[0, '#6a4a2a'], [1, '#3a2514']]);
    rrect(ctx, x - 6, y + 4, 12, 26, 3); ctx.fill();
    ctx.fillStyle = '#9a8f7a'; ctx.fillRect(x - 7, y + 12, 14, 3.4); ctx.fillRect(x - 7, y + 24, 14, 3.4);
    ctx.fillStyle = hgrad(ctx, x - 13, x + 13, [[0, '#5a5348'], [0.5, '#cfc7b4'], [1, '#4a443a']]);
    rrect(ctx, x - 13, y - 2, 26, 10, 3); ctx.fill();

    const fh = 26 + fl * 12, sway = Math.sin(t * 0.008) * 2.4;
    ctx.fillStyle = 'rgba(255,110,36,.88)';
    ctx.beginPath(); ctx.moveTo(x - 9, y + 1);
    ctx.bezierCurveTo(x - 14, y - 9, x - 6, y - 15, x - 1 + sway, y - fh * 0.85);
    ctx.bezierCurveTo(x + 5, y - 15, x + 13, y - 9, x + 9, y + 1);
    ctx.quadraticCurveTo(x, y + 6, x - 9, y + 1); ctx.fill();
    ctx.fillStyle = 'rgba(255,190,80,.95)';
    ctx.beginPath(); ctx.moveTo(x - 5, y + 1);
    ctx.bezierCurveTo(x - 8, y - 7, x - 2, y - 10, x + sway, y - fh * 0.6);
    ctx.bezierCurveTo(x + 3, y - 10, x + 8, y - 7, x + 5, y + 1);
    ctx.quadraticCurveTo(x, y + 5, x - 5, y + 1); ctx.fill();
    ctx.fillStyle = 'rgba(255,250,225,.98)';
    ctx.beginPath(); ctx.moveTo(x - 2.2, y + 1);
    ctx.bezierCurveTo(x - 3.6, y - 4, x - 0.6, y - 6, x + sway * 0.6, y - fh * 0.36);
    ctx.bezierCurveTo(x + 1.2, y - 6, x + 3.6, y - 4, x + 2.2, y + 1);
    ctx.closePath(); ctx.fill();
  }

  function drawPaperBg(ctx) {
    if (!drawPaperBg.cache || drawPaperBg.cache.w !== W || drawPaperBg.cache.h !== H) {
      const stones = [];
      const COLORS = ['#2b2018', '#33261d', '#3a2b20', '#261b14', '#30221a', '#2e2117', '#38291e', '#241912'];
      let y = -((hash(7) % 14));
      while (y < H + 6) {
        const rh = 42 + (hash(y * 13 + 3) % 26);
        if (y + rh > H + 6) { break; }
        let x = -(hash(y * 7 + 11) % 90);
        while (x < W) {
          const w = 74 + (hash(x * 31 + y * 17 + 5) % 84);
          const gap = 5;
          const sx = x + gap / 2, sy = y + gap / 2, sw = w - gap, sh = rh - gap;
          if (sw > 26 && sh > 20) {
            const c = COLORS[hash(x * 13 + y * 29) % COLORS.length];
            const j = 1.8;
            const hh = (n) => hash(n * 2654435761 % 4294967296) / 4294967296;
            let pts = [
              [sx + (hh(x + y) - 0.5) * j * 2, sy + (hh(x + y + 1) - 0.5) * j * 2],
              [sx + sw / 2 + (hh(x + y + 2) - 0.5) * j * 2.4, sy + (hh(x + y + 3) - 0.5) * j],
              [sx + sw + (hh(x + y + 4) - 0.5) * j * 2, sy + (hh(x + y + 5) - 0.5) * j * 2],
              [sx + sw + (hh(x + y + 6) - 0.5) * j * 2, sy + sh / 2 + (hh(x + y + 7) - 0.5) * j * 2.2],
              [sx + sw + (hh(x + y + 8) - 0.5) * j * 2, sy + sh + (hh(x + y + 9) - 0.5) * j * 2],
              [sx + sw / 2 + (hh(x + y + 10) - 0.5) * j * 2.2, sy + sh + (hh(x + y + 11) - 0.5) * j],
              [sx + (hh(x + y + 12) - 0.5) * j * 2, sy + sh + (hh(x + y + 13) - 0.5) * j * 2],
              [sx + (hh(x + y + 14) - 0.5) * j * 2, sy + sh / 2 + (hh(x + y + 15) - 0.5) * j * 2.2]
            ];
            // occasional chipped corner
            if (sw > 70 && sh > 34 && (hh(x + y + 16) < 0.5)) {
              const c = [0, 2, 4, 6][Math.floor(hh(x + y + 17) * 4)];
              const cx = sx + sw / 2, cy = sy + sh / 2;
              const pull = (p, d) => {
                const vx = cx - p[0], vy = cy - p[1], l = Math.hypot(vx, vy) || 1;
                return [p[0] + (vx / l) * d, p[1] + (vy / l) * d];
              };
              const d = 5 + hh(x + y + 18) * 6;
              pts[(c + 7) % 8] = pull(pts[(c + 7) % 8], d);
              pts[c] = pull(pts[c], d * 1.5);
              pts[(c + 1) % 8] = pull(pts[(c + 1) % 8], d);
            }
            let crack = null;
            if (sw > 60 && sh > 30 && hh(x + y + 19) < 0.3) {
              let px = sx + sw * 0.2 + hh(x + y + 20) * sw * 0.5, py = sy + sh * 0.25 + hh(x + y + 21) * sh * 0.5;
              crack = [[px, py]];
              for (let k = 0; k < 2; k++) {
                px += (hh(x + y + 22 + k) - 0.5) * sw * 0.3;
                py += 3 + hh(x + y + 24 + k) * 7;
                crack.push([px, py]);
              }
            }
            stones.push({ pts, c, crack });
          }
          x += w;
        }
        y += rh;
      }
      drawPaperBg.cache = { w: W, h: H, stones };
    }
    ctx.fillStyle = '#0f0a07';
    ctx.fillRect(0, 0, W, H);
    ctx.lineJoin = 'round';
    for (const st of drawPaperBg.cache.stones) {
      ctx.fillStyle = st.c;
      ctx.beginPath();
      ctx.moveTo(st.pts[0][0], st.pts[0][1]);
      for (let i = 1; i < st.pts.length; i++) ctx.lineTo(st.pts[i][0], st.pts[i][1]);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0b0705'; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.strokeStyle = 'rgba(160, 120, 80, .20)'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(st.pts[0][0], st.pts[0][1]);
      ctx.lineTo(st.pts[1][0], st.pts[1][1]);
      ctx.lineTo(st.pts[2][0], st.pts[2][1]);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0, 0, 0, .55)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(st.pts[6][0], st.pts[6][1]);
      ctx.lineTo(st.pts[5][0], st.pts[5][1]);
      ctx.lineTo(st.pts[4][0], st.pts[4][1]);
      ctx.stroke();
      if (st.crack) {
        ctx.strokeStyle = 'rgba(6, 4, 3, .6)'; ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(st.crack[0][0], st.crack[0][1]);
        for (let i = 1; i < st.crack.length; i++) ctx.lineTo(st.crack[i][0], st.crack[i][1]);
        ctx.stroke();
      }
    }
    const g = ctx.createRadialGradient(W * 0.46, 0, 10, W * 0.46, 0, W * 0.72);
    g.addColorStop(0, 'rgba(224, 150, 55, .26)');
    g.addColorStop(0.55, 'rgba(224, 150, 55, .08)');
    g.addColorStop(1, 'rgba(224, 150, 55, 0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

function drawWorkshop(ctx, t) {
    drawPaperBg(ctx);
    ctx.fillStyle = vgrad(ctx, FLOOR, H, [[0, '#7d5730'], [0.3, '#553a21'], [0.7, '#382415'], [1, '#1f130c']]);
    ctx.fillRect(0, FLOOR, W, H - FLOOR);
    ctx.fillStyle = 'rgba(222, 168, 96, .5)'; ctx.fillRect(0, FLOOR, W, 2.4);
    ctx.fillStyle = 'rgba(6, 4, 2, .6)'; ctx.fillRect(0, FLOOR + 2.4, W, 1.4);
    ctx.strokeStyle = 'rgba(12, 8, 5, .55)'; ctx.lineWidth = 2;
    [FLOOR + 22, FLOOR + 46, FLOOR + 70].forEach((y) => {
      ctx.beginPath(); ctx.moveTo(4, y);
      ctx.bezierCurveTo(160, y - 4, 470, y + 3, W - 4, y - 1);
      ctx.stroke();
    });
    ctx.strokeStyle = 'rgba(208, 152, 92, .16)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 14; i++) {
      const h = hash(i * 37 + 11), x = h % (W - 120), y = FLOOR + 8 + (h % Math.max(1, H - FLOOR - 16)), len = 30 + (h >> 3) % 80;
      ctx.strokeStyle = 'rgba(15, 9, 5, ' + (0.12 + ((h >> 6) % 4) * 0.04) + ')';
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + len * 0.3, y + (h % 3) - 1, x + len * 0.7, y - (h % 2), x + len, y + ((h % 2) ? 1 : -1));
      ctx.stroke();
    }
  }

  function bubble(ctx, text, x, y, size = 18) {
    ctx.save();
    ctx.font = '700 ' + size + 'px ' + FONT;
    const tw = ctx.measureText(text).width;
    const bw = tw + 20, bh = size + 12;
    ctx.fillStyle = 'rgba(10,7,4,.5)'; rrect(ctx, x - 1, y + 2, bw, bh, 6); ctx.fill();
    ctx.fillStyle = 'rgba(22, 16, 11, .94)'; rrect(ctx, x, y, bw, bh, 6); ctx.fill();
    ctx.strokeStyle = '#7c5a25'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#f5c518'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 10, y + bh / 2 + 1);
    ctx.restore();
  }

  /* ── Оболочка страницы и журнал ─────────────────── */

  let active = null;
  let journal = [];
  let toastTimer = 0;

  function toast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
  }
  let buddyTask = 'density';
  function setBuddy(pose, text) {
    const el = $('lab-buddy'); if (!el) return;
    el.setAttribute('data-pose', pose);
    const spr = el.querySelector('.buddy__sprite');
    if (spr) spr.src = pose === 'sad' ? 'assets/buddy-sad.svg?v=20261223j' : 'assets/buddy-' + buddyTask + '-' + pose + '.svg?v=20261223k';
    const cap = $('buddy-text');
    if (cap && text) cap.textContent = text;
  }
  function setStatus(msg) {
    const el = $('status');
    if (el) el.textContent = msg;
  }
  function setCaption(items) {
    const el = $('caption');
    if (!el) return;
    el.innerHTML = '';
    const list = Array.isArray(items) ? items : (items ? [items] : []);
    list.forEach((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      el.appendChild(li);
    });
  }
  function renderJournal() {
    const body = $('jbody');
    if (!body) return;
    body.innerHTML = '';
    journal.forEach((r, i) => {
      const tr = document.createElement('tr');
      const tdN = document.createElement('td'); tdN.textContent = String(i + 1);
      const tdName = document.createElement('td'); tdName.textContent = r.name;
      const tdVal = document.createElement('td');
      const strong = document.createElement('strong'); strong.textContent = r.val;
      tdVal.appendChild(strong);
      const tdErr = document.createElement('td'); tdErr.textContent = r.err;
      tr.append(tdN, tdName, tdVal, tdErr);
      body.appendChild(tr);
    });
    const empty = $('jempty');
    if (empty) empty.style.display = journal.length ? 'none' : '';
  }
  function hasRow(key) { return journal.some((r) => r.key === key); }
  function addRow(key, name, val, err) {
    if (hasRow(key)) { toast('Уже записано — очистите журнал, чтобы повторить.'); return false; }
    journal.push({ key, name, val, err });
    renderJournal();
    setStatus('Записано: «' + name + '» = ' + val + ' (' + err + ').');
    setBuddy('success', 'Замер записан: ' + name + ' = ' + val + ' (' + err + ').');
    toast('Записано: ' + val);
    return true;
  }
  function clearJournal() {
    journal = [];
    renderJournal();
    const res = $('answer-result');
    if (res) { res.textContent = ''; res.className = 'self-check__result'; }
    setBuddy('empty', 'Журнал пуст: соберите установку и нажмите «Замер».');
    setStatus('Журнал очищен.');
  }

  function renderMenu() {
    const host = $('lab-menu');
    if (!host) return;
    host.innerHTML = '';
    if (!active || !active.menu) return;
    const lab = document.createElement('span');
    lab.className = 'lab-menu__label';
    lab.textContent = 'Оборудование';
    host.appendChild(lab);
    active.menu().forEach((item) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'obj-chip' + (item.on ? ' is-on' : '');
      b.setAttribute('aria-pressed', item.on ? 'true' : 'false');
      if (item.icon) {
        const NS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'obj-chip__icon');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        const use = document.createElementNS(NS, 'use');
        use.setAttribute('href', 'assets/icons-lab.svg?v=20261221b#lab-' + item.icon);
        svg.appendChild(use);
        b.appendChild(svg);
      }
      const txt = document.createElement('span');
      txt.textContent = item.label;
      b.appendChild(txt);
      b.addEventListener('click', () => {
        if (!active || !active.toggle) return;
        active.toggle(item.id);
        renderMenu();
      });
      host.appendChild(b);
    });
  }

  function showError(message) {
    const loading = $('lab-loading'), err = $('lab-error'), root = $('lab-root');
    if (loading) loading.hidden = true;
    if (root) root.hidden = true;
    if (err) err.hidden = false;
    const text = $('lab-error-text');
    if (text && message) text.textContent = message;
  }

  function fipiNumber(lab) {
    const m = String(lab.fipi_task || '').match(/№\s*(\d+)/);
    return m ? m[1] : String(lab.task_number || '').replace(/\D/g, '');
  }

  function renderHeader(lab) {
    const num = fipiNumber(lab);
    document.title = lab.title + ' — виртуальная лаборатория — Dungeon Physics';
    const crumbExam = $('crumb-exam'), crumbTitle = $('crumb-title');
    if (crumbExam) crumbExam.textContent = lab.exam + ', задание ' + lab.task_number;
    if (crumbTitle) crumbTitle.textContent = lab.title;
    const badges = $('lab-badges');
    if (badges) {
      badges.innerHTML =
        '<span class="badge ' + (lab.exam === 'ЕГЭ' ? 'badge--ege' : 'badge--oge') + '">' + esc(lab.exam) + '</span>' +
        '<span class="badge badge--num">№ ' + esc(num) + '</span>' +
        '<span class="badge badge--topic">' + esc(lab.topic) + '</span>';
    }
    const title = $('lab-title'); if (title) title.textContent = lab.title;
    const summary = $('lab-summary'); if (summary) summary.textContent = lab.summary || '';
    const fipi = $('lab-fipi');
    if (fipi) {
      const host = lab.exam === 'ЕГЭ' ? 'phys-ege' : 'phys-oge';
      const url = 'https://' + host + '.sdamgia.ru/problem?id=' + num;
      fipi.innerHTML = '<a class="fipi-link" href="' + url + '" target="_blank" rel="noopener noreferrer">' +
        esc(lab.fipi_task || '—') +
        ' <svg class="fipi-link__icon" viewBox="0 0 24 24" aria-hidden="true">' +
        '<use href="assets/icons-ui.svg?v=20261221b#icon-external"></use></svg></a>';
    }
  }

  function initTabs() {
    const tabs = Array.prototype.slice.call(document.querySelectorAll('.lab-tab'));
    const panes = Array.prototype.slice.call(document.querySelectorAll('.lab-tabpane'));
    if (!tabs.length) return;
    function show(name, userClick) {
      tabs.forEach((t) => {
        const on = t.getAttribute('data-tab') === name;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panes.forEach((p) => { p.hidden = p.getAttribute('data-tabpane') !== name; });
      if (userClick) {
        const pane = panes.find((p) => p.getAttribute('data-tabpane') === name);
        const bar = document.querySelector('.lab-tabs');
        if (pane && bar) {
          const header = document.querySelector('.site-header');
          const cut = (header ? header.offsetHeight : 56) + bar.offsetHeight;
          const top = pane.getBoundingClientRect().top;
          if (top < cut || window.matchMedia('(max-width: 940px)').matches) window.scrollTo({ top: Math.max(0, window.scrollY + top - cut), left: 0, behavior: 'instant' });
        }
      }
    }
    tabs.forEach((t) => t.addEventListener('click', () => show(t.getAttribute('data-tab'), true)));
    document.querySelectorAll('[data-goto-answer]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        show('answer');
        const host = document.getElementById('solution');
        if (host && host.scrollIntoView) host.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    document.querySelectorAll('[data-goto-lab]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        show('lab');
        const el = document.getElementById('lab');
        if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    show('condition');
  }

  function mountPage(lab, mod) {
    renderHeader(lab);
    buddyTask = lab.id;
    const buddyImg = $('buddy-sprite');
    if (buddyImg) buddyImg.src = 'assets/buddy-' + buddyTask + '-empty.svg?v=20261223k';
    const cond = $('cond-body');
    if (cond) cond.innerHTML = (window.DP && DP.markdownToHtml) ? DP.markdownToHtml(lab.condition_md || '') : '';
    const theory = $('theory-body');
    if (theory) theory.innerHTML = mod.theory || '';
    const eq = $('equip-list');
    if (eq) {
      eq.innerHTML = '';
      (lab.equipment || []).forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        eq.appendChild(li);
      });
    }
    const cv = $('cv');
    const ctx = cv.getContext('2d');
    cv.setAttribute('aria-label', mod.aria);
    setCaption(mod.steps);
    const jempty = $('jempty');
    if (jempty) jempty.textContent = mod.jempty;
    const controls = $('lab-controls');
    if (controls) controls.innerHTML = mod.controlsHTML || '';
    const solution = $('solution');
    if (solution) solution.innerHTML = mod.solution;

    const sc = mod.selfCheck;
    const host = $('self-check');
    if (host) {
      host.innerHTML =
        '<label class="self-check__label" for="answer-input">' + esc(sc.label) + '</label>' +
        '<div class="self-check__row">' +
          '<div class="self-check__pair">' +
            '<input id="answer-input" type="text" inputmode="decimal" placeholder="' + esc(sc.placeholder) + '" autocomplete="off" aria-label="Значение">' +
            '<span class="self-check__pm" aria-hidden="true">±</span>' +
            '<input id="answer-err" type="text" inputmode="decimal" placeholder="' + esc(sc.errPlaceholder || 'погрешность') + '" autocomplete="off" aria-label="Абсолютная погрешность">' +
          '</div>' +
          '<button class="btn btn--small" type="button" id="answer-btn">Проверить</button>' +
        '</div>' +
        '<p class="self-check__result" id="answer-result" aria-live="polite"></p>';
    }
    const runCheck = () => {
      const input = $('answer-input'), errIn = $('answer-err'), res = $('answer-result');
      if (!input || !res) return;
      const out = mod.check(input.value, errIn ? errIn.value : '');
      res.textContent = out.msg;
      res.className = 'self-check__result ' + (out.ok ? 'is-ok' : 'is-warn');
      setBuddy(out.ok ? 'heart' : 'hm', out.ok ? 'Верно! Ответ сошёлся — герой доволен.' : 'Пока не сходится: проверьте значение и погрешность.');
    };
    if ($('answer-btn')) $('answer-btn').addEventListener('click', runCheck);
    ['answer-input', 'answer-err'].forEach((id) => {
      const el = $(id);
      if (el) el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); runCheck(); }
      });
    });

    active = mod;
    journal = [];
    renderJournal();
    mod.bind(cv, ctx);
    renderMenu();

    bindPress($('measure'), () => { if (active) active.measure(); });
    $('clear').addEventListener('click', clearJournal);
    window.addEventListener('keydown', (e) => {
      if (e.code !== 'KeyF' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.repeat) return;
      const el = document.activeElement;
      if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      const labPane = document.querySelector('.lab-tabpane[data-tabpane="lab"]');
      if (!labPane || labPane.hidden) return;
      e.preventDefault();
      if (active) active.measure();
    });

    initTabs();

    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      active.draw(now, dt);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    const loading = $('lab-loading');
    if (loading) loading.hidden = true;
    const root = $('lab-root');
    if (root) root.hidden = false;
  }

  /* ══════════════════════════════════════════════════
     Опыт «Плотность материала цилиндра» (№ 23924)
     ══════════════════════════════════════════════════ */

  function densityModule() {
    const D = { M: 54.0, V: 20, DM: 0.1, DV: 2, RHO: 2.7 };
    const CYL = { w: 58, h: 96 };
    const BAL = { x: 176, panY: 276, panW: 196, bodyX: 62, bodyY: 316, bodyW: 228, bodyH: 70 };
    const MEN = { x0: 416, x1: 536, top: 146, bottom: 390, cx: 476 };
    const present = { balance: false, menzurka: false, cylinder: false };
    const st = {
      state: 'out', // out | table | drag | scale | water
      cur: { x: 330, y: FLOOR - CYL.h / 2, s: 0.9, a: 0 },
      tgt: { x: 330, y: FLOOR - CYL.h / 2, s: 1, a: 0 },
      drag: null, balA: 0, menA: 0, waterMl: 40, mass: 0
    };
    let ctxRef = null;

    function syncUI() {
      const roMass = $('ro-mass'), roVol = $('ro-vol');
      if (roMass) roMass.textContent = (present.balance && st.state === 'scale') ? fmt(D.M, 1) + ' г' : '0,0 г';
      if (roVol) roVol.textContent = !present.menzurka ? '—' : (st.state === 'water' ? '60 мл' : '40 мл');
    }

    function menu() {
      return [
        { id: 'balance', label: 'Весы', icon: 'balance', on: present.balance },
        { id: 'menzurka', label: 'Мензурка с водой', icon: 'menzurka', on: present.menzurka },
        { id: 'cylinder', label: 'Цилиндр №1', icon: 'cylinder', on: present.cylinder }
      ];
    }

    function tableTarget(x) {
      let tx = clamp(x, CYL.w / 2 + 10, W - CYL.w / 2 - 10);
      if (present.menzurka && tx > 392 && tx < 560) tx = tx < MEN.cx ? 362 : 574;
      return tx;
    }
    function dropTable(x) {
      st.state = 'table';
      st.tgt.x = tableTarget(x);
      st.tgt.y = FLOOR - CYL.h / 2;
      st.tgt.s = 1;
    }
    function dropScale() {
      st.state = 'scale';
      st.tgt.x = BAL.x;
      st.tgt.y = BAL.panY - CYL.h / 2;
      st.tgt.s = 1;
    }
    function dropWater() {
      st.state = 'water';
      st.tgt.x = MEN.cx;
      st.tgt.y = MEN.bottom - 16 - CYL.h / 2;
      st.tgt.s = 1;
    }

    function toggle(id) {
      if (id === 'balance') {
        present.balance = !present.balance;
        if (!present.balance && st.state === 'scale') {
          dropTable(st.cur.x);
          setStatus('Весы убраны — цилиндр вернулся на стол. Поставьте весы снова, чтобы измерить массу.');
        } else setStatus(present.balance ? 'Весы на столе. Поставьте на них цилиндр №1.' : 'Весы убраны в меню.');
      } else if (id === 'menzurka') {
        present.menzurka = !present.menzurka;
        if (!present.menzurka && st.state === 'water') {
          dropTable(330);
          setStatus('Мензурка убрана — цилиндр на столе. Поставьте мензурку снова, чтобы измерить объём.');
        } else setStatus(present.menzurka ? 'Мензурка с водой на столе. Опустите в неё цилиндр №1.' : 'Мензурка убрана в меню.');
      } else if (id === 'cylinder') {
        present.cylinder = !present.cylinder;
        st.drag = null;
        if (present.cylinder) {
          st.state = 'table';
          st.cur.x = 330; st.cur.y = FLOOR - CYL.h / 2; st.cur.s = 0.9;
          st.cur.a = Math.max(st.cur.a, 0.01);
          st.tgt.x = tableTarget(330); st.tgt.y = FLOOR - CYL.h / 2; st.tgt.s = 1; st.tgt.a = 1;
          setStatus('Цилиндр №1 на столе. Положите его на весы или опустите в мензурку.');
        } else {
          st.state = 'out';
          st.tgt.a = 0; st.tgt.s = 0.9;
        }
        cvAlphaReset();
      }
      syncUI();
    }
    function cvAlphaReset() {}

    function withT(ctx, alpha, cx, cy, s, fn) {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
      fn();
      ctx.restore();
    }

    function drawBalance(ctx) {
      ctx.fillStyle = 'rgba(0,0,0,.42)';
      ctx.beginPath(); ctx.ellipse(BAL.x, FLOOR - 2, 118, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = vgrad(ctx, BAL.bodyY, BAL.bodyY + BAL.bodyH, [[0, '#4a3624'], [0.5, '#2d2117'], [1, '#1e150e']]);
      rrect(ctx, BAL.bodyX, BAL.bodyY, BAL.bodyW, BAL.bodyH, 10); ctx.fill();
      ctx.strokeStyle = '#7b5a32'; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.fillStyle = 'rgba(255,225,180,.16)'; rrect(ctx, BAL.bodyX + 6, BAL.bodyY + 4, BAL.bodyW - 12, 5, 2); ctx.fill();
      ctx.fillStyle = '#2a1d12'; rrect(ctx, 98, 330, 156, 42, 5); ctx.fill();
      ctx.strokeStyle = '#7b5a32'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = vgrad(ctx, 334, 368, [[0, '#f4ecd2'], [1, '#dfd2ad']]);
      rrect(ctx, 102, 334, 148, 34, 3); ctx.fill();
      label(ctx, fmt(st.mass, 1) + ' г', 176, 352, 24, '#2b1d12');
      ctx.fillStyle = '#3a2b1c'; rrect(ctx, 158, 296, 36, 20, 3); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.35)'; rrect(ctx, 80, 290, 200, 8, 4); ctx.fill();
      ctx.fillStyle = vgrad(ctx, 276, 292, [[0, '#d9b574'], [0.5, '#a8834a'], [1, '#6f5330']]);
      rrect(ctx, 80, 276, 196, 16, 6); ctx.fill();
      ctx.strokeStyle = '#4b3620'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = 'rgba(255,240,205,.4)'; ctx.fillRect(86, 279, 184, 2);
    }

    function drawMenzBack(ctx, sy) {
      ctx.fillStyle = 'rgba(0,0,0,.42)';
      ctx.beginPath(); ctx.ellipse(MEN.cx, FLOOR - 2, 72, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(60,80,84,.22)'; rrect(ctx, MEN.x0 + 6, MEN.top + 10, MEN.x1 - MEN.x0 - 12, 230, 10); ctx.fill();
      ctx.fillStyle = 'rgba(200,225,235,.12)'; rrect(ctx, MEN.x0, MEN.top, MEN.x1 - MEN.x0, 244, 12); ctx.fill();
      ctx.fillStyle = 'rgba(79,127,138,.58)'; ctx.fillRect(MEN.x0 + 8, sy, MEN.x1 - MEN.x0 - 16, 384 - sy);
    }

    function drawMenzFront(ctx, sy) {
      ctx.fillStyle = 'rgba(79,127,138,.28)';
      ctx.fillRect(MEN.x0 + 8, sy, MEN.x1 - MEN.x0 - 16, 384 - sy);
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3;
      rrect(ctx, MEN.x0, MEN.top, MEN.x1 - MEN.x0, 244, 12); ctx.stroke();
      ctx.fillStyle = 'rgba(12,8,6,.55)';
      ctx.beginPath(); ctx.ellipse(MEN.cx, MEN.top, 60, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.strokeStyle = '#a8d4dd'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(MEN.x0 + 8, sy); ctx.lineTo(MEN.x1 - 8, sy); ctx.stroke();
      ctx.strokeStyle = '#8a6a3a';
      for (let ml = 0; ml <= 100; ml += 10) {
        const y = 380 - ml * 2;
        const major = ml % 20 === 0;
        ctx.lineWidth = major ? 1.8 : 1.2;
        ctx.beginPath(); ctx.moveTo(major ? 508 : 518, y); ctx.lineTo(528, y); ctx.stroke();
        if (major && ml > 0) sceneText(ctx, String(ml), 548, y, 15, 'left');
      }
    }

    function drawCylinder(ctx, cx, cy, w, h, text) {
      const x = cx - w / 2, y = cy - h / 2;
      ctx.fillStyle = vgrad(ctx, y, y + h, [[0, '#c9cad4'], [0.18, '#a7a9b6'], [0.55, '#858795'], [1, '#565863']]);
      rrect(ctx, x, y + 8, w, h - 8, 9); ctx.fill();
      ctx.strokeStyle = '#1b1a20'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.30)'; rrect(ctx, x + w * 0.13, y + 18, w * 0.14, h - 30, 4); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.20)'; rrect(ctx, x + w * 0.72, y + 16, w * 0.17, h - 26, 4); ctx.fill();
      ctx.fillStyle = vgrad(ctx, y, y + 18, [[0, '#dfe0e8'], [1, '#a9abb8']]);
      ctx.beginPath(); ctx.ellipse(cx, y + 9, w * 0.5, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#26242b'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(cx, y + 9, w * 0.36, 6, 0, 0, Math.PI * 2); ctx.stroke();
      label(ctx, text, cx, cy + 6, 19, '#f0e2c6');
    }

    function draw(now, dt) {
      const ctx = ctxRef;
      const a = 1 - Math.exp(-11 * dt);
      const cur = st.cur, tgt = st.tgt;
      cur.x += (tgt.x - cur.x) * a;
      cur.y += (tgt.y - cur.y) * a;
      cur.s += (tgt.s - cur.s) * a;
      cur.a += (tgt.a - cur.a) * a;
      st.balA += ((present.balance ? 1 : 0) - st.balA) * a;
      st.menA += ((present.menzurka ? 1 : 0) - st.menA) * a;
      const waterTgt = (present.menzurka && st.state === 'water') ? 60 : 40;
      st.waterMl += (waterTgt - st.waterMl) * a;
      const massTgt = (present.balance && st.state === 'scale') ? D.M : 0;
      st.mass += (massTgt - st.mass) * a;
      const sy = 380 - st.waterMl * 2;

      drawWorkshop(ctx, now);
      withT(ctx, st.balA, BAL.x, 352, 0.92 + 0.08 * st.balA, () => drawBalance(ctx));
      if (st.menA > 0.01) {
        withT(ctx, st.menA, MEN.cx, 292, 0.92 + 0.08 * st.menA, () => drawMenzBack(ctx, sy));
      }
      withT(ctx, cur.a, cur.x, cur.y, cur.s, () => drawCylinder(ctx, cur.x, cur.y, CYL.w, CYL.h, '№1'));
      if (st.menA > 0.01) {
        withT(ctx, st.menA, MEN.cx, 292, 0.92 + 0.08 * st.menA, () => drawMenzFront(ctx, sy));
      }
    }

    function bind(cv, ctx) {
      ctxRef = ctx;
      cv.addEventListener('pointerdown', (e) => {
        if (!present.cylinder || st.cur.a < 0.5) return;
        const p = worldPoint(cv, e);
        if (Math.abs(p.x - st.cur.x) > CYL.w / 2 + 12 || Math.abs(p.y - st.cur.y) > CYL.h / 2 + 12) return;
        try { cv.setPointerCapture(e.pointerId); } catch (_) {}
        st.drag = { ox: st.cur.x - p.x, oy: st.cur.y - p.y };
        if (st.state !== 'drag') st.state = 'drag';
        st.cur.s = 1.04; st.tgt.s = 1.04;
        cv.classList.add('grab');
        e.preventDefault();
        syncUI();
      });
      cv.addEventListener('pointermove', (e) => {
        if (!st.drag) return;
        const p = worldPoint(cv, e);
        st.cur.x = clamp(p.x + st.drag.ox, CYL.w / 2 + 4, W - CYL.w / 2 - 4);
        st.cur.y = clamp(p.y + st.drag.oy, CYL.h / 2 + 20, FLOOR - CYL.h / 2);
        st.tgt.x = st.cur.x; st.tgt.y = st.cur.y;
      });
      function endDrag() {
        if (!st.drag) return;
        st.drag = null;
        cv.classList.remove('grab');
        st.tgt.s = 1;
        const x = st.cur.x, y = st.cur.y;
        if (present.balance && x >= 60 && x <= 292 && y >= 150 && y <= 360) {
          dropScale();
          setStatus('Цилиндр на весах — нажмите «Замер», чтобы записать массу.');
        } else if (present.menzurka && x >= 400 && x <= 556 && y >= 150 && y <= 372) {
          dropWater();
          setStatus('Цилиндр в мензурке — нажмите «Замер», чтобы записать уровень воды V₂ (после погружения).');
        } else {
          dropTable(x);
          setStatus('Цилиндр на столе. Положите его на весы или опустите в мензурку.');
        }
        syncUI();
      }
      cv.addEventListener('pointerup', endDrag);
      cv.addEventListener('pointercancel', endDrag);
      setStatus('Нажмите в меню «Весы», «Мензурка с водой» и «Цилиндр №1» — приборы встанут на стол.');
      syncUI();
    }

    function measure() {
      if (present.balance && st.state === 'scale') {
        addRow('m', 'масса цилиндра', fmt(D.M, 1) + ' г', '±0,1 г');
      } else if (present.menzurka && st.state === 'water') {
        addRow('V2', 'уровень воды V₂ (после погружения)', '60 мл', '±2 см³');
      } else if (present.menzurka) {
        addRow('V1', 'уровень воды V₁ (до погружения)', '40 мл', '±2 см³');
      } else if (!present.balance && !present.menzurka) {
        toast('Поставьте из меню весы или мензурку с водой');
      } else if (present.balance && !present.menzurka) {
        toast('Поставьте цилиндр на весы — или добавьте мензурку для объёма');
      } else {
        toast('Поставьте цилиндр на весы или опустите в мензурку (V₂), либо измерьте V₁ вне мензурки');
      }
    }

    function check(value, err) {
      if (!hasRow('m') || !hasRow('V1') || !hasRow('V2')) {
        return { ok: false, msg: 'Сначала измерьте массу на весах и уровни воды V₁ (до погружения) и V₂ (после погружения).' };
      }
      const v = parseFloat(String(value).replace(',', '.'));
      const e = parseFloat(String(err).replace(',', '.'));
      if (!isFinite(v)) return { ok: false, msg: 'Введите значение ρ, например 2,7.' };
      if (Math.abs(v - D.RHO) > 0.11) return { ok: false, msg: 'Не сходится. Проверьте: ρ = m / V — разделите массу на объём.' };
      if (!isFinite(e)) return { ok: false, msg: 'Значение ρ верное. Теперь введите абсолютную погрешность Δρ, например 0,3.' };
      if (Math.abs(e - 0.3) > 0.1) return { ok: false, msg: 'Погрешность не та: Δρ ≈ ε·ρ ≈ 0,3 г/см³ (допустимо 0,2–0,4).' };
      return { ok: true, msg: 'Верно! ρ = (2,7 ± 0,3) г/см³: m = 54,0 г, V = V₂ − V₁ = 20 см³.' };
    }

    const solution =
      '<article class="solution-sheet" id="solution">' +
        '<div class="solution-head"><span class="badge badge--oge">ОГЭ</span><span class="badge badge--num">№ 23924</span><span class="badge badge--topic">Молекулярная физика</span></div>' +
        '<h3 class="solution-title">Плотность материала цилиндра</h3>' +
        '<p class="solution-lead">Правильная сборка установок, измерения и полное решение задания ОГЭ №17 № 23924.</p>' +
        '<div class="solution-steps">' +
          '<section class="solution-step"><h4><span>1</span> Правильная сборка установок</h4>' +
            '<div class="solution-figure">' +
              '<svg viewBox="0 0 760 300" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Правильная сборка: весы с цилиндром и мензурка с водой">' +
                '<rect x="1" y="1" width="758" height="298" stroke="#8b6a3e" stroke-width="1"/>' +
                '<text x="24" y="32" fill="#4b3620" font-family="IBM Plex Mono, Consolas, monospace" font-size="13">1. Масса цилиндра на весах</text>' +
                '<rect x="78" y="228" width="210" height="14" rx="3" fill="#2a1d12" stroke="#4b3620" stroke-width="1.4"/>' +
                '<rect x="96" y="186" width="174" height="44" rx="6" fill="#2a1d12" stroke="#4b3620" stroke-width="1.5"/>' +
                '<rect x="110" y="195" width="146" height="28" rx="3" fill="#f1e3c2" stroke="#8b6a3e" stroke-width="1"/>' +
                '<text x="183" y="216" text-anchor="middle" fill="#2b1d12" font-family="IBM Plex Mono, Consolas, monospace" font-size="20">54,0 г</text>' +
                '<rect x="78" y="170" width="210" height="16" rx="4" fill="#4a3624" stroke="#4b3620" stroke-width="1.4"/>' +
                '<rect x="160" y="104" width="46" height="66" rx="6" fill="#8d8d98" stroke="#1b1a20" stroke-width="2"/><ellipse cx="183" cy="106" rx="23" ry="6" fill="#a6a6b0" stroke="#1b1a20" stroke-width="1.4"/><text x="183" y="146" text-anchor="middle" fill="#f0e2c6" font-family="IBM Plex Mono, Consolas, monospace" font-size="12">№1</text>' +
                '<text x="184" y="284" text-anchor="middle" fill="#4b3620" font-family="IBM Plex Mono, Consolas, monospace" font-size="13">m = (54,0 ± 0,1) г</text>' +
                '<text x="500" y="32" fill="#4b3620" font-family="IBM Plex Mono, Consolas, monospace" font-size="13">2. Объём цилиндра мензуркой</text>' +
                '<rect x="512" y="74" width="108" height="198" rx="8" fill="rgba(180,210,220,.15)" stroke="#8b6a3e" stroke-width="2.2"/>' +
                '<rect x="520" y="176" width="92" height="92" fill="#4f7f8a" opacity=".55"/><path d="M520 176H612" stroke="#52707a" stroke-width="1.6"/>' +
                '<g stroke="#8b6a3e" stroke-width="1"><path d="M588 90h22M588 110h14M588 130h22M588 150h14M588 170h22M588 190h14M588 210h22M588 230h14M588 250h22"/></g>' +
                '<g font-family="IBM Plex Mono, Consolas, monospace" font-size="11" fill="#4b3620"><text x="636" y="96">100</text><text x="636" y="136">80</text><text x="636" y="176">60</text><text x="636" y="216">40</text><text x="636" y="256">20</text></g>' +
                '<rect x="540" y="184" width="30" height="84" rx="5" fill="#8d8d98" stroke="#1b1a20" stroke-width="1.8"/><ellipse cx="555" cy="186" rx="15" ry="4" fill="#a6a6b0" stroke="#1b1a20" stroke-width="1.2"/><path d="M555 184V92" stroke="#8b6a3e" stroke-width="1.4" stroke-dasharray="3 3"/>' +
                '<text x="555" y="292" text-anchor="middle" fill="#4b3620" font-family="IBM Plex Mono, Consolas, monospace" font-size="13">V = V₂ − V₁ = 60 − 40 = 20 см³</text>' +
              '</svg>' +
            '</div>' +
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
        '<div class="solution-foot"><p class="solution-note">Правильная сборка и расчёт соответствуют заданию № 23924; погрешности взяты из условия (±0,1 г и ±2 см³).</p><a class="btn" href="#lab" data-goto-lab>↑ К опыту</a></div>' +
      '</article>';

    return {
      aria: 'Стол: электронные весы, мензурка с водой и цилиндр №1',
      steps: [
        'Поставьте на стол весы, мензурку с водой и цилиндр №1.',
        'Взвесьте цилиндр на весах — запишите массу.',
        'Измерьте мензуркой объём: сначала V₁ без цилиндра, затем V₂ с цилиндром.',
        'Посчитайте ρ = m / (V₂ − V₁) и сверьтесь с ответом.'
      ],
      jempty: 'Нажмите «Замер»: на весах — масса; в мензурке — уровень воды V₁ (до погружения) и V₂ (после).',
      controlsHTML:
        '<div class="slab-readouts">' +
          '<div class="slab-readout"><span>Весы · масса</span><strong id="ro-mass">0,0 г</strong></div>' +
          '<div class="slab-readout"><span>Мензурка · уровень</span><strong id="ro-vol">—</strong></div>' +
        '</div>',
      selfCheck: { label: 'Ваш ответ ρ, г/см³', placeholder: 'значение', errPlaceholder: 'погрешность' },
      theory: '<p><strong>Плотность вещества</strong> — отношение массы тела к его объёму: ρ = m / V.</p><p>Массу цилиндра измеряют на электронных весах: m = (54,0 ± 0,1) г (Δm = ±0,1 г). Объём тела находят мензуркой по разности уровней воды: <em>V = V₂ − V₁</em>, где V₁ — начальный уровень (до погружения), V₂ — уровень после полного погружения цилиндра; 1 мл = 1 см³, ΔV = ±2 см³.</p><p class="formula formula--block">ρ = m / (V₂ − V₁)</p><p>Относительная погрешность: ε = Δm/m + ΔV/V; абсолютная: Δρ = ε·ρ. Сначала измерьте V₁, затем опустите цилиндр и измерьте V₂ — объём V = V₂ − V₁ вычислите сами.</p>',
      solution: solution,
      menu: menu,
      toggle: toggle,
      bind: bind,
      draw: draw,
      measure: measure,
      check: check
    };
  }

  /* ══════════════════════════════════════════════════
     Опыт «Выталкивающая сила» (№ 23926)
     ══════════════════════════════════════════════════ */

  function archimedesModule() {
    const AR = {
      P0: 2.00, DP: 0.02, DFA: 0.04,
      READ: [2.00, 1.80, 1.60, 1.20],
      SURF: [300, 294, 288, 276],
      CY: [192, 273, 288, 342],
      LABEL: ['в воздухе', '¼ объёма', '½ объёма', 'полностью'],
      NAMES: ['вес в воздухе P₀', 'вес в воде · ¼ объёма', 'вес в воде · ½ объёма', 'вес в воде · полностью'],
      KEYS: ['p0', 'pw1', 'pw2', 'pw3']
    };
    const CYL = { w: 42, h: 84 };
    const HOOK = { x: 300, y: 150 };
    const VES = { x0: 180, x1: 420, rim: 242, bottom: 388 };
    const present = { stand: false, dyn: false, cyl: false, vessel: false };
    const st = {
      attached: false, stage: 0,
      cur: { x: 575, y: FLOOR - CYL.h / 2, s: 0.9, a: 0 },
      tgt: { x: 575, y: FLOOR - CYL.h / 2, s: 1, a: 0 },
      vesselX: 300, vesselCur: 300, vesselA: 0, vesselTgtA: 0,
      standA: 0, dynA: 0, surf: 300, read: 0,
      drag: null, vdrag: null
    };
    let ctxRef = null;

    function inVessel() { return present.vessel && st.vesselX < 460; }
    function targetReading() {
      if (!st.attached || !present.cyl) return 0;
      if (!inVessel()) return AR.P0;
      return AR.READ[st.stage];
    }

    function syncUI() {
      const roDyn = $('ro-dyn'), roStage = $('ro-stage');
      if (roDyn) roDyn.textContent = !present.dyn ? '—' : (st.attached ? fmt(targetReading(), 2) + ' Н' : '0,00 Н');
      if (roStage) roStage.textContent = !present.cyl ? '—' : (st.attached ? (inVessel() ? AR.LABEL[st.stage] : 'вне сосуда') : 'не подвешен');
    }

    function menu() {
      return [
        { id: 'stand', label: 'Штатив', icon: 'stand', on: present.stand },
        { id: 'dyn', label: 'Динамометр №1', icon: 'dyn', on: present.dyn },
        { id: 'cyl', label: 'Цилиндр №3', icon: 'cylinder', on: present.cyl },
        { id: 'vessel', label: 'Сосуд с водой', icon: 'vessel', on: present.vessel }
      ];
    }

    function freeTableX(desired) {
      let x = clamp(desired, 40, 608);
      if (present.vessel) {
        const vc = st.vesselX;
        if (x > vc - 160 && x < vc + 160) x = vc >= 360 ? vc - 170 : Math.min(608, vc + 170);
      }
      return clamp(x, 40, 608);
    }

    function detachCyl() {
      st.attached = false;
      st.drag = null;
      if (present.cyl) {
        st.tgt.x = freeTableX(st.cur.x);
        st.tgt.y = FLOOR - CYL.h / 2;
        st.tgt.s = 1;
      }
    }

    function toggle(id) {
      if (id === 'stand') {
        present.stand = !present.stand;
        if (!present.stand) {
          if (present.dyn) { present.dyn = false; detachCyl(); }
          setStatus('Штатив убран (динамометр тоже снят).');
        } else setStatus('Штатив на столе. Поставьте из меню динамометр №1.');
      } else if (id === 'dyn') {
        if (!present.dyn && !present.stand) { toast('Сначала поставьте штатив из меню'); return; }
        present.dyn = !present.dyn;
        if (!present.dyn) detachCyl();
        setStatus(present.dyn ? 'Динамометр №1 висит на штативе. Поставьте цилиндр №3 и поднесите его к крючку.' : 'Динамометр №1 убран в меню.');
      } else if (id === 'cyl') {
        present.cyl = !present.cyl;
        st.drag = null;
        if (present.cyl) {
          st.attached = false; st.stage = 0;
          const hx = freeTableX(575);
          st.cur.x = hx; st.cur.y = FLOOR - CYL.h / 2; st.cur.s = 0.9;
          st.cur.a = Math.max(st.cur.a, 0.01);
          st.tgt.x = hx; st.tgt.y = FLOOR - CYL.h / 2; st.tgt.s = 1; st.tgt.a = 1;
          setStatus('Цилиндр №3 на столе. Поднесите его к крючку динамометра №1.');
        } else {
          st.attached = false;
          st.tgt.a = 0; st.tgt.s = 0.9;
        }
      } else if (id === 'vessel') {
        present.vessel = !present.vessel;
        if (present.vessel) {
          st.vesselTgtA = 1; st.vesselX = 300;
          setStatus('Сосуд с водой на столе — под цилиндром.');
        } else {
          st.vesselTgtA = 0;
          setStatus('Сосуд убран в меню — воды под цилиндром нет, выталкивающей силы нет (F_A = 0).');
        }
      }
      syncUI();
    }

    function stageForBottom(bottom) {
      if (bottom < 274.5) return 0;
      if (bottom < 322.5) return 1;
      if (bottom < 357) return 2;
      return 3;
    }

    function withT(ctx, alpha, cx, cy, s, fn) {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
      fn();
      ctx.restore();
    }

    function drawStand(ctx) {
      ctx.fillStyle = 'rgba(0,0,0,.45)';
      ctx.beginPath(); ctx.ellipse(106, FLOOR - 2, 68, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = vgrad(ctx, FLOOR - 14, FLOOR, [[0, '#8a8578'], [0.5, '#5a564c'], [1, '#3a362e']]);
      rrect(ctx, 40, FLOOR - 14, 132, 14, 4); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,210,.35)'; ctx.fillRect(44, FLOOR - 13, 124, 1.6);
      ctx.fillStyle = hgrad(ctx, 120, 132, [[0, '#3d3a34'], [0.45, '#c9c2b0'], [1, '#4a463e']]);
      ctx.fillRect(120, 18, 12, 364);
      ctx.fillStyle = vgrad(ctx, 16, 30, [[0, '#6f6a5e'], [0.35, '#c9c2b0'], [1, '#3f3b33']]);
      rrect(ctx, 128, 16, 208, 12, 4); ctx.fill();
      ctx.strokeStyle = '#2a2520'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = '#38342d'; rrect(ctx, 114, 12, 24, 26, 4); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,210,.3)'; ctx.fillRect(117, 15, 18, 1.8);
    }

    function drawDynamometer(ctx, rd) {
      ctx.strokeStyle = '#c9953f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(300, 26); ctx.lineTo(300, 32); ctx.stroke();
      ctx.beginPath(); ctx.arc(300, 36, 7, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,.4)'; rrect(ctx, 280, 46, 48, 94, 9); ctx.fill();
      ctx.fillStyle = hgrad(ctx, 276, 324, [[0, '#3b2f22'], [0.3, '#b08a52'], [0.55, '#d8b072'], [0.8, '#8f6c3c'], [1, '#38291a']]);
      rrect(ctx, 276, 42, 48, 96, 9); ctx.fill();
      ctx.strokeStyle = '#2f2112'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = vgrad(ctx, 50, 130, [[0, '#f9f0d8'], [1, '#e2d4b0']]);
      rrect(ctx, 283, 50, 34, 80, 4); ctx.fill();
      ctx.strokeStyle = '#6b5335'; ctx.lineWidth = 1.3; ctx.stroke();
      ctx.strokeStyle = '#3a2c1c';
      for (let i = 0; i <= 20; i++) {
        const y = 128 - i * (70 / 20);
        const major = i % 4 === 0;
        ctx.lineWidth = major ? 1.6 : 1;
        ctx.beginPath(); ctx.moveTo(major ? 286 : 292, y); ctx.lineTo(300, y); ctx.stroke();
      }
      const py = 128 - clamp(rd / 2.5, 0, 1) * 70;
      ctx.fillStyle = '#d64a2e';
      ctx.beginPath(); ctx.moveTo(316, py); ctx.lineTo(304, py - 3.6); ctx.lineTo(304, py + 3.6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = vgrad(ctx, 138, 148, [[0, '#4a463e'], [0.5, '#b9b29f'], [1, '#4a463e']]);
      rrect(ctx, 294, 138, 12, 8, 3); ctx.fill();
      ctx.strokeStyle = '#c9953f'; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.arc(300, 149, 5, Math.PI * 1.72, Math.PI * 2.78); ctx.stroke();
    }

    function drawVesselBack(ctx, sy, ox) {
      ctx.fillStyle = 'rgba(0,0,0,.42)';
      ctx.beginPath(); ctx.ellipse(300 + ox, FLOOR - 2, 122, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(60,80,84,.22)';
      rrect(ctx, VES.x0 + ox + 6, VES.rim + 12, VES.x1 - VES.x0 - 12, VES.bottom - VES.rim - 16, 10); ctx.fill();
      ctx.fillStyle = 'rgba(200,225,235,.12)';
      rrect(ctx, VES.x0 + ox, VES.rim, VES.x1 - VES.x0, VES.bottom - VES.rim, 12); ctx.fill();
      ctx.fillStyle = 'rgba(79,127,138,.58)';
      ctx.fillRect(VES.x0 + ox + 8, sy, VES.x1 - VES.x0 - 16, 384 - sy);
    }

    function drawVesselFront(ctx, sy, ox) {
      ctx.fillStyle = 'rgba(79,127,138,.28)';
      ctx.fillRect(VES.x0 + ox + 8, sy, VES.x1 - VES.x0 - 16, 384 - sy);
      ctx.strokeStyle = '#a8d4dd'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(VES.x0 + ox + 8, sy); ctx.lineTo(VES.x1 + ox - 8, sy); ctx.stroke();
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3;
      rrect(ctx, VES.x0 + ox, VES.rim, VES.x1 - VES.x0, VES.bottom - VES.rim, 12); ctx.stroke();
      ctx.fillStyle = 'rgba(12,8,6,.55)';
      ctx.beginPath(); ctx.ellipse(300 + ox, VES.rim, 120, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2.6; ctx.stroke();
    }

    function drawCylinder(ctx, cx, cy) {
      const w = CYL.w, h = CYL.h, x = cx - w / 2, y = cy - h / 2;
      ctx.strokeStyle = '#c9953f'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(cx, y, 5, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = vgrad(ctx, y, y + h, [[0, '#c9cad4'], [0.2, '#a7a9b6'], [0.55, '#858795'], [1, '#565863']]);
      rrect(ctx, x, y + 6, w, h - 6, 8); ctx.fill();
      ctx.strokeStyle = '#1b1a20'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.30)'; rrect(ctx, x + w * 0.14, y + 16, w * 0.15, h - 28, 4); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.20)'; rrect(ctx, x + w * 0.72, y + 14, w * 0.16, h - 24, 4); ctx.fill();
      ctx.fillStyle = vgrad(ctx, y, y + 16, [[0, '#dfe0e8'], [1, '#a9abb8']]);
      ctx.beginPath(); ctx.ellipse(cx, y + 7, w / 2, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#26242b'; ctx.lineWidth = 1.8; ctx.stroke();
      label(ctx, '№3', cx, cy + 6, 17, '#f0e2c6');
    }

    function draw(now, dt) {
      const ctx = ctxRef;
      const a = 1 - Math.exp(-10 * dt);
      const cur = st.cur, tgt = st.tgt;
      cur.x += (tgt.x - cur.x) * a;
      cur.y += (tgt.y - cur.y) * a;
      cur.s += (tgt.s - cur.s) * a;
      cur.a += (tgt.a - cur.a) * a;
      st.vesselCur += (st.vesselX - st.vesselCur) * a;
      st.vesselA += (st.vesselTgtA - st.vesselA) * a;
      st.standA += ((present.stand ? 1 : 0) - st.standA) * a;
      st.dynA += ((present.dyn ? 1 : 0) - st.dynA) * a;
      const surfTgt = (st.attached && inVessel()) ? AR.SURF[st.stage] : 300;
      st.surf += (surfTgt - st.surf) * a;
      st.read += (targetReading() - st.read) * a;
      const ox = st.vesselCur - 300;

      drawWorkshop(ctx, now);
      if (st.standA > 0.01) {
        withT(ctx, st.standA, 150, 330, 0.94 + 0.06 * st.standA, () => drawStand(ctx));
      }
      if (st.vesselA > 0.01) {
        withT(ctx, st.vesselA, 300 + ox, 316, 0.94 + 0.06 * st.vesselA, () => drawVesselBack(ctx, st.surf, ox));
      }
      if (st.dynA > 0.01) {
        withT(ctx, st.dynA, 300, 92, 0.94 + 0.06 * st.dynA, () => drawDynamometer(ctx, st.read));
      }
      if (st.attached && cur.a > 0.05) {
        ctx.strokeStyle = '#c9ad7d'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(HOOK.x, HOOK.y + 2); ctx.lineTo(cur.x, cur.y - CYL.h / 2); ctx.stroke();
      }
      if (cur.a > 0.01) {
        withT(ctx, cur.a, cur.x, cur.y, cur.s, () => drawCylinder(ctx, cur.x, cur.y));
      }
      if (st.vesselA > 0.01) {
        withT(ctx, st.vesselA, 300 + ox, 316, 0.94 + 0.06 * st.vesselA, () => drawVesselFront(ctx, st.surf, ox));
      }
      if (st.dynA > 0.3) {
        withT(ctx, Math.min(1, st.dynA), 394, 72, 1, () => bubble(ctx, fmt(st.read, 2) + ' Н', 342, 54, 19));
      }
      if (present.cyl || st.attached) {
        const stageText = st.attached ? (inVessel() ? AR.LABEL[st.stage] : 'вне сосуда') : 'не подвешен';
        sceneText(ctx, 'Погружение: ' + stageText, 300, 430, 19);
      }
    }

    function bind(cv, ctx) {
      ctxRef = ctx;
      cv.addEventListener('pointerdown', (e) => {
        const p = worldPoint(cv, e);
        if (present.cyl && st.cur.a > 0.5 &&
            Math.abs(p.x - st.cur.x) <= CYL.w / 2 + 14 && Math.abs(p.y - st.cur.y) <= CYL.h / 2 + 14) {
          try { cv.setPointerCapture(e.pointerId); } catch (_) {}
          st.drag = { ox: st.cur.x - p.x, oy: st.cur.y - p.y };
          st.tgt.s = 1.05;
          cv.classList.add('grab');
          e.preventDefault();
          return;
        }
        if (present.vessel && st.vesselA > 0.3) {
          const ox = st.vesselCur - 300;
          if (p.x >= VES.x0 + ox - 10 && p.x <= VES.x1 + ox + 10 && p.y >= VES.rim - 12 && p.y <= VES.bottom + 8) {
            try { cv.setPointerCapture(e.pointerId); } catch (_) {}
            st.vdrag = { ox: st.vesselX - p.x };
            cv.classList.add('grab');
            e.preventDefault();
          }
        }
      });
      cv.addEventListener('pointermove', (e) => {
        const p = worldPoint(cv, e);
        if (st.vdrag) {
          st.vesselX = clamp(p.x + st.vdrag.ox, 300, 500);
          st.vesselCur = st.vesselX;
          syncUI();
          return;
        }
        if (!st.drag) return;
        const ny = p.y + st.drag.oy;
        if (st.attached) {
          const bottom = clamp(ny + CYL.h / 2, 150, 392);
          const next = stageForBottom(bottom);
          if (next !== st.stage) { st.stage = next; syncUI(); }
          st.tgt.x = HOOK.x;
          st.tgt.y = AR.CY[st.stage];
          st.tgt.s = 1;
        } else {
          st.cur.x = clamp(p.x + st.drag.ox, CYL.w / 2 + 4, W - CYL.w / 2 - 4);
          st.cur.y = clamp(ny, CYL.h / 2 + 20, FLOOR - CYL.h / 2);
          st.tgt.x = st.cur.x; st.tgt.y = st.cur.y;
        }
      });
      function endDrag() {
        if (st.vdrag) {
          st.vdrag = null;
          cv.classList.remove('grab');
          if (st.vesselX < 460) {
            st.vesselX = 300;
            setStatus('Сосуд под цилиндром. Погружайте цилиндр на ¼, ½ и полностью — «Замер» пишет показание.');
          } else {
            st.vesselX = clamp(st.vesselX, 460, 500);
            setStatus('Сосуд отодвинут вправо: под цилиндром нет воды — показание не меняется, F_A = 0.');
          }
          syncUI();
          return;
        }
        if (!st.drag) return;
        st.drag = null;
        cv.classList.remove('grab');
        st.tgt.s = 1;
        if (!st.attached) {
          const topX = st.cur.x, topY = st.cur.y - CYL.h / 2;
          if (present.dyn && present.stand && Math.hypot(topX - HOOK.x, topY - HOOK.y) < 76) {
            st.attached = true;
            st.stage = stageForBottom(st.cur.y + CYL.h / 2);
            st.tgt.x = HOOK.x;
            st.tgt.y = AR.CY[st.stage];
            setStatus('Цилиндр подвешен. Тяните его вниз: ¼ → ½ → полностью — и нажимайте «Замер».');
          } else {
            st.tgt.x = freeTableX(st.cur.x);
            st.tgt.y = FLOOR - CYL.h / 2;
            if (!present.dyn) setStatus('Поднесите цилиндр к крючку динамометра — сначала поставьте штатив и динамометр из меню.');
            else setStatus('Подвесьте цилиндр №3 к крючку динамометра №1 — поднесите его к крючку.');
          }
        }
        syncUI();
      }
      cv.addEventListener('pointerup', endDrag);
      cv.addEventListener('pointercancel', endDrag);
      setStatus('Нажмите в меню «Штатив», «Динамометр №1», «Цилиндр №3» и «Сосуд с водой» — приборы встанут на стол.');
      syncUI();
    }

    function measure() {
      if (!present.cyl) { toast('Сначала поставьте цилиндр №3 из меню'); return; }
      if (!st.attached) { toast('Сначала подвесьте цилиндр №3 к крючку динамометра №1'); return; }
      if (!inVessel()) {
        if (addRow('novessel', 'вес вне сосуда', fmt(AR.P0, 2) + ' Н', '±0,02 Н')) {
          setStatus('Воды под цилиндром нет: выталкивающей силы нет, F_A = P₀ − P = 2,00 − 2,00 = 0. Поставьте или верните сосуд под цилиндр.');
        }
        return;
      }
      const i = st.stage;
      addRow(AR.KEYS[i], AR.NAMES[i], fmt(AR.READ[i], 2) + ' Н', '±0,02 Н');
    }

    function check(value, err) {
      if (!AR.KEYS.every(hasRow)) {
        return { ok: false, msg: 'Сначала измерьте вес в воздухе и все три погружения: ¼, ½ и полностью.' };
      }
      const v = parseFloat(String(value).replace(',', '.'));
      const e = parseFloat(String(err).replace(',', '.'));
      if (!isFinite(v)) return { ok: false, msg: 'Введите значение F_A, например 0,80.' };
      if (Math.abs(v - 0.80) > 0.04) return { ok: false, msg: 'Не сходится. Проверьте: F_A = P₀ − P_вод; при полном погружении P_вод = 1,20 Н.' };
      if (!isFinite(e)) return { ok: false, msg: 'Значение F_A верное. Теперь введите погрешность ΔF_A, например 0,04.' };
      if (Math.abs(e - 0.04) > 0.02) return { ok: false, msg: 'Погрешность не та: ΔF_A ≈ 0,04 Н (допустимо 0,02–0,06).' };
      return { ok: true, msg: 'Верно! F_A = (0,80 ± 0,04) Н = P₀ − P_вод = 2,00 − 1,20.' };
    }

    const solution =
      '<article class="solution-sheet" id="solution">' +
        '<div class="solution-head"><span class="badge badge--oge">ОГЭ</span><span class="badge badge--num">№ 23926</span><span class="badge badge--topic">Гидростатика</span></div>' +
        '<h3 class="solution-title">Выталкивающая сила и объём погружения</h3>' +
        '<p class="solution-lead">Правильная сборка установки, измерения и полное решение задания ОГЭ №17 № 23926.</p>' +
        '<div class="solution-steps">' +
          '<section class="solution-step"><h4><span>1</span> Правильная сборка установки</h4>' +
            '<div class="solution-figure">' +
              '<svg viewBox="0 0 760 300" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Правильная сборка: динамометр с цилиндром над сосудом с водой">' +
                '<rect x="1" y="1" width="758" height="298" stroke="#8b6a3e" stroke-width="1"/>' +
                '<text x="24" y="30" fill="#4b3620" font-family="IBM Plex Mono, Consolas, monospace" font-size="13">1. Вес цилиндра в воздухе</text>' +
                '<rect x="56" y="250" width="60" height="12" rx="3" fill="#3b2b1c" stroke="#4b3620" stroke-width="1.4"/><rect x="78" y="54" width="12" height="200" rx="4" fill="#4a3624" stroke="#4b3620" stroke-width="1.4"/><path d="M84 84H250" stroke="#7b5a32" stroke-width="5"/>' +
                '<rect x="130" y="90" width="34" height="120" rx="5" fill="#f0e0be" stroke="#4b3620" stroke-width="1.8"/><path d="M147 90v-6" stroke="#c9ad7d" stroke-width="2.4"/>' +
                '<path d="M147 210V240" stroke="#c9ad7d" stroke-width="1.6"/><rect x="126" y="240" width="42" height="40" rx="5" fill="#8d8d98" stroke="#1b1a20" stroke-width="1.8"/><text x="147" y="264" text-anchor="middle" fill="#f0e2c6" font-family="IBM Plex Mono, Consolas, monospace" font-size="12">№3</text>' +
                '<text x="180" y="150" fill="#f0b15f" font-family="IBM Plex Mono, Consolas, monospace" font-size="30">2,00 Н</text>' +
                '<text x="147" y="300" text-anchor="middle" fill="#4b3620" font-family="IBM Plex Mono, Consolas, monospace" font-size="13">P₀ = (2,00 ± 0,02) Н</text>' +
                '<text x="420" y="30" fill="#4b3620" font-family="IBM Plex Mono, Consolas, monospace" font-size="13">2. Вес цилиндра в воде (полное погружение)</text>' +
                '<rect x="440" y="120" width="260" height="150" rx="8" fill="rgba(180,210,220,.15)" stroke="#8b6a3e" stroke-width="2"/>' +
                '<rect x="448" y="160" width="244" height="104" fill="#4f7f8a" opacity=".55"/><path d="M448 160H692" stroke="#52707a" stroke-width="1.6"/>' +
                '<path d="M452 100v60" stroke="#c9ad7d" stroke-width="1.6"/><rect x="430" y="160" width="44" height="88" rx="5" fill="#8d8d98" stroke="#1b1a20" stroke-width="1.8"/><ellipse cx="452" cy="162" rx="22" ry="5" fill="#a6a6b0" stroke="#1b1a20" stroke-width="1.4"/><text x="452" y="210" text-anchor="middle" fill="#f0e2c6" font-family="IBM Plex Mono, Consolas, monospace" font-size="12">№3</text>' +
                '<text x="452" y="300" text-anchor="middle" fill="#4b3620" font-family="IBM Plex Mono, Consolas, monospace" font-size="13">P_вод = (1,20 ± 0,02) Н</text>' +
              '</svg>' +
            '</div>' +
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
        '<div class="solution-foot"><p class="solution-note">Сборка и расчёт соответствуют заданию № 23926; погрешности взяты из условия (±0,02 Н и ±0,04 Н).</p><a class="btn" href="#lab" data-goto-lab>↑ К опыту</a></div>' +
      '</article>';

    return {
      aria: 'Стол: штатив с динамометром, цилиндр №3 и сосуд с водой',
      steps: [
        'Поставьте на стол штатив, динамометр №1, цилиндр №3 и сосуд с водой.',
        'Подвесьте цилиндр №3 к крючку динамометра №1.',
        'Погружайте цилиндр на ¼, ½ и полностью — «Замер» запишет показание.',
        'Выталкивающую силу считайте как разность веса в воздухе и в воде.'
      ],
      jempty: 'Нажмите «Замер», когда цилиндр подвешен и находится в нужной точке погружения.',
      controlsHTML:
        '<div class="slab-readouts">' +
          '<div class="slab-readout"><span>Динамометр №1</span><strong id="ro-dyn">—</strong></div>' +
          '<div class="slab-readout"><span>Погружение</span><strong id="ro-stage">—</strong></div>' +
        '</div>',
      selfCheck: { label: 'F_A при полном погружении, Н', placeholder: 'значение', errPlaceholder: 'погрешность' },
      theory: '<p><strong>Выталкивающая (архимедова) сила</strong> — разность веса тела в воздухе и в воде: F_A = P₀ − P_вод.</p><p>По закону Архимеда F_A = ρ_ж·g·V_погр: она пропорциональна объёму погружённой части тела. При погружении на ¼, ½ и полный объём F_A относится как 1 : 2 : 4.</p><p>Погрешности из условия: ΔP = ±0,02 Н, ΔF_A = ±0,04 Н (F_A = P₀ − P_вод).</p><p class="formula formula--block">F_A = P₀ − P_вод</p><p>Сначала измерьте вес цилиндра в воздухе P₀, затем три показания в воде — при ¼, ½ и полном погружении; выталкивающую силу для каждого случая вычислите сами.</p>',
      solution: solution,
      menu: menu,
      toggle: toggle,
      bind: bind,
      draw: draw,
      measure: measure,
      check: check
    };
  }

  /* ══════════════════════════════════════════════════
     Опыт «Работа электрического тока» (№ 23966)
     ══════════════════════════════════════════════════ */

  function electricModule() {
    const E = { EMF: 4.5, R1: 5, RMAX: 10, TARGET: 0.5, T: 300 };
    const BOX = {
      source: { x: 66, y: 90, w: 100, h: 58 },
      switch: { x: 210, y: 94, w: 64, h: 52 },
      rheostat: { x: 314, y: 86, w: 122, h: 64 },
      ammeter: { x: 470, y: 72, w: 98, h: 96 },
      resistor: { x: 356, y: 286, w: 120, h: 44 },
      voltmeter: { x: 176, y: 286, w: 120, h: 96 }
    };
    const TERM = {
      'source.p': { x: 66, y: 119, dev: 'source' },
      'source.n': { x: 166, y: 119, dev: 'source' },
      'switch.a': { x: 210, y: 120, dev: 'switch' },
      'switch.b': { x: 274, y: 120, dev: 'switch' },
      'rheostat.a': { x: 314, y: 118, dev: 'rheostat' },
      'rheostat.b': { x: 436, y: 118, dev: 'rheostat' },
      'ammeter.in': { x: 470, y: 120, dev: 'ammeter' },
      'ammeter.out': { x: 568, y: 120, dev: 'ammeter' },
      'resistor.a': { x: 356, y: 308, dev: 'resistor' },
      'resistor.b': { x: 476, y: 308, dev: 'resistor' },
      'voltmeter.v1': { x: 176, y: 334, dev: 'voltmeter' },
      'voltmeter.v2': { x: 296, y: 334, dev: 'voltmeter' }
    };
    const SERIES_ORDER = 'источник → ключ → реостат → амперметр → R1 → источник';
    const pos = {};
    const TERM_BASE = {};
    Object.keys(BOX).forEach((id) => { pos[id] = { x: BOX[id].x, y: BOX[id].y }; });
    Object.keys(TERM).forEach((k) => {
      const t = TERM[k];
      TERM_BASE[k] = { dx: t.x - BOX[t.dev].x, dy: t.y - BOX[t.dev].y, dev: t.dev };
    });
    function boxOf(id) { return { x: pos[id].x, y: pos[id].y, w: BOX[id].w, h: BOX[id].h }; }
    function updateTerms() {
      Object.keys(TERM).forEach((k) => {
        const b = TERM_BASE[k];
        TERM[k].x = pos[b.dev].x + b.dx;
        TERM[k].y = pos[b.dev].y + b.dy;
      });
    }
    let wires = [];
    let selected = null;
    let drag = null;
    let move = null;
    let rheoDrag = false;
    let switchClosed = false;
    let rheoR = 10;
    let circ = { loopOk: false, voltOk: false, short: false, current: null, voltage: null, seriesCount: 0, voltCount: 0 };
    let ctxRef = null;
    let flowA = 0;
    const TERM_MATE = {
      'source.p': 'source.n', 'source.n': 'source.p',
      'switch.a': 'switch.b', 'switch.b': 'switch.a',
      'rheostat.a': 'rheostat.b', 'rheostat.b': 'rheostat.a',
      'ammeter.in': 'ammeter.out', 'ammeter.out': 'ammeter.in',
      'resistor.a': 'resistor.b', 'resistor.b': 'resistor.a',
    };
    const present = { source: false, switch: false, rheostat: false, ammeter: false, resistor: false, voltmeter: false };
    const anim = { source: 0, switch: 0, rheostat: 0, ammeter: 0, resistor: 0, voltmeter: 0 };
    const LABELS = { source: 'Источник тока', switch: 'Ключ', rheostat: 'Реостат', ammeter: 'Амперметр', resistor: 'Резистор R1', voltmeter: 'Вольтметр' };
    const MENU_ORDER = ['source', 'switch', 'rheostat', 'ammeter', 'resistor', 'voltmeter'];

    const ICONS = { source: 'source', switch: 'switch', rheostat: 'rheostat', ammeter: 'meter', resistor: 'resistor', voltmeter: 'meter' };
    function menu() {
      return MENU_ORDER.map((id) => ({ id: id, label: LABELS[id], icon: ICONS[id], on: present[id] }));
    }
    function withA(ctx, a, cx, cy, fn) {
      if (a <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = a;
      const s = 0.9 + 0.1 * a;
      ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
      fn();
      ctx.restore();
    }
    function toggle(id) {
      if (!(id in present)) return;
      present[id] = !present[id];
      if (!present[id]) {
        wires = wires.filter((w) => TERM[w.a].dev !== id && TERM[w.b].dev !== id);
        selected = null; drag = null;
        if (move && move.id === id) move = null;
        if (rheoDrag && id === 'rheostat') rheoDrag = false;
      } else {
        pos[id].x = BOX[id].x; pos[id].y = BOX[id].y;
      }
      updateTerms();
      const rh = $('rh');
      if (rh) rh.disabled = !present.rheostat;
      evalCircuit();
      setStatus(present[id] ? 'Поставлен прибор: ' + LABELS[id] + '.' : LABELS[id] + ' убран, провода к нему сняты.');
    }

    function termIds() { return Object.keys(TERM); }
    function termAt(p, r) {
      let best = null, bd = r;
      for (const id of termIds()) {
        if (!present[TERM[id].dev]) continue;
        const t = TERM[id], d = Math.hypot(p.x - t.x, p.y - t.y);
        if (d <= bd) { bd = d; best = id; }
      }
      return best;
    }
    function wireGeom(a, b) {
      const A = TERM[a], B = TERM[b];
      const len = Math.hypot(B.x - A.x, B.y - A.y);
      let cx, cy;
      if (Math.abs(B.x - A.x) >= Math.abs(B.y - A.y)) {
        cx = (A.x + B.x) / 2;
        cy = (A.y + B.y) / 2 + Math.min(46, len * 0.12 + 10);
      } else {
        cx = (A.x + B.x) / 2 + Math.min(28, len * 0.1 + 8);
        cy = (A.y + B.y) / 2;
      }
      return { A, B, cx, cy };
    }
    function deviceAt(p, extra) {
      const order = ['voltmeter', 'resistor', 'ammeter', 'rheostat', 'switch', 'source'];
      for (const id of order) {
        if (!present[id]) continue;
        const b = BOX[id], x = pos[id].x, y = pos[id].y, m = 12 + (extra || 0);
        if (p.x >= x - m && p.x <= x + b.w + m && p.y >= y - m && p.y <= y + b.h + m) return id;
      }
      return null;
    }
    function setRheoFromPoint(p) {
      const b = BOX.rheostat, x0 = pos.rheostat.x + 16, x1 = pos.rheostat.x + b.w - 16;
      const f = clamp((p.x - x0) / (x1 - x0), 0, 1);
      const r = Math.round(f * E.RMAX * 2) / 2;
      if (Math.abs(r - rheoR) < 0.001) return;
      rheoR = r;
      const rh = $('rh');
      if (rh && !rh.disabled) rh.value = String(r);
      evalCircuit();
    }
    function wireHit(w, p) {
      const g = wireGeom(w.a, w.b);
      let best = 1e9;
      for (let i = 0; i <= 16; i++) {
        const t = i / 16, u = 1 - t;
        const x = u * u * g.A.x + 2 * u * t * g.cx + t * t * g.B.x;
        const y = u * u * g.A.y + 2 * u * t * g.cy + t * t * g.B.y;
        const d = Math.hypot(p.x - x, p.y - y);
        if (d < best) best = d;
      }
      return best;
    }
    function wiresAt(id) { return wires.filter((w) => w.a === id || w.b === id).length; }
    function addWire(a, b) {
      if (!a || !b || a === b) return false;
      if (wires.some((w) => (w.a === a && w.b === b) || (w.a === b && w.b === a))) {
        toast('Эти клеммы уже соединены'); return false;
      }
      if (wiresAt(a) >= 2 || wiresAt(b) >= 2) {
        toast('На клемме уже два провода — снимите лишний'); return false;
      }
      wires.push({ a, b });
      evalCircuit();
      return true;
    }

    function evalCircuit() {
      const series = wires.filter((w) => TERM[w.a].dev !== 'voltmeter' && TERM[w.b].dev !== 'voltmeter');
      const volt = wires.filter((w) => TERM[w.a].dev === 'voltmeter' || TERM[w.b].dev === 'voltmeter');
      const short = wires.some((w) => (w.a === 'source.p' && w.b === 'source.n') || (w.a === 'source.n' && w.b === 'source.p'));
      let loopOk = series.length === 5;
      if (loopOk) {
        const deg = {};
        series.forEach((w) => { deg[w.a] = (deg[w.a] || 0) + 1; deg[w.b] = (deg[w.b] || 0) + 1; });
        for (const id of termIds()) {
          if (TERM[id].dev === 'voltmeter') continue;
          if (deg[id] !== 1) { loopOk = false; break; }
        }
      }
      if (loopOk) {
        const devAdj = {};
        for (const w of series) {
          const da = TERM[w.a].dev, db = TERM[w.b].dev;
          if (da === db) { loopOk = false; break; }
          (devAdj[da] = devAdj[da] || []).push(db);
          (devAdj[db] = devAdj[db] || []).push(da);
        }
        if (loopOk) {
          const devs = ['source', 'switch', 'rheostat', 'ammeter', 'resistor'];
          if (devs.some((d) => !devAdj[d] || devAdj[d].length !== 2)) loopOk = false;
        }
        if (loopOk) {
          const seen = new Set(['source']);
          const q = ['source'];
          while (q.length) {
            const d = q.pop();
            for (const n of (devAdj[d] || [])) if (!seen.has(n)) { seen.add(n); q.push(n); }
          }
          if (seen.size !== 5) loopOk = false;
        }
      }
      let voltOk = false, voltCount = 0;
      const targets = [];
      const vdeg = {};
      for (const w of volt) {
        if (TERM[w.a].dev === 'voltmeter') vdeg[w.a] = (vdeg[w.a] || 0) + 1;
        if (TERM[w.b].dev === 'voltmeter') vdeg[w.b] = (vdeg[w.b] || 0) + 1;
        if (TERM[w.a].dev === 'voltmeter' && TERM[w.b].dev === 'resistor') { targets.push(w.b); voltCount++; }
        else if (TERM[w.b].dev === 'voltmeter' && TERM[w.a].dev === 'resistor') { targets.push(w.a); voltCount++; }
      }
      if (volt.length === 2 && vdeg['voltmeter.v1'] === 1 && vdeg['voltmeter.v2'] === 1 &&
          voltCount === 2 && targets.includes('resistor.a') && targets.includes('resistor.b')) voltOk = true;

      let current = null, voltage = null;
      if (loopOk && !short) {
        if (!switchClosed) { current = 0; voltage = voltOk ? 0 : null; }
        else {
          current = E.EMF / (E.R1 + rheoR);
          voltage = voltOk ? current * E.R1 : null;
        }
      }
      circ = { loopOk, voltOk, short, current, voltage, seriesCount: series.length, voltCount };
      syncUI();
    }

    function syncUI() {
      const qi = $('ro-i'), qu = $('ro-u'), qr = $('rh-val'), hint = $('rh-hint');
      const rhEl = $('rh');
      if (rhEl) rhEl.disabled = !present.rheostat;
      if (qi) qi.textContent = circ.short ? 'КЗ!' : (circ.current === null ? '—' : fmt(circ.current, 2) + ' А');
      if (qu) qu.textContent = circ.voltage === null ? '—' : fmt(circ.voltage, 2) + ' В';
      if (qr) qr.textContent = fmt(rheoR, 1) + ' Ом';
      if (hint) {
        let msg, ok = false;
        const missing = MENU_ORDER.filter((id) => !present[id]);
        if (missing.length) msg = 'Поставьте из меню: ' + missing.map((id) => LABELS[id]).join(', ') + '.';
        else if (circ.short) msg = 'Короткое замыкание — снимите провод между клеммами источника.';
        else if (!circ.loopOk) msg = 'Цепь не собрана: проводов ' + circ.seriesCount + ' из 5 (' + SERIES_ORDER + ').';
        else if (!circ.voltOk) msg = 'Цепь собрана. Подключите вольтметр параллельно R1: проводов ' + circ.voltCount + ' из 2.';
        else if (!switchClosed) msg = 'Цепь собрана. Нажмите на ключ, чтобы замкнуть цепь.';
        else if (Math.abs(circ.current - E.TARGET) > 0.003) msg = 'Ток ' + fmt(circ.current, 2) + ' А — ползунком реостата установите 0,50 А.';
        else { msg = 'Ток 0,50 А установлен — нажмите «Замер».'; ok = true; }
        hint.textContent = msg;
        hint.className = 'slab-hint' + (ok ? ' is-ok' : '');
      }
    }

    /* ── drawing ── */

    function body(ctx, x, y, w, h, c1, c2) {
      ctx.fillStyle = 'rgba(0,0,0,.4)'; rrect(ctx, x + 3, y + 4, w, h, 9); ctx.fill();
      ctx.fillStyle = vgrad(ctx, y, y + h, [[0, c1 || '#8a5a2d'], [0.5, c2 || '#5e3d21'], [1, '#2c1b10']]);
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 2);
      ctx.quadraticCurveTo(x + w / 2, y - 1.6, x + w - 2, y + 2);
      ctx.lineTo(x + w - 2, y + h - 2);
      ctx.quadraticCurveTo(x + w / 2, y + h + 1.6, x + 2, y + h - 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#130b07'; ctx.lineWidth = 3.2; ctx.stroke();
      ctx.strokeStyle = 'rgba(238, 186, 100, .45)'; ctx.lineWidth = 1.3;
      rrect(ctx, x + 5, y + 5, w - 10, h - 10, 5); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 228, 168, .5)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x + 7, y + 4.5);
      ctx.quadraticCurveTo(x + w / 2, y + 0.5, x + w - 7, y + 4.5);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0, 0, 0, .55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + 5, y + h - 2.4);
      ctx.quadraticCurveTo(x + w / 2, y + h + 1.2, x + w - 5, y + h - 2.4);
      ctx.stroke();
      ctx.fillStyle = 'rgba(244, 208, 128, .55)';
      [[x + 8, y + 8], [x + w - 8, y + 8], [x + 8, y + h - 8], [x + w - 8, y + h - 8]].forEach((pt) => {
        ctx.beginPath(); ctx.arc(pt[0], pt[1], 1.7, 0, 7); ctx.fill();
      });
    }

    function drawShelf(ctx) {
      const x = 502, y = 24, w = 116;
      ctx.fillStyle = vgrad(ctx, y, y + 9, [[0, '#5c3e24'], [1, '#2b1a10']]);
      rrect(ctx, x, y, w, 9, 3); ctx.fill();
      ctx.strokeStyle = '#130b07'; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.fillStyle = 'rgba(240, 205, 130, .28)'; ctx.fillRect(x + 4, y + 1.4, w - 8, 1.4);
      const jars = [[x + 16, 23, 17, '#bfa576'], [x + 42, 20, 14, '#c8902f'], [x + 72, 22, 16, '#b59d76']];
      jars.forEach((jar) => {
        const jx = jar[0], jy = jar[1], jw = jar[2], col = jar[3];
        ctx.fillStyle = col;
        rrect(ctx, jx, jy - 24, jw, 24, 3); ctx.fill();
        rrect(ctx, jx + 3.5, jy - 33, jw - 7, 10, 2); ctx.fill();
        ctx.strokeStyle = '#130b07'; ctx.lineWidth = 2; ctx.stroke();
        rrect(ctx, jx + 3.5, jy - 33, jw - 7, 10, 2); ctx.stroke();
        ctx.fillStyle = 'rgba(120, 42, 28, .8)'; ctx.fillRect(jx + 2.5, jy - 17, jw - 5, 12);
        ctx.fillStyle = 'rgba(255, 240, 205, .25)'; ctx.fillRect(jx + 4.5, jy - 30, 2, 26);
      });
      ctx.strokeStyle = 'rgba(10, 7, 4, .5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + 8, y + 9); ctx.lineTo(x + 8, y + 16);
      ctx.moveTo(x + w - 8, y + 9); ctx.lineTo(x + w - 8, y + 16); ctx.stroke();
    }

    function drawBoard(ctx, now) {
      drawPaperBg(ctx);
      // столешница внизу
      const ty = 372;
      ctx.fillStyle = vgrad(ctx, ty, H, [[0, '#7d5730'], [0.28, '#553a21'], [0.7, '#382415'], [1, '#1f130c']]);
      ctx.fillRect(0, ty, W, H - ty);
      ctx.fillStyle = 'rgba(226, 172, 102, .5)'; ctx.fillRect(0, ty, W, 2.4);
      ctx.fillStyle = 'rgba(6, 4, 2, .6)'; ctx.fillRect(0, ty + 2.4, W, 1.4);
      ctx.strokeStyle = 'rgba(12, 8, 5, .55)'; ctx.lineWidth = 2;
      [ty + 24, ty + 52].forEach((y) => {
        ctx.beginPath(); ctx.moveTo(4, y);
        ctx.bezierCurveTo(210, y - 4, 430, y + 3, W - 4, y - 1);
        ctx.stroke();
      });
      ctx.strokeStyle = 'rgba(206, 152, 96, .15)'; ctx.lineWidth = 1.4;
      for (let i = 0; i < 12; i++) {
        const h = hash(i * 97 + 21), x = 26 + (h % 570), y = ty + 10 + (h >> 3) % (H - ty - 18), len = 40 + (h >> 7) % 110;
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + len * 0.3, y + 3, x + len * 0.7, y - 2, x + len, y + 2);
        ctx.stroke();
      }
      // мягкое затемнение по краям — приборы читаются чётче
      const sh = ctx.createRadialGradient(320, 240, 70, 320, 240, 360);
      sh.addColorStop(0, 'rgba(0, 0, 0, .0)');
      sh.addColorStop(1, 'rgba(0, 0, 0, .32)');
      ctx.fillStyle = sh; ctx.fillRect(0, 0, W, H);
      drawTorch(ctx, 46, 34, now);
      drawShelf(ctx);
    }

    function drawWirePath(ctx, g) {
      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(5,3,2,.92)'; ctx.lineWidth = 9.6;
      ctx.beginPath(); ctx.moveTo(g.A.x, g.A.y); ctx.quadraticCurveTo(g.cx, g.cy, g.B.x, g.B.y); ctx.stroke();
      ctx.strokeStyle = '#b97732'; ctx.lineWidth = 5.8;
      ctx.beginPath(); ctx.moveTo(g.A.x, g.A.y); ctx.quadraticCurveTo(g.cx, g.cy, g.B.x, g.B.y); ctx.stroke();
      ctx.strokeStyle = 'rgba(233,185,103,.65)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(g.A.x, g.A.y); ctx.quadraticCurveTo(g.cx, g.cy, g.B.x, g.B.y); ctx.stroke();
      ctx.restore();
    }

    function drawSource(ctx) {
      const b = boxOf('source');
      body(ctx, b.x, b.y, b.w, b.h);
      for (let i = 0; i < 2; i++) {
        const bx = b.x + 18 + i * 38, by = b.y + 10, bw = 26, bh = 30;
        ctx.fillStyle = vgrad(ctx, by, by + bh, [[0, '#e6d3aa'], [1, '#bba26f']]);
        rrect(ctx, bx, by, bw, bh, 3); ctx.fill();
        ctx.strokeStyle = '#4b3620'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#4b3620'; ctx.fillRect(bx + 8, by - 4, bw - 16, 5);
        label(ctx, i === 0 ? '+' : '−', bx + bw / 2, by + 15, 18, '#2b1d12');
      }
      label(ctx, '4,5 В', b.x + b.w / 2, b.y + b.h - 9, 15, '#f0d9a8', 'center', 700, FONT_NUM);
    }

    function drawSwitch(ctx) {
      const b = boxOf('switch');
      body(ctx, b.x, b.y, b.w, b.h);
      const py = b.y + 26;
      [b.x + 12, b.x + b.w - 12].forEach((x) => {
        ctx.fillStyle = '#c9ad7d'; ctx.beginPath(); ctx.arc(x, py, 5.5, 0, 7); ctx.fill();
        ctx.strokeStyle = '#3b2a12'; ctx.lineWidth = 1.6; ctx.stroke();
      });
      ctx.save();
      ctx.translate(b.x + 12, py);
      ctx.rotate(switchClosed ? 0 : -0.6);
      ctx.strokeStyle = '#e2c07a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(40, 0); ctx.stroke();
      ctx.fillStyle = '#b3452c'; ctx.beginPath(); ctx.arc(40, 0, 6, 0, 7); ctx.fill();
      ctx.strokeStyle = '#3b1b10'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.restore();
      // larger tap affordance
      ctx.save();
      ctx.strokeStyle = 'rgba(75,54,32,.28)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]);
      rrect(ctx, b.x + 4, b.y + 4, b.w - 8, b.h - 8, 6); ctx.stroke();
      ctx.restore();
    }

    function drawRheostat(ctx) {
      const b = boxOf('rheostat');
      body(ctx, b.x, b.y, b.w, b.h);
      const bandY = b.y + 12, bandH = 18;
      ctx.fillStyle = vgrad(ctx, bandY, bandY + bandH, [[0, '#f0dcb4'], [1, '#c9aa77']]);
      rrect(ctx, b.x + 12, bandY, b.w - 24, bandH, 4); ctx.fill();
      ctx.strokeStyle = '#7b5a32'; ctx.lineWidth = 1.4; ctx.stroke();
      // coil
      ctx.strokeStyle = '#c9a25c'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 12; i++) {
        const x = b.x + 16 + i * (b.w - 32) / 12;
        ctx.lineTo(x, i % 2 ? bandY + 3 : bandY + 15);
      }
      ctx.stroke();
      // slider track ticks
      ctx.strokeStyle = 'rgba(60,42,20,.4)'; ctx.lineWidth = 1.2;
      for (let i = 0; i <= 10; i++) {
        const x = b.x + 16 + (b.w - 32) * i / 10;
        ctx.beginPath(); ctx.moveTo(x, bandY + bandH + 1); ctx.lineTo(x, bandY + bandH + 5); ctx.stroke();
      }
      // slider knob
      const kx = b.x + 16 + (rheoR / E.RMAX) * (b.w - 32);
      ctx.fillStyle = 'rgba(0,0,0,.35)'; rrect(ctx, kx - 5, bandY - 5, 12, 30, 4); ctx.fill();
      ctx.fillStyle = vgrad(ctx, bandY - 9, bandY + 21, [[0, '#f0d18a'], [1, '#a87a36']]);
      rrect(ctx, kx - 7, bandY - 10, 14, 28, 5); ctx.fill();
      ctx.strokeStyle = '#3b2a12'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#a3371f'; ctx.beginPath(); ctx.arc(kx, bandY - 4, 2.8, 0, 7); ctx.fill();
    }

    function drawMeter(ctx, b, letter, value, max, unit) {
      body(ctx, b.x, b.y, b.w, b.h);
      ctx.fillStyle = vgrad(ctx, b.y + 8, b.y + b.h - 8, [[0, '#f6ecd4'], [1, '#e0d0ab']]);
      rrect(ctx, b.x + 8, b.y + 8, b.w - 16, b.h - 16, 6); ctx.fill();
      ctx.strokeStyle = '#8b6a3e'; ctx.lineWidth = 1.5; ctx.stroke();
      const cx = b.x + b.w / 2, dcy = b.y + 48, r = 26;
      ctx.strokeStyle = '#3b2a18'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, dcy, r, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      for (let i = 0; i <= 6; i++) {
        const a = Math.PI * (1.15 + 0.7 * i / 6);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - 2), dcy + Math.sin(a) * (r - 2));
        ctx.lineTo(cx + Math.cos(a) * (r - 8), dcy + Math.sin(a) * (r - 8));
        ctx.stroke();
      }
      const frac = value === null ? 0 : clamp(value / max, 0, 1);
      const a = (-60 + 120 * frac) * Math.PI / 180;
      ctx.strokeStyle = '#a3371f'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, dcy);
      ctx.lineTo(cx + Math.sin(a) * r * 0.85, dcy - Math.cos(a) * r * 0.85);
      ctx.stroke();
      ctx.fillStyle = '#3b2a18'; ctx.beginPath(); ctx.arc(cx, dcy, 3.6, 0, 7); ctx.fill();
      label(ctx, letter, b.x + b.w - 20, b.y + 21, 15, '#7a5a30');
      ctx.fillStyle = '#2b1d12'; rrect(ctx, b.x + 12, b.y + b.h - 28, b.w - 24, 20, 3); ctx.fill();
      ctx.fillStyle = '#f0e2c6'; ctx.font = '700 16px ' + FONT_NUM;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(value === null ? '—' : fmt(value, 2) + ' ' + unit, cx, b.y + b.h - 18);
      ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
    }

    function drawResistor(ctx) {
      const b = boxOf('resistor');
      const cy = b.y + b.h / 2;
      body(ctx, b.x, b.y, b.w, b.h);
      ctx.strokeStyle = '#c9ad7d'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b.x, cy); ctx.lineTo(b.x + 24, cy);
      ctx.moveTo(b.x + b.w - 24, cy); ctx.lineTo(b.x + b.w, cy);
      ctx.stroke();
      ctx.fillStyle = vgrad(ctx, cy - 12, cy + 12, [[0, '#f0dcb4'], [0.5, '#d9bf8e'], [1, '#b39462']]);
      rrect(ctx, b.x + 24, cy - 12, b.w - 48, 24, 11); ctx.fill();
      ctx.strokeStyle = '#4b3620'; ctx.lineWidth = 1.5; ctx.stroke();
      [[0.24, '#7a4a1e'], [0.42, '#1b1a20'], [0.6, '#a3371f']].forEach(([f, col]) => {
        ctx.fillStyle = col; ctx.fillRect(b.x + 24 + (b.w - 48) * f, cy - 12, 5, 24);
      });
    }

    function drawTerm(ctx, id) {
      const t = TERM[id];
      if (selected === id) {
        ctx.strokeStyle = 'rgba(255,200,90,.95)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(t.x, t.y, 13.5, 0, 7); ctx.stroke();
      }
      const g = ctx.createRadialGradient(t.x - 2, t.y - 2, 1, t.x, t.y, 8);
      g.addColorStop(0, '#f4e6bd'); g.addColorStop(0.6, '#c9a45c'); g.addColorStop(1, '#6a4a22');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(t.x, t.y, 7.5, 0, 7); ctx.fill();
      ctx.strokeStyle = '#2e1d0c'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = '#241708'; ctx.beginPath(); ctx.arc(t.x, t.y, 3.2, 0, 7); ctx.fill();
    }

    function flowSegments() {
      if (!circ.loopOk || circ.short) return [];
      const byTerm = {};
      wires.forEach((w) => {
        if (TERM[w.a].dev === 'voltmeter' || TERM[w.b].dev === 'voltmeter') return;
        byTerm[w.a] = w.b;
        byTerm[w.b] = w.a;
      });
      const segs = [];
      let t = 'source.p';
      let rIn = null;
      let closed = false;
      for (let k = 0; k < 5; k++) {
        const to = byTerm[t];
        if (!to) return [];
        segs.push([t, to]);
        if (TERM[to].dev === 'resistor') rIn = to;
        const next = TERM_MATE[to];
        if (!next) return [];
        if (next === 'source.p') { closed = k === 4; break; }
        t = next;
      }
      if (!closed) return [];
      if (circ.voltOk && rIn) {
        const rOut = TERM_MATE[rIn];
        const branch = wires.filter((w) => TERM[w.a].dev === 'voltmeter' || TERM[w.b].dev === 'voltmeter');
        let vA = null;
        for (const w of branch) {
          if (w.a === rIn && TERM[w.b].dev === 'voltmeter') vA = w.b;
          else if (w.b === rIn && TERM[w.a].dev === 'voltmeter') vA = w.a;
        }
        if (vA) {
          const vB = vA === 'voltmeter.v1' ? 'voltmeter.v2' : 'voltmeter.v1';
          const back = branch.some((w) => (w.a === vB && w.b === rOut) || (w.b === vB && w.a === rOut));
          if (back) segs.push([rIn, vA], [vB, rOut]);
        }
      }
      return segs;
    }

    function drawCurrentFlow(ctx, now, dt) {
      const segs = flowSegments();
      const live = switchClosed && circ.loopOk && !circ.short && circ.current > 0;
      flowA += ((live ? 1 : 0) - flowA) * (1 - Math.exp(-10 * dt));
      if (flowA < 0.02 || !segs.length) return;
      const scale = Math.max(0.35, ctx.canvas.getBoundingClientRect().width / W);
      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.lineWidth = 3.6 / scale;
      ctx.strokeStyle = 'rgba(255,235,150,' + (0.98 * flowA).toFixed(3) + ')';
      ctx.shadowColor = 'rgba(255,166,42,' + (0.95 * flowA).toFixed(3) + ')';
      ctx.shadowBlur = 9 / scale;
      ctx.setLineDash([10 / scale, 14 / scale]);
      ctx.lineDashOffset = -((now / 1000) * (28.2 / scale) % (24 / scale));
      for (const [from, to] of segs) {
        const g = wireGeom(from, to);
        ctx.beginPath();
        ctx.moveTo(g.A.x, g.A.y);
        ctx.quadraticCurveTo(g.cx, g.cy, g.B.x, g.B.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    function draw(now, dt) {
      const ctx = ctxRef;
      const a = 1 - Math.exp(-11 * dt);
      MENU_ORDER.forEach((id) => {
        anim[id] += ((present[id] ? 1 : 0) - anim[id]) * a;
      });
      drawBoard(ctx, now);
      wires.forEach((w) => drawWirePath(ctx, wireGeom(w.a, w.b)));
      drawCurrentFlow(ctx, now, dt);
      if (drag) {
        const t = TERM[drag.from];
        ctx.save();
        ctx.setLineDash([7, 6]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(240,192,112,.95)';
        ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(drag.x, drag.y); ctx.stroke();
        ctx.restore();
      }
      const bs = boxOf('source'), bw = boxOf('switch'), br = boxOf('rheostat');
      const ba = boxOf('ammeter'), bres = boxOf('resistor'), bv = boxOf('voltmeter');
      withA(ctx, anim.source, bs.x + bs.w / 2, bs.y + bs.h / 2, () => {
        drawSource(ctx);
        sceneText(ctx, 'Источник', bs.x + bs.w / 2, bs.y + bs.h + 18, 16);
        drawTerm(ctx, 'source.p'); drawTerm(ctx, 'source.n');
      });
      withA(ctx, anim.switch, bw.x + bw.w / 2, bw.y + bw.h / 2, () => {
        drawSwitch(ctx);
        sceneText(ctx, 'Ключ', bw.x + bw.w / 2, bw.y + bw.h + 18, 16);
        drawTerm(ctx, 'switch.a'); drawTerm(ctx, 'switch.b');
      });
      withA(ctx, anim.rheostat, br.x + br.w / 2, br.y + br.h / 2, () => {
        drawRheostat(ctx);
        sceneText(ctx, 'Реостат 0–10 Ом', br.x + br.w / 2, br.y + br.h + 18, 16);
        drawTerm(ctx, 'rheostat.a'); drawTerm(ctx, 'rheostat.b');
      });
      withA(ctx, anim.ammeter, ba.x + ba.w / 2, ba.y + ba.h / 2, () => {
        drawMeter(ctx, ba, 'A', circ.short ? null : circ.current, 1.0, 'А');
        sceneText(ctx, 'Амперметр', ba.x + ba.w / 2, ba.y + ba.h + 18, 16);
        drawTerm(ctx, 'ammeter.in'); drawTerm(ctx, 'ammeter.out');
      });
      withA(ctx, anim.resistor, bres.x + bres.w / 2, bres.y + bres.h / 2, () => {
        drawResistor(ctx);
        sceneText(ctx, 'R1 = 5 Ом', bres.x + bres.w / 2, bres.y + bres.h + 18, 16);
        drawTerm(ctx, 'resistor.a'); drawTerm(ctx, 'resistor.b');
      });
      withA(ctx, anim.voltmeter, bv.x + bv.w / 2, bv.y + bv.h / 2, () => {
        drawMeter(ctx, bv, 'V', circ.voltage, 5.0, 'В');
        sceneText(ctx, 'Вольтметр', bv.x + bv.w / 2, bv.y + bv.h + 18, 16);
        drawTerm(ctx, 'voltmeter.v1'); drawTerm(ctx, 'voltmeter.v2');
      });
      const vg = ctx.createRadialGradient(320, 240, 250, 320, 240, 500);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(90,60,30,.10)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    }

    function bind(cv, ctx) {
      ctxRef = ctx;
      const rh = $('rh');
      if (rh) {
        rh.value = String(rheoR);
        rh.addEventListener('input', () => { rheoR = parseFloat(rh.value); evalCircuit(); });
      }
      cv.addEventListener('pointerdown', (e) => {
        const p = worldPoint(cv, e);
        const touch = e.pointerType === 'touch' || e.pointerType === 'pen';
        let t = termAt(p, touch ? 40 : 28);
        const dev = deviceAt(p, touch ? 8 : 0);
        if (present.rheostat && p.y <= pos.rheostat.y + 44 &&
            p.x >= pos.rheostat.x + 10 && p.x <= pos.rheostat.x + BOX.rheostat.w - 10) {
          // The knob sits on the coil band and near the end terminals; give the band priority
          // unless the tap is right on the terminal itself.
          const nearTerm = t && Math.hypot(p.x - TERM[t].x, p.y - TERM[t].y) < (touch ? 14 : 9);
          if (!nearTerm) t = null;
        }
        if (touch && t && dev) {
          const b = BOX[dev], c = { x: pos[dev].x + b.w / 2, y: pos[dev].y + b.h / 2 }, tt = TERM[t];
          if (Math.hypot(p.x - c.x, p.y - c.y) < Math.hypot(p.x - tt.x, p.y - tt.y)) t = null;
        }
        if (t) {
          e.preventDefault();
          if (selected && selected !== t) { addWire(selected, t); selected = null; drag = null; return; }
          if (selected === t) { selected = null; return; }
          try { cv.setPointerCapture(e.pointerId); } catch (_) {}
          drag = { from: t, x: p.x, y: p.y, moved: false, sx: p.x, sy: p.y };
          return;
        }
        if (dev) {
          e.preventDefault();
          try { cv.setPointerCapture(e.pointerId); } catch (_) {}
          selected = null; drag = null;
          if (dev === 'rheostat' && p.y <= pos.rheostat.y + 44) {
            rheoDrag = true; setRheoFromPoint(p);
          } else {
            move = { id: dev, ox: pos[dev].x - p.x, oy: pos[dev].y - p.y, sx: p.x, sy: p.y, moved: false };
          }
          return;
        }
        let hit = -1, bd = touch ? 42 : 24;
        wires.forEach((w, i) => { const d = wireHit(w, p); if (d <= bd) { bd = d; hit = i; } });
        if (hit >= 0) {
          wires.splice(hit, 1);
          selected = null; drag = null;
          evalCircuit();
          toast('Провод снят');
          return;
        }
        selected = null; drag = null;
      });
      cv.addEventListener('pointermove', (e) => {
        const p = worldPoint(cv, e);
        if (rheoDrag) { setRheoFromPoint(p); return; }
        if (move) {
          if (!move.moved && Math.hypot(p.x - move.sx, p.y - move.sy) > 5) move.moved = true;
          if (move.moved) {
            const b = BOX[move.id];
            pos[move.id].x = clamp(p.x + move.ox, 56, W - 56 - b.w);
            pos[move.id].y = clamp(p.y + move.oy, 48, 432 - b.h);
            updateTerms();
          }
          return;
        }
        if (!drag) return;
        drag.x = p.x; drag.y = p.y;
        if (Math.hypot(p.x - drag.sx, p.y - drag.sy) > 8) drag.moved = true;
      });
      function endPointer(e) {
        if (rheoDrag) { rheoDrag = false; return; }
        if (move) {
          const m = move; move = null;
          if (!m.moved && m.id === 'switch') {
            switchClosed = !switchClosed;
            evalCircuit();
          }
          return;
        }
        if (!drag) return;
        const p = worldPoint(cv, e);
        const touch = e.pointerType === 'touch' || e.pointerType === 'pen';
        const t = termAt(p, touch ? 44 : 30);
        if (t && t !== drag.from) { addWire(drag.from, t); selected = null; }
        else if (!drag.moved) { selected = selected === drag.from ? null : drag.from; }
        else { selected = null; }
        drag = null;
      }
      cv.addEventListener('pointerup', endPointer);
      cv.addEventListener('pointercancel', () => { drag = null; move = null; rheoDrag = false; });
      updateTerms();
      setStatus('Приборы можно перетаскивать по щиту; ключ замыкается нажатием, ползунок реостата тянется мышкой или пальцем.');
      evalCircuit();
    }

    function measure() {
      const missing = MENU_ORDER.filter((id) => !present[id]);
      if (missing.length) { toast('Поставьте из меню все приборы: ' + missing.map((id) => LABELS[id]).join(', ')); return; }
      if (circ.short) { toast('Короткое замыкание — уберите провод между клеммами источника'); return; }
      if (!circ.loopOk) { toast('Цепь не собрана: нужно 5 проводов по схеме'); return; }
      if (!circ.voltOk) { toast('Подключите вольтметр параллельно резистору R1'); return; }
      if (!switchClosed) { toast('Ключ разомкнут — нажмите на ключ'); return; }
      if (circ.current === null || Math.abs(circ.current - E.TARGET) > 0.003) {
        toast('Установите силу тока 0,50 А ползунком реостата'); return;
      }
      if (hasRow('I')) { toast('Измерения уже в журнале — очистите журнал, чтобы повторить.'); return; }
      addRow('I', 'сила тока I', fmt(0.50, 2) + ' А', '±0,02 А');
      addRow('U', 'напряжение U', fmt(2.50, 2) + ' В', '±0,1 В');
      setStatus('Записано: I = 0,50 А (±0,02 А), U = 2,50 В (±0,1 В), t = 5 мин = 300 с. Вычислите A = U·I·t и проверьте себя.');
    }

    function check(value, err) {
      if (!hasRow('I') || !hasRow('U')) {
        return { ok: false, msg: 'Сначала выполните замер: соберите цепь, установите 0,50 А и нажмите «Замер».' };
      }
      const v = parseFloat(String(value).replace(',', '.'));
      const e = parseFloat(String(err).replace(',', '.'));
      if (!isFinite(v)) return { ok: false, msg: 'Введите значение A в джоулях, например 375.' };
      if (Math.abs(v - 375) > 30) return { ok: false, msg: 'Не сходится. Проверьте: A = U · I · t, время 5 мин переведите в секунды.' };
      if (!isFinite(e)) return { ok: false, msg: 'Значение A верное. Теперь введите погрешность ΔA, например 30.' };
      if (Math.abs(e - 30) > 10) return { ok: false, msg: 'Погрешность не та: ΔA ≈ 30 Дж (допустимо 20–40).' };
      return { ok: true, msg: 'Верно! A = (375 ± 30) Дж: A = U · I · t = 2,50 · 0,50 · 300.' };
    }

    const schemeSvg =
      '<svg viewBox="0 0 940 440" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Электрическая схема: источник, ключ, реостат, амперметр, резистор R1 последовательно; вольтметр параллельно резистору">' +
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
        '<g font-family="Old Standard TT, Georgia, serif" font-size="20" fill="#33241a" text-anchor="middle">' +
          '<text x="575" y="156">A</text><text x="850" y="298">V</text><text x="720" y="268" font-family="IBM Plex Mono, Consolas, monospace" font-size="14">R1</text>' +
        '</g>' +
        '<g font-family="IBM Plex Mono, Consolas, monospace" font-size="13" fill="#33241a">' +
          '<text x="140" y="322">источник</text><text x="255" y="204">ключ</text><text x="412" y="204">реостат</text><text x="575" y="204">амперметр</text><text x="690" y="322">резистор R1</text><text x="818" y="358">вольтметр</text>' +
        '</g>' +
      '</svg>';

    const solution =
      '<article class="solution-sheet" id="solution">' +
        '<div class="solution-head"><span class="badge badge--oge">ОГЭ</span><span class="badge badge--num">№ 23966</span><span class="badge badge--topic">Электродинамика</span></div>' +
        '<h3 class="solution-title">Работа электрического тока</h3>' +
        '<p class="solution-lead">Правильная сборка цепи, измерения и полное решение задания ОГЭ №17 № 23966.</p>' +
        '<div class="solution-steps">' +
          '<section class="solution-step"><h4><span>1</span> Правильная сборка цепи</h4>' +
            '<div class="solution-figure">' + schemeSvg + '</div>' +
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
        '<div class="solution-foot"><p class="solution-note">Правильная сборка и расчёт соответствуют заданию № 23966; погрешности приборов взяты из условия (±0,1 В и ±0,02 А).</p><a class="btn" href="#lab" data-goto-lab>↑ К опыту</a></div>' +
      '</article>';

    return {
      aria: 'Электрический щит: источник тока, ключ, реостат, амперметр, вольтметр, резистор R1 и провода',
      steps: [
        'Поставьте на щит источник, ключ, реостат, амперметр, резистор R1 и вольтметр.',
        'Соедините последовательно: источник → ключ → реостат → амперметр → R1 → источник.',
        'Подключите вольтметр параллельно R1.',
        'Замкните ключ, ползунком реостата выставьте 0,50 А и нажмите «Замер».'
      ],
      jempty: 'Нажмите «Замер», когда цепь собрана, ключ замкнут, вольтметр подключён, а амперметр показывает 0,50 А.',
      controlsHTML:
        '<div class="slab-readouts">' +
          '<div class="slab-readout"><span>Амперметр · сила тока I</span><strong id="ro-i">—</strong></div>' +
          '<div class="slab-readout"><span>Вольтметр · напряжение U</span><strong id="ro-u">—</strong></div>' +
        '</div>' +
        '<div class="slab-range">' +
          '<label for="rh">Ползунок реостата: <strong id="rh-val">10,0 Ом</strong></label>' +
          '<input id="rh" type="range" min="0" max="10" step="0.5" value="10" aria-label="Сопротивление реостата">' +
          '<p class="slab-hint" id="rh-hint">…</p>' +
        '</div>',
      selfCheck: { label: 'Ваш ответ A, Дж', placeholder: 'значение', errPlaceholder: 'погрешность' },
      theory: '<p><strong>Закон Ома для участка цепи:</strong> I = U / R. В последовательной цепи ток одинаков на всех участках, а общее сопротивление равно сумме: R = R1 + Rреостата (R1 = 5 Ом, реостат 0–10 Ом).</p><p class="formula formula--block">I = ℰ / (R1 + Rреостата); U = I · R1</p><p>При R = 4 Ом: I = 4,5 / (5 + 4) = 0,50 А, U = 0,50 · 5 = 2,50 В. Вольтметр включают параллельно R1, амперметр — последовательно.</p><p><strong>Работа электрического тока:</strong> A = U·I·t; время t = 5 мин = 300 с.</p><p class="formula formula--block">A = U · I · t</p><p>Погрешности из условия: ΔU = ±0,1 В, ΔI = ±0,02 А. Относительная погрешность ε = ΔU/U + ΔI/I, абсолютная ΔA = ε·A.</p>',
      solution: solution,
      menu: menu,
      toggle: toggle,
      bind: bind,
      draw: draw,
      measure: measure,
      check: check
    };
  }

  /* ── Dispatch ───────────────────────────────────── */

  const MODULES = {
    electric: electricModule,
    density: densityModule,
    archimedes: archimedesModule
  };

  function boot() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (!id) { window.location.replace('index.html'); return; }
    fetch('data/labs.json', { cache: 'no-store' })
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then((data) => {
        const lab = (data.labs || []).find((l) => l.id === id);
        if (!lab) { showError('Опыт с идентификатором «' + id + '» не найден.'); return; }
        if (lab.lab_type === 'friction') { window.location.replace('lab-friction.html'); return; }
        const factory = MODULES[lab.lab_type];
        if (!factory) { showError('Для этого опыта пока нет виртуальной лаборатории.'); return; }
        mountPage(lab, factory());
      })
      .catch((err) => {
        showError((err.message || 'Ошибка загрузки') + '. Если страница открыта из файла (file://), запустите локальный сервер: python3 -m http.server');
      });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
