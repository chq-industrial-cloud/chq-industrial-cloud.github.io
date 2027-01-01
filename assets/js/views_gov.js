/* 视图组 1：统一运营工作台、产业治理与企业梯度培育、政策与入围服务商专区 */
(function () {
  const S = () => ENGINE.state;
  const esc = UI.esc;
  let widgetPrefs = { kpi: true, trend: true, orderTable: true, andon: true, machineRank: true, chainMini: true };
  try { widgetPrefs = Object.assign(widgetPrefs, JSON.parse(localStorage.getItem('ly_wb_widgets') || '{}')); } catch (e) {}

  function computeKpis() {
    const st = S();
    const ms = st.machines;
    const oee = (ms.reduce((a, b) => a + b.oee, 0) / ms.length).toFixed(1);
    const totalQ = st.orders.reduce((a, o) => a + o.qty, 0);
    const doneQ = st.orders.reduce((a, o) => a + o.done, 0);
    const runOrders = st.orders.filter(o => o.state === 'run'); const runRate = (runOrders.reduce((a, o) => a + o.done / o.qty, 0) / (runOrders.length || 1) * 100).toFixed(1); const passRate = (st.traceLots.filter(x => x.result === 'PASS').length / st.traceLots.length * 100).toFixed(1);
    const activeAndon = ms.filter(m => m.status !== 'run').length;
    return { oee, completion: runRate, passRate, activeAndon, onTime: st.scheduleMeta.onTimeRate, totalQ, doneQ };
  }

  function viewWorkbench() {
    const st = S(), k = computeKpis();
    const isLeader = (App.role === 'leader' || App.role === 'park');
    return `
      <div class="page-head">
        <div>
          <h1 class="page-title">${isLeader ? '园区产业数智运行工作台' : '企业智能制造统一工作台'}</h1>
          <p class="page-desc">数据驱动 · 实时物模型贯通 · 生产、质量、设备与库存同源联动 · 当前角色：${esc(App.roleLabel())}</p>
        </div>
        <div class="page-actions">
          <button class="btn" onclick="WB.openCustomize()">${Icon('settings')} 自定义工作台</button>
          <button class="btn btn-primary" onclick="App.go('${isLeader ? 'industry' : 'schedule'}')">${Icon(isLeader ? 'network' : 'schedule')} ${isLeader ? '进入产业治理驾驶舱' : '进入 APS 智能排产'}</button>
        </div>
      </div>

      <div class="grid grid-kpi" style="margin-bottom:14px">
        <div class="kpi-card"><div class="kpi-label">设备综合效率 OEE <span class="status info">实时采集</span></div><div class="kpi-val">${k.oee}<small>%</small></div><div class="kpi-foot"><span class="trend-up">↑ 较上月 +2.4%</span> 接入设备 ${st.machines.length} 台</div></div>
        <div class="kpi-card"><div class="kpi-label">在产订单完成率 <span class="status ok">实时执行</span></div><div class="kpi-val">${k.completion}<small>%</small></div><div class="kpi-foot">APS 预计准交率 <b class="num text-strong">${k.onTime}%</b></div></div>
        <div class="kpi-card"><div class="kpi-label">批次一次交检合格率 <span class="status info">QMS</span></div><div class="kpi-val">${k.passRate}<small>%</small></div><div class="kpi-foot">在库追溯批次 ${st.traceLots.length} 个</div></div>
        <div class="kpi-card"><div class="kpi-label">现场安灯与异常呼叫 <span class="status ${k.activeAndon ? 'danger' : 'ok'}">${k.activeAndon} 项待处理</span></div><div class="kpi-val">${k.activeAndon}<small>台</small></div><div class="kpi-foot"><span class="dot danger"></span>停机 1 台 · <span class="dot warn"></span>温度预警 1 台</div></div>
      </div>

      <div class="grid grid-2-1" style="margin-bottom:14px">
        ${widgetPrefs.trend ? `<div class="panel">
          <div class="panel-head"><div class="panel-title">生产产出与计划节拍趋势 <span class="panel-sub">单位：件/台（按小时滚动）</span></div><button class="btn btn-sm btn-ghost" onclick="App.go('mes')">生产现场 ${Icon('chevronRight')}</button></div>
          <div class="panel-body">${UI.lineChart([62,68,65,74,79,77,83,86,82,91,95,93,102,108,112,118,116,124].map((v, i) => ({ v, l: (6 + i) + ':00' })), { h: 210 })}</div>
        </div>` : ''}
        ${widgetPrefs.andon ? `<div class="panel">
          <div class="panel-head"><div class="panel-title">安灯（Andon）实时异常与协同闭环</div><span class="status warn">现场直达</span></div>
          <div class="panel-body" style="display:flex;flex-direction:column;gap:10px">
            ${st.machines.filter(m => m.status !== 'run').map(m => `<div class="andon-card ${m.status}">
              <span class="dot ${m.status === 'down' ? 'danger' : 'warn'}" style="margin-top:5px"></span>
              <div style="flex:1">
                <div class="text-strong" style="font-size:13px">${m.id} ${esc(m.model)} · ${m.status === 'down' ? '安灯停机保护' : '高温负载预警'}</div>
                <div class="text-muted" style="font-size:12px;margin:3px 0 7px">${m.status === 'down' ? '砂轮主轴振动突波 12.6mm/s，已自动隔离在制批次' : `主轴温度 ${m.temp}℃，健康分降至 ${m.health}%`}</div>
                <button class="btn btn-sm" onclick="App.go('iot')">处理维保工单</button>
                <button class="btn btn-sm btn-ghost" onclick="TWIN.focusMachine && TWIN.focusMachine('${m.id}') || (App.go('twin'))">查看三维位置</button>
              </div>
            </div>`).join('')}
            <div style="font-size:11.5px;color:var(--text-muted);padding-top:4px">闭环规则：IoT 感知异常 → 安灯派单 → 工程师到场处置 → 验收复位后三维与工单自动恢复</div>
          </div>
        </div>` : ''}
      </div>

      <div class="grid grid-2-1" style="margin-bottom:14px">
        ${widgetPrefs.orderTable ? `<div class="panel">
          <div class="panel-head"><div class="panel-title">重点生产订单实时进度 <span class="panel-sub">点击任意行查看 BOM 与工艺路线</span></div><button class="btn btn-sm btn-ghost" onclick="App.go('orders')">全部订单 ${Icon('chevronRight')}</button></div>
          <div class="panel-body flush table-wrap"><table class="data">
            <thead><tr><th>订单编号</th><th>产品型号</th><th>客户（化名）</th><th class="num">计划/完成</th><th>完成进度</th><th>状态</th></tr></thead>
            <tbody>${st.orders.slice(0, 6).map(o => `<tr class="clickable" onclick="BIZ.openOrder('${o.id}')">
              <td class="mono text-strong">${o.id}</td><td>${o.prod}</td><td>${esc(o.customer.slice(0, 8))}…</td>
              <td class="num">${o.done} / ${o.qty}</td>
              <td><div style="display:flex;align-items:center;gap:8px"><div class="bar" style="width:72px"><i style="width:${Math.round(o.done / o.qty * 100)}%"></i></div><span class="num text-muted" style="font-size:11px">${Math.round(o.done / o.qty * 100)}%</span></div></td>
              <td>${UI.statusHTML(o.risk === 'risk' ? 'risk' : o.state)}</td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>` : ''}
        ${widgetPrefs.machineRank ? `<div class="panel">
          <div class="panel-head"><div class="panel-title">设备健康度关注榜（APM）</div><button class="btn btn-sm btn-ghost" onclick="App.go('iot')">设备中心</button></div>
          <div class="panel-body" style="display:flex;flex-direction:column;gap:11px">
            ${[...st.machines].sort((a, b) => a.health - b.health).slice(0, 5).map(m => `<div style="display:flex;align-items:center;gap:10px">
              <div style="width:76px;font-weight:600;font-size:12.5px" class="mono">${m.id}</div>
              <div class="bar" style="flex:1"><i class="${m.health < 60 ? 'danger' : (m.health < 80 ? 'warn' : 'ok')}" style="width:${m.health}%"></i></div>
              <div class="num text-strong" style="width:38px;text-align:right">${m.health}%</div>
            </div>`).join('')}
            <div class="text-muted" style="font-size:12px">健康度模型融合温度偏离、振动烈度与保养周期；低于 80% 自动建议预防性维护。</div>
          </div>
        </div>` : ''}
      </div>

      <div class="panel">
        <div class="panel-head"><div class="panel-title">实时运行日志与操作留痕 <span class="panel-sub">全流程可追溯审计</span></div></div>
        <div class="panel-body flush" style="max-height:220px;overflow-y:auto">
          ${st.logs.slice(0, 8).map(l => `<div style="display:flex;gap:12px;padding:9px 16px;border-bottom:1px solid var(--border);font-size:12.5px;align-items:center">
            <span class="mono text-muted" style="width:66px">${l.t}</span>
            <span class="text-strong" style="width:86px;flex-shrink:0">${esc(l.user)}</span>
            <span style="color:var(--text-secondary)">${esc(l.act)}</span>
          </div>`).join('')}
        </div>
      </div>`;
  }

  function openCustomize() {
    const items = [
      ['trend', '生产产出趋势图'], ['andon', '安灯异常闭环卡'], ['orderTable', '重点订单进度表'], ['machineRank', '设备健康关注榜']
    ];
    UI.modal('自定义工作台组件', `<div class="text-muted" style="margin-bottom:12px">按岗位习惯配置首屏卡片，保存后立即生效（配置保存在本地浏览器）。</div>` +
      items.map(([k, label]) => `<label style="display:flex;align-items:center;gap:10px;padding:11px 12px;border:1px solid var(--border);border-radius:6px;margin-bottom:8px;cursor:pointer">
        <input type="checkbox" id="wk_${k}" ${widgetPrefs[k] ? 'checked' : ''} style="accent-color:var(--brand-500);width:16px;height:16px"> <span class="text-strong">${label}</span>
      </label>`).join(''),
      `<button class="btn" onclick="UI.closeModal()">取消</button><button class="btn btn-primary" onclick="WB.saveCustomize()">保存布局</button>`);
  }
  function saveCustomize() {
    Object.keys(widgetPrefs).forEach(k => {
      const el = document.getElementById('wk_' + k);
      if (el) widgetPrefs[k] = el.checked;
    });
    localStorage.setItem('ly_wb_widgets', JSON.stringify(widgetPrefs));
    UI.closeModal(); App.render(); UI.toast('工作台布局已更新', 'ok');
  }

  /* ---------------- 产业治理与梯度培育 ---------------- */
  const chains = [
    { name: '芳烯烃精细化工', target: '世界知名精细化工与新材料基地', localVal: '乙烯—丙烯—芳烃全链条延伸，重点发展高端聚烯烃、特种工程塑料与医药中间体。', strength: 92, gap: '高端催化剂、精细化工连续化安全控制与批次质量追溯软件' },
    { name: '金属材料精深加工（铝加工）', target: '高端铝材与轻量化结构件集群', localVal: '从电解铝/铝合金基础材料向航空板带、汽车轻量化部件、精密铝结构件精深加工延伸。', strength: 85, gap: '加工质量 SPC 控制、深加工订单协同排产与铝合金批次炉号追溯' },
    { name: '智能装备及汽车零部件', target: '东北高端装备关键零部件高地', localVal: '轴承、减速传动、液压控制、专用数控机床及新能源汽车精密配套。', strength: 78, gap: '设计制造一体化（PLM-MES）、APS 约束排产与设备预测性维护' },
    { name: '小北河袜业与轻纺集群', target: '全国特色针织袜业产业集群', localVal: '集群织袜企业约 188 家，产品覆盖运动袜、棉袜与功能性针织品，规模化技改空间广阔。', strength: 64, gap: '普惠型「小快轻准」云工单 MES、机器联网计件与共享仓储物流协同' }
  ];

  function viewIndustry() {
    const list = MODEL.parkEnterprises;
    const l0 = list.filter(e => e.level === 'L0').length, l1 = list.filter(e => e.level === 'L1').length, l2 = list.filter(e => e.level === 'L2').length;
    return `
      <div class="page-head">
        <div>
          <h1 class="page-title">产业大脑 · 园区产业治理与企业梯度培育</h1>
          <p class="page-desc">站在辽阳高新区产业运行视角：从产业链强链补链、规上企业智改数转梯度培育到属地化交付运营的一体化治理视图</p>
        </div>
        <div class="page-actions">
          <button class="btn" onclick="App.setTheme('dark') || App.go('twin')">${Icon('twin')} 切换孪生大屏视角</button>
          <button class="btn btn-primary" onclick="App.go('policy')">${Icon('policy')} 数字化成熟度自评</button>
        </div>
      </div>

      <div class="grid grid-kpi" style="margin-bottom:14px">
        <div class="kpi-card"><div class="kpi-label">纳管重点培育企业（画像演示）</div><div class="kpi-val">${list.length}<small>家</small></div><div class="kpi-foot">覆盖高新区五大主导产业链方向</div></div>
        <div class="kpi-card"><div class="kpi-label">官方诊断 L0 / L1 企业</div><div class="kpi-val">${l0 + l1}<small>家</small></div><div class="kpi-foot">L0 未开展 ${l0} 家 · L1 起步 ${l1} 家</div></div>
        <div class="kpi-card"><div class="kpi-label">已达 L2 重点改造企业</div><div class="kpi-val">${l2}<small>家</small></div><div class="kpi-foot"><span class="trend-up">向先进级智能工厂进阶培育 1 家</span></div></div>
        <div class="kpi-card"><div class="kpi-label">本年度重点培育推进占比</div><div class="kpi-val">68<small>%</small></div><div class="kpi-foot">坚持标杆先行 · 成熟一家推进一家</div></div>
      </div>

      <div class="panel" style="margin-bottom:14px">
        <div class="panel-head"><div class="panel-title">辽阳主导产业链图谱与数字化补链方向</div><span class="status info">产业公开口径</span></div>
        <div class="panel-body"><div class="grid grid-2" style="gap:12px">
          ${chains.map((c, i) => `<div style="border:1px solid var(--border);border-radius:8px;padding:14px;background:var(--bg-subtle)">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <span class="text-strong" style="font-size:14.5px">${esc(c.name)}</span>
              <span class="mono text-muted" style="font-size:11.5px">链成熟度指数 ${c.strength}</span>
            </div>
            <div style="font-size:12px;color:var(--brand-500);margin-bottom:6px">产业定位：${esc(c.target)}</div>
            <div style="font-size:12px;color:var(--text-secondary);line-height:1.6;margin-bottom:8px">${esc(c.localVal)}</div>
            <div style="font-size:12px;padding-top:8px;border-top:1px dashed var(--border)"><span class="text-muted">关键数字化补链点：</span><span class="text-strong">${esc(c.gap)}</span></div>
          </div>`).join('')}
        </div></div>
      </div>

      <div class="grid grid-2-1" style="margin-bottom:14px">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">企业智改数转梯度培育库 <span class="panel-sub">点击企业行查看画像与推荐改造包</span></div></div>
          <div class="panel-body flush table-wrap"><table class="data">
            <thead><tr><th>企业画像名称</th><th>所属产业链</th><th>当前评级</th><th>培育目标</th><th>改造意向</th><th>推进状态</th></tr></thead>
            <tbody>${list.map((e, i) => `<tr class="clickable" onclick="GOV.openEnterprise(${i})">
              <td class="text-strong">${esc(e.name)}</td><td>${esc(e.chain)}</td>
              <td>${UI.statusHTML(e.level === 'L0' ? 'down' : (e.level === 'L1' ? 'warn' : 'ok'), '评级 ' + e.level)}</td>
              <td class="text-muted" style="font-size:12px">${esc(e.target)}</td>
              <td>${esc(e.intent)}</td><td>${esc(e.status)}</td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>

        <div class="panel">
          <div class="panel-head"><div class="panel-title">属地化交付与生态协同运营中心</div></div>
          <div class="panel-body" style="display:flex;flex-direction:column;gap:12px">
            <div style="padding:12px;background:var(--bg-subtle);border-left:3px solid var(--brand-500);border-radius:4px">
              <div class="text-strong" style="font-size:13px">高新区 OPC 数智运营场地（已投入运营）</div>
              <div class="text-muted" style="font-size:12px;margin-top:4px;line-height:1.55">承载数据标注、模型训练辅助、企业数字化实施驻场与本地化售后响应，补齐外地服务商在本地驻场运维的短板。</div>
            </div>
            <div class="text-strong" style="font-size:13px;margin-top:4px">开放生态协同与属地服务网络</div>
            <div style="font-size:12.5px;color:var(--text-secondary);line-height:1.75">
              构建“开放底座 + 本地深耕”的产业服务共同体：<br>
              · <b>云网与基础设施伙伴</b>：联合基础电信运营商提供 5G 专网、云计算资源与网络运维保障；<br>
              · <b>工业软件与平台生态</b>：兼容主流 ERP、CAD、PLC 与工业互联网协议标准，保护企业既有投资；<br>
              · <b>属地长期运营团队</b>：依托高新区本地运营中心，提供就近实施、驻场培训与持续售后响应。
            </div>
            <button class="btn btn-primary" style="margin-top:4px" onclick="App.go('policy')">体验企业数字化成熟度自评</button>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><div class="panel-title">企业梯度进阶与平台能力对应路径</div><span class="text-muted" style="font-size:12px">参照国家制造业数字化分级培育体系</span></div>
        <div class="panel-body"><div class="grid grid-3" style="gap:12px">
          <div style="padding:14px;border:1px solid var(--border);border-top:3px solid #94a3b8;border-radius:6px">
            <div class="text-strong" style="font-size:14px">第一阶段 · L0/L1 起步破零</div>
            <div class="text-muted" style="font-size:12px;margin:6px 0">从无系统或 Excel 台账起步，先打通订单、进销存、车间工单与基础质检。</div>
            <div class="mono" style="font-size:12px;color:var(--brand-500)">推荐模块：轻量进销存 + MES 工单 + 移动巡检</div>
          </div>
          <div style="padding:14px;border:1px solid var(--border);border-top:3px solid #2563eb;border-radius:6px">
            <div class="text-strong" style="font-size:14px">第二阶段 · L2 核心业务系统贯通</div>
            <div class="text-muted" style="font-size:12px;margin:6px 0">核心业务数字化闭环：APS 排产、质量批次追溯、设备物联与安灯、本地私有化部署。</div>
            <div class="mono" style="font-size:12px;color:var(--brand-500)">推荐模块：APS + MES + QMS + 设备管理 + 数字孪生</div>
          </div>
          <div style="padding:14px;border:1px solid var(--border);border-top:3px solid #16a34a;border-radius:6px">
            <div class="text-strong" style="font-size:14px">第三阶段 · 先进级/卓越级智能工厂</div>
            <div class="text-muted" style="font-size:12px;margin:6px 0">在 L2 数字底座之上叠加工业 AI 场景（视觉质检、预测性维护）与跨企业产业链协同。</div>
            <div class="mono" style="font-size:12px;color:var(--brand-500)">推荐模块：AI 用例集市 + 智能体一体机 + 供应链协同</div>
          </div>
        </div></div>
      </div>`;
  }

  function openEnterprise(i) {
    const e = MODEL.parkEnterprises[i];
    UI.drawer(e.name, `
      <div class="kv">
        <div class="kv-item"><label>所属产业链</label><div>${esc(e.chain)}</div></div>
        <div class="kv-item"><label>当前数字化成熟度评级</label><div>${e.level} → 培育目标 ${e.target}</div></div>
        <div class="kv-item"><label>年产值规模（画像演示）</label><div class="num">${e.revenue} 亿元</div></div>
        <div class="kv-item"><label>当前推进状态</label><div>${esc(e.status)}</div></div>
        <div class="kv-item"><label>部署偏好</label><div>${e.localDeploy ? '倾向本地私有化/一体机（重工艺保密）' : '支持混合云 / SaaS 弹性部署'}</div></div>
        <div class="kv-item"><label>转型意向强度</label><div>${esc(e.intent)}</div></div>
      </div>
      <div style="margin-top:18px">
        <div class="text-strong" style="margin-bottom:8px">推荐建设的数字化应用组合</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px">${e.digitalModules.map(m => `<span style="padding:5px 10px;border:1px solid var(--border);border-radius:4px;font-size:12px;background:var(--bg-subtle)">${esc(m)}</span>`).join('')}</div>
      </div>
      <div class="panel" style="margin-top:16px;background:var(--bg-subtle)">
        <div class="panel-body" style="padding:12px;font-size:12.5px;line-height:1.7">
          <div class="text-strong">分阶段实施建议</div>
          建议按照“诊断规划 → 基础数据治理 → 核心业务闭环 → 孪生与智能深化”的路径小步快跑，优先落地能直接改善交期、质量与设备利用率的场景，减少一次性大投入风险。
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-top:16px">
        <button class="btn btn-primary" onclick="UI.closeDrawer();App.go('policy')">进入成熟度自评工具</button>
        <button class="btn" onclick="UI.closeDrawer();App.go('twin')">查看数字孪生改造样板</button>
      </div>`);
  }


  /* ---------------- 企业数字化成熟度自评与宏观政策导览（对外公开版） ---------------- */
  function viewPolicy() {
    return `
      <div class="page-head">
        <div>
          <h1 class="page-title">企业数字化成熟度自评（L0–L4）与转型路线导航</h1>
          <p class="page-desc">参照国家制造业数字化、智能化转型分级理念设计 · 4 个核心维度现场测评，实时生成企业数字化升级路线与推荐模块组合</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary" onclick="App.go('industry')">${Icon('network')} 查看园区梯度培育库</button>
        </div>
      </div>

      <div class="grid grid-2-1" style="margin-bottom:14px">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">四维度成熟度在线测评</div><span class="status info">现场互动体验</span></div>
          <div class="panel-body">
            <div style="display:flex;flex-direction:column;gap:14px">
              ${[
                ['assess1', '1. 生产计划与排产方式', ['Excel/纸质计划单，车间凭经验派工', '有 ERP 订单与进销存，但排产靠人工协调', '使用 APS 系统按产能与交期约束自动排产', '排产与实时生产数据闭环联动，动态寻优调度']],
                ['assess2', '2. 生产执行与质量追溯', ['纸质流转卡，质量问题难回溯批次', '部分工序扫码报工，质量记录分散', 'MES 工单全流程跟踪，批次正反向一键追溯', 'SPC 过程质量实时预警与工艺参数自优化']],
                ['assess3', '3. 设备物联与数据采集', ['设备无联网，运行状态靠人工巡检记录', '重点设备局部采集，数据未形成统一台账', '关键设备联网采集 OEE、状态与维保工单闭环', '数字孪生车间实时映射与预测性维护']],
                ['assess4', '4. 数据治理与智能决策', ['数据孤岛严重，经营统计月底汇总', '部门有系统但口径不一，报表手工汇总', '统一数据平台，管理层实时驾驶舱看板', '工业 AI 智能体辅助分析、预警与方案推演']]
              ].map(([id, title, opts]) => `<div style="padding:13px 15px;border:1px solid var(--border);border-radius:8px;background:var(--bg-subtle)">
                <div class="text-strong" style="font-size:13.5px;margin-bottom:8px">${title}</div>
                <select id="${id}" class="select" style="width:100%" onchange="POLICY.calc()">
                  ${opts.map((o, i) => `<option value="${i}" ${i === 1 ? 'selected' : ''}>L${i} · ${o}</option>`).join('')}
                </select>
              </div>`).join('')}
            </div>
          </div>
        </div>

        <div class="panel" style="display:flex;flex-direction:column">
          <div class="panel-head"><div class="panel-title">实时自评诊断结果</div></div>
          <div class="panel-body" id="polResult" style="flex:1"></div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><div class="panel-title">国家制造业数字化转型宏观战略导向（公开政策方向导览）</div><span class="status info">战略方向参考</span></div>
        <div class="panel-body"><div class="grid grid-4" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px">
          ${[
            ['新型工业化与制造业高质量发展', '以科技创新推动产业创新，推进新型工业化，推动制造业向高端化、智能化、绿色化方向发展。'],
            ['智能工厂梯度培育体系', '国家推进基础级、先进级、卓越级、领航级智能工厂梯度培育，引导企业分层分类实施数字化升级。'],
            ['人工智能+制造深度融合', '鼓励大模型、智能体等人工智能技术在研发设计、生产制造、经营管理等工业核心场景落地应用。'],
            ['中小企业数字化赋能', '面向广大中小企业推广轻量化、低成本、易运维的数字化产品与服务，降低转型门槛。']
          ].map(([t, d]) => `<div style="padding:14px;border:1px solid var(--border);border-top:3px solid var(--brand-500);border-radius:6px">
            <div class="text-strong" style="font-size:13.5px;margin-bottom:6px">${t}</div>
            <div class="text-muted" style="font-size:12px;line-height:1.7">${d}</div>
          </div>`).join('')}
        </div></div>
      </div>`;
  }

  function calc() {
    const ids = ['assess1', 'assess2', 'assess3', 'assess4'];
    let total = 0;
    ids.forEach(id => { const el = document.getElementById(id); if (el) total += parseInt(el.value || '0', 10); });
    const avg = total / ids.length;
    let lv, title, desc, recs;
    if (avg < 0.8) {
      lv = 'L0'; title = 'L0 · 未开展级（起步破零阶段）';
      desc = '业务主要依赖人工台账与线下沟通，建议优先实现进销存、工单与基础质检线上化，让企业数据先跑起来。';
      recs = [{ n: '订单与进销存管理', v: 'orders' }, { n: 'MES 基础工单', v: 'mes' }, { n: '移动巡检与设备台账', v: 'iot' }];
    } else if (avg < 1.8) {
      lv = 'L1'; title = 'L1 · 起步级（局部系统应用阶段）';
      desc = '已有部分信息化工具但业务链路尚未打通，建议重点建设核心生产闭环，打通计划、工单与质量数据。';
      recs = [{ n: 'APS 智能排产', v: 'schedule' }, { n: 'MES 生产执行闭环', v: 'mes' }, { n: 'QMS 批次追溯', v: 'quality' }];
    } else if (avg < 2.6) {
      lv = 'L2'; title = 'L2 · 重点改造级（核心业务数字化闭环阶段）';
      desc = '核心业务已实现线上闭环，建议引入三维数字孪生与设备物联深化应用，实现车间透明化与精细化运营。';
      recs = [{ n: '三维数字孪生车间', v: 'twin' }, { n: '设备物联与维保 APM', v: 'iot' }, { n: 'WMS 智能仓储联动', v: 'warehouse' }];
    } else {
      lv = 'L3+'; title = 'L3/L4 · 集成提升与引领级（数智融合创新阶段）';
      desc = '数据基础扎实，建议重点布局工业 AI 智能体矩阵与平行世界仿真推演，探索跨企业产业链协同与智能决策。';
      recs = [{ n: '工业 AI 智能体集市', v: 'ai' }, { n: '数字孪生平行推演', v: 'twin' }, { n: '产业大脑协同', v: 'industry' }];
    }
    const box = document.getElementById('polResult');
    if (!box) return;
    box.innerHTML = `
      <div style="padding:18px;border-radius:10px;background:linear-gradient(135deg,#1e3a8a,#2563eb);color:#fff;margin-bottom:16px">
        <div style="font-size:12px;opacity:.85;margin-bottom:4px">综合成熟度等级</div>
        <div style="font-size:24px;font-weight:800;margin-bottom:8px">${title}</div>
        <div style="font-size:13px;line-height:1.65;opacity:.94">${desc}</div>
      </div>
      <div class="text-strong" style="font-size:13px;margin-bottom:10px">推荐优先体验与建设的核心模块：</div>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${recs.map((r, i) => `<button class="btn ${i === 0 ? 'btn-primary' : ''}" style="justify-content:space-between;width:100%" onclick="App.go('${r.v}')"><span>${i + 1}. ${r.n}</span><span>立即体验 →</span></button>`).join('')}
      </div>
      <div class="text-muted" style="font-size:11.5px;line-height:1.6;margin-top:14px">说明：本自评模型用于企业现场交流与初步诊断参考，正式改造方案以双方联合现场调研与工艺诊断为准。</div>`;
  }

  window.GOV = { viewWorkbench, openCustomize, saveCustomize, viewIndustry, openEnterprise, viewPolicy, runAssessment: calc }; window.POLICY = { calc, filterVendors: function(){} };
})();
