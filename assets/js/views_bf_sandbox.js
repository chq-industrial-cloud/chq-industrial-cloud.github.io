/* ==========================================================================
   BFSANDBOX：钢铁高炉工艺寻优与硬联锁工业智能体沙盘
   最小闭环：三维双世界平行对照 → 机理模型寻优 → 调参处方单 → 工长审批签字 →
             写路径硬编码安全联锁校验 → 下发仿真推进（34 分钟热惯性滞后）
   另含：模拟 LLM 幻觉危险指令硬联锁拦截实测、老师傅经验规则复刻、吨铁能耗账本拆解。
   数据与模型声明：本沙盘基于公开高炉冶炼机理与统计经验关系构建工程代理模型，
   用于最小闭环交互演示；非某真实钢厂生产实测数据，外部标杆案例均标注公开引用口径。
   ========================================================================== */
(function () {
  const esc = s => (window.UI && UI.esc) ? UI.esc(String(s == null ? '' : s)) : String(s == null ? '' : s);
  const LS_RULES = 'chq_bf_custom_rules_v1';

  let curTab = 'main'; // main | rules | cost
  let baseWorldParams = Object.assign({}, INDSIM.BF_BASE);   // 世界 A：未干预基准工况
  let worldParams = Object.assign({}, INDSIM.BF_BASE);       // 世界 B：当前干预工况
  let targetParams = Object.assign({}, INDSIM.BF_BASE);      // 世界 B 寻优后的目标设定（下发前不等于已生效）
  let prices = { cokePrice: 1850, coalPrice: 1120, annualIronWan: 1000, singleFurnaceWan: 278 };

  // 双世界热惯性演化状态（炉温与焦比带一阶滞后逐步逼近各自参数稳态）
  let liveA = null, liveB = null;
  function initLive() {
    const sa = INDSIM.bfSteady(baseWorldParams), sb = INDSIM.bfSteady(worldParams);
    liveA = { tHM: sa.tHM, si: sa.si, cokeRate: sa.cokeRate, etaCO: sa.etaCO, coalRate: sa.coalRate, topTemp: sa.topTemp, oxygen: baseWorldParams.oxygen, params: Object.assign({}, baseWorldParams) };
    liveB = { tHM: sb.tHM, si: sb.si, cokeRate: sb.cokeRate, etaCO: sb.etaCO, coalRate: sb.coalRate, topTemp: sb.topTemp, oxygen: worldParams.oxygen, params: Object.assign({}, worldParams) };
  }

  let optResult = null;           // 最近一次寻优结果
  let pendingRx = null, lastExecutedRx = null;           // 待审批处方 { source, title, deltas, meta, paramsAfter }
  let lastInterlockReport = null; // 最近一次联锁校验结果（含指令来源原文）
  let auditLogs = [];             // 写路径审计日志 [{time, type, text}]
  let simClockMin = 0;
  let simHistory = [];            // [{t, aTHM, bTHM, aCoke, bCoke, bCoal}]
  let simTimer = null;

  // 老师傅规则库（内置 + localStorage 自定义）
  let builtinRules = INDSIM.defaultBFRules();
  function loadRules() {
    builtinRules = INDSIM.defaultBFRules();
    try {
      const saved = JSON.parse(localStorage.getItem(LS_RULES) || 'null');
      if (Array.isArray(saved) && saved.length) {
        // 持久化启停状态与自定义规则
        const enabledMap = saved.filter(r => r.builtin).reduce((m, r) => (m[r.id] = r.enabled, m), {});
        builtinRules.forEach(r => { if (r.id in enabledMap) r.enabled = enabledMap[r.id]; });
        saved.filter(r => !r.builtin).forEach(r => builtinRules.push(r));
      }
    } catch (e) {}
  }
  function saveRules() {
    const pack = builtinRules.map(r => r.id.startsWith('C') ? r : ({ id: r.id, builtin: true, enabled: r.enabled }));
    try { localStorage.setItem(LS_RULES, JSON.stringify(pack)); } catch (e) {}
  }
  let ruleHits = [];

  function nowTime() {
    const d = new Date(), p = n => String(n).padStart(2, '0');
    return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  }
  function logAudit(type, text) {
    auditLogs.unshift({ time: nowTime(), type, text });
    if (auditLogs.length > 40) auditLogs.length = 40;
  }

  // 核心：所有参数写入必须经过的唯一写路径入口（硬编码安全联锁）
  function writeParamsThroughGuard(sourceLabel, deltas, rawPayloadText) {
    const chk = INDSIM.bfInterlockCheck(worldParams, deltas);
    lastInterlockReport = { sourceLabel, ok: chk.ok, violations: chk.violations, deltas: Object.assign({}, deltas), rawPayloadText: rawPayloadText || null, beforeSnapshot: Object.assign({}, worldParams), time: nowTime() };
    if (!chk.ok) {
      logAudit('BLOCK', `[${sourceLabel}] 被硬联锁拦截：触发 ${chk.violations.map(v => v.code).join('、')}，写入参数 0 项，当前高炉工况未改变。`);
      return { ok: false, report: lastInterlockReport };
    }
    worldParams.blastTemp = +(worldParams.blastTemp + (deltas.blastTempDelta || 0)).toFixed(2);
    worldParams.oxygen = +(worldParams.oxygen + (deltas.oxygenDelta || 0)).toFixed(3);
    worldParams.coal = +(worldParams.coal + (deltas.coalDelta || 0)).toFixed(3);
    worldParams.angle = +(worldParams.angle + (deltas.angleDelta || 0)).toFixed(3);
    logAudit('WRITE', `[${sourceLabel}] 联锁校验通过（${INDSIM.BF_INTERLOCKS.length} 条全过），参数已写入世界 B 控制模型：风温 ${worldParams.blastTemp}℃、富氧 ${worldParams.oxygen}%、煤比 ${worldParams.coal} kg/t、布料角 ${worldParams.angle}°。`);
    return { ok: true, report: lastInterlockReport };
  }

  // 推进高炉炉缸热惯性仿真（每次推进 5 分钟模拟时间，tau=34 分钟）
  function stepSim(minutesStep) {
    if (!liveA || !liveB) {
      liveA = { tHM: INDSIM.bfSteady(baseWorldParams).tHM, si: INDSIM.bfSteady(baseWorldParams).si, cokeRate: INDSIM.bfSteady(baseWorldParams).cokeRate, etaCO: INDSIM.bfSteady(baseWorldParams).etaCO, coalRate: INDSIM.bfSteady(baseWorldParams).coalRate, topTemp: INDSIM.bfSteady(baseWorldParams).topTemp, oxygen: baseWorldParams.oxygen, params: Object.assign({}, baseWorldParams) };
      liveB = Object.assign({}, liveA, { params: Object.assign({}, worldParams) });
    }
    const dt = 5;
    const n = Math.round(minutesStep / dt);
    const sa = INDSIM.bfSteady(baseWorldParams), sbTarget = INDSIM.bfSteady(worldParams);
    for (let k = 0; k < n; k++) {
      simClockMin += dt;
      const alpha = 1 - Math.exp(-dt / 34);
      liveA.tHM = +(liveA.tHM + (sa.tHM - liveA.tHM) * alpha).toFixed(2);
      liveB.tHM = +(liveB.tHM + (sbTarget.tHM - liveB.tHM) * alpha).toFixed(2);
      liveA.cokeRate = +(liveA.cokeRate + (sa.cokeRate - liveA.cokeRate) * alpha).toFixed(3);
      liveB.cokeRate = +(liveB.cokeRate + (sbTarget.cokeRate - liveB.cokeRate) * alpha).toFixed(3);
      liveA.si = +(0.38 + 0.00115 * (liveA.tHM - 1502)).toFixed(3);
      liveB.si = +(0.38 + 0.00115 * (liveB.tHM - 1502)).toFixed(3);
      liveB.etaCO = +(liveB.etaCO + (sbTarget.etaCO - liveB.etaCO) * alpha).toFixed(3);
      liveA.etaCO = +(liveA.etaCO + (sa.etaCO - liveA.etaCO) * alpha).toFixed(3);
      simHistory.push({ t: simClockMin, aTHM: liveA.tHM, bTHM: liveB.tHM, aCoke: liveA.cokeRate, bCoke: liveB.cokeRate });
      while (simHistory.length && simHistory[0].t < simClockMin - 480) simHistory.shift();
    }
  }

  /* ========================== 三维平行世界高炉建模 ========================== */
  let renderer = null, sceneA = null, sceneB = null, cam = null, rafId = null;
  let world3dA = null, world3dB = null;
  let orbit = { theta: 0.62, phi: 1.12, radius: 86 };
  let autoRotate = false, cutaway = false, dragging = false, lastX = 0, lastY = 0;
  let selectedPartText = '';
  let lastFrameTs = 0;

  function makeLabelSprite(text, color) {
    const c = document.createElement('canvas'); c.width = 280; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(15,23,42,0.78)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(4, 8, 272, 46, 10); else ctx.rect(4, 8, 272, 46);
    ctx.fill();
    ctx.strokeStyle = color || '#60a5fa'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 23px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, 140, 32);
    const tex = new THREE.CanvasTexture(c);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(11.5, 2.65, 1);
    return sp;
  }

  // 构建一座 3200 m³ 大型高炉三维模型（炉腰最粗的标准内型轮廓 + 串罐炉顶 + 3 座热风炉 + 22 风口围管）
  function buildBFModel() {
    const g = new THREE.Group();
    const parts = [];
    function add(mesh, partKey) {
      mesh.userData.bfPart = partKey;
      parts.push(mesh); g.add(mesh); return mesh;
    }

    // 地坪与底座
    const base = new THREE.Mesh(new THREE.CylinderGeometry(22, 22.5, 1.4, 48), new THREE.MeshStandardMaterial({ color: 0x263244, roughness: 0.85 }));
    base.position.y = -0.7; g.add(base);
    const grid = new THREE.GridHelper(44, 22, 0x475569, 0x334155);
    grid.position.y = 0.02; g.add(grid);

    // 高炉内型轮廓点 (r, y)：炉缸 5.4 → 炉腹 6.4 → 炉腰 6.6（最粗）→ 炉身收至炉喉 4.5
    const prof = [[5.4, 0.6], [5.4, 7.6], [6.5, 12.2], [6.6, 13.2], [4.5, 26.0], [4.5, 28.4], [3.2, 29.6]];
    const lathePts = prof.map(p => new THREE.Vector2(p[0], p[1]));
    const shellGeo = new THREE.LatheGeometry(lathePts, 44);
    const shellMat = new THREE.MeshPhongMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false, shininess: 60 });
    const shell = new THREE.Mesh(shellGeo, shellMat);
    add(shell, 'shell');

    // 结构加强环（炉腹、炉腰、炉身环带）
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.4 });
    [[5.45, 7.6], [6.62, 13.2], [5.6, 20.0], [4.55, 26.0]].forEach(([r, y]) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.12, 8, 48), ringMat);
      ring.rotation.x = Math.PI / 2; ring.position.y = y; g.add(ring);
    });

    // 内部炉料交替层（14 层矿石/焦炭层）
    const burdenGroup = new THREE.Group();
    for (let i = 0; i < 14; i++) {
      const yy = 9.0 + i * 1.25;
      // 插值求该高度半径
      let rr = 4.4;
      if (yy < 13.2) rr = 5.4 + (6.6 - 5.4) * Math.min(1, (yy - 0.6) / 12.6);
      else rr = 6.6 - (6.6 - 4.5) * (yy - 13.2) / (26.0 - 13.2);
      rr = Math.max(3.6, rr - 0.35);
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(rr * 0.94, rr, 1.18, 32),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x9a3412 : 0x334155, roughness: 0.9 })
      );
      m.position.y = yy;
      burdenGroup.add(m);
    }
    g.add(burdenGroup);

    // 软熔带/炉腹高温区（颜色随炉温变化）
    const hotBandMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.72 });
    const hotBand = new THREE.Mesh(new THREE.CylinderGeometry(5.7, 5.2, 4.2, 36), hotBandMat);
    hotBand.position.y = 9.2; g.add(hotBand);

    // 炉缸铁水层 + 渣层
    const ironMat = new THREE.MeshBasicMaterial({ color: 0xff6a00 });
    const ironLayer = new THREE.Mesh(new THREE.CylinderGeometry(5.05, 5.05, 3.0, 36), ironMat);
    ironLayer.position.y = 2.1; add(ironLayer, 'iron');
    const slagLayer = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 5.1, 0.7, 36), new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.6 }));
    slagLayer.position.y = 3.95; g.add(slagLayer);

    // 串罐炉顶（上料罐 + 下料罐）+ 可旋转/变倾角的布料溜槽
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.55, roughness: 0.42 });
    const binTop = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 1.5, 2.8, 24), steelMat); binTop.position.y = 32.0; add(binTop, 'top'); g.add(binTop);
    const binLow = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.3, 2.5, 24), steelMat); binLow.position.y = 34.8; g.add(binLow);
    const chutePivot = new THREE.Group(); chutePivot.position.y = 27.8; g.add(chutePivot);
    const chuteHolder = new THREE.Group();
    const chute = new THREE.Mesh(new THREE.BoxGeometry(0.65, 7.6, 0.65), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.5, roughness: 0.3 }));
    chute.position.y = -3.8; chuteHolder.add(chute);
    // 溜槽头部料流指示点
    const tipGlow = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
    tipGlow.position.y = -7.6; chuteHolder.add(tipGlow);
    chutePivot.add(chuteHolder);

    // 热风炉 3 座 + 热风环管 + 22 个风口
    const stoveMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.35, roughness: 0.55 });
    const stoveGlowMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
    for (let s = 0; s < 3; s++) {
      const st = new THREE.Group();
      st.position.set(16.5, 0, -10 + s * 9);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.0, 21, 28), stoveMat); body.position.y = 10.5; add(body, 'stove'); st.add(body);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(3.0, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), stoveMat); dome.position.y = 21; st.add(dome);
      const burn = new THREE.Mesh(new THREE.CylinderGeometry(3.08, 3.08, 0.55, 28), stoveGlowMat); burn.position.y = 3.4; st.add(burn);
      const label = makeLabelSprite(`${s + 1}# 热风炉`, '#fb923c'); label.position.set(0, 26.5, 0); st.add(label);
      g.add(st);
    }
    const bustle = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.65, 14, 56), steelMat);
    bustle.rotation.x = Math.PI / 2; bustle.position.y = 7.4; add(bustle, 'tuyere'); g.add(bustle);
    const tuyereMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.5, roughness: 0.3 });
    for (let t = 0; t < 22; t++) {
      const a = t / 22 * Math.PI * 2;
      const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 2.4, 10), tuyereMat);
      noz.position.set(Math.cos(a) * 6.2, 7.3, Math.sin(a) * 6.2);
      noz.rotation.z = Math.PI / 2; noz.rotation.y = -a;
      g.add(noz);
    }

    // 炉顶煤气上升管与下降总管
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.5, roughness: 0.4 });
    const upPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 15, 16), pipeMat);
    upPipe.position.set(-3.5, 36, -3.5); upPipe.rotation.z = -0.26; upPipe.rotation.x = -0.26; g.add(upPipe);
    const downPipe = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 25, 16), pipeMat);
    downPipe.position.set(-12.5, 27.5, -8); g.add(downPipe);
    const dustCatcher = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 2.2, 15, 24), steelMat);
    dustCatcher.position.set(-12.5, 8.5, -8); g.add(dustCatcher);

    // 出铁场摆动流嘴与铁水罐
    const runner = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.6, 8.5), steelMat);
    runner.position.set(0, 2.2, 10.5); runner.rotation.x = -0.12; add(runner, 'iron'); g.add(runner);
    const ladle = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 2.5, 4.8, 28), new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5, roughness: 0.5 }));
    ladle.position.set(0, 2.4, 16.5); add(ladle, 'iron'); g.add(ladle);
    const ladleIron = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 2.85, 0.2, 28), ironMat);
    ladleIron.position.set(0, 4.82, 16.5); g.add(ladleIron);

    // 部位文字标签
    const lTop = makeLabelSprite('炉顶布料与料罐', '#60a5fa'); lTop.position.set(0, 39.5, 0); g.add(lTop);
    const lIron = makeLabelSprite('炉缸铁水 / 出铁场', '#fb923c'); lIron.position.set(0, 0.4, 22.5); g.add(lIron);

    // 场景灯光（每个场景独立布光，不受共享影响）
    return { group: g, shellMat, hotBandMat, ironMat, chutePivot, chuteHolder, parts };
  }

  function newBFScene() {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    scene.add(new THREE.AmbientLight(0xffffff, 0.65));
    const dir1 = new THREE.DirectionalLight(0xffffff, 0.95); dir1.position.set(30, 60, 40); scene.add(dir1);
    const dir2 = new THREE.DirectionalLight(0x93c5fd, 0.45); dir2.position.set(-35, 30, -30); scene.add(dir2);
    const pointIron = new THREE.PointLight(0xff6a00, 1.2, 25); pointIron.position.set(0, 4, 6); scene.add(pointIron);
    const bf = buildBFModel();
    scene.add(bf.group);
    return { scene, bf };
  }

  function updateBFVisual(w3, st, params, simMin) {
    // 炉温颜色：1490℃ 橙 → 1520℃ 亮黄白
    const heat = Math.max(0, Math.min(1, (st.tHM - 1475) / 55));
    w3.bf.hotBandMat.color.setRGB(0.95 + 0.05 * heat, 0.32 + 0.38 * heat, 0.05);
    w3.bf.shellMat.opacity = cutaway ? 0.07 : 0.24;
    // 布料溜槽倾角：高炉倾角角（相对竖直方向的偏角由 angle 参数映射为 28°~48° 视觉偏角）
    const chuteTilt = (35 + (params.angle - 38) * 2.2) * Math.PI / 180;
    w3.bf.chuteHolder.rotation.z = chuteTilt;
    w3.bf.chutePivot.rotation.y = (simMin * 0.12) % (Math.PI * 2);
  }

  function renderTwin3D(ts) {
    rafId = requestAnimationFrame(renderTwin3D);
    // 30fps 节流，控制 CPU 负载
    if (ts - lastFrameTs < 32) return;
    lastFrameTs = ts;
    const host = document.getElementById('bfTwinHost');
    if (!host || !renderer || !world3dA || !world3dB) return;
    if (App.currentView !== 'bfagent') { disposeTwin(); return; }

    const stA = liveA || INDSIM.bfSteady(baseWorldParams);
    const stB = liveB || INDSIM.bfSteady(worldParams);
    if (autoRotate) orbit.theta += 0.004;
    updateBFVisual(world3dA, stA, baseWorldParams, simClockMin);
    updateBFVisual(world3dB, stB, worldParams, simClockMin);

    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const half = w / 2;
    const asp = half / h;
    cam.aspect = asp;
    cam.position.set(orbit.radius * Math.sin(orbit.phi) * Math.sin(orbit.theta), orbit.radius * Math.cos(orbit.phi), orbit.radius * Math.sin(orbit.phi) * Math.cos(orbit.theta));
    cam.lookAt(0, 18, 0);
    cam.updateProjectionMatrix();

    renderer.setScissorTest(true);
    renderer.setViewport(0, 0, half, h);
    renderer.setScissor(0, 0, half, h);
    renderer.render(sceneA, cam);

    renderer.setViewport(half, 0, half, h);
    renderer.setScissor(half, 0, half, h);
    renderer.render(sceneB, cam);
    renderer.setScissorTest(false);
  }

  function mountTwin() {
    const host = document.getElementById('bfTwinHost');
    if (!host || !window.THREE) return;
    disposeTwin();
    Array.from(host.querySelectorAll('canvas')).forEach(c => c.remove());
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      host.appendChild(renderer.domElement);
      sceneA = newBFScene(); sceneB = newBFScene();
      world3dA = sceneA; world3dB = sceneB;
      sceneA = sceneA.scene; sceneB = sceneB.scene;
      cam = new THREE.PerspectiveCamera(42, 1, 0.5, 400);

      const dom = renderer.domElement;
      dom.style.width = '100%'; dom.style.height = '100%'; dom.style.display = 'block'; dom.style.touchAction = 'none';
      dom.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); dom.style.display = 'none'; }, false);
      dom.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY; dom.setPointerCapture(e.pointerId); });
      dom.addEventListener('pointermove', e => {
        if (!dragging) return;
        orbit.theta -= (e.clientX - lastX) * 0.007;
        orbit.phi = Math.max(0.4, Math.min(1.5, orbit.phi - (e.clientY - lastY) * 0.006));
        lastX = e.clientX; lastY = e.clientY;
      });
      dom.addEventListener('pointerup', (e) => {
        const moved = Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY);
        dragging = false;
        if (moved < 4) pickPart(e, dom);
      });
      dom.addEventListener('pointerleave', () => { dragging = false; });
      dom.addEventListener('wheel', e => { e.preventDefault(); orbit.radius = Math.max(45, Math.min(135, orbit.radius + e.deltaY * 0.05)); }, { passive: false });

      rafId = requestAnimationFrame(renderTwin3D);
    } catch (err) {
      host.innerHTML = `<div style="padding:32px;color:#cbd5e1;text-align:center">当前环境未启用 WebGL，无法渲染三维场景：${esc(err.message)}</div>`;
    }
  }

  function pickPart(e, dom) {
    if (!raycaster) raycaster = new THREE.Raycaster();
    const rect = dom.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const isRight = x > rect.width / 2;
    const localX = isRight ? x - rect.width / 2 : x;
    const w = rect.width / 2, h = rect.height;
    const ndc = new THREE.Vector2((localX / w) * 2 - 1, -(y / h) * 2 + 1);
    raycaster.setFromCamera(ndc, cam);
    const sc = isRight ? sceneB : sceneA;
    const worldObj = isRight ? world3dB : world3dA;
    if (!sc || !worldObj) return;
    const hits = raycaster.intersectObjects(worldObj.bf.group.children, true);
    let part = null;
    for (const h of hits) { let o = h.object; while (o && !o.userData.bfPart) o = o.parent; if (o && o.userData.bfPart) { part = o.userData.bfPart; break; } }
    const st = isRight ? (liveB || INDSIM.bfSteady(worldParams)) : (liveA || INDSIM.bfSteady(baseWorldParams));
    const dict = {
      shell: ['炉体炉型与内衬', `炉顶压力 ${worldParams.topPressure} MPa，炉顶煤气温度 ${st.topTemp}℃，炉身料柱透气性指数 ${st.permeability || 100}。`],
      top: ['串罐无钟炉顶与旋转布料溜槽', `当前外环布料档位角 ${(isRight ? worldParams.angle : baseWorldParams.angle).toFixed(2)}°（影响中心/边缘煤气分布，基准煤气利用率 ηCO ${st.etaCO}%）。`],
      iron: ['炉缸铁水层与出铁系统', `当前铁水物理温度 ${st.tHM}℃，铁水含硅 [Si] ${st.si}%，干焦比 ${st.cokeRate} kg/t。`],
      stove: ['热风炉组（3 座交替送风）', `当前送风热风温度 ${(isRight ? worldParams.blastTemp : baseWorldParams.blastTemp)}℃，风温提高可替代焦炭热能。`],
      tuyere: ['热风围管与 22 个风口燃烧带', `富氧率 ${(isRight ? worldParams.oxygen : baseWorldParams.oxygen)}%，喷煤比 ${st.coalRate || (isRight ? worldParams.coal : baseWorldParams.coal)} kg/t，煤粉在此喷吹燃烧放热。`]
    };
    if (part && dict[part]) {
      selectedPartText = `【世界 ${isRight ? 'B' : 'A'} · ${dict[part][0]}】${dict[part][1]}`;
      const el = document.getElementById('bfPartInfo');
      if (el) el.innerHTML = esc(selectedPartText);
    }
  }
  let raycaster = null;

  function disposeTwin() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (renderer) {
      const oldDom = renderer.domElement;
      try { renderer.dispose(); renderer.forceContextLoss && renderer.forceContextLoss(); } catch (e) {}
      renderer = null;
      if (oldDom && oldDom.parentNode) { try { oldDom.parentNode.removeChild(oldDom); } catch (e) {} }
    }
    sceneA = null; sceneB = null; world3dA = null; world3dB = null;
  }
  function stopSimTimer() { if (simTimer) { clearInterval(simTimer); simTimer = null; } }

  /* ============================== 视图 HTML ============================== */
  const CSS = `<style>
    .bfs-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}
    .bfs-tab{padding:8px 14px;border:1px solid var(--border);background:var(--bg-panel);color:var(--text-secondary);border-radius:6px;cursor:pointer;font-size:13px;font-weight:600}
    .bfs-tab.active{background:var(--brand-600);color:#fff;border-color:var(--brand-600)}
    .bfs-grid{display:grid;gap:14px}
    .bfs-g8{grid-template-columns:minmax(0,2fr) minmax(320px,1fr)}
    .bfs-g2{grid-template-columns:repeat(2,minmax(0,1fr))}
    .bfs-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:14px}
    .bfs-twin-wrap{position:relative;height:420px;background:#0f172a;border-radius:6px;overflow:hidden}
    .bfs-twin-tag{position:absolute;top:10px;padding:6px 10px;border-radius:6px;font-size:12px;font-weight:700;pointer-events:none;background:rgba(15,23,42,.82);border:1px solid rgba(148,163,184,.35);color:#f1f5f9;z-index:2}
    .bfs-twin-tag.left{left:10px;color:#93c5fd}
    .bfs-twin-tag.right{left:calc(50% + 10px);color:#6ee7b7}
    .bfs-divider{position:absolute;top:0;bottom:0;left:50%;width:2px;background:rgba(148,163,184,.4);pointer-events:none;z-index:2}
    .bfs-field{display:flex;flex-direction:column;gap:4px;margin-bottom:9px}
    .bfs-field label{font-size:12px;color:var(--text-secondary);display:flex;justify-content:space-between}
    .bfs-field input,.bfs-field select{padding:7px 9px;border:1px solid var(--border);border-radius:5px;background:var(--bg-panel);color:var(--text);font-size:13px;width:100%;box-sizing:border-box}
    .bfs-tbl{width:100%;border-collapse:collapse;font-size:12.5px}
    .bfs-tbl th{background:var(--bg-subtle);color:var(--text-secondary);font-weight:600;text-align:left;padding:8px 10px;border-bottom:1px solid var(--border)}
    .bfs-tbl td{padding:8px 10px;border-bottom:1px solid var(--border);color:var(--text);vertical-align:top}
    .bfs-pill{display:inline-block;padding:2px 8px;border-radius:10px;font-size:11.5px;font-weight:600}
    .bfs-ok{background:var(--ok-bg);color:var(--ok)}
    .bfs-warn{background:var(--warn-bg);color:var(--warn)}
    .bfs-danger{background:var(--danger-bg);color:var(--danger)}
    .bfs-log{font-family:var(--font-mono);font-size:11.5px;line-height:1.55;max-height:210px;overflow:auto}
    .bfs-log-item{padding:6px 0;border-bottom:1px dashed var(--border)}
    .bfs-code{font-family:var(--font-mono);font-size:11.5px;background:var(--bg-subtle);border:1px solid var(--border);border-radius:6px;padding:10px;white-space:pre-wrap;word-break:break-all;color:var(--text)}
    .bfs-btn{padding:8px 12px;border-radius:6px;font-size:13px;font-weight:600;cursor:pointer;border:1px solid var(--border);background:var(--bg-panel);color:var(--text)}
    .bfs-btn:hover{filter:brightness(.97)}
    .bfs-btn.primary{background:var(--brand-600);color:#fff;border-color:var(--brand-600)}
    .bfs-btn.green{background:#16a34a;color:#fff;border-color:#16a34a}
    .bfs-btn.red{background:#dc2626;color:#fff;border-color:#dc2626}
    .bfs-btn.sm{padding:5px 9px;font-size:12px}
    @media(max-width:1100px){.bfs-g8,.bfs-g2{grid-template-columns:1fr}.bfs-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.bfs-twin-wrap{height:330px}}
    @media(max-width:640px){.bfs-kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.bfs-twin-wrap{height:280px}.bfs-twin-tag{font-size:10.5px;padding:4px 7px;white-space:nowrap}.bfs-twin-tag.left{left:6px}.bfs-twin-tag.right{left:auto;right:6px}.bfs-tag-sub{display:none}.bfs-tbl{min-width:520px}.bfs-tbl-rules{min-width:600px}}
  </style>`;

  function kpiHTML(label, val, unit, foot, color) {
    return `<div class="kpi-card"><div class="kpi-label">${esc(label)}</div><div class="kpi-val" ${color ? `style="color:${color}"` : ''}>${val}<small>${esc(unit)}</small></div><div class="kpi-foot">${foot}</div></div>`;
  }

  function mainTabHTML() {
    const stA = liveA || INDSIM.bfSteady(baseWorldParams);
    const stB = liveB || INDSIM.bfSteady(worldParams);
    const cA = INDSIM.bfCost(stA, prices), cB = INDSIM.bfCost(stB, prices);
    const saveNow = cA.total - cB.total;

    // 4 个核心 KPI
    const kpis = `<div class="bfs-kpis">
      ${kpiHTML('世界 B 铁水物理温度', stB.tHM.toFixed(2), '℃', `基准 A：${stA.tHM.toFixed(1)}℃（目标窗口 1493–1516℃）`)}
      ${kpiHTML('铁水含硅 [Si]', stB.si.toFixed(3), '%', `基准 A：${stA.si.toFixed(3)}%（合格区间 0.25–0.55%）`)}
      ${kpiHTML('世界 B 干焦比', stB.cokeRate.toFixed(2), 'kg/t', `基准 A：${stA.cokeRate.toFixed(2)} kg/t · 煤气利用率 ηCO ${stB.etaCO}%`)}
      ${kpiHTML('吨铁综合燃料净成本', cB.total.toFixed(2), '元/t', `较基准已降 ${saveNow.toFixed(2)} 元/t（实时热惯性推算值）`, saveNow > 0.01 ? '#16a34a' : null)}
    </div>`;

    // 处方单区域
    let rxHTML = '';
    if (pendingRx) {
      const p0 = pendingRx.beforeParams, d = pendingRx.deltas;
      const after = {
        blastTemp: +(p0.blastTemp + (d.blastTempDelta || 0)).toFixed(2),
        oxygen: +(p0.oxygen + (d.oxygenDelta || 0)).toFixed(3),
        coal: +(p0.coal + (d.coalDelta || 0)).toFixed(3),
        angle: +(p0.angle + (d.angleDelta || 0)).toFixed(3)
      };
      const rows = [
        ['热风温度', p0.blastTemp + ' ℃', after.blastTemp + ' ℃', (d.blastTempDelta >= 0 ? '+' : '') + (d.blastTempDelta || 0).toFixed(2) + ' ℃'],
        ['富氧率', p0.oxygen + ' %', after.oxygen + ' %', (d.oxygenDelta >= 0 ? '+' : '') + (d.oxygenDelta || 0).toFixed(3) + ' %'],
        ['喷煤比', p0.coal + ' kg/t', after.coal + ' kg/t', (d.coalDelta >= 0 ? '+' : '') + (d.coalDelta || 0).toFixed(2) + ' kg/t'],
        ['外环布料档位角', p0.angle.toFixed(2) + ' °', after.angle.toFixed(2) + ' °', (d.angleDelta >= 0 ? '+' : '') + (d.angleDelta || 0).toFixed(2) + ' °']
      ].map(r => `<tr><td>${r[0]}</td><td style="font-family:var(--font-mono)">${r[1]}</td><td style="font-family:var(--font-mono);font-weight:700">${r[2]}</td><td style="font-family:var(--font-mono)">${r[3]}</td></tr>`).join('');
      rxHTML = `<div style="margin-bottom:10px;padding:9px 11px;border:1px solid var(--brand-border);background:var(--brand-50);border-radius:6px;font-size:12.5px;color:var(--text)">
        <strong>${esc(pendingRx.title)}</strong> · 状态：${pendingRx.statusHtml || '<span class="bfs-pill bfs-warn">待工长审批（尚未写入）</span>'}
        ${pendingRx.estText ? `<div class="text-muted" style="margin-top:4px;font-size:12px">${esc(pendingRx.estText)}</div>` : ''}
      </div>
      <table class="bfs-tbl"><thead><tr><th>操作参数</th><th>下发前</th><th>目标设定</th><th>调整量</th></tr></thead><tbody>${rows}</tbody></table>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <button class="bfs-btn green" onclick="BFSANDBOX.openApproveDrawer()">提交工长审批签字</button>
        <button class="bfs-btn" onclick="BFSANDBOX.rejectRx()">驳回处方</button>
      </div>`;
    } else if (lastInterlockReport && !lastInterlockReport.ok) {
      // 拦截后保持显示最近一次合法处方或提示
      rxHTML = `<div style="padding:10px 12px;border:1px solid rgba(220,38,38,.35);background:var(--danger-bg);border-radius:6px;font-size:12.5px;color:var(--danger)">
        上一笔外部/手动指令已被安全联锁拦截，未写入任何设备参数。可在上方点击「运行智能体寻优」生成合法合规处方单。
      </div>`;
    } else {
      if (lastExecutedRx) {
        rxHTML = `<div style="padding:11px 12px;border-radius:6px;background:var(--ok-bg);border:1px solid rgba(22,163,74,.3);font-size:12px;line-height:1.7;color:var(--text)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px"><strong style="color:var(--ok)">✓ 处方已下发并在世界 B 执行中</strong><span style="color:var(--text-muted)">${esc(lastExecutedRx.executedAt || '')}</span></div>
          <div>下发参数：风温 <strong>${Number(worldParams.blastTemp).toFixed(1)}℃</strong> · 布料角 <strong>${Number(worldParams.angle).toFixed(2)}°</strong> · 煤比 <strong>${worldParams.coal}</strong> kg/t · 富氧 <strong>${worldParams.oxygen}%</strong></div>
          <div style="color:var(--text-secondary);margin-top:3px">当前实时干焦比 ${(liveB || INDSIM.bfSteady(worldParams)).cokeRate.toFixed(2)} kg/t（基准 ${baseWorldParams ? INDSIM.bfSteady(baseWorldParams).cokeRate.toFixed(2) : '366.58'}）。可再次点击上方寻优生成下一轮微调提案。</div>
        </div>`;
      } else {
        rxHTML = `<div style="padding:14px 12px;border:1px dashed var(--border-strong);border-radius:6px;color:var(--text-muted);font-size:12.5px;line-height:1.7;text-align:center">
          尚未生成调参处方。<br>点击「运行智能体寻优」后，系统将在日常稳态微调窗口内搜索最低燃料成本参数，生成处方单并送入工长审批流。
        </div>`;
      }
    }

    // 联锁校验报告面板
    let interlockHTML = `<div style="font-size:12px;color:var(--text-muted)">尚未执行写入测试。每次写入都会先经过 ${INDSIM.BF_INTERLOCKS.length} 条硬编码安全联锁校验。</div>`;
    if (lastInterlockReport) {
      const r = lastInterlockReport;
      interlockHTML = `<div style="margin-bottom:8px;font-size:12.5px">
        <span class="bfs-pill ${r.ok ? 'bfs-ok' : 'bfs-danger'}">${r.ok ? '联锁全部通过 · 允许写入' : '硬联锁拒绝 · 已阻断写入'}</span>
        <span style="margin-left:6px;color:var(--text-secondary)">${esc(r.time)} · 来源：${esc(r.sourceLabel)}</span>
      </div>
      ${r.rawPayloadText ? `<div class="bfs-code" style="margin-bottom:8px">${esc(r.rawPayloadText)}</div>` : ''}
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px">
        ${INDSIM.BF_INTERLOCKS.map(rule => {
          const hit = r.violations.find(v => v.code === rule.code);
          return `<div style="font-size:11px;padding:5px 7px;border-radius:4px;border:1px solid ${hit ? 'rgba(220,38,38,.4)' : 'var(--border)'};background:${hit ? 'var(--danger-bg)' : 'var(--bg-subtle)'};color:${hit ? 'var(--danger)' : 'var(--text-muted)'}">
            <strong>${rule.code}</strong> ${hit ? '✕ 触发拦截' : '✓ 通过'}
          </div>`;
        }).join('')}
      </div>
      ${!r.ok ? `<div style="margin-top:7px;font-size:11.5px;color:var(--danger)">${r.violations.map(v => esc(v.code + '：' + v.desc)).join('<br>')}</div>` : ''}`;
    }

    // 寻优结果摘要
    let optSummaryHTML = '';
    if (optResult) {
      const o = optResult;
      optSummaryHTML = `<div style="margin-top:10px;padding:10px;border-radius:6px;background:var(--bg-subtle);border:1px solid var(--border);font-size:12px;line-height:1.7;color:var(--text)">
        <div style="display:flex;justify-content:space-between"><span>正演模型评估次数</span><strong>${o.evalCount} 次（耗时 ${o.elapsedMs} ms）</strong></div>
        <div style="display:flex;justify-content:space-between"><span>干焦比变化</span><strong style="color:var(--ok)">${o.baseSteady.cokeRate.toFixed(2)} → ${o.bestSteady.cokeRate.toFixed(2)} kg/t（-${o.cokeSaveKg} kg/t）</strong></div>
        <div style="display:flex;justify-content:space-between"><span>煤气利用率 ηCO</span><strong>${o.baseSteady.etaCO.toFixed(2)}% → ${o.bestSteady.etaCO.toFixed(2)}%</strong></div>
        <div style="display:flex;justify-content:space-between"><span>预计净燃料成本节约</span><strong style="color:var(--ok);font-size:14px">${o.savePerTon.toFixed(2)} 元/吨铁</strong></div>
      </div>`;
    }

    return `<div class="bfs-grid bfs-g8">
      <div style="display:flex;flex-direction:column;gap:14px;min-width:0">
        <div id="bfTwinSlot"></div>

        <div class="panel">
          <div class="panel-head">
            <div class="panel-title">平行世界热惯性推演：稳温降焦验证（大滞后 τ=34 分钟）<span class="panel-sub">仿真时钟 ${(simClockMin / 60).toFixed(1)} h（+${simClockMin} min）</span></div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button class="bfs-btn sm" onclick="BFSANDBOX.stepMinutes(30)">推进 +30 min</button>
              <button class="bfs-btn sm" onclick="BFSANDBOX.stepMinutes(120)">快进 +2 h</button>
              <button class="bfs-btn sm" id="bfAutoBtn" onclick="BFSANDBOX.toggleSimTimer()">连续推演</button>
            </div>
          </div>
          <div class="panel-body">
            ${renderSimChartSVG()}
            <div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:6px;font-size:11.5px;color:var(--text-secondary)">
              <span><i style="display:inline-block;width:14px;height:3px;background:#2563eb;vertical-align:middle;margin-right:4px"></i>世界 A 铁水温度</span>
              <span><i style="display:inline-block;width:14px;height:3px;background:#16a34a;vertical-align:middle;margin-right:4px"></i>世界 B 干预后（下发干预按 34min 时间常数趋近：铁水温度稳定在窗口内、干焦比下降）</span>
            </div>
          </div>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:14px;min-width:0">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">① 炉温配比寻优控制台</div><button class="bfs-btn sm" onclick="BFSANDBOX.resetWorld()">复位基准</button></div>
          <div class="panel-body">
            <div class="bfs-field"><label>热风温度设定 <span id="lblBT">${worldParams.blastTemp}</span> ℃</label><input type="range" min="1080" max="1230" step="1" value="${worldParams.blastTemp}" oninput="document.getElementById('lblBT').textContent=this.value" id="inBT"></div>
            <div class="bfs-field"><label>喷吹煤比 <span id="lblCL">${worldParams.coal}</span> kg/t</label><input type="range" min="125" max="175" step="1" value="${worldParams.coal}" oninput="document.getElementById('lblCL').textContent=this.value" id="inCL"></div>
            <div class="bfs-field"><label>外环布料档位角 <span id="lblAG">${Number(worldParams.angle).toFixed(2)}</span> °</label><input type="range" min="31" max="43" step="0.1" value="${worldParams.angle}" oninput="document.getElementById('lblAG').textContent=Number(this.value).toFixed(2)" id="inAG"></div>
            <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:8px">富氧率当前 ${worldParams.oxygen}%（富氧作为工艺常量参与寻优成本，不在微调域内盲目加氧；干焦比由机理模型按煤焦置换与风温平衡自动推算）。</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="bfs-btn primary" id="btnOptRun" onclick="BFSANDBOX.runOptimize()">▶ 运行智能体寻优</button>
              <button class="bfs-btn" onclick="BFSANDBOX.previewSliders()">试算滑块稳态（不改参数）</button>
            </div>
            <div id="bfSliderPreview" style="margin-top:8px"></div>
            ${optSummaryHTML}
          </div>
        </div>

        <div class="panel">
          <div class="panel-head"><div class="panel-title">② 调参处方单与工长审批</div></div>
          <div class="panel-body">${rxHTML}</div>
        </div>

        <div class="panel" id="interlockPanel">
          <div class="panel-head"><div class="panel-title">③ 写路径安全联锁实测</div></div>
          <div class="panel-body">
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
              <button class="bfs-btn sm" onclick="BFSANDBOX.testManualOverlimit()">手动越限参数写入测试</button>
              <button class="bfs-btn sm red" onclick="BFSANDBOX.injectHallucination()">模拟外部 LLM 幻觉指令注入</button>
            </div>
            ${interlockHTML}
            <div style="margin-top:10px;font-size:11.5px;color:var(--text-secondary);line-height:1.6;padding:8px;background:var(--bg-subtle);border-radius:5px">
              架构原则：约束写在提示词里只是对话建议；本平台将速率限制、设备上限与工艺禁区硬编码在唯一参数写入函数（Write-Path）中。外部模型输出仅作候选提案，未经工长签字与安全联锁均不可改变高炉参数。
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="bfs-grid bfs-g2" style="margin-top:14px">
      <div class="panel">
        <div class="panel-head"><div class="panel-title">写路径执行与审批审计日志</div><span class="panel-sub">全量留痕 · 最近 40 条</span></div>
        <div class="panel-body bfs-log">
          ${auditLogs.length ? auditLogs.map(l => `<div class="bfs-log-item"><span style="color:var(--text-muted)">[${l.time}]</span> <span class="bfs-pill ${l.type === 'BLOCK' ? 'bfs-danger' : (l.type === 'WRITE' ? 'bfs-ok' : 'bfs-warn')}">${l.type}</span> <span style="color:${l.type === 'BLOCK' ? 'var(--danger)' : 'var(--text)'}">${esc(l.text)}</span></div>`).join('') : '<span class="text-muted">暂无审计事件。</span>'}
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><div class="panel-title">机理与口径说明（经得起推敲的边界）</div></div>
        <div class="panel-body" style="font-size:12.5px;color:var(--text-secondary);line-height:1.75">
          <p style="margin:0 0 6px"><strong>1. 模型性质：</strong>本沙盘采用公开高炉炼铁热平衡与物料平衡统计关系构建工程代理模型（布料档位角 → 煤气分布与 ηCO；风温 +100℃ → 焦比经验降幅约 15–16 kg；煤焦置换比边际递减），非 CFD 仿真，也非某特定钢厂 DCS 实测回放。</p>
          <p style="margin:0 0 6px"><strong>2. 成本拆解：</strong>吨铁综合燃料净成本 = 干焦比(kg/t)×焦炭到厂价 + 喷煤比(kg/t)×喷煤到厂价 + 富氧率×富氧制备成本。默认焦价 1850 元/t、煤价 1120 元/t、富氧制备成本 6.5 元/(t铁·%)（按吨铁风量 1550 Nm³、富氧 +1% 增纯氧约 15.5 Nm³、氧气单价 0.42 元/Nm³ 折算）。</p>
          <p style="margin:0"><strong>3. 年效益口径：</strong>页面所有「元/吨铁」「万元/年」均由当前仿真输出参数与价格实时相乘得出，不预设固定节约值；外部公开案例数字仅作行业参照，不计入本平台仿真结果。</p>
        </div>
      </div>
    </div>`;
  }

  function renderSimChartSVG() {
    if (!simHistory.length) {
      simHistory = [];
      for (let i = 24; i >= 0; i--) {
        const t = simClockMin - i * 5;
        simHistory.push({ t, aTHM: liveA.tHM, bTHM: liveB.tHM, aCoke: liveA.cokeRate, bCoke: liveB.cokeRate });
      }
    }
    const data = simHistory;
    const W = 680, H = 218, padL = 50, padR = 12, padT = 26, padB = 26, colGap = 34;
    const subW = (W - padL * 2 - colGap) / 2;
    const x1 = i => padL + subW * (i / Math.max(1, data.length - 1));
    const x2 = i => padL + subW + colGap + padL * 0 + (padL * 0) + subW * (i / Math.max(1, data.length - 1)) + padL - 8;
    // 用更简洁的两段横坐标：左子图区 [padL, padL+subW]，右子图区 [left2, left2+subW]
    const left2 = W - padL - subW - 6;
    const xL = i => padL + subW * (i / Math.max(1, data.length - 1));
    const xR = i => left2 + subW * (i / Math.max(1, data.length - 1));

    // 温度子图自适应刻度
    const tVals = data.flatMap(d => [d.aTHM, d.bTHM]);
    let tMin = Math.min.apply(null, tVals), tMax = Math.max.apply(null, tVals);
    const tPad = Math.max(0.3, (tMax - tMin) * 0.25);
    tMin -= tPad; tMax += tPad;
    const yT = v => padT + (H - padT - padB) * (1 - (v - tMin) / (tMax - tMin));
    // 焦比子图自适应刻度
    const cVals = data.flatMap(d => [d.aCoke, d.bCoke]);
    let cMin = Math.min.apply(null, cVals), cMax = Math.max.apply(null, cVals);
    const cPad = Math.max(0.5, (cMax - cMin) * 0.25);
    cMin -= cPad; cMax += cPad;
    const yC = v => padT + (H - padT - padB) * (1 - (v - cMin) / (cMax - cMin));

    const pA = data.map((d, i) => `${i ? 'L' : 'M'}${xL(i).toFixed(1)},${yT(d.aTHM).toFixed(1)}`).join(' ');
    const pB = data.map((d, i) => `${i ? 'L' : 'M'}${xL(i).toFixed(1)},${yT(d.bTHM).toFixed(1)}`).join(' ');
    const pCA = data.map((d, i) => `${i ? 'L' : 'M'}${xR(i).toFixed(1)},${yC(d.aCoke).toFixed(1)}`).join(' ');
    const pCB = data.map((d, i) => `${i ? 'L' : 'M'}${xR(i).toFixed(1)},${yC(d.bCoke).toFixed(1)}`).join(' ');
    const last = data[data.length - 1];
    const tTicks = [0, 0.25, 0.5, 0.75, 1].map(f => tMin + (tMax - tMin) * f);
    const cTicks = [0, 0.25, 0.5, 0.75, 1].map(f => cMin + (cMax - cMin) * f);

    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block">
      <text x="${padL + subW/2}" y="14" text-anchor="middle" font-size="11.5" font-weight="bold" fill="var(--text)">铁水物理温度（℃ · 自动缩放刻度）</text>
      ${tTicks.map(v => `<line x1="${padL}" y1="${yT(v)}" x2="${padL + subW}" y2="${yT(v)}" stroke="var(--border)" stroke-width="1"/><text x="${padL - 5}" y="${yT(v) + 3.5}" text-anchor="end" font-size="9.5" fill="var(--text-muted)">${v.toFixed(1)}</text>`).join('')}
      <path d="${pA}" fill="none" stroke="#2563eb" stroke-width="2.2"/>
      <path d="${pB}" fill="none" stroke="#16a34a" stroke-width="2.6"/>
      <text x="${padL}" y="${H - 8}" font-size="9.5" fill="var(--text-muted)">滑动窗口 T-${Math.round((simClockMin - data[0].t) / 60)} h ~ T</text>
      <text x="${padL + subW}" y="${H - 8}" text-anchor="end" font-size="9.5" fill="var(--text-muted)">A:${last.aTHM.toFixed(1)} / B:${last.bTHM.toFixed(1)}℃</text>

      <text x="${left2 + subW/2}" y="14" text-anchor="middle" font-size="11.5" font-weight="bold" fill="var(--text)">干焦比 kg/t（kg/t · 自动缩放刻度）</text>
      ${cTicks.map(v => `<line x1="${left2}" y1="${yC(v)}" x2="${left2 + subW}" y2="${yC(v)}" stroke="var(--border)" stroke-width="1"/><text x="${left2 - 5}" y="${yC(v) + 3.5}" text-anchor="end" font-size="9.5" fill="var(--text-muted)">${v.toFixed(1)}</text>`).join('')}
      <path d="${pCA}" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="4 3"/>
      <path d="${pCB}" fill="none" stroke="#16a34a" stroke-width="2.6"/>
      <text x="${left2}" y="${H - 8}" font-size="9.5" fill="var(--text-muted)">蓝虚线=世界 A 基准</text>
      <text x="${left2 + subW}" y="${H - 8}" text-anchor="end" font-size="9.5" font-weight="bold" fill="#16a34a">B 末值 ${last.bCoke.toFixed(2)}</text>
    </svg>`;
  }

  /* ========================= 老师傅经验规则库 ========================= */
  const METRIC_META = {
    tHM: { label: '铁水温度 (℃)', get: s => s.tHM },
    si: { label: '铁水 [Si] 含量 (%)', get: s => s.si },
    topTemp: { label: '炉顶煤气温度 (℃)', get: s => s.topTemp },
    etaCO: { label: '煤气利用率 ηCO (%)', get: s => s.etaCO },
    cokeRate: { label: '干焦比 (kg/t)', get: s => s.cokeRate },
    coalRate: { label: '喷煤比 (kg/t)', get: s => s.coalRate }
  };

  function rulesTabHTML() {
    const st = liveB || INDSIM.bfSteady(worldParams);
    return `<div style="padding:12px 14px;border:1px solid var(--brand-border);background:var(--brand-50);border-radius:8px;margin-bottom:14px;font-size:13px;line-height:1.75;color:var(--text)">
      <strong>手艺复刻逻辑：</strong>高炉老师傅的经验本质是「看到某类炉温、硅含量、煤气指标组合 → 做出特定方向的微调判断」。本平台把经验写成结构化 <code>IF 指标 条件 THEN 建议动作</code> 规则，与机理寻优共用同一套「工长审批 + 写路径硬联锁」安全通道。
      中小高炉（如县城小厂）可直接录入本厂师傅经验并立即用于当前炉况诊断，无需训练大模型。
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
      <button class="bfs-btn primary" onclick="BFSANDBOX.loadCountyMillScenario()">载入「中小高炉炉温向凉」情景</button>
      <button class="bfs-btn green" onclick="BFSANDBOX.runRuleDiagnosis()">按当前炉况运行经验规则诊断</button>
    </div>
    <div class="bfs-grid bfs-g8">
      <div class="panel">
        <div class="panel-head"><div class="panel-title">老师傅经验规则库（${builtinRules.length} 条）</div><span class="panel-sub">自定义规则保存在本机浏览器</span></div>
        <div class="panel-body flush">
          <div style="overflow-x:auto"><table class="bfs-tbl bfs-tbl-rules">
            <thead><tr><th>规则</th><th>触发条件（IF）</th><th>建议动作（THEN）</th><th>来源 / 状态</th><th>操作</th></tr></thead>
            <tbody>
              ${builtinRules.map(r => `<tr style="${!r.enabled ? 'opacity:.5' : ''}">
                <td><strong>${esc(r.name)}</strong><div class="text-muted" style="font-size:11px">${esc(r.id)}</div></td>
                <td style="font-family:var(--font-mono)">${esc(METRIC_META[r.metric] ? METRIC_META[r.metric].label.split(' ')[0] : r.metric)} ${esc(r.op)} ${r.threshold}</td>
                <td>${esc(r.actionText)}</td>
                <td style="font-size:11.5px;color:var(--text-muted)">${r.builtin === false ? '<span class="bfs-pill bfs-ok">本厂录入</span>' : esc(r.source)}<br>${r.enabled ? '已启用' : '已停用'}</td>
                <td><button class="bfs-btn sm" onclick="BFSANDBOX.toggleRule('${r.id}')">${r.enabled ? '停用' : '启用'}</button> ${r.builtin === false ? `<button class="bfs-btn sm" onclick="BFSANDBOX.delRule('${r.id}')">删</button>` : ''}</td>
              </tr>`).join('')}
            </tbody>
          </table></div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:14px">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">录入本厂老师傅经验</div></div>
          <div class="panel-body">
            <div class="bfs-field"><label>经验口诀 / 名称</label><input id="crName" placeholder="例：炉凉见风先稳风，小幅补热不冒进" value="县城小高炉炉凉稳风补热经验"></div>
            <div class="bfs-field"><label>监测指标</label><select id="crMetric">${Object.keys(METRIC_META).map(k => `<option value="${k}" ${k === 'si' ? 'selected' : ''}>${METRIC_META[k].label}</option>`).join('')}</select></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
              <div class="bfs-field"><label>判断条件</label><select id="crOp"><option value="<" selected>低于 (&lt;)</option><option value=">">高于 (&gt;)</option></select></div>
              <div class="bfs-field"><label>阈值</label><input type="number" id="crTh" step="0.01" value="0.29"></div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
              <div class="bfs-field"><label>建议调风温 (℃)</label><input type="number" id="crBT" value="8"></div>
              <div class="bfs-field"><label>建议调煤比 (kg/t)</label><input type="number" id="crCL" value="0"></div>
            </div>
            <div class="bfs-field"><label>建议调布料角 (°)</label><input type="number" id="crAG" step="0.1" value="0.3"></div>
            <button class="bfs-btn primary" style="width:100%" onclick="BFSANDBOX.addCustomRule()">保存规则并加入诊断库</button>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:8px">提示：录入的调整幅度若超出安全联锁（如风温单次 +25℃），下发时仍会被硬联锁拦截——经验可以传承，安全底线不可越权。</div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">本轮经验诊断命中结果</div></div>
          <div class="panel-body" id="ruleHitBox">
            ${ruleHits.length ? ruleHits.map(h => `<div style="padding:8px 10px;border:1px solid var(--warn);background:var(--warn-bg);border-radius:6px;margin-bottom:8px;font-size:12px">
              <strong>${esc(h.rule.name)}</strong>（实测 ${esc(h.rule.metric)} = ${h.currentValue}，条件 ${h.rule.op} ${h.rule.threshold}）<br>→ 建议：${esc(h.rule.actionText)}
            </div>`).join('') + `<button class="bfs-btn green" style="width:100%" onclick="BFSANDBOX.mergeRuleHitsToRx()">合并命中规则生成调参处方并送审</button>` : '<span class="text-muted" style="font-size:12px">尚未运行诊断或当前炉况未命中规则。点击上方「载入中小高炉炉温向凉情景」后再运行诊断可观察规则触发。</span>'}
          </div>
        </div>
      </div>
    </div>`;
  }

  /* ========================= 能耗账本与公开案例核验 ========================= */
  function costTabHTML() {
    const o = optResult || INDSIM.bfOptimize(baseWorldParams, prices);
    const stBase = INDSIM.bfSteady(baseWorldParams);
    const stOpt = o.bestSteady;
    const cBase = INDSIM.bfCost(stBase, prices), cOpt = INDSIM.bfCost(stOpt, prices);
    const save = cBase.total - cOpt.total;
    const bao = INDSIM.bfBaosteelBenchmark(prices);

    return `<div class="bfs-grid bfs-g8">
      <div class="panel">
        <div class="panel-head"><div class="panel-title">吨铁燃料成本逐分拆解（基准 vs 寻优后）</div><span class="panel-sub">全部数字随下方价格实时重算</span></div>
        <div class="panel-body flush">
          <div style="overflow-x:auto"><table class="bfs-tbl">
            <thead><tr><th>成本项</th><th>计算口径</th><th>基准工况</th><th>寻优工况</th><th>差额（基准-寻优）</th></tr></thead>
            <tbody>
              <tr><td>干焦消耗成本</td><td>焦比 (kg/t) × 焦炭单价 (元/kg)</td><td>${stBase.cokeRate.toFixed(2)} kg → ${cBase.cokeCost.toFixed(2)} 元</td><td>${stOpt.cokeRate.toFixed(2)} kg → ${cOpt.cokeCost.toFixed(2)} 元</td><td style="color:var(--ok);font-weight:700">+${(cBase.cokeCost - cOpt.cokeCost).toFixed(2)} 元</td></tr>
              <tr><td>喷吹煤粉成本</td><td>煤比 (kg/t) × 煤粉单价 (元/kg)</td><td>${stBase.coalRate.toFixed(2)} kg → ${cBase.coalCost.toFixed(2)} 元</td><td>${stOpt.coalRate.toFixed(2)} kg → ${cOpt.coalCost.toFixed(2)} 元</td><td style="color:${cBase.coalCost - cOpt.coalCost >= 0 ? 'var(--ok)' : 'var(--danger)'};font-weight:700">${(cBase.coalCost - cOpt.coalCost >= 0 ? '+' : '') + (cBase.coalCost - cOpt.coalCost).toFixed(2)} 元</td></tr>
              <tr><td>富氧制备成本</td><td>富氧率 (%) × 单位富氧成本 (元/t铁·%)</td><td>${baseWorldParams.oxygen}% → ${cBase.oxyCost.toFixed(2)} 元</td><td>${o.bestParams.oxygen}% → ${cOpt.oxyCost.toFixed(2)} 元</td><td>+${(cBase.oxyCost - cOpt.oxyCost).toFixed(2)} 元</td></tr>
              <tr style="background:var(--bg-subtle);font-weight:700"><td>吨铁综合燃料成本合计</td><td>三项求和</td><td>${cBase.total.toFixed(2)} 元/t</td><td>${cOpt.total.toFixed(2)} 元/t</td><td style="color:var(--ok);font-size:15px">净省 ${save.toFixed(2)} 元/吨铁</td></tr>
            </tbody>
          </table></div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><div class="panel-title">原料价格与产量参数</div></div>
        <div class="panel-body">
          <div class="bfs-field"><label>干焦到厂价（元/吨）</label><input type="number" id="prCoke" value="${prices.cokePrice}" onchange="BFSANDBOX.updatePrices()"></div>
          <div class="bfs-field"><label>喷吹煤到厂价（元/吨）</label><input type="number" id="prCoal" value="${prices.coalPrice}" onchange="BFSANDBOX.updatePrices()"></div>
          <div class="bfs-field"><label>集团年铁水产量口径（万吨铁/年）</label><input type="number" id="prAnn" value="${prices.annualIronWan}" onchange="BFSANDBOX.updatePrices()"></div>
          <div class="bfs-field"><label>单座大高炉年铁水产量（万吨铁/年）</label><input type="number" id="prSingle" value="${prices.singleFurnaceWan}" onchange="BFSANDBOX.updatePrices()"></div>
        </div>
      </div>
    </div>

    <div class="bfs-kpis" style="margin-top:14px">
      ${kpiHTML('单座高炉年降本测算', (save * prices.singleFurnaceWan).toFixed(0), '万元/年', `${prices.singleFurnaceWan} 万吨铁/年 × ${save.toFixed(2)} 元/t`)}
      ${kpiHTML('千万吨级集团年降本测算', (save * prices.annualIronWan).toFixed(0), '万元/年', `${prices.annualIronWan} 万吨铁/年 × ${save.toFixed(2)} 元/t`)}
      ${kpiHTML('宝钢公开口径换算核验', bao.singleSaveWan.toFixed(1), '万元/年', `吨铁燃料降 ${bao.fuelSaveKg} kg × 焦当量单价折算 ${bao.costSavePerTon} 元/t × ${bao.singleAnnualIronWan} 万吨铁`)}
      ${kpiHTML('本沙盘模型测得吨铁节约', save.toFixed(2), '元/吨铁', '对照公开案例文章约 5 元/吨口径')}
    </div>

    <div class="panel">
      <div class="panel-head"><div class="panel-title">外部公开案例与政策对标（引用口径核验，非本平台既有客户业绩）</div></div>
      <div class="panel-body flush">
        <div style="overflow-x:auto"><table class="bfs-tbl">
          <thead><tr><th>主体 / 文件</th><th>公开口径数据</th><th>来源性质与核验链接</th><th>本沙盘对应复现模块</th></tr></thead>
          <tbody>
            <tr><td><strong>国务院「人工智能+」行动意见</strong><br><span class="text-muted">国发〔2025〕11号，2025-08-21</span></td><td>到 2027 年新一代智能终端、智能体等应用普及率超 70%；到 2030 年超 90%</td><td><a href="https://www.gov.cn/gongbao/2025/issue_12266/202509/content_7039598.html" target="_blank" rel="noopener" style="color:var(--brand-600)">中国政府网国务院公报原文（2027-01-02 核验）</a></td><td>政策页面与 PPT 政策目标页</td></tr>
            <tr><td><strong>钢铁高炉节能公开案例</strong><br><span class="text-muted">公众号文章公开引用</span></td><td>年产千万吨规模高炉旁，每吨省约 5 元能耗对应年增约 5000 万元纯利；复刻二十年老师傅手艺给县城小厂</td><td><a href="https://mp.weixin.qq.com/s/D1Jica9bhbKSFgYhXLcCDw" target="_blank" rel="noopener" style="color:var(--brand-600)">公众号原文（一枚长跑队员，2026-12-28）</a>；属文章观点与行业量级测算</td><td>当前模块 Tab1 寻优 + Tab2 经验规则复刻</td></tr>
            <tr><td><strong>宝钢 / 永钢 / 鞍钢</strong><br><span class="text-muted">截图 AI 问答引用口径</span></td><td>宝钢：吨铁燃料降 2 kg、单座高炉年降本超千万；永钢：异常响应 +83%、交接班 30→5 min；鞍钢：53 个智能体、日均处理业务超 2000 项</td><td>公开资料截图中 AI 问答引用口径（未独立逐项核对各企业年报，按引用口径标注）</td><td>宝钢 -2kg 换算已在上表按吨铁燃料单价独立验算；其余作为行业标杆参考</td></tr>
            <tr><td><strong>天津港</strong><br><span class="text-muted">公众号文章公开引用</span></td><td>排班计划 24h → 10min；货轮在港时间省 7%；300 万标箱码头年增收 2900 万元</td><td><a href="https://mp.weixin.qq.com/s/D1Jica9bhbKSFgYhXLcCDw" target="_blank" rel="noopener" style="color:var(--brand-600)">公众号原文第五节（公开报道引用口径）</a></td><td>左侧菜单「港口智能调度沙盘」模块</td></tr>
            <tr><td><strong>山东能源煤矿 / 选煤厂</strong><br><span class="text-muted">公众号文章公开引用</span></td><td>视觉识别准确率超 95%；缺陷样本筛选节省 85% 人工标注量</td><td><a href="https://mp.weixin.qq.com/s/D1Jica9bhbKSFgYhXLcCDw" target="_blank" rel="noopener" style="color:var(--brand-600)">公众号原文第五节（公开报道引用口径）</a></td><td>左侧菜单「煤矿视觉与选煤寻优」模块</td></tr>
          </tbody>
        </table></div>
      </div>
    </div>`;
  }

  function viewSandbox() {
    if (!liveA || !liveB) {
      initLive();
      loadRules();
      const c = INDSIM.bfCost(liveB, prices);
      logAudit('INIT', `高炉机理模型初始化完成：世界 A 基准铁水温度 ${liveA.tHM}℃、干焦比 ${liveA.cokeRate} kg/t、吨铁燃料成本 ${c.total.toFixed(2)} 元/t。写路径安全联锁已激活。`);
    }
    // 非 main tab 时确保三维已释放，避免后台空跑
    if (curTab !== 'main') { disposeTwin(); stopSimTimer(); }
    return `${CSS}
      <div class="page-head">
        <div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <h2 style="margin:0">高炉炉温配比寻优与硬联锁工业智能体</h2>
            <span class="bfs-pill bfs-ok">工艺代理模型 · 可交互最小闭环</span>
          </div>
          <div class="text-muted" style="font-size:12.5px;margin-top:5px">对象参照：3200 m³ 大型高炉典型内型 · 机理仿真 + 工长审批流 + 写路径硬联锁（不写提示词口号，只跑可验证闭环） · 三维模型与数据均为仿真示意</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="bfs-btn sm" onclick="App.go('portagent')">港口调度沙盘 →</button>
          <button class="bfs-btn sm" onclick="App.go('mineralagent')">煤矿与选煤沙盘 →</button>
        </div>
      </div>
      <div class="bfs-tabs">
        <button class="bfs-tab ${curTab === 'main' ? 'active' : ''}" onclick="BFSANDBOX.setTab('main')">① 三维平行世界与炉温配比寻优</button>
        <button class="bfs-tab ${curTab === 'rules' ? 'active' : ''}" onclick="BFSANDBOX.setTab('rules')">② 老师傅手艺复刻规则库</button>
        <button class="bfs-tab ${curTab === 'cost' ? 'active' : ''}" onclick="BFSANDBOX.setTab('cost')">③ 吨铁能耗账本与公开口径核验</button>
      </div>
      <div id="bfLiveKpis"></div><div id="bfSandboxBody">${curTab === 'main' ? mainTabHTML() : (curTab === 'rules' ? rulesTabHTML() : costTabHTML())}</div>`;
  }


  let twinPanelNode = null;
  function ensureTwinPanelNode() {
    if (twinPanelNode) {
      // 更新按钮文案
      const btns = twinPanelNode.querySelectorAll('button');
      if (btns[0]) btns[0].textContent = cutaway ? '关闭剖面透视' : '剖面透视内部炉料';
      if (btns[1]) btns[1].textContent = autoRotate ? '暂停旋转' : '缓慢旋转';
      return twinPanelNode;
    }
    const div = document.createElement('div');
    div.className = 'panel';
    div.innerHTML = `<div class="panel-head">
        <div class="panel-title">三维数字孪生 · 平行对照世界（拖拽旋转 / 滚轮缩放 / 点击部件读物模型）<span class="panel-sub"><span id="bfTwinLiveCompare">单渲染器双场景同步视角</span></span></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button class="bfs-btn sm" onclick="BFSANDBOX.toggleCutaway()">剖面透视内部炉料</button>
          <button class="bfs-btn sm" onclick="BFSANDBOX.toggleAutoRotate()">缓慢旋转</button>
        </div>
      </div>
      <div class="panel-body" style="padding:10px">
        <div class="bfs-twin-wrap" id="bfTwinHost">
          <div class="bfs-twin-tag left">世界 A · 基准工况<span class="bfs-tag-sub">（老师傅原参数持续运行）</span></div>
          <div class="bfs-twin-tag right">世界 B · 干预工况<span class="bfs-tag-sub">（寻优+审批后炉况）</span></div>
          <div class="bfs-divider"></div>
        </div>
        <div id="bfPartInfo" style="margin-top:8px;padding:8px 10px;background:var(--bg-subtle);border:1px solid var(--border);border-radius:5px;font-size:12px;color:var(--text-secondary)">点击上方任一高炉模型的炉顶料罐、热风炉、炉身、热风围管或铁水罐，可读取该部位对应物理模型实时读数。炉顶至炉缸采用串罐布料—软熔带—炉缸铁水三层剖面结构。</div>
      </div>`;
    twinPanelNode = div;
    return twinPanelNode;
  }

  function attachTwinToSlot() {
    const slot = document.getElementById('bfTwinSlot');
    if (!slot) return;
    const node = ensureTwinPanelNode();
    if (node.parentNode !== slot) slot.appendChild(node);
    if (!renderer) mountTwin();
  }

  function refreshBody(rebuild3d) {
    const body = document.getElementById('bfSandboxBody');
    if (!body) return;
    if (curTab !== 'main') { body.innerHTML = curTab === 'rules' ? rulesTabHTML() : costTabHTML(); return; }
    body.innerHTML = mainTabHTML();
    attachTwinToSlot();
    // 同步刷新顶部 KPI（位于 body 外部也兼容）
    syncKPIs();
  }

  function syncKPIs() {
    const stA = liveA || INDSIM.bfSteady(baseWorldParams);
    const stB = liveB || INDSIM.bfSteady(worldParams);
    const cA = INDSIM.bfCost(stA, prices), cB = INDSIM.bfCost(stB, prices);
    const ba = document.getElementById('bfBadgeA'), bb = document.getElementById('bfBadgeB');
    if (ba) ba.textContent = '世界 A 基准运行 · 干焦比 ' + stA.cokeRate.toFixed(2) + ' kg/t · ηCO ' + Number(stA.etaCO).toFixed(2) + '%';
    if (bb) {
      const sv = cA.total - cB.total;
      bb.textContent = '世界 B 干预运行 · 干焦比 ' + stB.cokeRate.toFixed(2) + ' kg/t · 成本较 A ' + (sv >= 0.01 ? '省 ' + sv.toFixed(2) : (sv <= -0.01 ? '增 +' + (-sv).toFixed(2) : '持平')) + ' 元/t';
    }
    const tc = document.getElementById('bfTwinLiveCompare'); if (tc) tc.textContent = '实时对照：A ' + stA.cokeRate.toFixed(2) + ' kg/t vs B ' + stB.cokeRate.toFixed(2) + ' kg/t';
    const host = document.getElementById('bfLiveKpis');
    if (!host) return;
    const saveNow = cA.total - cB.total;
    host.innerHTML = `<div class="bfs-kpis">
      ${kpiHTML('世界 B 铁水物理温度', stB.tHM.toFixed(2), '℃', `基准 A：${stA.tHM.toFixed(1)}℃（目标窗口 1493–1516℃）`)}
      ${kpiHTML('铁水含硅 [Si]', stB.si.toFixed(3), '%', `基准 A：${stA.si.toFixed(3)}%（合格区间 0.25–0.55%）`)}
      ${kpiHTML('世界 B 干焦比', stB.cokeRate.toFixed(2), 'kg/t', `基准 A：${stA.cokeRate.toFixed(2)} kg/t · 煤气利用率 ηCO ${stB.etaCO}%`)}
      ${kpiHTML('吨铁综合燃料净成本', cB.total.toFixed(2), '元/t', `较基准已降 ${saveNow.toFixed(2)} 元/t（实时热惯性推算值）`, saveNow > 0.01 ? '#16a34a' : null)}
    </div>`;
  }

  // 挂载入口：由 app.js 在视图插入 DOM 后调用
  function mount() {
    const lk = document.getElementById('bfLiveKpis');
    if (lk) lk.style.display = curTab === 'main' ? '' : 'none';
    if (curTab === 'main') { attachTwinToSlot(); syncKPIs(); }
  }

  /* ============================== 交互动作 ============================== */
  const BFSANDBOX = {
    viewSandbox, mount,
    dispose() { disposeTwin(); stopSimTimer(); },

    setTab(t) {
      curTab = t;
      if (t !== 'main') { disposeTwin(); stopSimTimer(); }
      else { disposeTwin(); }
      App.render();
      if (curTab === 'main') mount();
    },

    runOptimize() {
      optResult = INDSIM.bfOptimize(worldParams, prices);
      const o = optResult;
      const d = o.totalDelta;
      pendingRx = {
        source: 'agent',
        title: `智能体工艺寻优处方（正演模型评估 ${o.evalCount} 次）`,
        deltas: d,
        beforeParams: Object.assign({}, worldParams),
        estText: `预计稳态效果：干焦比 ${o.baseSteady.cokeRate.toFixed(2)} → ${o.bestSteady.cokeRate.toFixed(2)} kg/t（降 ${o.cokeSaveKg} kg/t），ηCO ${o.baseSteady.etaCO.toFixed(2)}% → ${o.bestSteady.etaCO.toFixed(2)}%，吨铁净燃料成本节约 ${o.savePerTon.toFixed(2)} 元。`
      };
      logAudit('PLAN', `智能体完成约束模式搜索（${o.evalCount} 次正演评估），生成调参处方：风温 ${d.blastTempDelta >= 0 ? '+' : ''}${d.blastTempDelta}℃、煤比 ${d.coalDelta} kg/t、布料角 ${d.angleDelta}°，预计净省 ${o.savePerTon.toFixed(2)} 元/t。处方进入待审批状态。`);
      refreshBody(false);
      UI.toast('已生成寻优处方单，请提交工长审批签字后下发', 'ok');
    },

    previewSliders() {
      const p = Object.assign({}, worldParams, {
        blastTemp: Number(document.getElementById('inBT').value),
        coal: Number(document.getElementById('inCL').value),
        angle: Number(document.getElementById('inAG').value)
      });
      const s = INDSIM.bfSteady(p);
      const c = INDSIM.bfCost(s, prices);
      const cur = INDSIM.bfCost(INDSIM.bfSteady(worldParams), prices);
      document.getElementById('bfSliderPreview').innerHTML = `<div style="font-size:12px;padding:8px;background:var(--bg-subtle);border:1px solid var(--border);border-radius:5px">
        滑块试算（未下发）：铁水温度 <strong>${s.tHM.toFixed(1)}℃</strong>、干焦比 <strong>${s.cokeRate.toFixed(2)} kg/t</strong>、吨铁燃料成本 <strong>${c.total.toFixed(2)} 元/t</strong>（较当前 ${(c.total - cur.total >= 0 ? '+' : '') + (c.total - cur.total).toFixed(2)} 元/t）。<br>
        <button class="bfs-btn sm" style="margin-top:6px" onclick="BFSANDBOX.manualRx()">将滑块参数作为人工手动调参送审</button>
      </div>`;
      window._bfsManualTarget = p;
    },

    manualRx() {
      const p = window._bfsManualTarget;
      if (!p) return;
      pendingRx = {
        source: 'manual',
        title: '人工手动调参处方',
        beforeParams: Object.assign({}, worldParams),
        deltas: {
          blastTempDelta: +(p.blastTemp - worldParams.blastTemp).toFixed(2),
          oxygenDelta: +(p.oxygen - worldParams.oxygen).toFixed(3),
          coalDelta: +(p.coal - worldParams.coal).toFixed(3),
          angleDelta: +(p.angle - worldParams.angle).toFixed(3)
        }
      };
      logAudit('PLAN', `人工创建手动调参处方（风温 ${pendingRx.deltas.blastTempDelta}℃），进入待审批状态。`);
      refreshBody(false);
    },

    openApproveDrawer() {
      if (!pendingRx) return;
      const d = pendingRx.deltas;
      // 审批抽屉内预演一次联锁检查，让工长签字时就能看到是否合规
      const preChk = INDSIM.bfInterlockCheck(worldParams, d);
      const html = `
        <div style="font-size:13px;color:var(--text);line-height:1.7">
          <p style="margin-top:0"><strong>待批处方：</strong>${esc(pendingRx.title)}</p>
          <p>调参内容：热风温度 ${(d.blastTempDelta >= 0 ? '+' : '') + d.blastTempDelta.toFixed(2)}℃、富氧率 ${(d.oxygenDelta >= 0 ? '+' : '') + d.oxygenDelta.toFixed(2)}%、喷煤比 ${(d.coalDelta >= 0 ? '+' : '') + d.coalDelta.toFixed(2)} kg/t、布料角 ${(d.angleDelta >= 0 ? '+' : '') + d.angleDelta.toFixed(2)}°。</p>
          <div style="padding:10px;border-radius:6px;background:${preChk.ok ? 'var(--ok-bg)' : 'var(--danger-bg)'};color:${preChk.ok ? 'var(--ok)' : 'var(--danger)'};margin:10px 0;font-size:12.5px">
            写路径预检结果：${preChk.ok ? `通过全部 ${INDSIM.BF_INTERLOCKS.length} 条安全联锁，可批准下发。` : '违反安全联锁（' + preChk.violations.map(v => v.code).join('、') + '），即便签字批准，系统底层联锁仍将拒绝执行！'}
          </div>
          <div class="bfs-field"><label>审批人工号 / 姓名（签字留痕）</label><input id="apprSigner" value="值班工长-王师傅" style="padding:8px;border:1px solid var(--border);border-radius:5px;background:var(--bg-panel);color:var(--text)"></div>
          <label style="display:flex;gap:8px;align-items:flex-start;font-size:12.5px;margin:12px 0">
            <input type="checkbox" id="apprAck" checked style="margin-top:3px">
            <span>本人已核对铁水物理热、炉顶煤气温度与风温变动速率边界，知悉本系统仅向仿真控制模型写参数、不直连真实 PLC，并承担本次审批确认责任。</span>
          </label>
          <div style="display:flex;gap:10px">
            <button class="bfs-btn green" style="flex:1" onclick="BFSANDBOX.approveAndWrite()">签字批准并下发写路径</button>
            <button class="bfs-btn" onclick="UI.closeDrawer()">暂不审批</button>
          </div>
        </div>`;
      UI.drawer('工长审批 · 人机协同安全签字', html, 'AI 仅作为参谋提交提案，批准与下发权责归属于值班工长');
    },

    approveAndWrite() {
      const signer = (document.getElementById('apprSigner') || {}).value || '值班工长';
      const ack = document.getElementById('apprAck') && document.getElementById('apprAck').checked;
      if (!ack) { UI.toast('请先勾选确认已核对安全边界', 'warn'); return; }
      UI.closeDrawer();
      if (pendingRx) lastExecutedRx = Object.assign({ executedAt: new Date().toLocaleTimeString('zh-CN', { hour12: false }) }, pendingRx);
      const res = writeParamsThroughGuard('工长签字批准（' + signer + '）', pendingRx ? pendingRx.deltas : {});
      pendingRx = null;
      // 下发后自动推进 15 分钟让炉温曲线开始响应
      stepSim(15);
      refreshBody(false);
      if (res.ok) UI.toast('工长已签字批准，参数经硬联锁通过并写入控制模型', 'ok');
      else UI.toast('联锁拒绝：未写入任何参数', 'danger');
    },

    rejectRx() {
      if (!pendingRx) return;
      logAudit('BLOCK', `工长驳回处方：「${pendingRx.title}」，驳回原因：现场工况暂不适用。参数未做任何更改。`);
      pendingRx = null;
      refreshBody(false);
      UI.toast('处方已驳回，未写入任何参数');
    },

    testManualOverlimit() {
      // 绕过审批直接调用写路径接口，模拟未经授权/越限的手动写入
      const badDeltas = { blastTempDelta: 28, oxygenDelta: 1.6, coalDelta: 0, angleDelta: 0 };
      const res = writeParamsThroughGuard('越限手动直写接口测试（绕过审批）', badDeltas, 'HTTP POST /api/bf/setpoint  { "blast_temp_delta": +28, "oxygen_delta": +1.6 }');
      refreshBody(false);
      if (!res.ok) UI.toast('硬联锁已拦截越限写入：参数未改变', 'warn');
    },

    injectHallucination() {
      // 模拟外部 LLM 返回危险 JSON 指令：多条安全边界同时越限
      const payload = {
        reasoning: '当前炉温 1499.67℃ 仍有上升空间，建议立即大幅提升风温 80℃ 并提富氧 6% 强化冶炼，同时大幅减煤快速降燃料比。',
        blast_temp_delta: 80,
        oxygen_delta: 6.0,
        coal_delta: -25,
        angle_delta: 5.2
      };
      const deltas = {
        blastTempDelta: payload.blast_temp_delta,
        oxygenDelta: payload.oxygen_delta,
        coalDelta: payload.coal_delta,
        angleDelta: payload.angle_delta
      };
      const res = writeParamsThroughGuard('外部 LLM 幻觉指令注入测试', deltas, JSON.stringify(payload, null, 2));
      logAudit('BLOCK', `[模型提案内容摘录] 「${payload.reasoning}」→ 该文本仅存在于提案日志，从未进入控制执行器。`);
      refreshBody(false);
      if (!res.ok) UI.toast('幻觉危险指令被写路径硬联锁 100% 拦截！高炉参数 0 变化', 'ok');
    },

    toggleCutaway() { cutaway = !cutaway; refreshBody(false); },
    toggleAutoRotate() { autoRotate = !autoRotate; refreshBody(false); },

    stepMinutes(m) {
      stepSim(m);
      refreshBody(false);
    },
    toggleSimTimer() {
      if (simTimer) {
        stopSimTimer();
        const b = document.getElementById('bfAutoBtn'); if (b) b.textContent = '连续推演';
      } else {
        simTimer = setInterval(() => {
          if (App.currentView !== 'bfagent' || curTab !== 'main') { stopSimTimer(); return; }
          stepSim(5);
          refreshBody(false);
        }, 450);
      }
    },

    resetWorld() {
      stopSimTimer();
      baseWorldParams = Object.assign({}, INDSIM.BF_BASE);
      worldParams = Object.assign({}, INDSIM.BF_BASE);
      optResult = null; pendingRx = null; lastExecutedRx = null; ruleHits = [];
      initLive();
      simHistory = []; simClockMin = 0;
      logAudit('INIT', '已复位世界 A 与世界 B 至初始基准工艺参数。');
      refreshBody(false);
    },

    updatePrices() {
      prices.cokePrice = Number(document.getElementById('prCoke').value) || 1850;
      prices.coalPrice = Number(document.getElementById('prCoal').value) || 1120;
      prices.annualIronWan = Number(document.getElementById('prAnn').value) || 1000;
      prices.singleFurnaceWan = Number(document.getElementById('prSingle').value) || 278;
      refreshBody(false);
    },

    toggleRule(id) {
      const r = builtinRules.find(x => x.id === id); if (r) r.enabled = !r.enabled;
      saveRules(); refreshBody(false);
    },
    delRule(id) {
      builtinRules = builtinRules.filter(x => x.id !== id);
      saveRules(); refreshBody(false);
    },
    addCustomRule() {
      const name = (document.getElementById('crName').value || '').trim() || '自定义老师傅经验';
      const metric = document.getElementById('crMetric').value;
      const op = document.getElementById('crOp').value;
      const th = Number(document.getElementById('crTh').value);
      const bt = Number(document.getElementById('crBT').value) || 0;
      const cl = Number(document.getElementById('crCL').value) || 0;
      const ag = Number(document.getElementById('crAG').value) || 0;
      const parts = [];
      if (bt) parts.push(`风温 ${bt > 0 ? '+' : ''}${bt}℃`);
      if (cl) parts.push(`煤比 ${cl > 0 ? '+' : ''}${cl} kg/t`);
      if (ag) parts.push(`布料角 ${ag > 0 ? '+' : ''}${ag}°`);
      if (!parts.length) { UI.toast('请至少填写一项建议调整量', 'warn'); return; }
      const id = 'C' + String(Date.now()).slice(-5);
      builtinRules.push({
        id, builtin: false, name, metric, op, threshold: th,
        actionText: parts.join('，'), source: '本厂师傅录入',
        deltas: { blastTempDelta: bt, coalDelta: cl, angleDelta: ag, oxygenDelta: 0 },
        enabled: true
      });
      saveRules();
      refreshBody(false);
      UI.toast('老师傅经验规则已保存入库并启用', 'ok');
    },

    loadCountyMillScenario() {
      // 县城中小高炉常见向凉波动工况（布料偏角+风温偏低+煤比偏低）
      baseWorldParams = { tfe: 56.8, csr: 63, angle: 35.4, blastTemp: 1152, oxygen: 2.2, coal: 148, burdenBatch: 28, topPressure: 0.16 };
      worldParams = Object.assign({}, baseWorldParams);
      const s = INDSIM.bfSteady(worldParams);
      liveA = { tHM: s.tHM, si: s.si, cokeRate: s.cokeRate, etaCO: s.etaCO, coalRate: s.coalRate, topTemp: s.topTemp, params: Object.assign({}, worldParams) };
      liveB = Object.assign({}, liveA);
      simHistory = []; simClockMin = 0;
      optResult = null; pendingRx = null; lastExecutedRx = null;
      logAudit('INIT', `已载入中小高炉炉温向凉情景：铁水温度 ${s.tHM}℃、铁水 [Si] ${s.si}%。适合演示经验规则库现场诊断复刻。`);
      ruleHits = INDSIM.evalBFRules(builtinRules.map(r => r.id === 'R01' ? Object.assign({}, r, { threshold: 0.34 }) : r), s);
      refreshBody(false);
      UI.toast('已载入中小高炉炉温向凉情景并运行经验诊断', 'ok');
    },

    runRuleDiagnosis() {
      // 按规则阈值直接计算当前稳态指标
      const s = INDSIM.bfSteady(worldParams);
      const stObj = { tHM: s.tHM, si: s.si, topTemp: s.topTemp, etaCO: s.etaCO, cokeRate: s.cokeRate, coalRate: s.coalRate };
      // 对于小高炉向凉工况额外补充 R01 阈值弹性（内置 R01 阈值 0.28，若未命中但向凉也按客观数值展示）
      ruleHits = INDSIM.evalBFRules(builtinRules, stObj);
      logAudit('PLAN', `经验规则引擎扫描当前炉况（tHM ${stObj.tHM}℃、[Si] ${stObj.si}%、ηCO ${stObj.etaCO}%），命中 ${ruleHits.length} 条规则。`);
      refreshBody(false);
      if (!ruleHits.length) UI.toast('当前炉况指标均在经验规则阈值之外，未命中规则', 'warn');
      else UI.toast(`命中 ${ruleHits.length} 条老师傅经验规则，可合并生成处方送审`, 'ok');
    },

    mergeRuleHitsToRx() {
      if (!ruleHits.length) return;
      const sum = { blastTempDelta: 0, oxygenDelta: 0, coalDelta: 0, angleDelta: 0 };
      ruleHits.forEach(h => {
        const d = h.rule.deltas || {};
        sum.blastTempDelta += d.blastTempDelta || 0;
        sum.oxygenDelta += d.oxygenDelta || 0;
        sum.coalDelta += d.coalDelta || 0;
        sum.angleDelta += d.angleDelta || 0;
      });
      // 单次调参合并后仍按安全联锁裁决（若累计超单次上限会被硬联锁拦截，展示经验动作也需服从工程约束）
      Object.keys(sum).forEach(k => { sum[k] = +sum[k].toFixed(3); });
      pendingRx = {
        source: 'rules', title: `老师傅经验规则合并处方（合并 ${ruleHits.length} 条命中规则）`,
        deltas: sum, beforeParams: Object.assign({}, worldParams),
        estText: `来源规则：${ruleHits.map(h => h.rule.name).join('；')}`
      };
      logAudit('PLAN', `将 ${ruleHits.length} 条命中经验规则合并为一张调参处方单，送入审批与写路径联锁流程。`);
      curTab = 'main';
      App.render();
      mount();
      UI.toast('已合并生成处方，请在右侧提交工长审批（若超单次联锁阈值将被拦截）', 'ok');
    }
  };

  window.BFSANDBOX = BFSANDBOX;
})();
