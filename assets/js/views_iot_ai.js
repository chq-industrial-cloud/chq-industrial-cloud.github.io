/* 视图组 3：设备物联与预测性维护、三维数字孪生沙盘、AI 智能体用例集市、智能问数与汇报演示板块 */
(function () {
  const S = () => ENGINE.state;
  const esc = UI.esc;
  let simTimer = null, simT = 0, simData = null;

  /* ---------------- 设备物联与预测性维护 APM ---------------- */
  function viewIOT() {
    const st = S();
    const runCnt = st.machines.filter(m => m.status === 'run').length;
    return `
      <div class="page-head">
        <div><h1 class="page-title">设备物联 IoT 与预测性维护（APM）</h1><p class="page-desc">设备物模型统一接入 · 温度/负载/振动多源特征驱动健康分 · 工单闭环后设备状态与三维孪生同步恢复</p></div>
        <div class="page-actions"><button class="btn" onclick="App.go('twin')">${Icon('twin')} 在三维车间中查看</button><button class="btn btn-primary" onclick="IOT.batchScan()">${Icon('refresh')} 执行全网健康巡检</button></div>
      </div>

      <div class="grid grid-kpi" style="margin-bottom:14px">
        <div class="kpi-card"><div class="kpi-label">在线运行设备</div><div class="kpi-val">${runCnt}<small>/ ${st.machines.length} 台</small></div><div class="kpi-foot">IoT 边缘采集延迟 &lt; 120ms</div></div>
        <div class="kpi-card"><div class="kpi-label">亚健康 / 故障设备</div><div class="kpi-val" style="color:var(--warn)">${st.machines.length - runCnt}<small>台</small></div><div class="kpi-foot">CNC-04 高温 · GRD-02 主轴停机</div></div>
        <div class="kpi-card"><div class="kpi-label">在途维保工单</div><div class="kpi-val">${st.maintOrders.filter(w => w.status !== '已完成').length}<small>单</small></div><div class="kpi-foot">按时闭环率 96.2%</div></div>
        <div class="kpi-card"><div class="kpi-label">平均非计划停机压降</div><div class="kpi-val">42<small>%</small></div><div class="kpi-foot">预测性维护替代事后抢修</div></div>
      </div>

      <div class="grid grid-2-1" style="margin-bottom:14px">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">设备物模型实时监测矩阵</div><span class="text-muted" style="font-size:12px">点击机台行查看运行与点检记录</span></div>
          <div class="panel-body flush table-wrap"><table class="data">
            <thead><tr><th>机台编号</th><th>设备型号 / 车间</th><th>运行状态</th><th class="num">主轴转速</th><th class="num">轴承温度</th><th class="num">负载</th><th class="num">健康度</th><th>操作</th></tr></thead>
            <tbody>${st.machines.map(m => `<tr class="clickable" onclick="IOT.openMachine('${m.id}')">
              <td class="mono text-strong">${m.id}</td><td><div class="text-strong">${esc(m.model)}</div><div class="text-muted" style="font-size:11px">${esc(m.ws)}</div></td>
              <td>${UI.statusHTML(m.status)}</td><td class="num">${m.spindle} rpm</td>
              <td class="num" style="color:${m.temp > 60 ? 'var(--danger)' : 'inherit'};font-weight:${m.temp > 60 ? '700' : '400'}">${m.temp}℃</td>
              <td class="num">${m.load}%</td>
              <td><div style="display:flex;align-items:center;gap:6px"><div class="bar" style="width:52px"><i class="${m.health < 60 ? 'danger' : (m.health < 80 ? 'warn' : 'ok')}" style="width:${m.health}%"></i></div><span class="num" style="font-size:11.5px">${m.health}</span></div></td>
              <td><button class="btn btn-sm" onclick="event.stopPropagation();IOT.createWO('${m.id}')">发起维保</button></td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>

        <div class="panel">
          <div class="panel-head"><div class="panel-title">预测性维护标准方法</div></div>
          <div class="panel-body" style="display:flex;flex-direction:column;gap:12px;font-size:12.5px;line-height:1.65;color:var(--text-secondary)">
            ${[
              ['1 · 物模型感知层', '采集转速、负载电流、主轴温度与振动烈度，建立设备级统一数据字典与台账'],
              ['2 · 健康特征层', '将实时参数与历史基线、额定工况阈值比对，计算 0–100 设备健康指数与劣化速率'],
              ['3 · 策略决策层', '健康分 <80 触发预测性保养建议；出现剧烈振动突变或 >75℃ 触发安灯保护与故障单'],
              ['4 · 业务执行层', '自动生成维保工单并派发工程师，完工验收后回写设备台账、恢复三维机台状态']
            ].map(([t, d]) => `<div style="padding:10px 12px;border-radius:6px;background:var(--bg-subtle);border-left:3px solid var(--brand-500)"><div class="text-strong" style="margin-bottom:2px">${t}</div><div style="font-size:12px">${d}</div></div>`).join('')}
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><div class="panel-title">维保工单执行看板</div></div>
        <div class="panel-body"><div class="grid grid-3">
          ${st.maintOrders.map(w => {
            const m = st.machines.find(x => x.id === w.machineId);
            const done = w.status === '已完成';
            return `<div class="panel" style="box-shadow:none;border-left:3px solid ${w.level === 'danger' ? 'var(--danger)' : (w.level === 'warn' ? 'var(--warn)' : 'var(--ok)')}">
              <div class="panel-body">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><span class="mono text-strong" style="font-size:12px">${w.id}</span>${UI.statusHTML(done ? 'done' : 'warn', w.status)}</div>
                <div class="text-strong" style="font-size:14px;margin-bottom:4px">${w.machineId} · ${esc(w.type)}</div>
                <div class="text-muted" style="font-size:12px;line-height:1.55;margin-bottom:8px">${esc(w.issue)}</div>
                <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:10px">负责人：${esc(w.assignee)} · 要求完成：${esc(w.due)}</div>
                ${done ? `<div style="font-size:12px;color:var(--ok)">✓ 已于 ${esc(w.doneTime || '')} 完成验收，设备恢复运行</div>` : `<button class="btn btn-sm btn-primary" onclick="IOT.completeWO('${w.id}')">${Icon('check')} 验收完成并复位设备</button>`}
              </div>
            </div>`;
          }).join('')}
        </div></div>
      </div>`;
  }

  function createWO(mid) {
    const r = ENGINE.createMaintFromMachine(mid);
    App.render();
    UI.toast(r.msg, r.ok ? 'ok' : 'warn');
  }
  function completeWO(woId) {
    ENGINE.completeMaintOrder(woId);
    if (App.currentView === 'twin') TWIN.refreshMachines();
    App.render();
    UI.toast('维保工单已闭环，机台恢复正常运行（健康度回升至 97%），可切到三维沙盘查看绿灯状态', 'ok');
  }
  function batchScan() {
    ENGINE.addLog('APM 巡检', '手动发起全厂 12 台设备物模型健康巡检，全部点位回传正常，劣化设备已纳入维保策略库', 'info');
    ENGINE.persist();
    UI.toast('巡检完成：新识别 CNC-04 保养周期临近，可点击「发起维保」生成预防性保养单', 'ok');
  }
  function openMachine(mid) {
    const m = S().machines.find(x => x.id === mid);
    if (!m) return;
    UI.drawer(`${m.id} · ${m.name} 物模型详情`, `
      <div class="kv">
        <div class="kv-item"><label>设备型号</label><div>${esc(m.model)}</div></div>
        <div class="kv-item"><label>所属产线</label><div>${esc(m.ws)} · ${esc(m.line)}</div></div>
        <div class="kv-item"><label>实时状态</label><div>${UI.statusHTML(m.status)}</div></div>
        <div class="kv-item"><label>当前主轴转速</label><div class="num">${m.spindle} rpm</div></div>
        <div class="kv-item"><label>主轴/轴承温度</label><div class="num">${m.temp} ℃</div></div>
        <div class="kv-item"><label>负载率</label><div class="num">${m.load} %</div></div>
        <div class="kv-item"><label>累计运行时长</label><div class="num">${m.hours} h（保养周期 ${m.planMaintain} h）</div></div>
        <div class="kv-item"><label>OEE 综合效率</label><div class="num">${m.oee}%</div></div>
        <div class="kv-item"><label>综合健康指数</label><div class="num text-strong" style="font-size:20px">${m.health} / 100</div></div>
      </div>
      <div class="text-strong" style="margin:18px 0 6px">近 2 小时主轴温度趋势（℃）</div>
      ${UI.lineChart(Array.from({ length: 24 }, (_, i) => ({ v: +(m.temp - 3 + Math.sin(i * 0.6) * 1.8 + (i > 16 ? (m.temp - 36) * 0.12 : 0)).toFixed(1), l: (7 + Math.floor(i / 2)) + ':' + (i % 2 ? '30' : '00') })), { min: 18, max: Math.max(75, m.temp + 5), color: m.temp > 60 ? '#ef4444' : '#2563eb', h: 170 })}
      <div style="display:flex;gap:8px;margin-top:18px">
        <button class="btn btn-primary" onclick="UI.closeDrawer();IOT.createWO('${m.id}')">生成维保工单</button>
        <button class="btn" onclick="UI.closeDrawer();App.go('twin')">进入三维现场</button>
      </div>`);
  }

  /* ---------------- 三维数字孪生沙盘视图 ---------------- */
  let pendingFocusMachine = null;
  function viewTwin() {
    return `
      <div class="page-head">
        <div><h1 class="page-title">工业数字孪生车间 · 五级空间沙盘</h1><p class="page-desc">园区 → 工厂 → 车间 → 产线 → 单机逐级穿透 · 物理现场与三维实时映射 · 平行方案仿真推演</p></div>
        <div class="page-actions">
          <button class="btn" onclick="TWINV.setFullScreen()">${Icon('expand')} 全屏沉浸</button>
        </div>
      </div>
      <div id="twinStageWrap" style="background:var(--bg-panel);border:1px solid var(--border);border-radius:10px;overflow:hidden;margin-bottom:14px">
        <div class="twin-toolbar" style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-bottom:1px solid var(--border);flex-wrap:wrap;gap:8px;background:var(--bg-subtle)">
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button class="btn btn-sm twin-lv-btn active" data-twin-level="park" onclick="TWIN.flyTo('park')">园区级</button>
            <button class="btn btn-sm twin-lv-btn" data-twin-level="factory" onclick="TWIN.flyTo('factory')">工厂级</button>
            <button class="btn btn-sm twin-lv-btn" data-twin-level="shop" onclick="TWIN.flyTo('shop')">车间级</button>
            <button class="btn btn-sm twin-lv-btn" data-twin-level="line" onclick="TWIN.flyTo('line')">产线级</button>
            <button class="btn btn-sm twin-lv-btn" data-twin-level="machine" onclick="TWINV.focusSelected()">单机特写</button>
          </div>
          <div style="display:flex;gap:10px;align-items:center;font-size:12px;color:var(--text-muted);flex-wrap:wrap">
            <span><i class="dot ok"></i> 运行 ${S().machines.filter(m => m.status === 'run').length}</span>
            <span><i class="dot warn"></i> 预警 ${S().machines.filter(m => m.status === 'warn').length}</span>
            <span><i class="dot danger"></i> 停机 ${S().machines.filter(m => m.status === 'down').length}</span>
            <span class="desktop-only">左键旋转 / 滚轮缩放 · 点击机台查看详情</span>
          </div>
        </div>
        <div class="twin-shell" style="position:relative;background:#0a1324">
          <div id="twinCanvasHost" class="twin-canvas-host" style="height:540px;position:relative"></div>
          <div class="twin-hud" style="position:absolute;top:14px;left:14px;pointer-events:none;max-width:440px;background:rgba(8,15,30,.78);border:1px solid rgba(56,189,248,.35);backdrop-filter:blur(8px);border-radius:8px;padding:11px 14px;color:#f8fafc">
            <div id="twinHudTitle" style="font-weight:700;font-size:15px;letter-spacing:.3px">工厂级孪生 · 全厂车间与物流总览</div>
            <div id="twinHudSub" style="font-size:11.5px;color:#94a3b8;margin-top:4px">正在加载三维物模型场景…</div>
          </div>
          <div style="position:absolute;bottom:14px;left:14px;display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-sm" onclick="TWINV.focusMachine('GRD-02')">${Icon('alert')} 定位停机机台 GRD-02</button>
            <button class="btn btn-sm" onclick="TWINV.focusMachine('CNC-04')">${Icon('alert')} 定位预警机台 CNC-04</button>
          </div>
        </div>
      </div>

      <div class="grid grid-2-1">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">平行方案仿真推演（基准方案 vs 干预方案）</div><span class="status info">同源模型 · 独立时钟</span></div>
          <div class="panel-body">
            <div class="filter-bar" style="padding:0 0 14px;border-bottom:none;flex-wrap:wrap;gap:10px">
              <span style="font-size:12.5px">干预规则：</span>
              <select id="simStrategy" class="select"><option value="edd">交期优先 EDD</option><option value="changeover">换型最小化</option><option value="balance">负载均衡</option></select>
              <span style="font-size:12.5px">增投柔性设备：</span>
              <select id="simAdd" class="select"><option value="0">不增投</option><option value="2">增投 2 台</option><option value="4" selected>增投 4 台</option><option value="6">增投 6 台</option></select>
              <button class="btn btn-primary" id="btnSimRun" onclick="TWINV.runSimulation()">${Icon('play')} 开始平行推演</button>
              <button class="btn" onclick="TWINV.stopSimulation()">停止</button>
            </div>
            <div id="simResultPanel">${renderSimPanel(null, 0)}</div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head"><div class="panel-title">数字孪生的真实业务价值</div></div>
          <div class="panel-body" style="font-size:12.5px;color:var(--text-secondary);line-height:1.8">
            <p style="margin:0 0 8px">· <b class="text-strong">给政府领导看产业</b>：园区级沙盘直观呈现产业链上下游空间分布、标准厂房与研发载体利用情况；</p>
            <p style="margin:0 0 8px">· <b class="text-strong">给企业厂长看现场</b>：车间级三维 1:1 还原机台布局、三色灯塔与 AGV 物流，停机点一键定位；</p>
            <p style="margin:0">· <b class="text-strong">给决策者算未来</b>：在「平行方案」中预演增投设备或调整排产规则的效果，先算赢再投入真金白银改造。</p>
          </div>
        </div>
      </div>`;
  }

  function renderSimPanel(res, clock) {
    if (!res) {
      return `<div class="text-muted" style="padding:18px;border:1px dashed var(--border);border-radius:6px;text-align:center;font-size:12.5px">
        选择干预规则与设备增投方案后点击「开始平行推演」，系统将用同一套约束模型并行推演方案 A（当前基准）与方案 B（干预后）的未来 24 小时产出曲线。</div>`;
    }
    const ratio = Math.min(1, clock / 24);
    const bVal = res.base.curve.reduce((a, p) => a + p.progress, 0) * ratio;
    const aVal = res.alt.curve.reduce((a, p) => a + p.progress, 0) * ratio;
    const pointsA = res.base.curve.map(c => ({ l: c.t + 'h', v: Math.min(c.progress * ratio * 1.35, c.progress) }));
    const pointsB = res.alt.curve.map(c => ({ l: c.t + 'h', v: Math.min(c.progress * ratio * 1.35, c.progress) }));
    // 双曲线合并自绘 SVG
    const w = 620, h = 190, pad = { l: 38, r: 16, t: 14, b: 26 };
    const maxP = Math.max(...res.base.curve.map(x => x.progress), ...res.alt.curve.map(x => x.progress)) * 1.1 || 10;
    const maxT = 24;
    const yOf = v => pad.t + (1 - v / maxP) * (h - pad.t - pad.b);
    const xOf = t => pad.l + (t / maxT) * (w - pad.l - pad.r);
    const pathFor = curve => curve.filter(c => c.t <= clock).map((c, i) => `${i ? 'L' : 'M'}${xOf(c.t).toFixed(1)} ${yOf(c.progress).toFixed(1)}`).join(' ') || 'M0 0';
    const ticks = [0, 6, 12, 18, 24].map(t => `<text x="${xOf(t)}" y="${h - 8}" text-anchor="middle" font-size="10" fill="currentColor" opacity=".6">${t}h</text>`).join('');
    return `
      <div class="grid grid-kpi" style="margin-bottom:10px;grid-template-columns:repeat(4,minmax(0,1fr))">
        <div class="kpi-card" style="padding:10px 12px"><div class="kpi-label" style="font-size:11.5px">预计提前完工</div><div class="num" style="font-size:22px;font-weight:700;color:${res.deltaFinishHours > 0 ? 'var(--ok)' : 'var(--text-muted)'}">${res.deltaFinishHours > 0 ? '-' + res.deltaFinishHours : res.deltaFinishHours}<small style="font-size:12px"> h</small></div></div>
        <div class="kpi-card" style="padding:10px 12px"><div class="kpi-label" style="font-size:11.5px">减少延期订单</div><div class="num" style="font-size:22px;font-weight:700;color:var(--brand-500)">${res.deltaLateOrders}<small style="font-size:12px"> 单</small></div></div>
        <div class="kpi-card" style="padding:10px 12px"><div class="kpi-label" style="font-size:11.5px">方案 A 完工跨度</div><div class="num" style="font-size:20px;font-weight:700">${res.base.finishH} h</div></div>
        <div class="kpi-card" style="padding:10px 12px"><div class="kpi-label" style="font-size:11.5px">方案 B 完工跨度</div><div class="num" style="font-size:20px;font-weight:700;color:var(--ok)">${res.alt.finishH} h</div></div>
      </div>
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block">
        <line x1="${pad.l}" x2="${w - pad.r}" y1="${yOf(0)}" y2="${yOf(0)}" stroke="currentColor" stroke-opacity=".2"/>
        <path d="${pathFor(res.base.curve)}" fill="none" stroke="#64748b" stroke-width="2.2" stroke-dasharray="5 3"/>
        <path d="${pathFor(res.alt.curve)}" fill="none" stroke="#16a34a" stroke-width="2.8"/>
        ${clock > 0 ? `<line x1="${xOf(clock)}" x2="${xOf(clock)}" y1="${pad.t}" y2="${h - pad.b}" stroke="#3b82f6" stroke-width="1" stroke-dasharray="3 3"/>` : ''}
        ${ticks}
      </svg>
      <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted);flex-wrap:wrap;gap:8px">
        <span><i style="display:inline-block;width:16px;border-top:3px dashed #64748b;vertical-align:middle;margin-right:4px"></i>方案 A（基准）：延期 ${res.base.lateOrders} 单 · 利用率 ${res.base.avgUtil}%</span>
        <span><i style="display:inline-block;width:16px;border-top:3px solid #16a34a;vertical-align:middle;margin-right:4px"></i>方案 B（${esc(res.alt.label.split('·')[1] || '干预')}）：延期 ${res.alt.lateOrders} 单 · 利用率 ${res.alt.avgUtil}%</span>
        <span class="mono">推演时钟 T + ${clock.toFixed(1)}h / 24h</span>
      </div>`;
  }

  function runSimulation() {
    const strategy = document.getElementById('simStrategy').value;
    const addMachines = parseInt(document.getElementById('simAdd').value || '0', 10);
    simData = TWIN.startSim({ strategy, addMachines, label: `方案 B · ${ENGINE.strategyLabel(strategy)}${addMachines ? ' + 增投 ' + addMachines + ' 台' : ''}` });
    simT = 0;
    document.getElementById('btnSimRun').disabled = true;
    ENGINE.addLog('平行推演', `启动方案仿真：增投 ${addMachines} 台设备，预计提前完工 ${simData.deltaFinishHours} 小时`, 'ok');
    if (simTimer) clearInterval(simTimer);
    simTimer = setInterval(() => {
      simT += 0.25;
      const el = document.getElementById('simResultPanel');
      if (el && simData) el.innerHTML = renderSimPanel(simData, simT);
      if (simT >= 24) { clearInterval(simTimer); simTimer = null; const b = document.getElementById('btnSimRun'); if (b) b.disabled = false; }
    }, 180);
  }
  function stopSimulation() {
    if (simTimer) { clearInterval(simTimer); simTimer = null; }
    TWIN.stopSim();
    const b = document.getElementById('btnSimRun'); if (b) b.disabled = false;
  }

  function focusMachine(mid) {
    const el = document.getElementById('twinCanvasHost');
    if (el) {
      TWIN.flyTo('machine', mid);
      TWIN.highlight(mid);
      setTimeout(() => IOT.openMachine(mid), 700);
    } else {
      pendingFocusMachine = mid;
      App.go('twin');
    }
  }
  function focusSelected() { focusMachine('CNC-01'); }
  function setFullScreen() {
    const wrap = document.getElementById('twinStageWrap');
    if (!wrap) return;
    if (wrap.requestFullscreen) wrap.requestFullscreen().then(() => setTimeout(() => window.dispatchEvent(new Event('resize')), 200)).catch(() => UI.toast('浏览器未允许全屏权限', 'warn'));
  }

  /* ---------------- AI 智能体用例墙与智能问数 ---------------- */
  let aiDomainFilter = '全部';
  function viewAI() {
    const domains = ['全部', ...new Set(MODEL.aiUseCases.map(c => c.domain))];
    const list = MODEL.aiUseCases.filter(c => aiDomainFilter === '全部' || c.domain === aiDomainFilter);
    return `
      <div class="page-head">
        <div><h1 class="page-title">产业 AI 智能体矩阵与用例集市</h1><p class="page-desc">「1 个产业数智大脑 + N 个领域智能体」· 每个智能体都是可在线体验的真实业务能力，不是概念展板</p></div>
        <div class="page-actions"><button class="btn" onclick="IOTAI.openBYOK()">${Icon('settings')} 模型与算力配置（BYOK）</button></div>
      </div>

      <div class="panel" style="margin-bottom:14px">
        <div class="panel-body" style="padding:14px 16px">
          <div class="grid grid-3" style="gap:10px">
            <div style="padding:12px;background:var(--brand-50);border:1px solid var(--brand-100);border-radius:6px">
              <div style="font-size:11.5px;color:var(--brand-500);font-weight:600">企业知识库（记忆）</div>
              <div class="text-muted" style="font-size:12px;margin-top:3px">设备台账、BOM 工艺、质量标准、历史工单与官方政策文件向量索引</div>
            </div>
            <div style="padding:12px;background:var(--brand-50);border:1px solid var(--brand-100);border-radius:6px">
              <div style="font-size:11.5px;color:var(--brand-500);font-weight:600">企业工具库（手脚）</div>
              <div class="text-muted" style="font-size:12px;margin-top:3px">直接调用排产引擎、追溯查询、设备维保派单与成熟度自评 API 完成任务闭环</div>
            </div>
            <div style="padding:12px;background:var(--brand-50);border:1px solid var(--brand-100);border-radius:6px">
              <div style="font-size:11.5px;color:var(--brand-500);font-weight:600">大模型底座（大脑 · 安全可控）</div>
              <div class="text-muted" style="font-size:12px;margin-top:3px">默认内置离线规则引擎 100% 可用；可配置自有模型 Key 或本地大模型一体机运行</div>
            </div>
          </div>
        </div>
      </div>

      <div class="panel" style="margin-bottom:14px">
        <div class="panel-head">
          <div class="panel-title">领域智能体应用集市 <span class="panel-sub">共 ${MODEL.aiUseCases.length} 个工业 AI 场景（点击卡片立即在线体验）</span></div>
          <div class="tabs" style="border-bottom:none">
            ${domains.map(d => `<div class="tab ${d === aiDomainFilter ? 'active' : ''}" onclick="IOTAI.setDomain('${d}')">${d}</div>`).join('')}
          </div>
        </div>
        <div class="panel-body"><div class="grid grid-3" style="gap:12px">
          ${list.map(c => `<div style="border:1px solid var(--border);border-radius:8px;padding:14px;background:var(--bg-panel);display:flex;flex-direction:column;justify-content:space-between;transition:border-color .2s" onmouseenter="this.style.borderColor='var(--brand-500)'" onmouseleave="this.style.borderColor='var(--border)'">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                <span class="mono text-muted" style="font-size:11px">${c.code}</span>
                <span class="status ${c.type === '感知' ? 'info' : (c.type === '预测' ? 'warn' : 'ok')}">${c.type}型 · ${c.domain}</span>
              </div>
              <div class="text-strong" style="font-size:14px;line-height:1.45;margin-bottom:6px">${esc(c.title)}</div>
              <div class="text-muted" style="font-size:12px;line-height:1.6;margin-bottom:10px">${esc(c.desc)}</div>
            </div>
            <div style="border-top:1px solid var(--border);padding-top:10px;display:flex;justify-content:space-between;align-items:center;gap:8px">
              <span style="font-size:11.5px;color:var(--ok);font-weight:600">${esc(c.benefit)}</span>
              <button class="btn btn-sm btn-primary" onclick="IOTAI.tryUseCase('${c.demoType}')">在线体验</button>
            </div>
          </div>`).join('')}
        </div></div>
      </div>

      <div class="panel" id="askPanel">
        <div class="panel-head"><div class="panel-title">企业超级智能体 · 自然语言智能问数</div><span class="status ok" id="byokBadge">${ENGINE.getBYOK().key ? '已连接自有模型 BYOK' : '离线规则引擎就绪'}</span></div>
        <div class="panel-body">
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">
            ${['当前设备健康与停机风险如何？', '本周哪些订单有延期风险？', '最近产品不良率超差原因是什么？', '企业如何做数字化成熟度自评？', '库存里哪些原料快不够了？'].map(q => `<button class="btn btn-sm" onclick="IOTAI.ask(this.textContent)">${q}</button>`).join('')}
          </div>
          <div id="askLog" style="margin-bottom:12px;display:flex;flex-direction:column;gap:10px"></div>
          <form style="display:flex;gap:10px" onsubmit="event.preventDefault();IOTAI.ask()">
            <input id="askInput" class="input" placeholder="用大白话向平台提问，例如：厂里现在最危险的两台设备是哪几台？" style="flex:1">
            <button type="submit" class="btn btn-primary" id="askBtn">发送分析</button>
          </form>
        </div>
      </div>`;
  }

  function setDomain(d) { aiDomainFilter = d; App.render(); }

  function tryUseCase(type) {
    switch (type) {
      case 'aps':
        ENGINE.runSchedule('edd'); App.go('schedule'); UI.toast('已调用 APS 多约束排产模型生成甘特方案', 'ok'); break;
      case 'twinSim': App.go('twin'); setTimeout(() => runSimulation(), 500); break;
      case 'trace': App.go('quality'); setTimeout(() => { presetTraceSafe('HY45-261226-C019'); }, 200); break;
      case 'spc': App.go('quality'); window.scrollTo(0, 520); break;
      case 'policy': App.go('policy'); setTimeout(() => { if (window.POLICY) POLICY.calc(); }, 200); break;
      case 'apm': App.go('iot'); break;
      case 'maint': { const r = ENGINE.createMaintFromMachine('CNC-04'); App.go('iot'); UI.toast(r.msg, r.ok ? 'ok' : 'warn'); break; }
      case 'stock': App.go('warehouse'); break;
      case 'route': case 'param': {
        const p = MODEL.products['RV-110'];
        UI.modal('AI 工艺特征解析与加工参数寻优（实时计算）', `
          <div style="font-size:12.5px;color:var(--text-secondary);margin-bottom:10px">以 <b>${p.name}</b> 为例，基于材料 <b>40Cr 锻坯 / 20CrMnTi</b> 特征检索工艺知识库：</div>
          <table class="data" style="border:1px solid var(--border)"><thead><tr><th>推荐工序</th><th>主轴转速</th><th>进给速度</th><th>预计单件节拍</th></tr></thead>
          <tbody><tr><td>粗车加工外圆</td><td>1800 rpm</td><td>0.22 mm/r</td><td>18 min</td></tr><tr><td>CNC 精铣轴承孔系</td><td>7800 rpm</td><td>420 mm/min</td><td>26 min</td></tr><tr><td>五轴联动精铣型腔</td><td>12000 rpm</td><td>680 mm/min</td><td>32 min</td></tr><tr><td>外圆精磨（渗碳后 HRC60）</td><td>1450 rpm</td><td>0.015 mm/r</td><td>22 min</td></tr></tbody></table>
          <div style="margin-top:10px;font-size:12px;color:var(--ok)">寻优依据：刀具切削力仿真 + 表面粗糙度 Ra0.4 约束 + 同材料历史合格率 98.4% 参数区间。</div>`);
        break;
      }
      case 'bottleneck': {
        const sorted = [...S().machines].sort((a, b) => b.load - a.load);
        UI.modal('整线生产瓶颈自动诊断', `<p style="margin:0 0 10px;font-size:13px;color:var(--text-secondary)">实时对比 12 台设备负载率与工序队列，当前制约整线产出的瓶颈设备依次为：</p>${UI.barChart(sorted.slice(0, 6).map(m => ({ label: m.id, value: m.load, unit: '%' })), '#f59e0b')}`);
        break;
      }
      case 'vision': {
        UI.modal('机器视觉表面缺陷检测 · 实时模拟推理', `
          <div style="position:relative;height:220px;background:linear-gradient(135deg,#334155,#1e293b);border-radius:8px;overflow:hidden;margin-bottom:10px">
            <div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 45%, #94a3b8 0%, #64748b 30%, #334155 65%, transparent 66%)"></div>
            <div style="position:absolute;left:26%;top:28%;width:18px;height:18px;border:2px solid #ef4444;border-radius:4px"></div>
            <div style="position:absolute;left:29%;top:20%;color:#ef4444;font-size:11px;background:rgba(0,0,0,.7);padding:2px 6px">砂眼缺陷 0.94</div>
            <div style="position:absolute;right:25%;bottom:28%;width:56px;height:4px;background:#ef4444;box-shadow:0 0 0 4px rgba(239,68,68,.3)"></div>
            <div style="position:absolute;right:18%;bottom:34%;color:#ef4444;font-size:11px;background:rgba(0,0,0,.7);padding:2px 6px">表面划伤 0.88</div>
            <div style="position:absolute;top:10px;left:12px;color:#34d399;font-family:monospace;font-size:12px">EDGE-VISION · 推理耗时 18ms · 相机 ID: CAM-03</div>
          </div>
          <p style="margin:0;font-size:12.5px;color:var(--text-secondary);line-height:1.6">检测结果：RV-110 壳体毛坯检出 2 处铸造缺陷 → 已自动推送 NG 信号至分拣机械臂剔除工位，并关联炉批谱系生成告警工单（演示模拟图）。</p>`);
        break;
      }
      case 'match': UI.modal('本地产业链供需智能撮合', `<p style="margin:0 0 10px;font-size:12.5px;color:var(--text-secondary)">基于本地铝精深加工能力与装备采购需求匹配：</p><table class="data" style="border:1px solid var(--border)"><thead><tr><th>采购需求方（画像）</th><th>物料需求</th><th>本地推荐供应产能</th><th>运输半径</th></tr></thead><tbody><tr><td>精密轴承部件企业 C</td><td>7075 铝精密阀体毛坯</td><td>高新铝材深加工基地</td><td>18 km</td></tr><tr><td>新能源结构件厂</td><td>6061-T651 去应力铝板</td><td>本地铝加工配套库</td><td>12 km</td></tr></tbody></table>`); break;
      case 'safety': UI.modal('化工园区特殊作业安全智能巡检', `<div style="font-size:12.5px;line-height:1.8;color:var(--text-secondary)">· 动火作业票 #D-26012：可燃气体检测 <b class="num" style="color:var(--ok)">0% LEL</b>（阈值 &lt; 10% LEL），人员防护穿戴识别<b style="color:var(--ok)">合规</b>；<br>· 受限空间储罐区 T-204：氧气浓度 20.8% 正常，红外探测到 1 名外协人员未正确佩戴安全绳挂点 → 已自动推送园区安全监管端告警。</div>`); break;
      case 'energy': UI.modal('重点用能设备峰谷能耗优化', `${UI.barChart([{ label: '谷电(23-7)', value: 62, unit: '元' }, { label: '平电', value: 88, unit: '元' }, { label: '峰电(17-21)', value: 126, unit: '元' }], '#0ea5e9')}<p style="margin:8px 0 0;font-size:12.5px;color:var(--text-secondary)">优化建议：将高耗能磨削与五轴精铣的非急单批次 20% 平移至谷电时段运行，预计单件综合电费下降 9.4%。</p>`); break;
      case 'chain': App.go('industry'); break;
      default: App.go('workbench');
    }
  }
  function presetTraceSafe(q) { BIZ.presetTrace(q); }

  async function ask(preset) {
    const inp = document.getElementById('askInput');
    const q = (preset || (inp && inp.value) || '').trim();
    if (!q) return;
    if (inp && !preset) inp.value = '';
    const log = document.getElementById('askLog');
    if (!log) return;
    log.insertAdjacentHTML('beforeend', `<div style="align-self:flex-end;background:var(--brand-500);color:#fff;padding:9px 14px;border-radius:12px 12px 2px 12px;font-size:13px;max-width:85%">${esc(q)}</div>`);
    const loadingId = 'ld' + Date.now();
    log.insertAdjacentHTML('beforeend', `<div id="${loadingId}" style="background:var(--bg-subtle);border:1px solid var(--border);padding:12px 14px;border-radius:12px;font-size:13px;color:var(--text-muted)">智能体正在检索实时生产与设备数据并推理…</div>`);
    log.scrollIntoView({ behavior: 'smooth', block: 'end' });
    const res = await ENGINE.ask(q);
    const el = document.getElementById(loadingId);
    if (el) el.outerHTML = `<div style="background:var(--bg-panel);border:1px solid var(--border);border-left:3px solid var(--brand-500);padding:13px 16px;border-radius:8px;max-width:100%">
      <div class="text-strong" style="font-size:13.5px;margin-bottom:6px">${esc(res.title)}</div>
      <div style="font-size:12.5px;line-height:1.75;color:var(--text-secondary);margin-bottom:8px">${esc(res.text)}</div>
      ${res.bars && res.bars.length ? `<div style="max-width:560px;margin-bottom:8px">${UI.barChart(res.bars)}</div>` : ''}
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
        <span class="text-muted" style="font-size:11px">数据来源：${esc(res.sourceLabel)}</span>
        <button class="btn btn-sm btn-primary" onclick="App.go('${esc(res.actionView)}')">${esc(res.actionLabel)} →</button>
      </div>
    </div>`;
  }

  function openBYOK() {
    const cfg = ENGINE.getBYOK();
    UI.modal('自有模型接口配置（BYOK · 数据与 Key 不出本机）', `
      <p style="margin:0 0 12px;font-size:12.5px;color:var(--text-secondary);line-height:1.6">支持任意 OpenAI 兼容的 /chat/completions 接口（如企业私有 DeepSeek / Qwen 本地大模型服务）。配置后智能问数优先调用自有模型，断网或接口异常时自动回退平台内置离线引擎。Key 仅保存在您当前浏览器 localStorage 中，绝不写入代码或上传。</p>
      <div class="kv">
        <div class="kv-item" style="grid-column:1 / -1"><label>接口完整地址 URL</label><input id="byUrl" class="input" placeholder="https://api.deepseek.com/v1/chat/completions" value="${esc(cfg.url)}" style="width:100%"></div>
        <div class="kv-item" style="grid-column:1 / -1"><label>API Key</label><input id="byKey" type="password" class="input" placeholder="sk-..." value="${esc(cfg.key)}" style="width:100%"></div>
        <div class="kv-item" style="grid-column:1 / -1"><label>模型名称 model</label><input id="byModel" class="input" placeholder="deepseek-chat" value="${esc(cfg.model)}" style="width:100%"></div>
      </div>`,
      `<button class="btn" onclick="ENGINE.setBYOK({url:'',key:'',model:''});UI.closeModal();App.render();UI.toast('已清空自定义模型配置')">清除配置</button><button class="btn btn-primary" onclick="IOTAI.saveBYOK()">保存配置</button>`);
  }
  function saveBYOK() {
    ENGINE.setBYOK({ url: document.getElementById('byUrl').value.trim(), key: document.getElementById('byKey').value.trim(), model: document.getElementById('byModel').value.trim() });
    UI.closeModal(); App.render(); UI.toast('BYOK 模型配置已保存至当前浏览器', 'ok');
  }

  /* ---------------- 政府汇报 PPT 内嵌展示板块 ---------------- */
  function viewDeck() {
    return `
      <div class="page-head">
        <div><h1 class="page-title">企业级动态汇报 PPT · CHQ 工业数智方案</h1><p class="page-desc">CHQ 工业数智云 · 方案汇报简报（16 页）：政策能力映射 · 双路径建设逻辑 · 数据底座与大模型工具调用实录 · 资产复用机制 · 本地化部署与实施计划</p></div>
        <div class="page-actions">
          <button class="btn" onclick="window.open('deck/index.html', '_blank')">${Icon('external')} 新窗口独立打开</button>
          <button class="btn btn-primary" onclick="var f=document.getElementById('deckFrame');try{if(f.contentWindow.Deck){f.contentWindow.Deck.goTo(0);}else{f.src='deck/index.html?embed=1&slide=1';}}catch(e){}">${Icon('refresh')} 重新加载演示</button>
        </div>
      </div>
      <div class="panel deck-tip-panel" style="margin-bottom:14px"><div class="panel-body" style="padding:11px 14px;font-size:12px;color:var(--text-secondary);display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px">
        <span>操作提示：点击演示画面后，可用键盘 <b class="mono">← / →</b> 或 <b class="mono">空格</b> 翻页，按 <b class="mono">F</b> 键进入浏览器原生全屏演讲。</span>
        <span>方案概要 16 页：政策范围与平台映射 → 双路径建设逻辑 → Excel 数据底座建模 → 大模型与工具调用实录 → 资产沉淀与 FDE/FDU 交付 → 本地化安全与实施计划</span>
      </div></div>
      <div class="deck-frame-wrap" style="border:1px solid var(--border);border-radius:10px;overflow:hidden;background:#0b061d;height:calc(100vh - 230px);min-height:640px">
        <iframe id="deckFrame" src="deck/index.html?embed=1" style="width:100%;height:100%;border:0;display:block" title="政府汇报演示文稿"></iframe>
      </div>`;
  }

  window.IOT = { viewIOT, createWO, completeWO, batchScan, openMachine };
  window.TWINV = { viewTwin, runSimulation, stopSimulation, focusMachine, focusSelected, setFullScreen, renderSimPanel };
  window.IOTAI = { viewAI, setDomain, tryUseCase, ask, openBYOK, saveBYOK, viewDeck, getPendingFocus: () => pendingFocusMachine, clearPendingFocus: () => { pendingFocusMachine = null; } };

})();
