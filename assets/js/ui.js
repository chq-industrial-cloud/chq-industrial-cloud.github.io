/* 公共 UI 组件与矢量 SVG 图表引擎（纯自绘，无外部 CDN 依赖） */
(function () {
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function statusHTML(st, labelOverride) {
    const map = {
      run: ['ok', '运行中'], ok: ['ok', '正常 / 通过'], done: ['ok', '已完成'], PASS: ['ok', '检验合格'], '已完成': ['ok', '已完成'],
      warn: ['warn', '预警关注'], qc: ['info', '质检中'], '处理中': ['warn', '处理中'], '待接单': ['warn', '待接单'], plan: ['muted', '待排产'],
      down: ['danger', '停机故障'], danger: ['danger', '告警停机'], risk: ['danger', '延期风险'], NG: ['danger', '不合格冻结'],
      info: ['info', '执行中']
    };
    const pair = map[st] || ['muted', st];
    return `<span class="status ${pair[0]}"><i class="dot ${pair[0]}"></i>${esc(labelOverride || pair[1])}</span>`;
  }

  function toast(msg, type) {
    let wrap = document.querySelector('.toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'toast-wrap';
      document.body.appendChild(wrap);
    }
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(() => el.remove(), 320); }, 3200);
  }

  function drawer(title, html, subHtml) {
    let mask = document.getElementById('drawerMask');
    if (!mask) {
      mask = document.createElement('div'); mask.id = 'drawerMask'; mask.className = 'drawer-mask';
      mask.onclick = closeDrawer; document.body.appendChild(mask);
    }
    let d = document.getElementById('appDrawer');
    if (!d) {
      d = document.createElement('div'); d.id = 'appDrawer'; d.className = 'drawer';
      document.body.appendChild(d);
    }
    d.innerHTML = `<div class="drawer-head"><div><div style="font-size:16px;font-weight:650;color:var(--text-strong)">${title}</div>${subHtml ? `<div class="text-muted" style="font-size:12px;margin-top:3px">${subHtml}</div>` : ''}</div><button class="icon-btn" onclick="UI.closeDrawer()" aria-label="关闭">${Icon('close')}</button></div><div class="drawer-body">${html}</div>`;
    requestAnimationFrame(() => { mask.classList.add('open'); d.classList.add('open'); });
  }
  function closeDrawer() {
    const m = document.getElementById('drawerMask'), d = document.getElementById('appDrawer');
    if (m) m.classList.remove('open');
    if (d) d.classList.remove('open');
  }

  function modal(title, html, footHtml, maxW) {
    let m = document.getElementById('appModal');
    if (!m) {
      m = document.createElement('div'); m.id = 'appModal'; m.className = 'modal-mask';
      m.addEventListener('click', e => { if (e.target === m) closeModal(); });
      document.body.appendChild(m);
    }
    m.innerHTML = `<div class="modal" style="${maxW ? 'width:min(' + maxW + 'px,96vw)' : ''}"><div class="modal-head"><div style="font-size:15px;font-weight:650;color:var(--text-strong)">${title}</div><button class="icon-btn" onclick="UI.closeModal()">${Icon('close')}</button></div><div class="modal-body">${html}</div>${footHtml ? `<div class="modal-foot">${footHtml}</div>` : ''}</div>`;
    m.classList.add('open');
  }
  function closeModal() {
    const m = document.getElementById('appModal');
    if (m) m.classList.remove('open');
  }

  /* 折线/面积 SVG 图 */
  function lineChart(points, opts) {
    opts = opts || {};
    const w = opts.w || 560, h = opts.h || 180, pad = { l: 36, r: 16, t: 16, b: 28 };
    const vals = points.map(p => typeof p === 'number' ? p : p.v);
    const labels = points.map((p, i) => typeof p === 'number' ? String(i + 1) : p.l);
    const min = opts.min != null ? opts.min : Math.min(...vals) * 0.92;
    const max = opts.max != null ? opts.max : Math.max(...vals) * 1.06;
    const span = (max - min) || 1;
    const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    const coords = vals.map((v, i) => [pad.l + (vals.length > 1 ? i / (vals.length - 1) : 0) * iw, pad.t + (1 - (v - min) / span) * ih]);
    const pathD = coords.map((c, i) => (i ? 'L' : 'M') + c[0].toFixed(1) + ' ' + c[1].toFixed(1)).join(' ');
    const areaD = pathD + ` L${coords[coords.length - 1][0]} ${pad.t + ih} L${pad.l} ${pad.t + ih} Z`;
    const color = opts.color || '#3b82f6';
    const gid = 'lg' + Math.random().toString(36).slice(2, 7);
    let gridHtml = '';
    for (let k = 0; k <= 3; k++) {
      const gy = pad.t + (k / 3) * ih;
      const gv = (max - (k / 3) * span).toFixed(0);
      gridHtml += `<line x1="${pad.l}" x2="${w - pad.r}" y1="${gy}" y2="${gy}" stroke="currentColor" stroke-opacity=".12" stroke-dasharray="3 3"/><text x="${pad.l - 6}" y="${gy + 3}" text-anchor="end" font-size="9.5" fill="currentColor" opacity=".55">${gv}</text>`;
    }
    const labelHtml = labels.map((l, i) => (i % Math.max(1, Math.floor(labels.length / 6)) === 0) ? `<text x="${coords[i][0]}" y="${h - 8}" text-anchor="middle" font-size="9.5" fill="currentColor" opacity=".55">${esc(l)}</text>` : '').join('');
    const dots = coords.map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="2.6" fill="${color}"/>`).join('');
    return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block">${gridHtml}<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity=".26"/><stop offset="100%" stop-color="${color}" stop-opacity=".01"/></linearGradient></defs><path d="${areaD}" fill="url(#${gid})"/><path d="${pathD}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round"/>${dots}${labelHtml}</svg>`;
  }

  /* 柱状对比图（AI 问数与多指标展示） */
  function barChart(items, color) {
    if (!items || !items.length) return '';
    const w = 520, h = 190, pad = { l: 40, r: 14, t: 18, b: 40 };
    const max = Math.max(...items.map(x => Number(x.value) || 0), 1);
    const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    const bw = Math.min(44, iw / items.length * 0.56);
    let out = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block">`;
    for (let k = 0; k <= 2; k++) {
      const y = pad.t + ih - (k / 2) * ih;
      out += `<line x1="${pad.l}" x2="${w - pad.r}" y1="${y}" y2="${y}" stroke="currentColor" stroke-opacity=".14"/><text x="${pad.l - 6}" y="${y + 3}" text-anchor="end" font-size="10" fill="currentColor" opacity=".6">${(max * k / 2).toFixed(0)}</text>`;
    }
    items.forEach((it, i) => {
      const cx = pad.l + (i + 0.5) * (iw / items.length);
      const bh = Math.max(3, (Number(it.value) / max) * ih);
      out += `<rect x="${cx - bw / 2}" y="${pad.t + ih - bh}" width="${bw}" height="${bh}" rx="4" fill="${color || '#3b82f6'}"/>`;
      out += `<text x="${cx}" y="${pad.t + ih - bh - 5}" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">${it.value}${esc(it.unit || '')}</text>`;
      out += `<text x="${cx}" y="${h - 12}" text-anchor="middle" font-size="10" fill="currentColor" opacity=".68">${esc(String(it.label).slice(0, 7))}</text>`;
    });
    return out + '</svg>';
  }

  /* SPC 质量过程控制图 */
  function spcChart(values, mean, ucl, lcl) {
    const w = 600, h = 220, pad = { l: 44, r: 20, t: 20, b: 28 };
    const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    const max = ucl * 1.012, min = lcl * 0.988;
    const yOf = v => pad.t + (1 - (v - min) / (max - min)) * ih;
    const xOf = i => pad.l + (i / (values.length - 1)) * iw;
    const pts = values.map((v, i) => `${i ? 'L' : 'M'}${xOf(i).toFixed(1)} ${yOf(v).toFixed(1)}`).join(' ');
    return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block">
      <rect x="${pad.l}" y="${yOf(ucl)}" width="${iw}" height="${yOf(lcl) - yOf(ucl)}" fill="rgba(22,163,74,.06)"/>
      <line x1="${pad.l}" x2="${w - pad.r}" y1="${yOf(ucl)}" y2="${yOf(ucl)}" stroke="#dc2626" stroke-width="1.4" stroke-dasharray="5 3"/>
      <line x1="${pad.l}" x2="${w - pad.r}" y1="${yOf(lcl)}" y2="${yOf(lcl)}" stroke="#dc2626" stroke-width="1.4" stroke-dasharray="5 3"/>
      <line x1="${pad.l}" x2="${w - pad.r}" y1="${yOf(mean)}" y2="${yOf(mean)}" stroke="#16a34a" stroke-width="1.4"/>
      <text x="${w - pad.r}" y="${yOf(ucl) - 4}" text-anchor="end" font-size="10" fill="#dc2626">UCL ${ucl.toFixed(3)}</text>
      <text x="${w - pad.r}" y="${yOf(mean) - 4}" text-anchor="end" font-size="10" fill="#16a34a">CL ${mean.toFixed(3)}</text>
      <text x="${w - pad.r}" y="${yOf(lcl) + 12}" text-anchor="end" font-size="10" fill="#dc2626">LCL ${lcl.toFixed(3)}</text>
      <path d="${pts}" fill="none" stroke="#2563eb" stroke-width="2"/>
      ${values.map((v, i) => `<circle cx="${xOf(i)}" cy="${yOf(v)}" r="3.3" fill="${(v > ucl || v < lcl) ? '#dc2626' : '#2563eb'}"><title>样本 #${i + 1}: ${v}</title></circle>`).join('')}
    </svg>`;
  }

  window.UI = { esc, statusHTML, toast, drawer, closeDrawer, modal, closeModal, lineChart, barChart, spcChart };
})();
