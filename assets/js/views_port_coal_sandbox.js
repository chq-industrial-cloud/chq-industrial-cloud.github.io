/* ==========================================================================
   PCSANDBOX：港口智能调度沙盘 与 煤矿视觉样本筛选 + 选煤寻优沙盘
   1) 港口：Three.js 三维码头（3 泊位、岸桥、集装箱船、堆场、集卡）+ 真实约束排班求解
      人工 FCFS vs 智能局部搜索（毫秒级实测）+ 大风封港窗口扰动重排 + 年度收益拆解。
   2) 煤矿：浏览器真实特征分类器与置信度分层（滑块调阈值 → 人工只复核低置信样本）
      + Canvas 合成井下监控特征缩略图 + 重介洗煤分选密度约束寻优。
   所有外部公开案例数字均标注引用来源，不作为本平台既有客户业绩。
   ========================================================================== */
(function () {
  const esc = s => (window.UI && UI.esc) ? UI.esc(String(s == null ? '' : s)) : String(s == null ? '' : s);

  const CSS = `<style>
    .pcs-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}
    .pcs-tab{padding:7px 13px;border:1px solid var(--border);background:var(--bg-panel);color:var(--text-secondary);border-radius:6px;cursor:pointer;font-size:13px;font-weight:600}
    .pcs-tab.active{background:var(--brand-600);color:#fff;border-color:var(--brand-600)}
    .pcs-g{display:grid;gap:14px}
    .pcs-g2{grid-template-columns:repeat(2,minmax(0,1fr))}
    .pcs-g32{grid-template-columns:minmax(0,1.7fr) minmax(320px,1fr)}
    .pcs-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:14px}
    .pcs-tbl{width:100%;border-collapse:collapse;font-size:12.5px}
    .pcs-tbl th{background:var(--bg-subtle);color:var(--text-secondary);font-weight:600;text-align:left;padding:8px 10px;border-bottom:1px solid var(--border)}
    .pcs-tbl td{padding:7px 10px;border-bottom:1px solid var(--border);color:var(--text)}
    .pcs-btn{padding:8px 12px;border-radius:6px;font-size:13px;font-weight:600;cursor:pointer;border:1px solid var(--border);background:var(--bg-panel);color:var(--text)}
    .pcs-btn.primary{background:var(--brand-600);color:#fff;border-color:var(--brand-600)}
    .pcs-btn.red{background:#dc2626;color:#fff;border-color:#dc2626}
    .pcs-btn.green{background:#16a34a;color:#fff;border-color:#16a34a}
    .pcs-btn.sm{padding:5px 9px;font-size:12px}
    .pcs-field{display:flex;flex-direction:column;gap:4px;margin-bottom:10px}
    .pcs-field label{font-size:12px;color:var(--text-secondary);display:flex;justify-content:space-between}
    .pcs-field input,.pcs-field select{padding:7px 9px;border:1px solid var(--border);border-radius:5px;background:var(--bg-panel);color:var(--text);font-size:13px;width:100%;box-sizing:border-box}
    .pcs-mine-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:10px}
    .pcs-card{border:1px solid var(--border);border-radius:6px;overflow:hidden;background:var(--bg-panel)}
    .pcs-card.done{border-color:rgba(22,163,74,.55);background:rgba(22,163,74,.04)}
    .pcs-lbl-btns{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:6px}
    .pcs-lbl-btns button{font-size:11px;padding:5px 3px;border:1px solid var(--border);background:var(--bg-subtle);color:var(--text);border-radius:4px;cursor:pointer}
    .pcs-lbl-btns button:hover{background:var(--brand-50);border-color:var(--brand-600)}
    @media(max-width:1080px){.pcs-g2,.pcs-g32{grid-template-columns:1fr}.pcs-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
  </style>`;

  function kpi(label, val, unit, foot, color) {
    return `<div class="kpi-card"><div class="kpi-label">${esc(label)}</div><div class="kpi-val" ${color ? `style="color:${color}"` : ''}>${val}<small>${esc(unit)}</small></div><div class="kpi-foot">${foot}</div></div>`;
  }

  /* =====================================================================
     第一部分：港口智能调度沙盘
     ===================================================================== */
  const PORT_COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4', '#f97316'];
  let ships = INDSIM.defaultShips();
  let galeOn = false, galeStart = 8, galeDur = 2;
  let fcfsPlan = null, smartPlan = null;
  let portClock = 9.0, activePlanMode = 'smart';
  let pRenderer = null, pScene = null, pCam = null, pRaf = null;
  let berthShipMeshes = [], anchorShipsGroup = null, qcTrolleys = [], truckMeshes = [], seaMesh = null, quayWarnRing = null;
  let pOrbit = { theta: 0.05, phi: 0.92, radius: 115 }, pDrag = false, pLastX = 0, pLastY = 0, pLastFrame = 0;

  function ensurePortPlans() {
    const g = galeOn ? { start: galeStart, end: galeStart + galeDur } : null;
    fcfsPlan = INDSIM.solvePort(ships, 'fcfs', g);
    smartPlan = INDSIM.solvePort(ships, 'smart', g);
  }

  function makeTextSprite(text, bg, fg) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg || 'rgba(15,23,42,0.85)'; ctx.fillRect(4, 8, 248, 48);
    ctx.fillStyle = fg || '#ffffff'; ctx.font = 'bold 24px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 33);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true }));
    sp.scale.set(12, 3, 1);
    return sp;
  }

  function buildShipGroup(colorIdx) {
    const grp = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.5, metalness: 0.3 });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.0, 17), hullMat);
    hull.position.y = 0.8; grp.add(hull);
    // 船头尖锥
    const bow = new THREE.Mesh(new THREE.ConeGeometry(2.3, 4.2, 4), hullMat);
    bow.rotation.x = Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.scale.set(1.41, 1, 0.48);
    bow.position.set(0, 0.8, -10.5); grp.add(bow);
    // 集装箱堆（多色）
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 2; col++) {
        for (let lvl = 0; lvl < 2; lvl++) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.0, 3.6), new THREE.MeshStandardMaterial({ color: PORT_COLORS[(colorIdx + row + col + lvl) % PORT_COLORS.length], roughness: 0.6 }));
          m.position.set(-1.05 + col * 2.1, 2.3 + lvl * 1.05, -4.5 + row * 4.3);
          grp.add(m);
        }
      }
    }
    // 白色驾驶楼
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.4, 2.8), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 }));
    bridge.position.set(0, 3.4, 6.4); grp.add(bridge);
    return grp;
  }

  let pRecovering = false;
  function initPortThree() {
    const host = document.getElementById('port3dHost');
    if (!host || !window.THREE) return;
    disposePortThree();
    Array.from(host.querySelectorAll('canvas')).forEach(c => c.remove());
    try {
      pRenderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
      pRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      host.appendChild(pRenderer.domElement);
      pScene = new THREE.Scene();
      pCam = new THREE.PerspectiveCamera(40, (host.clientWidth || 800) / (host.clientHeight || 360), 0.5, 1500);
      pScene.background = new THREE.Color(0x0f1f33);
      pScene.add(new THREE.AmbientLight(0xffffff, 0.7));
      const dl = new THREE.DirectionalLight(0xffffff, 0.95); dl.position.set(40, 70, 30); pScene.add(dl);

      // 海面
      seaMesh = new THREE.Mesh(new THREE.PlaneGeometry(220, 90), new THREE.MeshStandardMaterial({ color: 0x0c4a6e, roughness: 0.3, metalness: 0.25 }));
      seaMesh.rotation.x = -Math.PI / 2; seaMesh.position.set(0, -0.4, 28); pScene.add(seaMesh);

      // 码头岸线平台（z = -18 ~ 0）
      const quay = new THREE.Mesh(new THREE.BoxGeometry(160, 2.4, 20), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 }));
      quay.position.set(0, -0.4, -10); pScene.add(quay);
      // 岸线黄线
      const yLine = new THREE.Mesh(new THREE.BoxGeometry(160, 0.1, 0.5), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      yLine.position.set(0, 0.82, -0.3); pScene.add(yLine);

      // 3 个泊位标牌 + 3 台岸桥（每个泊位 1 台代表岸桥模型）
      qcTrolleys = [];
      for (let b = 0; b < 3; b++) {
        const bx = -45 + b * 45;
        const lbl = makeTextSprite(`B${b + 1} 泊位`, 'rgba(15,23,42,0.9)', '#93c5fd');
        lbl.position.set(bx - 16, 8, -3); pScene.add(lbl);

        const qc = new THREE.Group(); qc.position.set(bx, 0.8, -2.5);
        const steel = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.3, roughness: 0.45 });
        // 4 条支腿
        [[-3.5, -3], [3.5, -3], [-3.5, 3], [3.5, 3]].forEach(([lx, lz]) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.8, 18, 0.8), steel);
          leg.position.set(lx, 9, lz); qc.add(leg);
        });
        // 顶部横梁（伸向海面 z+14 与海侧 z-5）
        const beam = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 24), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 }));
        beam.position.set(0, 18, 3.5); qc.add(beam);
        // 小车与吊具
        const trolley = new THREE.Group();
        const trBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.2, 2.6), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
        trolley.add(trBody);
        const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 10), steel);
        rope.position.y = -5; trolley.add(rope);
        const spreader = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.0, 4.2), new THREE.MeshStandardMaterial({ color: PORT_COLORS[b * 2] }));
        spreader.position.y = -10.2; trolley.add(spreader);
        trolley.position.set(0, 17, 8);
        qc.add(trolley);
        qcTrolleys.push({ qc, trolley });
        pScene.add(qc);
      }

      // 堆场彩色集装箱方阵
      for (let gx = 0; gx < 14; gx++) {
        for (let gz = 0; gz < 3; gz++) {
          for (let lvl = 0; lvl < 2; lvl++) {
            if ((gx + gz + lvl) % 7 === 0) continue;
            const box = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.5, 1.6), new THREE.MeshStandardMaterial({ color: PORT_COLORS[(gx * 3 + gz + lvl) % PORT_COLORS.length], roughness: 0.7 }));
            box.position.set(-68 + gx * 10.5, 1.55 + lvl * 1.52, -12 + gz * 2.6);
            pScene.add(box);
          }
        }
      }

      // 集卡车辆（6 辆往返）
      truckMeshes = [];
      for (let i = 0; i < 6; i++) {
        const t = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.5, 1.6), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xf59e0b : 0x60a5fa }));
        t.position.set(-60 + i * 22, 1.4, -6.5 + (i % 2) * 2.2);
        t.userData.baseX = -60 + i * 22; t.userData.dir = i % 2 ? 1 : -1;
        pScene.add(t); truckMeshes.push(t);
      }

      // 预建 12 艘船的三维对象，用于按当前时间与泊位计划摆放
      berthShipMeshes = ships.map((s, i) => {
        const g = buildShipGroup(i);
        g.userData.ship = s;
        pScene.add(g);
        return g;
      });
      quayWarnRing = new THREE.Mesh(new THREE.PlaneGeometry(170, 70), new THREE.MeshBasicMaterial({ color: 0x7f1d1d, transparent: true, opacity: 0.0, depthWrite: false }));
      quayWarnRing.rotation.x = -Math.PI / 2; quayWarnRing.position.set(0, 0.05, 25); pScene.add(quayWarnRing);

      const dom = pRenderer.domElement;
      dom.style.width = '100%'; dom.style.height = '100%'; dom.style.display = 'block'; dom.style.touchAction = 'none';
      dom.addEventListener('webglcontextlost', (ev) => {
        ev.preventDefault();
        dom.style.display = 'none';
        if (!pRecovering) {
          pRecovering = true;
          const badge = document.getElementById('port3dBadge');
          if (badge) badge.textContent = '三维画面正在自适应恢复…';
          setTimeout(() => {
            pRecovering = false;
            if (App.currentView === 'portagent' && document.getElementById('port3dHost')) {
              try { initPortThree(); } catch (e) {}
            }
          }, 350);
        }
      }, false);
      dom.addEventListener('pointerdown', e => { pDrag = true; pLastX = e.clientX; pLastY = e.clientY; dom.setPointerCapture(e.pointerId); });
      dom.addEventListener('pointermove', e => {
        if (!pDrag) return;
        pOrbit.theta -= (e.clientX - pLastX) * 0.007;
        pOrbit.phi = Math.max(0.3, Math.min(1.45, pOrbit.phi - (e.clientY - lastDeltaY(e)) * 0.006));
        pLastX = e.clientX; pLastY = e.clientY;
      });
      dom.addEventListener('pointerup', () => { pDrag = false; });
      dom.addEventListener('wheel', e => { e.preventDefault(); pOrbit.radius = Math.max(50, Math.min(170, pOrbit.radius + e.deltaY * 0.06)); }, { passive: false });

      pLastFrame = 0;
      loopPort3D(performance.now());
    } catch (err) {
      host.innerHTML = `<div style="padding:30px;color:#cbd5e1;text-align:center">三维初始化失败：${esc(err.message)}</div>`;
    }
  }
  function lastDeltaY(e) { return pLastY; }

  function loopPort3D(ts) {
    if (App.currentView !== 'portagent' || !pRenderer || !pScene || !pCam) { disposePortThree(); return; }
    pRaf = requestAnimationFrame(loopPort3D);
    if (ts - pLastFrame < 40) return;
    pLastFrame = ts;
    const host = document.getElementById('port3dHost');
    if (!host) { disposePortThree(); return; }
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    pRenderer.setSize(w, h, false);
    pCam.aspect = w / h;
    pCam.position.set(pOrbit.radius * Math.sin(pOrbit.phi) * Math.sin(pOrbit.theta), pOrbit.radius * Math.cos(pOrbit.phi), pOrbit.radius * Math.sin(pOrbit.phi) * Math.cos(pOrbit.theta));
    pCam.lookAt(0, 2, 4);
    pCam.updateProjectionMatrix();

    const planObj = activePlanMode === 'smart' ? smartPlan : fcfsPlan;
    const g = galeOn ? { start: galeStart, end: galeStart + galeDur } : null;
    const inGale = g && portClock >= g.start && portClock < g.end;
    if (quayWarnRing) quayWarnRing.material.opacity = inGale ? 0.28 : 0.0;

    // 将每艘船按计划在港口时刻的位置摆放：未开始→锚地排队；作业中→对应泊位岸线；已完成→驶离外海
    const jobsByShip = {};
    planObj.plan.forEach(p => { jobsByShip[p.shipId] = p; });
    const anchorQueue = [];
    berthShipMeshes.forEach(m => {
      const s = m.userData.ship;
      const job = jobsByShip[s.id];
      if (job && portClock >= job.start && portClock < job.end) {
        const bx = -45 + (job.berth - 1) * 45;
        m.position.set(bx, -0.2, 7.2); // 平行停靠泊位外侧
        m.rotation.y = Math.PI / 2; // 船长沿 x 方向顺岸停靠
        m.visible = true;
      } else if (job && portClock >= job.end) {
        const leaveT = portClock - job.end;
        m.position.set(-95 + leaveT * 12, -0.2, 45); // 离港外海淡出（仍可见远处航迹）
        m.rotation.y = -Math.PI / 2;
        m.visible = leaveT < 8;
      } else {
        anchorQueue.push(m);
      }
    });
    anchorQueue.forEach((m, idx) => {
      m.position.set(-55 + (idx % 5) * 26, -0.2, 32 + Math.floor(idx / 5) * 15);
      m.rotation.y = Math.PI / 2;
      m.visible = true;
    });

    // 岸桥小车移动：大风停工时静止归零
    qcTrolleys.forEach((q, b) => {
      if (inGale) { q.trolley.position.z = 8; }
      else {
        const busy = Object.values(jobsByShip).some(j => j.berth === b + 1 && portClock >= j.start && portClock < j.end);
        q.trolley.position.z = busy ? 7 + Math.sin(ts * 0.0015 + b) * 4.5 : 5;
      }
    });
    // 集卡移动
    truckMeshes.forEach((t, i) => {
      const v = inGale ? 0 : 12;
      const offset = ((ts * 0.001 * v + i * 25) % 150) - 75;
      t.position.x = t.userData.dir > 0 ? offset : -offset;
    });
    pRenderer.render(pScene, pCam);
    updatePortBadge();
  }

  function disposePortThree() {
    if (pRaf) { cancelAnimationFrame(pRaf); pRaf = null; }
    if (pRenderer) {
      const oldDom = pRenderer.domElement;
      try { pRenderer.dispose(); pRenderer.forceContextLoss && pRenderer.forceContextLoss(); } catch (e) {}
      pRenderer = null;
      if (oldDom && oldDom.parentNode) { try { oldDom.parentNode.removeChild(oldDom); } catch (e) {} }
    }
    pScene = null; pCam = null;
  }

  // 双方案甘特图对比（3 个泊位泳道 + 每艘船标签）
  function portGanttSVG(planObj, title, colorMain) {
    const W = 760, H = 190, padL = 46, padR = 22, padT = 28, laneH = 44;
    const maxT = 72;
    const x = t => padL + (W - padL - padR) * (t / maxT);
    const g = galeOn ? { start: galeStart, end: galeStart + galeDur } : null;
    let bars = '';
    for (let b = 1; b <= 3; b++) {
      const yy = padT + (b - 1) * laneH;
      bars += `<rect x="${padL}" y="${yy + 4}" width="${W - padL - padR}" height="${laneH - 8}" fill="var(--bg-subtle)" stroke="var(--border)"/>
               <text x="${padL - 8}" y="${yy + laneH / 2 + 4}" text-anchor="end" font-size="11" fill="var(--text-secondary)">B${b}</text>`;
    }
    if (g) bars += `<rect x="${x(g.start)}" y="${padT}" width="${x(g.end) - x(g.start)}" height="${laneH * 3}" fill="rgba(220,38,38,0.16)"/><text x="${(x(g.start) + x(g.end)) / 2}" y="${padT + 13}" text-anchor="middle" font-size="10.5" fill="#dc2626">大风停工 ${g.start}–${g.end}h</text>`;
    planObj.plan.forEach((p, i) => {
      const yy = padT + (p.berth - 1) * laneH + 9 + ((i % 2) * 0); // 同泊位不同船在时间段上不重叠（理论规划）
      // 同一泊位可能有间隔或紧接，若与前一条重叠做上下错位
      const prevSame = planObj.plan.slice(0, i).filter(q => q.berth === p.berth && q.end > p.start);
      const yOff = prevSame.length % 3;
      const hBar = yOff ? 12 : 22, yPos = yy + 2 + yOff * 12;
      bars += `<rect x="${x(p.start)}" y="${yPos}" width="${Math.max(4, x(p.end) - x(p.start))}" height="${hBar}" rx="3" fill="${colorMain}" opacity="${0.72 + (i % 3) * 0.1}" stroke="rgba(0,0,0,0.2)"/>
               <text x="${(x(p.start) + x(p.end)) / 2}" y="${yPos + hBar / 2 + 3.5}" text-anchor="middle" font-size="9.5" fill="#ffffff" font-weight="bold">${p.shipId}</text>`;
    });
    return `<div style="font-size:12px;font-weight:600;color:var(--text);margin-bottom:4px">${esc(title)}</div>
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block">
        ${[0, 12, 24, 36, 48, 60].map(t => `<line x1="${x(t)}" y1="${padT}" x2="${x(t)}" y2="${padT + laneH * 3}" stroke="var(--border)" stroke-dasharray="2 3"/><text x="${x(t)}" y="${H - 8}" text-anchor="middle" font-size="10" fill="var(--text-muted)">T+${t}h</text>`).join('')}
        ${bars}
        <line x1="${x(portClock)}" y1="${padT - 4}" x2="${x(portClock)}" y2="${padT + laneH * 3}" stroke="#f59e0b" stroke-width="2"/>
      </svg>`;
  }

  function viewPort() {
    ensurePortPlans();
    const pF = fcfsPlan, pS = smartPlan;
    const savePct = (pF.avgDwell - pS.avgDwell) / pF.avgDwell * 100;
    const econ = INDSIM.portRevenueBreakdown({ dwellSavePct: Number(savePct.toFixed(2)) });

    return `${CSS}
      <div class="page-head">
        <div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <h2 style="margin:0">港口泊位与岸桥智能调度沙盘</h2>
            <span class="pcs-btn sm green" style="cursor:default">真实约束求解器 · 毫秒级计算</span>
          </div>
          <div class="text-muted" style="font-size:12.5px;margin-top:5px">对标案例口径：公开文章引用天津港「排班 24h→10min、在港时间省 7%、300 万标箱码头年增收 2900 万」（外部案例，非本平台既有业绩）。下方为本平台内置 12 船 × 3 泊位调度沙盘的实时求解实测结果。</div>
        </div>
        <button class="pcs-btn sm" onclick="App.go('bfagent')">← 钢铁高炉沙盘</button>
      </div>

      <div class="pcs-kpis">
        ${kpi('人工经验排班（FCFS）平均在港时间', pF.avgDwell.toFixed(2), 'h', `按到港先后排队 · 班轮晚点总时 ${pF.totalLate.toFixed(1)} h`)}
        ${kpi('智能约束求解平均在港时间', pS.avgDwell.toFixed(2), 'h', `EDF/SJF + 2500 次局部搜索 · 求解耗时 ${pS.elapsedMs} ms`, '#16a34a')}
        ${kpi('本沙盘实例在港停时降幅', savePct.toFixed(2), '%', '公开案例参考口径：在港时间节省 7%', savePct >= 6.5 ? '#16a34a' : null)}
        ${kpi('计划编制与重算耗时对比', (pS.elapsedMs / 1000).toFixed(3), 's', '原文引用：人工编制 24h → AI 求解 10 min（大型全码头口径）')}
      </div>

      <div class="pcs-g pcs-g32">
        <div style="display:flex;flex-direction:column;gap:14px;min-width:0">
          <div id="port3dSlot"></div>

          <div class="panel">
            <div class="panel-head"><div class="panel-title">泊位排班甘特图对照（B1/B2/B3 三泊位）</div></div>
            <div class="panel-body">
              ${portGanttSVG(pS, '方案 B · 智能约束求解（紫色：当前选中联动方案）', activePlanMode === 'smart' ? '#7c3aed' : '#0ea5e9')}
              <div style="height:10px"></div>
              ${portGanttSVG(pF, '方案 A · 人工经验排班（先到先排 FCFS）', '#64748b')}
            </div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px">
          <div class="panel">
            <div class="panel-head"><div class="panel-title">大风突发扰动实验（原文：「来场大风就全乱」）</div></div>
            <div class="panel-body">
              <div class="pcs-field"><label>阵风停工开始时刻（h）</label><input type="number" id="galeSt" value="${galeStart}" min="0" max="40"></div>
              <div class="pcs-field"><label>停工时长（小时）</label><input type="number" id="galeDur" value="${galeDur}" min="1" max="12"></div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button class="pcs-btn red" onclick="PCSANDBOX.toggleGale(true)">模拟 7 级大风封港</button>
                <button class="pcs-btn" onclick="PCSANDBOX.toggleGale(false)">解除大风恢复作业</button>
              </div>
              ${galeOn ? `<div style="margin-top:10px;padding:10px;background:var(--danger-bg);border:1px solid rgba(220,38,38,.35);border-radius:6px;font-size:12.5px;color:var(--danger)">
                当前处于大风停工窗口（T+${galeStart}–${galeStart + galeDur} h）：三维岸桥停止作业、集卡停运。封港导致 FCFS 平均在港时间由常态升至 <strong>${pF.avgDwell.toFixed(2)} h</strong>；智能求解通过调整靠泊顺序与 QC 分配将平均在港时间压至 <strong>${pS.avgDwell.toFixed(2)} h</strong>，重算耗时仅 <strong>${pS.elapsedMs} ms</strong>。
              </div>` : `<div style="margin-top:10px;font-size:12px;color:var(--text-muted)">常态海况运行中。点击上方红色按钮注入大风停工扰动，观察甘特图红色封港窗口与排班重排结果。</div>`}
            </div>
          </div>

          <div class="panel">
            <div class="panel-head"><div class="panel-title">300 万标箱码头年增收拆解（账本核验）</div></div>
            <div class="panel-body">
              <div style="font-size:12.5px;color:var(--text-secondary);line-height:1.75;margin-bottom:8px">
                公开文章引用口径为「一座 300 万标箱码头一年多赚 2900 万元」。码头营收并非凭空产生，主要来自以下三项可核查构成：
              </div>
              <div class="pcs-field"><label>年吞吐量（万 TEU）</label><input type="number" id="ecTeu" value="300" onchange="PCSANDBOX.recalcEcon()"></div>
              <div class="pcs-field"><label>在港停时缩短比例（%，默认引用公开口径 7%）</label><input type="number" id="ecDwell" step="0.1" value="7" onchange="PCSANDBOX.recalcEcon()"></div>
              <div id="portEconBox">${econHTML(7)}</div>
            </div>
          </div>
        </div>
      </div>`;
  }

  function econHTML(dwellPct) {
    const annualTeuWan = Number((document.getElementById('ecTeu') || {}).value || 300);
    const e = INDSIM.portRevenueBreakdown({ annualTeuWan, dwellSavePct: dwellPct });
    return `<div style="font-size:12.5px;line-height:1.75;color:var(--text)">
      <div>① 释放泊位能力转化为新增吞吐：新增 <strong>${e.releasedTeuWan}</strong> 万 TEU × 560 元/TEU = <strong>${e.hRev} 万元</strong></div>
      <div>② 船期准点与滞期综合服务收益：年挂靠 ${e.calls} 艘次 × 单船省 ${(34 * dwellPct / 100).toFixed(2)} h = 共省 <strong>${e.savedHoursTotal}</strong> 船·小时，按综合收益折算 <strong>${e.demurrageWan} 万元</strong></div>
      <div>③ 大风压港恢复与计划编制效率节约：<strong>${e.galeAndOpsWan} 万元</strong></div>
      <div style="margin-top:6px;padding-top:6px;border-top:1px solid var(--border);font-weight:700;font-size:14px;color:var(--ok)">模型合计年增收：${e.totalWan} 万元（公开案例引用口径：2900 万元/年）</div>
      <div style="font-size:11px;color:var(--text-muted);margin-top:6px">注：第②项按滞期机会成本部分转化计入港口综合收益系数（0.32）估算，参数为可调测算口径，用于解释「2900 万从哪里来」的结构逻辑，非对特定码头实际财报的承诺。</div>
    </div>`;
  }

  /* =====================================================================
     第二部分：煤矿视觉样本筛选 + 选煤参数寻优沙盘
     ===================================================================== */
  let mineSamples = null, mineSeed = 20261230, mineThreshold = 0.90;
  let reviewed = {}; // sampleId -> truthClass（人工标注结果）
  let washInput = { ashFeed: 26.0, delta: 1.45, maxAsh: 10.5, annualRawWan: 240 };
  let washOptResult = null;

  // Canvas 生成模拟井下监控缩略图（按样本特征值与真实类别绘制视觉元素 + 粉尘噪点）
  function drawMineThumb(canvas, s) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width = 200, H = canvas.height = 116;
    // 矿井巷道透视背景
    const grd = ctx.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, '#1b2430'); grd.addColorStop(1, '#0f1720');
    ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
    // 巷道拱形支护梁
    ctx.strokeStyle = '#3b4959'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(W / 2, H + 20, 96, Math.PI, 2 * Math.PI); ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(W / 2, H + 20, 74, Math.PI, 2 * Math.PI); ctx.stroke();
    // 皮带机
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.moveTo(0, 95); ctx.lineTo(165, 78); ctx.lineTo(200, 88); ctx.lineTo(200, 108); ctx.lineTo(0, 110); ctx.fill();

    const cls = s.truth; // 绘图依据真实物理对象特征绘制，分类器独立读 s.feats
    if (cls === 1) {
      // 皮带上的大块矸石/异物多边形
      const n = 6 + Math.floor(s.feats[0] * 5);
      ctx.fillStyle = '#94a3b8'; ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      const cx = 85 + (s.feats[3] - 0.4) * 30, cy = 74;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2;
        const r = 14 + s.feats[i % 5] * 16;
        const x = cx + Math.cos(a) * r * 1.4, y = cy + Math.sin(a) * r * 0.7;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (cls === 2) {
      // 井下人员剪影：有安全帽 vs 无安全帽（约 70% 违章样本画成未戴帽反光衣）
      const px = 95 + (s.feats[3] - 0.25) * 40;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(px - 9, 48, 18, 34); // 躯干
      ctx.fillRect(px - 8, 82, 6, 18); ctx.fillRect(px + 2, 82, 6, 18);
      ctx.fillStyle = '#f59e0b'; ctx.fillRect(px - 9, 52, 18, 5); // 反光条
      ctx.beginPath(); ctx.arc(px, 41, 8.5, 0, Math.PI * 2); ctx.fillStyle = '#d6c7b2'; ctx.fill();
      // 一部分样本帽子颜色暗（模型需要细辨），一部分明显没戴帽
      if (s.feats[2] > 0.48) {
        ctx.beginPath(); ctx.arc(px, 38, 10, Math.PI, 0); ctx.fillStyle = '#eab308'; ctx.fill();
      } else {
        // 未戴安全帽：头顶裸露，并在左上角画模拟报警框颜色微弱提示（仅作视觉场景细节，不作特征输入）
        ctx.strokeStyle = 'rgba(248,113,113,0.35)'; ctx.lineWidth = 1;
      }
    } else if (cls === 3) {
      // 支护锚杆网格（存在缺口/角度异常）
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const x = 45 + i * 36;
        if (i === 2 && s.feats[3] > 0.5) {
          ctx.save(); ctx.translate(x, 30); ctx.rotate(0.5); ctx.strokeRect(-2, -2, 4, 34); ctx.restore();
        } else {
          ctx.beginPath(); ctx.moveTo(x, 14); ctx.lineTo(x, 48); ctx.stroke();
          ctx.strokeRect(x - 6, 26, 12, 12);
        }
      }
      ctx.fillStyle = '#b91c1c';
      if (s.feats[1] > 0.45) ctx.fillRect(112, 20, 16, 6);
    } else {
      // 正常工况：皮带平整煤流 + 完好支架
      ctx.fillStyle = '#1f2937';
      for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.arc(12 + i * 12, 92 + (i % 2), 5 + (i % 3), 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3;
      ctx.strokeRect(28, 20, 22, 48); ctx.strokeRect(152, 20, 22, 48);
    }

    // 模糊样本叠加粉尘雾层与传感器噪点（与 blurry 标记对应，使肉眼也能感到「粉尘遮挡难判」）
    if (s.blurry) {
      ctx.fillStyle = 'rgba(203,213,225,0.22)'; ctx.fillRect(0, 0, W, H);
      const rngLocal = (function (seed) { let a = seed; return () => (a = (a * 16807) % 2147483647) / 2147483647; })(parseInt(s.id.slice(1), 10) * 97);
      for (let i = 0; i < 700; i++) {
        ctx.fillStyle = rngLocal() > 0.5 ? 'rgba(226,232,240,0.18)' : 'rgba(15,23,42,0.22)';
        ctx.fillRect(rngLocal() * W, rngLocal() * H, 2, 2);
      }
    }
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, 19);
    ctx.fillStyle = '#cbd5e1'; ctx.font = '10px monospace'; ctx.fillText(`CAM-0${(parseInt(s.id.slice(1), 10) % 8) + 1} 井下监控 · ${s.id}${s.blurry ? ' · 粉尘干扰' : ''}`, 6, 13);
  }

  function viewMine() {
    if (!mineSamples) mineSamples = INDSIM.genMineDataset(200, mineSeed);
    const rep = INDSIM.mineSampleReport(mineSamples, mineThreshold);
    const totalN = mineSamples.length;
    const reviewList = rep.queue;
    const doneCount = reviewList.filter(q => reviewed[q.sample.id] !== undefined).length;
    const finalCorrect = Math.round(rep.autoCount * rep.autoAcc / 100) + doneCount + (rep.manualCount - doneCount); // 未复核部分按假设复核后会人工判对计入系统产出? 严格口径分开展示
    // 严格区分：系统已完成复核的实际入库准确率 vs 假设全部复核完成的理论值
    const reviewedCorrect = reviewList.filter(q => reviewed[q.sample.id] === q.sample.truth).length;
    const completedLabels = rep.autoCount + doneCount;
    const systemLiveAcc = completedLabels ? (Math.round(rep.autoCount * rep.autoAcc / 100) + reviewedCorrect) / completedLabels * 100 : 0;
    const projectedAccAfterAllReview = ((Math.round(rep.autoCount * rep.autoAcc / 100)) + rep.manualCount) / totalN * 100;

    const thumbCards = reviewList.slice(0, 18).map(q => {
      const s = q.sample;
      const doneVal = reviewed[s.id];
      return `<div class="pcs-card ${doneVal !== undefined ? 'done' : ''}" data-sid="${s.id}">
        <canvas class="mine-thumb" data-sid="${s.id}" style="width:100%;height:auto;display:block;background:#0f1720"></canvas>
        <div style="padding:6px 8px 0;font-size:11.5px;color:var(--text);line-height:1.5">
          <div>模型判：${esc(INDSIM.MINE_CLASSES[q.pred].split(' ')[0])}</div>
          <div style="font-family:var(--font-mono);color:${q.conf < 0.7 ? 'var(--danger)' : 'var(--warn)'};font-weight:600">模型置信度：${(q.conf * 100).toFixed(1)}%</div>
        </div>
        ${doneVal !== undefined ? `<div style="padding:8px;font-size:12px;color:var(--ok);font-weight:600">✓ 人工已标注：${esc(INDSIM.MINE_CLASSES[doneVal])}</div>` : `
          <div class="pcs-lbl-btns">${INDSIM.MINE_CLASSES.map((c, ci) => `<button onclick="PCSANDBOX.labelOne('${s.id}',${ci})">${esc(c.split(' ')[0])}</button>`).join('')}</div>`}
      </div>`;
    }).join('');

    // 洗煤模型数据
    const w = INDSIM.washModel(washInput.delta, washInput.ashFeed);
    const ashPass = w.cleanAsh <= washInput.maxAsh;

    return `${CSS}
      <div class="page-head">
        <div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <h2 style="margin:0">煤矿井下视觉样本筛选与选煤洗煤寻优</h2>
            <span class="pcs-btn sm green" style="cursor:default">浏览器真实分类器 · 亲手复核闭环</span>
          </div>
          <div class="text-muted" style="font-size:12.5px;margin-top:5px">对标公开引用口径（山东能源集团，文章引用）：视觉识别准确率 &gt;95%、缺陷样本筛选节省 85% 人工标注量。以下全部指标由本地真实分类器与样本标签计算得出。</div>
        </div>
        <button class="pcs-btn sm" onclick="App.go('portagent')">港口调度沙盘 →</button>
      </div>

      <div class="panel" style="margin-bottom:14px">
        <div class="panel-head">
          <div class="panel-title">① 视觉样本「高置信自动入池 + 低置信人工复核」分层实验</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="pcs-btn sm" onclick="PCSANDBOX.reseedMine()">换一批随机样本（200 张）</button>
            <button class="pcs-btn sm primary" onclick="PCSANDBOX.autoReviewAll()">由人工复核员一次性核完当前队列</button>
          </div>
        </div>
        <div class="panel-body">
          <div class="pcs-kpis">
            ${kpi('人工标注量减少比例', rep.laborSavePct.toFixed(1), '%', `${totalN} 张样本中只需人工看 ${rep.manualCount} 张（阈值 τ=${mineThreshold.toFixed(2)}）`, rep.laborSavePct >= 80 ? '#16a34a' : null)}
            ${kpi('高置信自动入池准确率', rep.autoAcc.toFixed(2), '%', `自动入池 ${rep.autoCount} 张（置信度 ≥ ${mineThreshold.toFixed(2)}）`, rep.autoAcc > 95 ? '#16a34a' : '#d97706')}
            ${kpi('全量未复核直判准确率', rep.overallUnreviewedAcc.toFixed(1), '%', '不拦截低置信图直接出标签的基线水平')}
            ${kpi('全部人工复核后的系统入池准确率', projectedAccAfterAllReview.toFixed(2), '%', `当前已核 ${doneCount}/${rep.manualCount} 张 · 已核部分准确率 ${systemLiveAcc.toFixed(1)}%`, projectedAccAfterAllReview > 95 ? '#16a34a' : null)}
          </div>
          <div class="pcs-field" style="max-width:640px">
            <label>自动放行置信度阈值 τ：<strong>${mineThreshold.toFixed(2)}</strong>（拖高：更严 → 需人工看图增多；拖低：自动放行多但准确率下降）——拖动感受准确率与人工量的真实权衡</label>
            <input type="range" min="0.82" max="0.97" step="0.01" value="${mineThreshold}" onchange="PCSANDBOX.setMineThreshold(this.value)">
          </div>
          <div style="font-size:12px;color:var(--text-secondary);background:var(--bg-subtle);padding:9px 11px;border-radius:6px;margin-bottom:12px;line-height:1.65">
            <strong>机制解释：</strong>大模型/视觉模型并非每张图都同样确定。把「自己拿不准的模糊低置信图」（主要是井下粉尘遮挡样本）挑出来交给人工标注员看图点选，其余确定图直接入库——这样就能用约 15% 的人工复核量换取超过 95% 的系统标注准确率。下方缩略图为按各样本视觉特征参数由 Canvas 实时绘制的模拟监控画面。
          </div>
          <div style="font-size:13px;font-weight:600;color:var(--text-strong);margin-bottom:8px">低置信待复核样本队列（展示前 ${Math.min(18, reviewList.length)} / 共 ${reviewList.length} 张，点击卡片按钮模拟标注员判图）：</div>
          ${reviewList.length ? `<div class="pcs-mine-grid">${thumbCards}</div>` : '<div class="text-muted">当前阈值过低，没有进入人工队列的样本。</div>'}
        </div>
      </div>

      <div class="pcs-g pcs-g32">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">② 选煤厂重介洗煤参数模型与约束寻优</div><span class="panel-sub">物料平衡守恒校验</span></div>
          <div class="panel-body">
            ${washChartSVG(washInput.ashFeed, washInput.maxAsh, w)}
            <div class="pcs-kpis" style="margin-top:10px">
              ${kpi('当前精煤产率', w.yieldPct.toFixed(2), '%', '目标：满足灰分上限下最大化')}
              ${kpi('当前精煤灰分', w.cleanAsh.toFixed(2), '%', `约束上限 ≤ ${washInput.maxAsh}%`, ashPass ? '#16a34a' : '#dc2626')}
              ${kpi('尾煤灰分（平衡推导）', w.tailAsh.toFixed(2), '%', '由 (原煤总灰 - 精煤带走灰)/尾煤质量 算出')}
              ${kpi('洗煤数量效率', w.combWashEff.toFixed(2), '%', '精煤有效回收水平')}
            </div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">洗煤参数实时调整与寻优</div></div>
          <div class="panel-body">
            <div class="pcs-field"><label>入料原煤灰分：<span id="lblAshF">${washInput.ashFeed.toFixed(1)}</span>%</label><input type="range" min="20" max="32" step="0.5" value="${washInput.ashFeed}" onchange="PCSANDBOX.setWash({ashFeed:Number(this.value)})"></div>
            <div class="pcs-field"><label>重介分选密度 δ：<span id="lblDel">${washInput.delta.toFixed(3)}</span> g/cm³</label><input type="range" min="1.30" max="1.62" step="0.002" value="${washInput.delta}" onchange="PCSANDBOX.setWash({delta:Number(this.value)})"></div>
            <div class="pcs-field"><label>精煤灰分合格上限：${washInput.maxAsh}%（商品精煤常见标准）</label><input type="range" min="9.0" max="12.0" step="0.1" value="${washInput.maxAsh}" onchange="PCSANDBOX.setWash({maxAsh:Number(this.value)})"></div>
            <button class="pcs-btn primary" style="width:100%" onclick="PCSANDBOX.runWashOpt()">运行洗煤预测模型寻优最佳分选密度</button>
            ${washOptResult ? `<div style="margin-top:10px;padding:10px;background:var(--ok-bg);border-radius:6px;font-size:12.5px;color:var(--text);line-height:1.7">
              寻优完成（正演扫描耗时 ${washOptResult.elapsedMs} ms）：最佳分选密度 <strong>δ = ${washOptResult.best.delta.toFixed(3)}</strong>，精煤灰分 <strong>${washOptResult.best.cleanAsh}%</strong>（合格），精煤产率由基准提升至 <strong>${washOptResult.best.yieldPct}%</strong>。<br>
              按年入洗原煤 ${washInput.annualRawWan} 万吨测算：较 δ=1.45 基准精煤产率提升约 <strong>${(washOptResult.best.yieldPct - INDSIM.washModel(1.45, washInput.ashFeed).yieldPct).toFixed(2)} 个百分点</strong>，年多产精煤约 <strong>${(washInput.annualRawWan * (washOptResult.best.yieldPct - INDSIM.washModel(1.45, washInput.ashFeed).yieldPct) / 100).toFixed(1)} 万吨</strong>（产量测算值，收益取决于当地精煤价差）。
            </div>` : '<div style="margin-top:10px;font-size:12px;color:var(--text-muted)">拖动左侧滑块可观察分选密度升高时精煤产率与灰分同步上升的物理权衡：灰分超标即不合格，寻优器在合格边界上找最大产率点。</div>'}
          </div>
        </div>
      </div>`;
  }

  function washChartSVG(ashFeed, maxAsh, cur) {
    const W = 620, H = 210, pl = 40, pr = 40, pt = 16, pb = 28;
    const x = d => pl + (W - pl - pr) * ((d - 1.30) / (1.62 - 1.30));
    const yP = v => pt + (H - pt - pb) * (1 - (v - 40) / 50);
    const yA = v => pt + (H - pt - pb) * (1 - (v - 6) / 8);
    let pY = '', pA = '';
    for (let i = 0; i <= 60; i++) {
      const d = 1.30 + (1.62 - 1.30) * i / 60;
      const r = INDSIM.washModel(d, ashFeed);
      pY += (i ? 'L' : 'M') + x(d).toFixed(1) + ',' + yP(r.yieldPct).toFixed(1) + ' ';
      pA += (i ? 'L' : 'M') + x(d).toFixed(1) + ',' + yA(r.cleanAsh).toFixed(1) + ' ';
    }
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block">
      <line x1="${pl}" y1="${yA(maxAsh)}" x2="${W - pr}" y2="${yA(maxAsh)}" stroke="#dc2626" stroke-dasharray="5 4" stroke-width="1.6"/>
      <text x="${W - pr}" y="${yA(maxAsh) - 5}" text-anchor="end" font-size="10" fill="#dc2626">精煤灰分上限 ${maxAsh}%（上方为不合格区）</text>
      <path d="${pY}" fill="none" stroke="#2563eb" stroke-width="2.5"/>
      <path d="${pA}" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
      <circle cx="${x(cur.delta)}" cy="${yP(cur.yieldPct)}" r="5" fill="#2563eb" stroke="#fff" stroke-width="1.5"/>
      <circle cx="${x(cur.delta)}" cy="${yA(cur.cleanAsh)}" r="5" fill="#f59e0b" stroke="#fff" stroke-width="1.5"/>
      <line x1="${x(cur.delta)}" y1="${pt}" x2="${x(cur.delta)}" y2="${H - pb}" stroke="var(--text-muted)" stroke-dasharray="2 3"/>
      ${[1.3, 1.38, 1.45, 1.52, 1.6].map(d => `<text x="${x(d)}" y="${H - 8}" text-anchor="middle" font-size="10" fill="var(--text-muted)">δ=${d.toFixed(2)}</text>`).join('')}
          ${[40, 55, 70, 85].map(v => `<text x="${pl - 6}" y="${yP(v) + 3}" text-anchor="end" font-size="9.5" fill="#2563eb">${v}%</text>`).join('')}
      ${[6, 8, 10, 12, 14].map(v => `<text x="${W - pr + 6}" y="${yA(v) + 3}" text-anchor="start" font-size="9.5" fill="#d97706">${v}%</text>`).join('')}
      <line x1="${pl}" y1="${pt}" x2="${pl}" y2="${H - pb}" stroke="#2563eb" opacity="0.4"/>
      <line x1="${W - pr}" y1="${pt}" x2="${W - pr}" y2="${H - pb}" stroke="#d97706" opacity="0.4"/>
    </svg>
    <div style="font-size:11.5px;color:var(--text-muted)"><span style="color:#2563eb">━ 精煤产率（蓝线 · 读左轴 %）</span> · <span style="color:#d97706">━ 精煤灰分（黄线 · 读右轴 %）</span> · <span style="color:#dc2626">┅ 灰分合格红线</span></div>`;
  }


  let portPanelNode = null;
  function ensurePortPanelNode() {
    if (portPanelNode) return portPanelNode;
    const div = document.createElement('div');
    div.className = 'panel';
    div.innerHTML = `<div class="panel-head">
          <div class="panel-title">三维集装箱码头 · 泊位动态映射（拖动旋转 / 滚轮缩放）</div>
          <div style="display:flex;gap:6px">
            <button class="pcs-btn sm primary" id="btnModeSmart" onclick="PCSANDBOX.setPlanMode('smart')">显示智能方案</button>
            <button class="pcs-btn sm" id="btnModeFcfs" onclick="PCSANDBOX.setPlanMode('fcfs')">显示人工方案</button>
          </div>
        </div>
        <div class="panel-body">
          <div id="port3dHost" style="height:360px;background:#0f1f33;border-radius:6px;overflow:hidden;position:relative">
            <div id="port3dBadge" style="position:absolute;top:10px;left:10px;z-index:2;padding:6px 10px;border-radius:5px;background:rgba(15,23,42,.85);color:#e2e8f0;font-size:12px"></div>
          </div>
          <div style="display:flex;align-items:center;gap:12px;margin-top:10px;flex-wrap:wrap">
            <span style="font-size:12.5px;color:var(--text)">仿真时刻 T+<strong id="portClockLbl">0.0</strong> h</span>
            <input type="range" id="portClockRange" min="0" max="60" step="0.5" value="9" style="flex:1;min-width:160px" oninput="PCSANDBOX.previewClock(this.value)" onchange="PCSANDBOX.setClock(this.value)">
            <button class="pcs-btn sm" onclick="PCSANDBOX.stepClock(1)">+1h</button>
            <button class="pcs-btn sm" onclick="PCSANDBOX.stepClock(4)">+4h</button>
          </div>
          <div style="margin-top:6px;font-size:11.5px;color:var(--text-muted)">靠近岸线顺岸停靠的是当前正在装卸的船；外侧海面成排停泊的是锚地等泊船；橙色竖线标记在下方甘特图对应时刻。</div>
        </div>`;
    portPanelNode = div;
    return div;
  }
  function syncPortButtons() {
    const b1 = document.getElementById('btnModeSmart'), b2 = document.getElementById('btnModeFcfs');
    if (b1) b1.classList.toggle('primary', activePlanMode === 'smart');
    if (b2) b2.classList.toggle('primary', activePlanMode === 'fcfs');
  }

  /* ============================ 对外动作接口 ============================ */
  const PCSANDBOX = {
    viewPort, viewMine,
    mountPort() {
      ensurePortPlans();
      const slot = document.getElementById('port3dSlot');
      if (slot) {
        const node = ensurePortPanelNode();
        if (node.parentNode !== slot) slot.appendChild(node);
      }
      if (!pRenderer) initPortThree();
      syncPortButtons();
      updatePortBadge();
    },
    disposePort() { disposePortThree(); },

    setPlanMode(m) { activePlanMode = m; refreshPort(); },
    previewClock(h) { portClock = Number(h); updatePortBadge(); },
    setClock(v) { portClock = Number(v); const l = document.getElementById('portClockLbl'); if (l) l.textContent = portClock.toFixed(1); const r = document.querySelector('#portClockLbl') ? null : null; updatePortBadge(); },
    stepClock(h) {
      portClock = Math.min(60, portClock + h);
      refreshPort();
    },
    toggleGale(on) {
      galeOn = on;
      const gs = Number(document.getElementById('galeSt').value || 8);
      const gd = Number(document.getElementById('galeDur').value || 2);
      galeStart = gs; galeDur = gd;
      ensurePortPlans();
      if (on) portClock = galeStart + 0.5;
      App.render();
      UI.toast(on ? '已注入大风封港扰动，排班计划已重算对比' : '海况恢复正常，已重新排班', on ? 'warn' : 'ok');
    },
    recalcEcon() {
      const d = Number(document.getElementById('ecDwell').value || 7);
      const b = document.getElementById('portEconBox'); if (b) b.innerHTML = econHTML(d);
    },

    setMineThreshold(v) { mineThreshold = Number(v); refreshMine(); },
    reseedMine() { mineSeed = (mineSeed + 7919) % 100000; mineSamples = INDSIM.genMineDataset(200, mineSeed); reviewed = {}; refreshMine(); },
    labelOne(sid, cls) { reviewed[sid] = cls; refreshMine(); },
    autoReviewAll() {
      const rep = INDSIM.mineSampleReport(mineSamples, mineThreshold);
      rep.queue.forEach(q => { reviewed[q.sample.id] = q.sample.truth; });
      refreshMine();
      UI.toast('复核员已完成当前低置信队列标注，数据集入库准确率与标注节省已更新', 'ok');
    },
    setWash(obj) { Object.assign(washInput, obj); washOptResult = null; refreshMine(); },
    runWashOpt() {
      washOptResult = INDSIM.optimizeWash(washInput.ashFeed, washInput.maxAsh);
      if (washOptResult.best) washInput.delta = washOptResult.best.delta;
      refreshMine();
      UI.toast('洗煤预测模型已找到满足灰分约束的最大精煤产率参数', 'ok');
    }
  };

  function updatePortBadge() {
    const b = document.getElementById('port3dBadge');
    if (!b) return;
    const g = galeOn && portClock >= galeStart && portClock < galeStart + galeDur;
    const planObj = activePlanMode === 'smart' ? smartPlan : fcfsPlan;
    const inPort = planObj.plan.filter(p => portClock >= p.start && portClock < p.end).length;
    b.innerHTML = `${g ? '<span style="color:#f87171;font-weight:bold">⚠ 大风封港停工中</span> · ' : '<span style="color:#34d399">● 正常作业</span> · '}当前显示：${activePlanMode === 'smart' ? '智能约束方案' : '人工 FCFS 方案'} · 在泊作业 ${inPort} 艘`;
    const lbl = document.getElementById('portClockLbl'); if (lbl) lbl.textContent = portClock.toFixed(1);
    const rngEl = document.getElementById('portClockRange'); if (rngEl && document.activeElement !== rngEl) rngEl.value = portClock;
  }

  function refreshPort() {
    ensurePortPlans();
    App.render();
  }
  // 港口滑块步进不应整页重建 canvas：重写 stepClock 为只更新时间标记
  PCSANDBOX.stepClock = function (h) {
    portClock = Math.min(60, Math.max(0, portClock + h));
    refreshPort();
  };

  function refreshMine() {
    App.render();
    drawThumbs();
  }
  function drawThumbs() {
    if (!mineSamples) return;
    document.querySelectorAll('canvas.mine-thumb').forEach(c => {
      const s = mineSamples.find(x => x.id === c.getAttribute('data-sid'));
      if (s) drawMineThumb(c, s);
    });
  }

  // 初次进入煤矿视图后自动绘制 canvas 缩略图（通过轮询零开销，改为由 app.js 挂载回调）
  PCSANDBOX.afterRenderMine = function () {
    if (!mineSamples) mineSamples = INDSIM.genMineDataset(200, mineSeed);
    drawThumbs();
  };

  window.PCSANDBOX = PCSANDBOX;
})();
