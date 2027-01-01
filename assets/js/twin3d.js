/* ==========================================================================
   工业级三维数字孪生引擎 (Three.js 原创精细建模 + 物模型实时映射 + 平行方案推演)
   特征：PBR 材质感、机床主轴与 CNC 操作屏细节、三色灯塔联动设备实时状态、
   立体仓库/AGV/桥式行车、五级空间钻取、鼠标与移动端触摸手势、平行世界同步推演。
   所有三维几何与纹理均由代码原创生成，不引用任何第三方模型或图片素材。
   ========================================================================== */
(function () {
  let renderer, scene, camera, rafId = null, container = null;
  let machineGroups = {}, labels = {}, lamps = {}, spindles = [], agvs = [], flowBoxes = [];
  let camTween = null, orbit = { theta: 0.72, phi: 0.95, radius: 62, target: null };
  let currentLevel = 'factory', selectedMachine = null;
  let simMode = false, simClock = 0, simLastTs = 0, simScenario = null, onSimTick = null;
  let pointerDown = false, lastX = 0, lastY = 0, downX = 0, downY = 0, pinchDist = 0;
  let raycaster = null, mouseVec = null, onSelectCb = null;
  let envGroup, shopGroup;

  function makeFloorTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const x = c.getContext('2d');
    x.fillStyle = '#1e2736'; x.fillRect(0, 0, 512, 512);
    // 环氧地坪细腻噪点
    for (let i = 0; i < 9000; i++) {
      const v = 26 + Math.floor(Math.random() * 24);
      x.fillStyle = `rgb(${v},${v + 8},${v + 18})`;
      x.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
    // 地坪伸缩缝网格
    x.strokeStyle = 'rgba(110,130,155,0.25)'; x.lineWidth = 2;
    x.strokeRect(1, 1, 510, 510);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 10);
    return t;
  }

  function makeScreenTex(machine) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 96;
    const x = c.getContext('2d');
    x.fillStyle = '#07121e'; x.fillRect(0, 0, 128, 96);
    const col = machine.status === 'down' ? '#f87171' : (machine.status === 'warn' ? '#fbbf24' : '#34d399');
    x.fillStyle = col; x.fillRect(0, 0, 128, 14);
    x.fillStyle = '#06131d'; x.font = 'bold 9px monospace'; x.fillText(machine.id + ' AUTO', 6, 10);
    x.fillStyle = col; x.font = 'bold 11px monospace';
    x.fillText('X +' + (machine.spindle % 999).toFixed(2), 8, 34);
    x.fillText('Z -012.450', 8, 50);
    x.fillText('S ' + String(machine.spindle).padStart(4, '0'), 8, 66);
    x.fillStyle = '#1e293b'; x.fillRect(8, 76, 112, 7);
    x.fillStyle = col; x.fillRect(8, 76, 90, 7);
    return new THREE.CanvasTexture(c);
  }

  function makePlateTex(id, model) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 80;
    const x = c.getContext('2d');
    x.fillStyle = '#e2e8f0'; x.fillRect(0, 0, 256, 80);
    x.fillStyle = '#0f172a'; x.fillRect(0, 0, 256, 22);
    x.fillStyle = '#ffffff'; x.font = 'bold 14px sans-serif'; x.fillText('INDUSTRIAL CNC', 12, 16);
    x.fillStyle = '#0f172a'; x.font = 'bold 24px monospace'; x.fillText(model, 12, 52);
    x.fillStyle = '#2563eb'; x.font = 'bold 16px sans-serif'; x.fillText(id, 185, 70);
    return new THREE.CanvasTexture(c);
  }

  function makeLabelSprite(text, sub, color) {
    const c = document.createElement('canvas'); c.width = 320; c.height = 88;
    const x = c.getContext('2d');
    x.fillStyle = 'rgba(10,17,30,0.90)';
    x.beginPath(); x.roundRect(4, 4, 312, 78, 10); x.fill();
    x.strokeStyle = color || '#38bdf8'; x.lineWidth = 3; x.stroke();
    x.fillStyle = color || '#38bdf8'; x.beginPath(); x.arc(28, 30, 8, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#f8fafc'; x.font = 'bold 23px sans-serif'; x.fillText(text, 46, 39);
    x.fillStyle = '#94a3b8'; x.font = '18px sans-serif'; x.fillText(sub, 22, 68);
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(7.2, 2.0, 1);
    return sp;
  }

  function mat(color, rough, metal, extra) {
    return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: rough == null ? 0.45 : rough, metalness: metal == null ? 0.35 : metal }, extra || {}));
  }

  const MAT = {
    bodyLight: mat(0xd8dee9, 0.38, 0.45),
    bodySlate: mat(0x2d3a4f, 0.5, 0.5),
    trimBlue: mat(0x1d4ed8, 0.35, 0.5),
    trimCyan: mat(0x0284c7, 0.35, 0.4),
    chrome: mat(0xcfd8e6, 0.18, 0.9),
    darkMetal: mat(0x1e293b, 0.4, 0.8),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x0b1d33, metalness: 0.25, roughness: 0.08, transparent: true, opacity: 0.72, clearcoat: 1 }),
    rubber: mat(0x0f172a, 0.85, 0.05),
    yellow: mat(0xeab308, 0.42, 0.35),
    orange: mat(0xea580c, 0.45, 0.3),
    rackBlue: mat(0x1e40af, 0.45, 0.5),
    carton: mat(0xb48a5a, 0.85, 0.0),
    crate: mat(0x2563eb, 0.6, 0.1),
    floorLine: mat(0xeab308, 0.5, 0.1),
    safeGreen: mat(0x166534, 0.6, 0.1),
    wall: mat(0x94a3b8, 0.8, 0.1),
    roof: mat(0x334155, 0.6, 0.4)
  };

  function box(w, h, d, material, x, y, z, parent, shadow) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; }
    parent.add(m);
    return m;
  }
  function cyl(rt, rb, h, material, x, y, z, parent) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 24), material);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function buildMachine(m) {
    const g = new THREE.Group();
    g.position.set(m.x, 0, m.z);
    g.userData.machineId = m.id;

    // 减振地脚黑垫
    box(6.2, 0.25, 4.6, MAT.rubber, 0, 0.125, 0, g);
    const lampsLocal = [];

    if (m.kind === 'cmm') {
      // 三坐标测量机：深黑花岗岩台 + 双立柱 + 精密横梁 + Z轴测头
      box(5.8, 0.9, 4.4, mat(0x0b1220, 0.12, 0.7), 0, 0.65, 0, g);
      box(0.9, 4.4, 3.8, MAT.bodyLight, -2.3, 3.2, 0, g);
      box(0.9, 4.4, 3.8, MAT.bodyLight, 2.3, 3.2, 0, g);
      box(5.6, 0.85, 1.1, MAT.darkMetal, 0, 5.2, 0, g);
      const head = new THREE.Group();
      box(1.0, 1.1, 1.2, MAT.bodySlate, 0, 0, 0, head);
      cyl(0.12, 0.12, 2.2, MAT.chrome, 0, -1.4, 0, head);
      cyl(0.25, 0.06, 0.3, mat(0xdc2626, 0.3, 0.5), 0, -2.6, 0, head);
      head.position.set(0.5, 4.5, 0);
      g.add(head);
      spindles.push({ mesh: head, baseY: 4.5, amp: 0.5, machineId: m.id });
      box(2.2, 0.6, 2.2, MAT.chrome, 0.3, 1.4, 0, g); // 被测工件
    } else if (m.kind === 'asm') {
      // 铝合金精益装配工位：型材框架 + 防静电台面 + 料盒 + 照明灯棚
      box(5.6, 0.25, 3.8, MAT.chrome, 0, 1.55, 0, g);
      box(5.3, 0.06, 3.5, mat(0x15803d, 0.7, 0.05), 0, 1.7, 0, g);
      for (const sx of [-2.5, 2.5]) for (const sz of [-1.65, 1.65]) box(0.18, 5.0, 0.18, MAT.chrome, sx, 2.5, sz, g);
      box(5.4, 0.22, 3.6, MAT.bodySlate, 0, 5.0, 0, g);
      box(4.6, 0.06, 2.4, mat(0xf8fafc, 0.2, 0, { emissive: 0xe0f2fe, emissiveIntensity: 0.55 }), 0, 4.85, 0, g, false);
      box(1.6, 0.5, 1.2, MAT.crate, -1.5, 2.0, -0.8, g);
      box(1.6, 0.5, 1.2, MAT.orange, 1.5, 2.0, -0.8, g);
      box(1.3, 1.1, 1.0, MAT.chrome, 0.2, 2.3, 0.4, g); // 减速器总成在制
      // 背板工艺看板
      box(4.8, 2.0, 0.08, MAT.bodySlate, 0, 3.2, -1.75, g);
      box(4.4, 1.6, 0.05, mat(0x0c4a6e, 0.3, 0.2, { emissive: 0x0369a1, emissiveIntensity: 0.25 }), 0, 3.2, -1.70, g, false);
    } else {
      // CNC 加工中心家族（立式/五轴/车床/龙门/磨床）精细构造
      const W = m.kind === 'gantry' ? 8.2 : 6.0;
      const D = m.kind === 'gantry' ? 6.0 : 4.6;
      const H = m.kind === 'gantry' ? 6.2 : 5.2;
      // 铸铁底座床身
      box(W, 1.1, D, MAT.bodySlate, 0, 0.8, 0, g);
      // 主体防护外罩（象牙白/浅灰金属漆）
      box(W, H - 1.1, D, MAT.bodyLight, 0, 1.1 + (H - 1.1) / 2, -0.15, g);
      // 蓝色品牌腰线
      box(W + 0.04, 0.28, D + 0.04, MAT.trimBlue, 0, H - 0.55, -0.15, g);
      // 正面推拉防护门 + 钢化玻璃观察窗
      const doorW = W * 0.62, doorH = H * 0.56;
      box(doorW + 0.16, doorH + 0.16, 0.14, MAT.darkMetal, -W * 0.1, 2.75, D / 2 - 0.06, g);
      const win = box(doorW - 0.3, doorH - 0.5, 0.06, MAT.glass, -W * 0.1, 2.85, D / 2 + 0.02, g, false);
      // 内部加工舱（背光冷白光 + 工作台 + 主轴箱 + 旋转主轴刀具）
      box(doorW - 0.2, doorH - 0.3, 0.1, mat(0x0f1b2d, 0.8, 0.2, { emissive: 0x38bdf8, emissiveIntensity: 0.08 }), -W * 0.1, 2.8, D / 2 - 0.25, g, false);
      box(doorW - 0.5, 0.45, 1.4, MAT.darkMetal, -W * 0.1, 1.95, D / 2 - 0.75, g);
      box(1.1, 0.8, 1.0, MAT.chrome, -W * 0.1, 2.5, D / 2 - 0.75, g);
      const head = new THREE.Group();
      box(1.5, 1.1, 1.0, MAT.bodySlate, 0, 0, 0, head);
      cyl(0.22, 0.22, 0.8, MAT.chrome, 0, -0.8, 0, head);
      const tool = cyl(0.04, 0.14, 0.45, MAT.chrome, 0, -1.35, 0, head);
      head.position.set(-W * 0.1, 4.1, D / 2 - 0.72);
      g.add(head);
      spindles.push({ mesh: head, tool, baseY: 4.1, amp: m.status === 'down' ? 0 : 0.25, machineId: m.id });
      // 银色门把手
      box(0.12, 1.3, 0.16, MAT.chrome, -W * 0.1 + doorW / 2 - 0.18, 2.85, D / 2 + 0.12, g);
      // 右侧悬臂控制面板（带 CNC 屏幕贴图 + 红色急停钮）
      box(0.16, 0.16, 1.2, MAT.chrome, W / 2 - 0.3, 4.2, D / 2 + 0.45, g);
      const panel = box(1.35, 1.8, 0.42, MAT.bodySlate, W / 2 - 0.3, 3.7, D / 2 + 1.0, g);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.82), new THREE.MeshBasicMaterial({ map: makeScreenTex(m) }));
      scr.position.set(W / 2 - 0.3, 3.98, D / 2 + 1.215); g.add(scr);
      cyl(0.13, 0.13, 0.12, mat(0xdc2626, 0.3, 0.4), W / 2 - 0.55, 3.25, D / 2 + 1.24, g).rotation.x = Math.PI / 2;
      // 顶部三色警示灯塔
      const pole = cyl(0.05, 0.05, 0.7, MAT.chrome, W / 2 - 0.7, H + 0.35, 0.5, g);
      const cOn = { red: m.status === 'down', yellow: m.status === 'warn', green: m.status === 'run' };
      const lR = cyl(0.14, 0.14, 0.22, mat(0x991b1b, 0.4, 0.2, { emissive: 0xef4444, emissiveIntensity: cOn.red ? 2.2 : 0.05 }), W / 2 - 0.7, H + 1.0, 0.5, g);
      const lY = cyl(0.14, 0.14, 0.22, mat(0x92400e, 0.4, 0.2, { emissive: 0xf59e0b, emissiveIntensity: cOn.yellow ? 2.2 : 0.05 }), W / 2 - 0.7, H + 0.78, 0.5, g);
      const lG = cyl(0.14, 0.14, 0.22, mat(0x166534, 0.4, 0.2, { emissive: 0x22c55e, emissiveIntensity: cOn.green ? 2.2 : 0.05 }), W / 2 - 0.7, H + 0.56, 0.5, g);
      lampsLocal.push({ red: lR, yellow: lY, green: lG });
      // 左侧铭牌
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.6), new THREE.MeshBasicMaterial({ map: makePlateTex(m.id, m.model) }));
      plate.position.set(-W * 0.26, H - 1.15, D / 2 - 0.04); g.add(plate);
      if (m.kind === 'gantry') {
        // 龙门顶跨横梁加高造型
        box(W - 0.6, 1.1, D - 1.2, MAT.bodySlate, 0, H + 0.5, -0.4, g);
      }
    }

    // 地面定位黄线框
    const pad = new THREE.Mesh(new THREE.RingGeometry(4.3, 4.48, 4), mat(0xeab308, 0.6, 0));
    pad.rotation.x = -Math.PI / 2; pad.rotation.z = Math.PI / 4; pad.position.y = 0.02; g.add(pad);

    // 顶部悬浮编号标签
    const col = m.status === 'down' ? '#f87171' : (m.status === 'warn' ? '#fbbf24' : '#34d399');
    const sub = m.status === 'down' ? '停机 · 维保中' : (m.status === 'warn' ? `预警 · 温度 ${m.temp}℃` : `运行 · 负载 ${m.load}%`);
    const lb = makeLabelSprite(m.id, sub, col);
    lb.position.set(0, 7.4, 0);
    g.add(lb);

    g.traverse(obj => { obj.userData.machineId = m.id; });
    machineGroups[m.id] = g;
    labels[m.id] = lb;
    lamps[m.id] = lampsLocal[0] || null;
    shopGroup.add(g);
  }

  function buildEnvironment() {
    envGroup = new THREE.Group();
    scene.add(envGroup);

    // 园区大地坪与绿化
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(420, 340), mat(0x1b2a3d, 0.9, 0.1));
    grass.rotation.x = -Math.PI / 2; grass.position.y = -0.3; grass.receiveShadow = true;
    envGroup.add(grass);

    const parkRoad = mat(0x1f2937, 0.9, 0.1);
    box(260, 0.1, 12, parkRoad, 0, -0.2, 52, envGroup, false);
    box(12, 0.1, 220, parkRoad, -72, -0.2, 0, envGroup, false);
    box(12, 0.1, 220, parkRoad, 72, -0.2, 0, envGroup, false);
    for (let i = -120; i <= 120; i += 10) box(4, 0.12, 0.4, MAT.bodyLight, i, -0.14, 52, envGroup, false);

    // 周边配套厂房与研发办公楼（园区级空间语境）
    const bColors = [0x3b4c66, 0x4b5d78, 0x334155, 0x52627d];
    [[-120, -35], [-120, 22], [120, -35], [120, 22]].forEach(([bx, bz], i) => {
      const b = new THREE.Group(); b.position.set(bx, 0, bz);
      box(36, 16, 44, mat(bColors[i], 0.55, 0.4), 0, 8, 0, b);
      box(38, 1.2, 46, MAT.roof, 0, 16.5, 0, b);
      for (let k = -18; k <= 18; k += 6) box(0.25, 10, 0.2, MAT.trimCyan, k, 9, 22.1, b, false);
      envGroup.add(b);
    });
    // 研发办公中心玻璃幕墙楼
    const office = new THREE.Group(); office.position.set(0, 0, -98);
    box(56, 44, 22, mat(0x1e3a5f, 0.15, 0.8), 0, 22, 0, office);
    for (let y = 4; y < 44; y += 4) box(56.3, 0.22, 22.3, MAT.chrome, 0, y, 0, office, false);
    box(60, 1.4, 26, MAT.trimBlue, 0, 44.7, 0, office);
    envGroup.add(office);

    // 本厂主车间大地坪（环氧地坪贴图）
    shopGroup = new THREE.Group();
    scene.add(shopGroup);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(96, 68), new THREE.MeshStandardMaterial({ map: makeFloorTex(), roughness: 0.42, metalness: 0.2 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = 0; floor.receiveShadow = true;
    shopGroup.add(floor);

    // 安全通道与参观绿色通道
    const aisle = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 62), MAT.safeGreen);
    aisle.rotation.x = -Math.PI / 2; aisle.position.set(4.2, 0.012, 0); aisle.receiveShadow = true; shopGroup.add(aisle);
    for (const lx of [-11.5, -24.5, 2.0, 6.4, 18.5]) box(0.22, 0.03, 62, MAT.floorLine, lx, 0.02, 0, shopGroup, false);

    // 立体仓库区（右侧高位货架：蓝立柱 + 橙横梁 + 纸箱料箱）
    const rackGroup = new THREE.Group(); rackGroup.position.set(32, 0, -2);
    for (const rz of [-18, -6, 6, 18]) {
      const rack = new THREE.Group(); rack.position.set(0, 0, rz);
      for (const px of [-4, 0, 4]) for (const pz of [-2, 2]) box(0.25, 11, 0.25, MAT.rackBlue, px, 5.5, pz, rack);
      for (let level = 0; level < 4; level++) {
        const y = 1.2 + level * 2.7;
        box(8.2, 0.22, 0.22, MAT.orange, 0, y, -2, rack);
        box(8.2, 0.22, 0.22, MAT.orange, 0, y, 2, rack);
        box(8, 0.06, 3.8, MAT.darkMetal, 0, y + 0.08, 0, rack, false);
        for (const bx of [-2.4, 0.4, 2.5]) {
          if (Math.random() < 0.82) box(1.8, 1.5, 2.4, Math.random() > 0.45 ? MAT.carton : MAT.crate, bx, y + 0.9, 0, rack);
        }
      }
      rackGroup.add(rack);
    }
    shopGroup.add(rackGroup);

    // 车间立柱与顶部门式钢梁 + 桥式行车（工业感标志）
    for (const px of [-36, 42]) {
      for (let pz = -32; pz <= 32; pz += 16) {
        box(1.1, 18, 1.1, mat(0x64748b, 0.5, 0.6), px, 9, pz, shopGroup);
        box(1.15, 2.2, 1.15, MAT.floorLine, px, 1.1, pz, shopGroup);
      }
    }
    // 桥式行车轨道与黄色主梁（置于高处边缘，避免遮挡机台主视角）
    box(0.7, 0.5, 66, MAT.bodySlate, -34, 18.6, 0, shopGroup);
    box(0.7, 0.5, 66, MAT.bodySlate, 40, 18.6, 0, shopGroup);
    const crane = new THREE.Group();
    box(74, 1.0, 1.1, MAT.yellow, 3, 19.0, 0, crane);
    box(2.4, 1.0, 2.4, MAT.bodySlate, -8, 18.1, 0, crane);
    crane.position.z = -10;
    shopGroup.add(crane);
    shopGroup.userData.crane = crane;

    // 两侧纵向细长灯带（不穿过机台上方视线）
    for (const lx of [-33.5, 39.5]) {
      box(0.35, 0.1, 62, mat(0xf8fafc, 0.2, 0, { emissive: 0xdbeafe, emissiveIntensity: 1.1 }), lx, 18.4, 0, shopGroup, false);
    }

    // 地面发光流向导引线（物料流转路径）
    const pathPts = [new THREE.Vector3(28, 0.08, -14), new THREE.Vector3(4.2, 0.08, -14), new THREE.Vector3(4.2, 0.08, 16), new THREE.Vector3(28, 0.08, 16)];
    const curve = new THREE.CatmullRomCurve3(pathPts, false, 'catmullrom', 0.05);
    const flowLine = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.06, 6, false), mat(0x0ea5e9, 0.3, 0.2, { emissive: 0x38bdf8, emissiveIntensity: 1.4 }));
    shopGroup.add(flowLine);

    // 2 台 AGV 智能搬运小车（沿路径循环移动）
    for (let i = 0; i < 2; i++) {
      const a = new THREE.Group();
      box(2.4, 0.65, 1.5, mat(0x1e293b, 0.35, 0.7), 0, 0.45, 0, a);
      box(2.1, 0.2, 1.3, MAT.yellow, 0, 0.86, 0, a);
      box(1.5, 0.8, 1.0, MAT.crate, -0.15, 1.35, 0, a);
      const lidar = cyl(0.18, 0.18, 0.25, mat(0x38bdf8, 0.2, 0.3, { emissive: 0x38bdf8, emissiveIntensity: 2 }), 1.0, 1.05, 0, a);
      shopGroup.add(a);
      agvs.push({ group: a, curve, offset: i * 0.5, speed: 0.035 + i * 0.005 });
    }
  }

  const LEVELS = {
    park:    { target: [0, 8, -20], theta: 0.45, phi: 1.02, radius: 240, title: '园区级孪生 · 高新区产业空间与配套载体', sub: '园区企业载体 · 产业链空间分布 · 研发办公与标准厂房集群（拖拽旋转查看）' },
    factory: { target: [3, 2, 0], theta: 0.72, phi: 0.98, radius: 68, title: '工厂级孪生 · 全厂车间与物流总览', sub: '加工一车间 / 加工二车间 / 质检与装配中心 / 智能立体库 · AGV 自动物流实时运行' },
    shop:    { target: [-10, 2.5, -4], theta: 0.35, phi: 1.08, radius: 36, title: '车间级孪生 · 精密加工车间生产现场', sub: '聚焦 CNC 加工集群 · 主轴负载、加工节拍与安灯状态实时映射' },
    line:    { target: [-18, 2.5, -4], theta: 0.55, phi: 1.15, radius: 24, title: '产线级孪生 · L1 精密铣削产线', sub: 'VMC-850 / VMC-1160 / DMU-500 柔性铣削单元 · 点击任一机台查看物模型详情' },
    machine: { target: [0, 3, 0], theta: 0.5, phi: 1.18, radius: 14, title: '设备级孪生 · 单机物模型实时映射', sub: '主轴转速 / 进给负载 / 轴承温度 / 健康度 · 支持远程下发点检任务' }
  };

  function flyTo(levelKey, machineId) {
    const cfg = LEVELS[levelKey] || LEVELS.factory;
    currentLevel = levelKey;
    let tx = cfg.target[0], ty = cfg.target[1], tz = cfg.target[2];
    if (levelKey === 'machine' && machineId) {
      const m = ENGINE.state.machines.find(x => x.id === machineId);
      if (m) { tx = m.x; ty = 3.2; tz = m.z; }
    }
    const from = { theta: orbit.theta, phi: orbit.phi, radius: orbit.radius, tx: orbit.target.x, ty: orbit.target.y, tz: orbit.target.z };
    const to = { theta: cfg.theta, phi: cfg.phi, radius: cfg.radius, tx, ty, tz };
    camTween = { from, to, t0: performance.now(), dur: 1100 };

    const tEl = document.getElementById('twinHudTitle');
    const sEl = document.getElementById('twinHudSub');
    if (tEl) tEl.textContent = cfg.title;
    if (sEl) sEl.textContent = levelKey === 'machine' && machineId ? `${cfg.sub} · 当前选中：${machineId}` : cfg.sub;
    document.querySelectorAll('[data-twin-level]').forEach(b => b.classList.toggle('active', b.getAttribute('data-twin-level') === levelKey));
  }

  function updateCameraFromOrbit() {
    const r = orbit.radius, th = orbit.theta, ph = orbit.phi;
    camera.position.set(
      orbit.target.x + r * Math.sin(ph) * Math.sin(th),
      orbit.target.y + r * Math.cos(ph),
      orbit.target.z + r * Math.sin(ph) * Math.cos(th)
    );
    camera.lookAt(orbit.target);
  }

  function applyMachineVisuals() {
    if (!scene || !shopGroup) return;
    // 清理旧机台组并重建（灯与状态实时同步）
    Object.values(machineGroups).forEach(g => { shopGroup.remove(g); });
    machineGroups = {}; labels = {}; lamps = {};
    spindles = spindles.filter(s => false);
    ENGINE.state.machines.forEach(m => buildMachine(m));
  }

  function bindEvents() {
    const el = renderer.domElement;
    el.addEventListener('pointerdown', e => {
      pointerDown = true; lastX = downX = e.clientX; lastY = downY = e.clientY;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', e => {
      if (!pointerDown) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      camTween = null;
      orbit.theta -= dx * 0.0065;
      orbit.phi = Math.max(0.18, Math.min(1.48, orbit.phi - dy * 0.0055));
    });
    el.addEventListener('pointerup', e => {
      pointerDown = false;
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved < 6 && onSelectCb) {
        // Raycast 拾取设备
        const rect = el.getBoundingClientRect();
        mouseVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouseVec.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouseVec, camera);
        const hits = raycaster.intersectObjects(Object.values(machineGroups), true);
        if (hits.length) {
          const mid = hits[0].object.userData.machineId;
          if (mid) onSelectCb(mid);
        }
      }
    });
    el.addEventListener('wheel', e => {
      e.preventDefault();
      camTween = null;
      orbit.radius = Math.max(8, Math.min(300, orbit.radius * (1 + Math.sign(e.deltaY) * 0.09)));
    }, { passive: false });
    // 移动端双指缩放
    el.addEventListener('touchstart', e => {
      if (e.touches.length === 2) {
        pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      }
    }, { passive: true });
    el.addEventListener('touchmove', e => {
      if (e.touches.length === 2) {
        const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        if (pinchDist > 0) orbit.radius = Math.max(8, Math.min(300, orbit.radius * (pinchDist / d)));
        pinchDist = d;
      }
    }, { passive: true });
    window.addEventListener('resize', onResize);
  }

  function onResize() {
    if (!renderer || !container) return;
    const w = container.clientWidth, h = container.clientHeight || 540;
    camera.aspect = w / h; camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  function animate(ts) {
    rafId = requestAnimationFrame(animate);
    if (!renderer || !container || !container.isConnected) {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      return;
    }
    const t = ts * 0.001;
    if (camTween) {
      const k = Math.min(1, (ts - camTween.t0) / camTween.dur);
      const ease = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      orbit.theta = camTween.from.theta + (camTween.to.theta - camTween.from.theta) * ease;
      orbit.phi = camTween.from.phi + (camTween.to.phi - camTween.from.phi) * ease;
      orbit.radius = camTween.from.radius + (camTween.to.radius - camTween.from.radius) * ease;
      orbit.target.set(
        camTween.from.tx + (camTween.to.tx - camTween.from.tx) * ease,
        camTween.from.ty + (camTween.to.ty - camTween.from.ty) * ease,
        camTween.from.tz + (camTween.to.tz - camTween.from.tz) * ease
      );
      if (k >= 1) camTween = null;
    }
    updateCameraFromOrbit();

    // 主轴旋转与往复运动
    spindles.forEach(s => {
      const m = ENGINE.state.machines.find(x => x.id === s.machineId);
      if (m && m.status !== 'down') {
        s.mesh.position.y = s.baseY + Math.sin(t * 3.2 + m.x) * s.amp * 0.35;
        s.mesh.rotation.y += 0.25;
      }
    });
    // AGV 沿物流环线运动
    agvs.forEach(a => {
      const u = ((t * a.speed) + a.offset) % 1;
      const pos = a.curve.getPointAt(u);
      const tan = a.curve.getTangentAt(u);
      a.group.position.copy(pos);
      a.group.rotation.y = Math.atan2(tan.x, tan.z) - Math.PI / 2;
    });
    // 桥式行车缓慢往返
    if (shopGroup && shopGroup.userData.crane) {
      shopGroup.userData.crane.position.z = Math.sin(t * 0.18) * 14;
    }

    // 平行世界推演时钟推进
    if (simMode && simScenario) {
      const dt = simLastTs ? (ts - simLastTs) / 1000 : 0.016;
      simClock += dt;
      simLastTs = ts;
      if (onSimTick) onSimTick(simClock);
    } else {
      simLastTs = ts;
    }

    renderer.render(scene, camera);
  }

  function mount(containerEl, onSelect) {
    dispose();
    container = containerEl;
    onSelectCb = onSelect;
    raycaster = new THREE.Raycaster();
    mouseVec = new THREE.Vector2();
    orbit.target = new THREE.Vector3(3, 2, 0);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.domElement.className = 'twin-canvas';
    container.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a1324);
    scene.fog = new THREE.FogExp2(0x0a1324, 0.0032);

    camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.5, 900);
    // 半球天光 + 主平行光阴影 + 背向冷补光
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x334155, 1.35);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffffff, 1.65);
    sun.position.set(-45, 75, 50);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -85; sun.shadow.camera.right = 85;
    sun.shadow.camera.top = 85; sun.shadow.camera.bottom = -85;
    sun.shadow.camera.far = 260;
    sun.shadow.bias = -0.0004;
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0x38bdf8, 0.45);
    fill.position.set(60, 35, -50);
    scene.add(fill);

    buildEnvironment();
    applyMachineVisuals();
    onResize();
    bindEvents();
    flyTo('factory');
    animate(performance.now());
  }

  function dispose() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (renderer) {
      try {
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
      } catch (e) {}
    }
    renderer = null; scene = null; camera = null; container = null;
    machineGroups = {}; labels = {}; lamps = {}; spindles = []; agvs = [];
    simMode = false; simScenario = null; onSimTick = null;
  }

  window.TWIN = {
    mount, dispose, flyTo,
    refreshMachines() { applyMachineVisuals(); },
    highlight(machineId) {
      selectedMachine = machineId;
      Object.entries(labels).forEach(([id, lb]) => { lb.material.opacity = (id === machineId ? 1 : 0.62); });
    },
    startSim(intervention, tickCb) {
      simScenario = window.ENGINE.computeTwinScenario(intervention);
      simMode = true; simClock = 0; onSimTick = tickCb || null;
      return simScenario;
    },
    stopSim() { simMode = false; onSimTick = null; },
    getSim() { return simScenario; }
  };
})();
