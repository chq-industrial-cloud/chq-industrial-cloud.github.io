/* 视图组 2：订单管理、APS 智能排产、MES 生产执行与报工、质量正反追溯、智能仓储 */
(function () {
  const S = () => ENGINE.state;
  const esc = UI.esc;
  let orderFilter = { q: '', state: '' };
  let traceQuery = 'HY45-261226-C019';

  /* ---------------- 订单管理 ---------------- */
  function viewOrders() {
    return `
      <div class="page-head">
        <div><h1 class="page-title">销售订单与产品数据管理</h1><p class="page-desc">订单与 BOM、工艺路线、库存和排产系统实时互通 · 客户名称均为演示化名</p></div>
        <div class="page-actions"><button class="btn" onclick="BIZ.openNewOrder()">${Icon('plus')} 新建订单</button><button class="btn btn-primary" onclick="App.go('schedule')">${Icon('schedule')} 进入排产</button></div>
      </div>
      <div class="panel">
        <div class="filter-bar">
          <input class="input" placeholder="搜索订单号 / 产品型号 / 客户…" value="${esc(orderFilter.q)}" oninput="BIZ.setOrderFilter('q', this.value)" style="width:250px">
          <select class="select" onchange="BIZ.setOrderFilter('state', this.value)">
            <option value="">全部状态</option>
            ${Object.entries(MODEL.stateLabel).map(([k, v]) => `<option value="${k}" ${orderFilter.state === k ? 'selected' : ''}>${v}</option>`).join('')}
          </select>
          <span class="text-muted" style="margin-left:auto;font-size:12px">产品标准：RV-110 精密减速器 · HY-45 液压阀块 · AL-320 轻量化铝结构件</span>
        </div>
        <div class="panel-body flush table-wrap" id="orderTableBody">${renderOrderTable()}</div>
      </div>`;
  }

  function renderOrderTable() {
    const list = S().orders.filter(o => {
      if (orderFilter.state) {
        if (orderFilter.state === 'risk' ? !o.risk : (o.risk && o.state !== 'done' ? false : o.state !== orderFilter.state)) return false;
      }
      if (orderFilter.q && !(o.id + o.prod + o.customer).toLowerCase().includes(orderFilter.q.toLowerCase())) return false;
      return true;
    });
    if (!list.length) return `<div style="padding:40px;text-align:center;color:var(--text-muted)">未找到匹配的订单记录</div>`;
    return `<table class="data"><thead><tr>
      <th>销售订单号</th><th>产品型号 / 名称</th><th>客户（演示化名）</th><th class="num">订单数量</th><th class="num">已完成</th><th>交货周期</th><th>优先级</th><th>执行状态</th><th>操作</th>
    </tr></thead><tbody>${list.map(o => `<tr>
      <td class="mono text-strong clickable" onclick="BIZ.openOrder('${o.id}')">${o.id}</td>
      <td><div class="text-strong">${o.prod}</div><div class="text-muted" style="font-size:11.5px">${esc(MODEL.products[o.prod].name.replace(o.prod + ' ', ''))}</div></td>
      <td>${esc(o.customer)}</td>
      <td class="num">${o.qty}</td><td class="num">${o.done}</td>
      <td class="num">${o.dueDays} 天</td><td>${'●'.repeat(o.prio)}${'○'.repeat(3 - o.prio)}</td>
      <td>${UI.statusHTML(o.risk === 'risk' ? 'risk' : o.state)}</td>
      <td><button class="btn btn-sm" onclick="BIZ.openReport('${o.id}')">报工</button></td>
    </tr>`).join('')}</tbody></table>`;
  }

  function setOrderFilter(k, v) {
    orderFilter[k] = v;
    const box = document.getElementById('orderTableBody');
    if (box) box.innerHTML = renderOrderTable();
  }

  function openOrder(id) {
    const o = S().orders.find(x => x.id === id);
    if (!o) return;
    const p = MODEL.products[o.prod];
    const route = MODEL.productsRoute[o.prod];
    const steps = route.map((r, i) => `<div class="step ${i < (o.routeIdx || 0) ? 'done' : (i === (o.routeIdx || 0) ? 'current' : '')}"><span class="step-n">${i < (o.routeIdx || 0) ? '✓' : i + 1}</span>${r}</div>${i < route.length - 1 ? '<div class="step-line"></div>' : ''}`).join('');
    const ganttTasks = S().gantt.filter(t => t.orderId === o.id);
    UI.drawer(`${o.id} · 订单详情`, `
      <div class="kv">
        <div class="kv-item"><label>产品名称与规格</label><div>${esc(p.name)}</div><div class="text-muted" style="font-size:11.5px;font-weight:400;margin-top:2px">${esc(p.spec)}</div></div>
        <div class="kv-item"><label>客户名称</label><div>${esc(o.customer)}</div></div>
        <div class="kv-item"><label>合同单价 / 预估金额</label><div class="num">¥${p.price.toLocaleString()} / ¥${(p.price * o.qty / 10000).toFixed(1)} 万</div></div>
        <div class="kv-item"><label>交货期 / 当前状态</label><div>剩余 ${o.dueDays} 天 · ${MODEL.stateLabel[o.state] || o.state}</div></div>
      </div>
      <div style="margin:18px 0 12px"><div class="text-strong" style="margin-bottom:10px">工艺路线执行进度</div><div class="steps" style="background:var(--bg-subtle);padding:12px;border-radius:6px">${steps}</div></div>
      <div class="text-strong" style="margin-bottom:8px">三级物料清单（BOM）展开</div>
      <table class="data" style="border:1px solid var(--border)"><thead><tr><th>物料编码</th><th>物料名称与规格</th><th class="num">单件用量</th><th>加工工艺</th></tr></thead>
      <tbody>${p.children.map(c => `<tr><td class="mono">${c.code}</td><td><div class="text-strong">${esc(c.name)}</div><div class="text-muted" style="font-size:11px">${esc(c.spec)}</div></td><td class="num">${c.qty} ${c.unit}</td><td style="font-size:12px">${esc(c.proc)}</td></tr>`).join('')}</tbody></table>
      ${ganttTasks.length ? `<div class="text-strong" style="margin:16px 0 8px">已分配排产工序（${ganttTasks.length} 道）</div>
      <table class="data" style="border:1px solid var(--border)"><thead><tr><th>机台</th><th>工序</th><th>计划开始 (h)</th><th>预计工时 (min)</th></tr></thead>
      <tbody>${ganttTasks.map(t => `<tr><td class="mono text-strong">${t.mId}</td><td>${t.op}</td><td class="num">+${t.start}h</td><td class="num">${Math.round(t.durH * 60)}</td></tr>`).join('')}</tbody></table>` : '<div class="text-muted" style="margin-top:12px;font-size:12px">该订单尚未排入机台甘特计划。</div>'}
      <div style="display:flex;gap:8px;margin-top:20px">
        <button class="btn btn-primary" onclick="UI.closeDrawer();BIZ.openReport('${o.id}')">扫码 / 生产报工</button>
        <button class="btn" onclick="UI.closeDrawer();ENGINE.runSchedule('edd');App.render();UI.toast('已按交期优先完成重排', 'ok')">按交期优先重排</button>
      </div>`);
  }

  function openNewOrder() {
    UI.modal('新建销售订单（本地演示写入）', `
      <div class="kv">
        <div class="kv-item"><label>产品型号</label><select id="noProd" class="select" style="width:100%"><option value="RV-110">RV-110 精密减速器总成</option><option value="HY-45">HY-45 高压液压阀块</option><option value="AL-320">AL-320 轻量化铝结构件</option></select></div>
        <div class="kv-item"><label>订购数量</label><input id="noQty" type="number" class="input" value="100" min="1" style="width:100%"></div>
        <div class="kv-item"><label>客户名称（化名）</label><input id="noCust" class="input" value="新客户·装备制造（演示化名）" style="width:100%"></div>
        <div class="kv-item"><label>交货期（天）</label><input id="noDue" type="number" class="input" value="7" min="1" style="width:100%"></div>
      </div>`,
      `<button class="btn" onclick="UI.closeModal()">取消</button><button class="btn btn-primary" onclick="BIZ.saveNewOrder()">创建并转入排产</button>`);
  }
  function saveNewOrder() {
    const prod = document.getElementById('noProd').value;
    const qty = Math.max(1, parseInt(document.getElementById('noQty').value || '1', 10));
    const customer = document.getElementById('noCust').value.trim() || '新客户（演示化名）';
    const dueDays = Math.max(1, parseInt(document.getElementById('noDue').value || '7', 10));
    const id = 'SO-20270101-' + String(S().orders.length + 40).padStart(3, '0');
    S().orders.unshift({ id, prod, qty, done: 0, customer, industry: '装备制造', dueDays, prio: dueDays <= 5 ? 3 : 2, state: 'plan', routeIdx: 0 });
    ENGINE.runSchedule(S().scheduleStrategy);
    UI.closeModal(); App.render(); UI.toast(`订单 ${id} 已创建并自动纳入 APS 排产`, 'ok');
  }

  /* ---------------- APS 智能排产甘特图 ---------------- */
  const palette = { 'RV-110': '#2563eb', 'HY-45': '#0ea5e9', 'AL-320': '#6366f1' };
  function viewSchedule() {
    const st = S(), meta = st.scheduleMeta;
    const maxH = Math.max(24, Math.ceil(Math.max(...st.gantt.map(t => t.end), 24) / 12) * 12);
    const hourW = 26; // 每小时像素宽
    const axisW = Math.ceil(maxH * hourW);
    const byMachine = {};
    st.gantt.forEach(t => { (byMachine[t.mId] = byMachine[t.mId] || []).push(t); });

    return `
      <div class="page-head">
        <div><h1 class="page-title">APS 高级计划与排产系统</h1><p class="page-desc">多约束工序级排产 · 真实算法重算设备时间槽 · 结果同步驱动三维孪生现场与交付预警</p></div>
        <div class="page-actions">
          <select class="select" id="schedStrategy" onchange="BIZ.previewStrategy(this.value)">
            <option value="edd" ${st.scheduleStrategy === 'edd' ? 'selected' : ''}>交期优先（EDD 规则）</option>
            <option value="changeover" ${st.scheduleStrategy === 'changeover' ? 'selected' : ''}>换型最小化（降低换刀调试）</option>
            <option value="balance" ${st.scheduleStrategy === 'balance' ? 'selected' : ''}>产能负载均衡</option>
          </select>
          <button class="btn btn-primary" id="btnRunSched" onclick="BIZ.runSched()">${Icon('refresh')} 运行智能排产</button>
        </div>
      </div>

      <div class="grid grid-kpi" style="margin-bottom:14px">
        <div class="kpi-card"><div class="kpi-label">预计订单准交率</div><div class="kpi-val">${meta.onTimeRate}<small>%</small></div><div class="kpi-foot">排产方案第 ${meta.runs} 版 · 生成于 ${meta.ts.slice(-5)}</div></div>
        <div class="kpi-card"><div class="kpi-label">排产设备平均利用率</div><div class="kpi-val">${meta.avgUtil}<small>%</small></div><div class="kpi-foot">已排工序任务 ${st.gantt.length} 个</div></div>
        <div class="kpi-card"><div class="kpi-label">生产换型/准备次数</div><div class="kpi-val">${meta.changes}<small>次</small></div><div class="kpi-foot">同产品连续加工自动免换型</div></div>
        <div class="kpi-card"><div class="kpi-label">预计延期风险订单</div><div class="kpi-val" style="color:${meta.lateCount ? 'var(--danger)' : 'var(--ok)'}">${meta.lateCount}<small>单</small></div><div class="kpi-foot">总完工跨度 ${meta.makeSpan} 小时（含故障恢复窗口）</div></div>
      </div>

      <div class="panel" style="margin-bottom:14px">
        <div class="panel-head">
          <div class="panel-title">机台工序排产甘特图 <span class="panel-sub">时间刻度单位：小时（从当前班次 08:00 起算）· 点击色块查看工单</span></div>
          <div style="display:flex;gap:12px;align-items:center;font-size:11.5px;color:var(--text-muted)">
            <span><i style="display:inline-block;width:10px;height:10px;background:#2563eb;border-radius:2px;margin-right:4px"></i>RV-110</span>
            <span><i style="display:inline-block;width:10px;height:10px;background:#0ea5e9;border-radius:2px;margin-right:4px"></i>HY-45</span>
            <span><i style="display:inline-block;width:10px;height:10px;background:#6366f1;border-radius:2px;margin-right:4px"></i>AL-320</span>
          </div>
        </div>
        <div class="panel-body flush">
          <div class="gantt-wrap" style="overflow-x:auto">
            <div style="min-width:${axisW + 150}px">
              <div style="display:flex;border-bottom:1px solid var(--border);background:var(--bg-subtle);position:sticky;top:0;z-index:4">
                <div style="width:150px;flex-shrink:0;padding:9px 10px;font-weight:600;border-right:1px solid var(--border)">设备 / 机台</div>
                <div style="width:${axisW}px;height:36px;position:relative">
                  ${Array.from({ length: Math.floor(maxH / 3) + 1 }, (_, i) => i * 3).map(h => `<span class="mono" style="position:absolute;left:${h * hourW + 3}px;top:10px;font-size:10.5px;color:var(--text-muted)">${String(8 + h).padStart(2, '0')}:00</span>`).join('')}
                </div>
              </div>
              ${st.machines.filter(m => byMachine[m.id] || m.status !== 'plan').map(m => `<div style="display:flex;border-bottom:1px solid var(--border)">
                <div style="width:150px;flex-shrink:0;padding:10px;font-weight:600;background:var(--bg-panel);border-right:1px solid var(--border);font-size:12px">
                  <div>${m.id} ${m.status !== 'run' ? '<span class="status ' + (m.status === 'down' ? 'danger' : 'warn') + '" style="font-size:10.5px">(' + (m.status === 'down' ? '故障延后8h' : '预警延后3h') + ')</span>' : ''}</div>
                  <div class="text-muted" style="font-weight:400;font-size:11px;margin-top:2px">${esc(m.model)}</div>
                </div>
                <div style="position:relative;width:${axisW}px;height:44px;background-image:linear-gradient(to right, var(--border) 1px, transparent 1px);background-size:${hourW * 3}px 100%">
                  ${(byMachine[m.id] || []).map(t => `<div class="gantt-bar" style="left:${t.start * hourW + 2}px;width:${Math.max(14, t.durH * hourW - 3)}px;background:${palette[t.prod] || '#2563eb'}" onclick="BIZ.openOrder('${t.orderId}')" title="${t.orderId} · ${t.op} · 开始 ${t.start}h / 历时 ${t.durH}h">${t.orderId.slice(-3)}·${t.op.slice(0, 2)}</div>`).join('')}
                </div>
              </div>`).join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><div class="panel-title">已排工序派工明细表</div></div>
        <div class="panel-body flush table-wrap" style="max-height:320px;overflow-y:auto"><table class="data">
          <thead><tr><th>机台</th><th>订单号</th><th>产品</th><th>工序</th><th>工艺顺序</th><th class="num">开始偏移(h)</th><th class="num">完成时刻(h)</th><th>操作</th></tr></thead>
          <tbody>${st.gantt.slice(0, 40).map(t => `<tr><td class="mono text-strong">${t.mId}</td><td class="mono">${t.orderId}</td><td>${t.prod}</td><td>${t.op}</td><td class="num">${t.seq}/${t.totalOps}</td><td class="num">${t.start}</td><td class="num">${t.end}</td><td><button class="btn btn-sm btn-ghost" onclick="BIZ.openOrder('${t.orderId}')">详情</button></td></tr>`).join('')}</tbody>
        </table></div>
      </div>`;
  }
  function previewStrategy(v) { ENGINE.state.scheduleStrategy = v; }
  function runSched() {
    const s = document.getElementById('schedStrategy').value;
    ENGINE.runSchedule(s);
    App.render();
    UI.toast(`APS 已完成重排（${ENGINE.strategyLabel(s)}），三维机台任务同步刷新`, 'ok');
  }

  /* ---------------- MES 生产执行泳道看板与报工 ---------------- */
  function viewMES() {
    const cols = [
      { key: 'plan', title: '待排产派工', list: S().orders.filter(o => o.state === 'plan') },
      { key: 'run', title: '生产中执行', list: S().orders.filter(o => o.state === 'run') },
      { key: 'qc', title: '完工待质检', list: S().orders.filter(o => o.state === 'qc') },
      { key: 'done', title: '已交付关闭', list: S().orders.filter(o => o.state === 'done') }
    ];
    return `
      <div class="page-head">
        <div><h1 class="page-title">MES 生产执行与车间作业</h1><p class="page-desc">工单四态泳道流转 · 扫码/手动报工实时回写进度、成品库存与质量追溯批次谱系</p></div>
        <div class="page-actions">
          <button class="btn btn-primary" onclick="BIZ.openReport('${S().orders.find(o => o.state === 'run')?.id || ''}')">${Icon('scan')} 模拟 PDA 扫码报工</button>
        </div>
      </div>

      <div class="grid kanban-grid" style="grid-template-columns:repeat(4,minmax(220px,1fr));gap:14px;margin-bottom:16px">
        ${cols.map(c => `<div class="panel" style="background:var(--bg-subtle)">
          <div class="panel-head"><div class="panel-title">${c.title}</div><span class="mono text-muted">${c.list.length}</span></div>
          <div style="padding:10px;display:flex;flex-direction:column;gap:10px;min-height:280px">
            ${c.list.map(o => {
              const p = MODEL.products[o.prod];
              const pct = Math.round(o.done / o.qty * 100);
              return `<div style="background:var(--bg-panel);border:1px solid var(--border);border-radius:6px;padding:11px;cursor:pointer" onclick="BIZ.openOrder('${o.id}')">
                <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--text-muted)" class="mono"><span>${o.id.slice(-9)}</span><span>交期 ${o.dueDays}d</span></div>
                <div class="text-strong" style="margin:5px 0 3px;font-size:13px">${esc(p.name)}</div>
                <div class="text-muted" style="font-size:11.5px;margin-bottom:8px">${esc(o.customer.slice(0, 10))}…</div>
                <div style="display:flex;align-items:center;gap:8px"><div class="bar" style="flex:1"><i class="${pct >= 100 ? 'ok' : ''}" style="width:${pct}%"></i></div><span class="num" style="font-size:11px">${o.done}/${o.qty}</span></div>
                <div style="margin-top:9px;display:flex;justify-content:space-between;align-items:center">
                  ${UI.statusHTML(o.risk === 'risk' ? 'risk' : o.state)}
                  ${o.state !== 'done' ? `<button class="btn btn-sm" onclick="event.stopPropagation();BIZ.openReport('${o.id}')">报工</button>` : `<span class="text-muted" style="font-size:11px">已闭环</span>`}
                </div>
              </div>`;
            }).join('')}
          </div>
        </div>`).join('')}
      </div>

      <div class="panel">
        <div class="panel-head"><div class="panel-title">车间数字化现场管理清单 <span class="panel-sub">符合 L2 重点改造验收关注点</span></div></div>
        <div class="panel-body"><div class="grid grid-3">
          ${[
            ['工序级派工与条码报工', '工单下发到具体机台与班组，PDA/平板扫码采集良品与工时，告别人工纸质流转卡滞后。'],
            ['不合格品隔离与评审闭环', '报工不良自动写入质量谱系并冻结关联批次，支持返工派工与让步接收两种标准处置流。'],
            ['产线电子看板与安灯联动', '现场电视大屏与移动端同步显示机台状态，异常呼叫直达设备工程师并保留处理时效记录。']
          ].map(([t, d]) => `<div style="padding:12px;border-left:2px solid var(--brand-500);background:var(--bg-subtle);border-radius:4px"><div class="text-strong" style="margin-bottom:4px">${t}</div><div class="text-muted" style="font-size:12px;line-height:1.6">${d}</div></div>`).join('')}
        </div></div>
      </div>`;
  }

  function openReport(orderId) {
    const opts = S().orders.filter(o => o.state !== 'done');
    UI.modal('车间扫码 / 移动报工终端', `
      <div style="font-size:12px;color:var(--text-muted);margin-bottom:12px">模拟车间 PDA 或工位平板终端：提交后实时回写 MES 订单进度、生成质量追溯批次并联动成品库库存。</div>
      <div class="kv">
        <div class="kv-item" style="grid-column:1 / -1"><label>选择工单</label><select id="rpOrder" class="select" style="width:100%" onchange="BIZ.syncReportMax()">
          ${opts.map(o => `<option value="${o.id}" ${o.id === orderId ? 'selected' : ''}>${o.id} · ${o.prod}（已完成 ${o.done}/${o.qty}）</option>`).join('')}
        </select></div>
        <div class="kv-item"><label>本次合格品数量</label><input id="rpGood" type="number" class="input" value="${S().orders.find(o => o.id === orderId)?.qty - S().orders.find(o => o.id === orderId)?.done || 20}" min="0" style="width:100%"></div>
        <div class="kv-item"><label>本次不良品数量（触发质量冻结）</label><input id="rpNg" type="number" class="input" value="0" min="0" style="width:100%"></div>
        <div class="kv-item" style="grid-column:1 / -1"><label>作业员 / 班组</label><input id="rpOp" class="input" value="班组 A · 现场操作员（演示）" style="width:100%"></div>
      </div>`,
      `<button class="btn" onclick="UI.closeModal()">取消</button><button class="btn btn-primary" onclick="BIZ.submitReport()">提交报工并同步库存</button>`);
  }
  function syncReportMax() {
    const o = S().orders.find(x => x.id === document.getElementById('rpOrder').value);
    if (o) document.getElementById('rpGood').value = Math.max(1, o.qty - o.done);
  }
  function submitReport() {
    const id = document.getElementById('rpOrder').value;
    const good = document.getElementById('rpGood').value;
    const ng = document.getElementById('rpNg').value;
    const op = document.getElementById('rpOp').value;
    const r = ENGINE.reportWork(id, good, ng, op);
    UI.closeModal();
    App.render();
    UI.toast(r.msg, r.ok ? 'ok' : 'warn');
  }

  /* ---------------- 质量管理与正反批次追溯 ---------------- */
  function viewQuality() {
    const res = ENGINE.traceSearch(traceQuery);
    const spcVals = [12.002, 11.996, 12.011, 12.018, 12.024, 12.030, 12.041, 12.048, 12.058, 12.079, 12.014, 12.008, 11.994, 12.006, 12.019, 12.021, 12.029, 12.012, 12.003, 11.998];
    return `
      <div class="page-head">
        <div><h1 class="page-title">QMS 质量管理与批次谱系追溯</h1><p class="page-desc">一物一码/批次码全链路：原材料炉批 → 机台与工艺参数 → 三坐标检测 → 客户交付的正反向穿透</p></div>
      </div>

      <div class="panel" style="margin-bottom:14px">
        <div class="panel-body">
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
            <input id="traceInput" class="input" value="${esc(traceQuery)}" placeholder="输入成品序列号 / 原材料炉批号 / 订单号，例如 HY45-261226-C019" style="flex:1;min-width:260px" onkeydown="if(event.key==='Enter')BIZ.doTrace()">
            <button class="btn btn-primary" onclick="BIZ.doTrace()">${Icon('trace')} 一键双向追溯</button>
            <button class="btn" onclick="BIZ.presetTrace('RV110-261227-A105')">示例：合格减速器</button>
            <button class="btn" onclick="BIZ.presetTrace('HY45-261226-C019')">示例：超差阀块</button>
            <button class="btn" onclick="BIZ.presetTrace('AL-7075-251224-B3')">示例：按炉批号反查</button>
          </div>
        </div>
        <div class="panel-body" id="traceResultBody" style="border-top:1px solid var(--border)">
          ${renderTraceResult(res)}
        </div>
      </div>

      <div class="grid grid-2">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">SPC 统计过程控制 · 关键孔径尺寸实时判异</div><span class="status danger">1 点越上限预警</span></div>
          <div class="panel-body">
            ${UI.spcChart(spcVals, 12.000, 12.030, 11.970)}
            <div class="text-muted" style="font-size:12px">工艺特性：流道精铰孔 φ12.00mm（公差 +0.03/-0.03）· 判异规则：连续上升趋势 + 样本超出 UCL 上限自动触发工艺停机复核建议。</div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">全量质检记录与不合格品评审台账</div></div>
          <div class="panel-body flush table-wrap" style="max-height:260px;overflow-y:auto"><table class="data">
            <thead><tr><th>批次/序列号</th><th>订单</th><th>机台</th><th>粗糙度</th><th>结果</th><th>状态</th></tr></thead>
            <tbody>${S().traceLots.slice(0, 12).map(l => `<tr class="clickable" onclick="BIZ.presetTrace('${l.serial}')">
              <td class="mono text-strong" style="font-size:11.5px">${l.serial}</td><td class="mono" style="font-size:11.5px">${l.orderId.slice(-9)}</td><td class="mono">${l.machine}</td><td class="mono">${l.rough}</td>
              <td>${UI.statusHTML(l.result)}</td><td>${l.result === 'NG' ? `<span class="status ${l.backlogState === '待评审' ? 'warn' : 'ok'}">${esc(l.backlogState)}</span>` : '<span class="text-muted" style="font-size:12px">已放行</span>'}</td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>
      </div>`;
  }

  function renderTraceResult(res) {
    if (!res) return `<div style="text-align:center;padding:26px;color:var(--text-muted)">未查询到相关批次。试试示例批次：<span class="mono">RV110-261227-A105</span> 或 <span class="mono">AL-7075-251224-B3</span></div>`;
    const { lot, sameMelt, order, machine, bom, route } = res;
    const isNG = lot.result === 'NG';
    const node = (t, sub, s2) => `<div class="trace-node"><strong>${esc(t)}</strong><span>${esc(sub || '')}</span>${s2 ? `<br><span class="mono" style="font-size:11px">${esc(s2)}</span>` : ''}</div>`;
    const arrow = `<div style="display:flex;align-items:center;color:var(--brand-500);font-weight:700;font-size:20px;padding:0 4px">→</div>`;
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:8px">
        <div class="text-strong" style="font-size:15px">追溯链穿透结果：${esc(lot.serial)} ${UI.statusHTML(lot.result, isNG ? '不合格 · ' + lot.backlogState : '检验合格放行')}</div>
        ${isNG ? `<div style="display:flex;gap:8px">
          <button class="btn btn-sm btn-primary" ${lot.backlogState !== '待评审' ? 'disabled' : ''} onclick="BIZ.reviewNG('${lot.serial}','rework')">判定返工</button>
          <button class="btn btn-sm" ${lot.backlogState !== '待评审' ? 'disabled' : ''} onclick="BIZ.reviewNG('${lot.serial}','accept')">让步接收</button>
        </div>` : ''}
      </div>
      ${isNG ? `<div style="padding:10px 14px;border-left:3px solid var(--danger);background:var(--danger-bg);margin-bottom:14px;font-size:12.5px;color:var(--text)">超差原因记录：${esc(lot.ngReason)}</div>` : ''}
      <div class="text-muted" style="font-size:12px;margin-bottom:8px">正向来源链（从原材料炉批追踪到本成品）→</div>
      <div style="display:flex;align-items:stretch;gap:4px;overflow-x:auto;padding-bottom:8px;flex-wrap:nowrap">
        ${node('原材料炉批', lot.steelGrade, lot.meltNo)}${arrow}
        ${node('物料供应商', lot.supplier, '来料检验合格')}${arrow}
        ${node('生产订单', order ? order.prod + ' × ' + order.qty : lot.prod, lot.orderId)}${arrow}
        ${node('加工机台/人员', lot.machine + ' · ' + (machine ? machine.model : ''), lot.operator)}${arrow}
        ${node('三坐标终检', '时间 ' + lot.qcTime, '粗糙度 ' + lot.rough)}${arrow}
        ${node('发往客户', lot.customer, '全链路档案已归档')}
      </div>
      <div style="margin-top:12px;padding:10px 14px;background:var(--bg-subtle);border-radius:6px;font-size:12.5px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px">
        <span><b>反向风险圈定（同炉批影响范围）：</b>炉批 <span class="mono text-strong">${lot.meltNo}</span> 共关联本系统内 <b class="num" style="color:var(--brand-500)">${sameMelt.length}</b> 个已记录批次</span>
        <span class="text-muted">涵盖 BOM 材料 ${bom ? bom.children.length : '—'} 项 · 工艺路线 ${route.length} 道 · 关联在制品建议抽检比例 ${sameMelt.length > 1 ? '30%' : '全检'}</span>
      </div>
      <div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px">${sameMelt.map(x => `<button class="btn btn-sm ${x.serial === lot.serial ? 'btn-primary' : ''}" onclick="BIZ.presetTrace('${x.serial}')">${x.serial}</button>`).join('')}</div>`;
  }

  function presetTrace(q) { traceQuery = q; if (App.currentView !== 'quality') App.go('quality'); else App.render(); }
  function doTrace() {
    traceQuery = document.getElementById('traceInput').value;
    document.getElementById('traceResultBody').innerHTML = renderTraceResult(ENGINE.traceSearch(traceQuery));
  }
  function reviewNG(serial, action) {
    ENGINE.reviewNg(serial, action);
    App.render();
    UI.toast(action === 'rework' ? '已开具返工工艺卡并重新派工' : '已完成让步接收评审签核', 'ok');
  }

  /* ---------------- 智能仓储 ---------------- */
  function viewWarehouse() {
    const low = S().stock.filter(s => s.qty < s.safe);
    return `
      <div class="page-head">
        <div><h1 class="page-title">WMS 智能仓储与物料协同</h1><p class="page-desc">原材料、在制品与成品库一体化 · 批次条码管理 · 安全库存动态预警与出入库联动</p></div>
        <div class="page-actions"><button class="btn btn-primary" onclick="BIZ.openStockIn()">${Icon('plus')} 模拟采购入库</button></div>
      </div>
      <div class="grid grid-kpi" style="margin-bottom:14px">
        <div class="kpi-card"><div class="kpi-label">在管物料 SKU</div><div class="kpi-val">${S().stock.length}<small>项</small></div><div class="kpi-foot">覆盖 4 个仓库库区</div></div>
        <div class="kpi-card"><div class="kpi-label">低于安全库存物料</div><div class="kpi-val" style="color:${low.length ? 'var(--warn)' : 'var(--ok)'}">${low.length}<small>项</small></div><div class="kpi-foot">${low.map(x => x.name.slice(0, 6)).join('、') || '全部安全'}</div></div>
        <div class="kpi-card"><div class="kpi-label">库位账实一致率</div><div class="kpi-val">99.6<small>%</small></div><div class="kpi-foot">报工自动过账，杜绝两套账</div></div>
        <div class="kpi-card"><div class="kpi-label">库内 AGV 搬运任务</div><div class="kpi-val">2<small>台在线</small></div><div class="kpi-foot">与数字孪生物流环线同步映射</div></div>
      </div>
      <div class="panel">
        <div class="panel-head"><div class="panel-title">实时库存台账</div></div>
        <div class="panel-body flush table-wrap"><table class="data">
          <thead><tr><th>物料编码</th><th>物料名称</th><th>所属仓库</th><th>当前批次号</th><th class="num">现存数量</th><th class="num">安全库存</th><th>水位状态</th><th>操作</th></tr></thead>
          <tbody>${S().stock.map((s, i) => `<tr>
            <td class="mono text-strong">${s.code}</td><td>${esc(s.name)}</td><td>${esc(s.wh)}</td><td class="mono" style="font-size:11.5px">${esc(s.batch)}</td>
            <td class="num" style="font-weight:600;color:${s.qty < s.safe ? 'var(--danger)' : 'inherit'}">${s.qty} ${s.unit}</td><td class="num text-muted">${s.safe} ${s.unit}</td>
            <td>${UI.statusHTML(s.qty < s.safe ? 'warn' : 'ok', s.qty < s.safe ? '库存偏低预警' : '库存充足')}</td>
            <td><button class="btn btn-sm" onclick="BIZ.quickIn(${i})">补货 +20</button></td>
          </tr>`).join('')}</tbody>
        </table></div>
      </div>`;
  }
  function quickIn(i) {
    S().stock[i].qty += 20;
    ENGINE.addLog('WMS 仓储', `物料 ${S().stock[i].code} 采购入库 20 ${S().stock[i].unit}，当前库存 ${S().stock[i].qty}`, 'info');
    ENGINE.persist(); App.render(); UI.toast(`已完成 ${S().stock[i].name} 入库登记`, 'ok');
  }
  function openStockIn() {
    UI.modal('新增采购入库单', `
      <div class="kv">
        <div class="kv-item"><label>选择物料</label><select id="inIdx" class="select" style="width:100%">${S().stock.map((s, i) => `<option value="${i}">${esc(s.name)}（现存 ${s.qty}）</option>`).join('')}</select></div>
        <div class="kv-item"><label>入库数量</label><input id="inQty" type="number" class="input" value="50" min="1" style="width:100%"></div>
      </div>`, `<button class="btn" onclick="UI.closeModal()">取消</button><button class="btn btn-primary" onclick="BIZ.saveStockIn()">确认入库过账</button>`);
  }
  function saveStockIn() {
    const i = parseInt(document.getElementById('inIdx').value, 10), q = parseInt(document.getElementById('inQty').value || '0', 10);
    if (q > 0) S().stock[i].qty += q;
    ENGINE.persist(); UI.closeModal(); App.render(); UI.toast('采购入库已过账', 'ok');
  }

  window.BIZ = {
    viewOrders, setOrderFilter, openOrder, openNewOrder, saveNewOrder,
    viewSchedule, previewStrategy, runSched,
    viewMES, openReport, syncReportMax, submitReport,
    viewQuality, presetTrace, doTrace, reviewNG,
    viewWarehouse, quickIn, openStockIn, saveStockIn
  };
})();
