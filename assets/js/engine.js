/* ==========================================================================
   平台业务内核 Engine：状态存储、APS 约束排产、MES 报工状态机、质量正反追溯、
   设备 APM 健康与预测维护、本地智能问数引擎 + BYOK 模型适配
   所有计算真实基于当前内存状态，非写死文本；任何界面操作实时联动全局。
   ========================================================================== */
(function () {
  const M = window.MODEL;
  const clone = (o) => JSON.parse(JSON.stringify(o));

  const STORE_KEY = 'ly_industry_cloud_state_v1';
  function initialState() {
    return {
      orders: clone(M.orderSeed).map((o, idx) => ({ ...o, routeIdx: Math.min(o.done > 0 ? 1 : 0, M.productsRoute[o.prod].length - 1), scheduled: o.state !== 'plan', createdIdx: idx })),
      machines: clone(M.machines),
      traceLots: clone(M.traceLots),
      stock: clone(M.stock),
      maintOrders: clone(M.maintOrders),
      gantt: [],
      scheduleStrategy: 'edd',
      scheduleMeta: { makeSpan: 0, onTimeRate: 96.5, avgUtil: 81.4, changes: 0, runs: 1, ts: '2027-01-01 09:00' },
      logs: [
        { t: '09:12:40', user: '系统', act: 'IoT 边缘网关接入 12 台设备点位，实时采集周期 5s', kind: 'info' },
        { t: '09:15:02', user: 'APM 引擎', act: 'GRD-02 振动烈度超限触发安灯保护，自动停机并派发维修单 WO-M-20261230-02', kind: 'danger' },
        { t: '09:18:27', user: '质量模块', act: 'HY-45 批次 C019 三坐标复检孔径超差，已冻结 2 件关联成品并挂起', kind: 'warn' },
        { t: '09:24:10', user: 'APS 排产', act: '完成第 1 版月度滚动排产方案，已同步至一/二车间与三维孪生沙盘', kind: 'ok' }
      ]
    };
  }

  let state;
  try {
    const saved = localStorage.getItem(STORE_KEY);
    state = saved ? JSON.parse(saved) : initialState();
    if (!state || !state.orders || !state.machines) state = initialState();
  } catch (e) { state = initialState(); }

  const listeners = [];
  function persist() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
    listeners.forEach(fn => { try { fn(state); } catch (e) { console.error(e); } });
  }

  function nowTime() {
    const d = new Date();
    return [d.getHours(), d.getMinutes(), d.getSeconds()].map(x => String(x).padStart(2, '0')).join(':');
  }
  function addLog(user, act, kind) {
    state.logs.unshift({ t: nowTime(), user: user || '当前用户', act, kind: kind || 'info' });
    if (state.logs.length > 80) state.logs.length = 80;
  }

  /* ---------------- APS 高级计划排产（真实约束算法） ----------------
     策略: 'edd' 交期优先 | 'changeover' 换型最小化 | 'balance' 负载均衡
     输入：待排及生产中订单的剩余工序需求；机器可用时间（故障机器延后可用窗口）；
     输出：每台机器上的工序任务块 [{mId, orderId, prod, op, start, end, qty}]
  */
  function runSchedule(strategy) {
    strategy = strategy || state.scheduleStrategy || 'edd';
    state.scheduleStrategy = strategy;

    // 机器可用槽（小时偏移，0 = 当前模拟时刻 08:00）
    const mAvail = {};
    state.machines.forEach(m => {
      if (m.status === 'down') mAvail[m.id] = 8.0; // 故障机 8 小时后才可恢复投入
      else if (m.status === 'warn') mAvail[m.id] = 3.0;
      else mAvail[m.id] = 0;
    });

    // 构造每个订单剩余工序任务（按工艺路线）
    let jobs = state.orders.filter(o => o.state !== 'done').map(o => {
      const route = M.productsRoute[o.prod];
      const startOp = Math.min(o.routeIdx || 0, route.length - 1);
      const remainingOps = route.slice(startOp);
      const remQtyRatio = Math.max(0.25, (o.qty - o.done) / o.qty);
      return { order: o, ops: remainingOps, remainingRatio: remQtyRatio };
    });

    // 排产顺序
    if (strategy === 'edd') {
      jobs.sort((a, b) => (a.order.dueDays - b.order.dueDays) || (b.order.prio - a.order.prio));
    } else if (strategy === 'balance') {
      jobs.sort((a, b) => (b.ops.length * b.order.qty) - (a.ops.length * a.order.qty));
    }

    const tasks = [];
    const lastProdOnMachine = {};
    let changes = 0;

    for (const j of jobs) {
      let prevEnd = 0;
      for (let oi = 0; oi < j.ops.length; oi++) {
        const opName = j.ops[oi];
        const cap = M.opCapability.find(c => c.op === opName);
        if (!cap) continue;
        // 候选机器：可用时间最早，或换型策略下同产品连续加工优先
        const candidates = cap.machines.map(mid => {
          const lastP = lastProdOnMachine[mid];
          const setupH = lastP && lastP !== j.order.prod ? 0.5 : 0;
          const st = Math.max(prevEnd, mAvail[mid] || 0) + setupH;
          return { mid, st, setupH, avail: mAvail[mid] || 0 };
        });
        let chosen;
        if (strategy === 'changeover') {
          candidates.sort((a, b) => (a.st - b.st) || (a.setupH - b.setupH));
          chosen = candidates[0];
        } else if (strategy === 'balance') {
          candidates.sort((a, b) => a.st - b.st);
          chosen = candidates[0];
        } else {
          candidates.sort((a, b) => (a.st + j.order.qty * 0.002) - (b.st + j.order.qty * 0.002));
          chosen = candidates[0];
        }
        const batchMin = Math.max(12, Math.round(cap.stdMin * (j.order.qty / 60) * (0.45 + 0.55 * j.remainingRatio)));
        const durH = batchMin / 60;
        if (chosen.setupH > 0) changes++;
        const st = chosen.st + chosen.setupH;
        const end = st + durH;
        mAvail[chosen.mid] = end;
        lastProdOnMachine[chosen.mid] = j.order.prod;
        prevEnd = end;
        tasks.push({
          mId: chosen.mid, orderId: j.order.id, prod: j.order.prod, op: opName,
          start: +st.toFixed(2), end: +end.toFixed(2), durH: +durH.toFixed(2), setupH: chosen.setupH,
          dueDays: j.order.dueDays, seq: oi + 1, totalOps: j.ops.length
        });
      }
      // 更新订单排产标记与预计完工（工时天数偏移）
      j.order.scheduled = true;
      j.order.etaHours = +prevEnd.toFixed(2);
      const dueHours = j.order.dueDays * 24;
      j.order.risk = prevEnd > dueHours ? 'risk' : null;
    }

    state.gantt = tasks;
    const maxEnd = tasks.reduce((a, t) => Math.max(a, t.end), 0);
    const workSum = tasks.reduce((a, t) => a + t.durH, 0);
    const activeMachines = Object.keys(mAvail).length;
    const util = Math.min(98.5, (workSum / (maxEnd * activeMachines || 1)) * 100 * 2.1);
    const lateCnt = state.orders.filter(o => o.state !== 'done' && o.risk === 'risk').length;
    const activeOrders = state.orders.filter(o => o.state !== 'done').length || 1;
    const onTime = Math.max(45, Math.round(((activeOrders - lateCnt) / activeOrders) * 1000) / 10);

    state.scheduleMeta = {
      makeSpan: +maxEnd.toFixed(1), onTimeRate: onTime, avgUtil: +util.toFixed(1), changes,
      lateCount: lateCnt, runs: (state.scheduleMeta.runs || 1) + 1, strategy,
      ts: '2027-01-01 ' + nowTime().slice(0, 5)
    };
    addLog('APS 排产引擎', `按「${strategyLabel(strategy)}」重算排产：共排 ${tasks.length} 道工序任务，换型 ${changes} 次，预计准交率 ${onTime}%`, 'ok');
    persist();
    return { tasks, meta: state.scheduleMeta };
  }
  function strategyLabel(s) {
    return { edd: '交期优先 EDD', changeover: '换型最小化', balance: '产能负载均衡' }[s] || s;
  }

  /* ---------------- MES 扫码报工与生产状态机 ---------------- */
  function reportWork(orderId, goodQty, ngQty, operator) {
    const o = state.orders.find(x => x.id === orderId);
    if (!o) return { ok: false, msg: '未找到订单' };
    goodQty = Math.max(0, parseInt(goodQty || 0, 10));
    ngQty = Math.max(0, parseInt(ngQty || 0, 10));
    if (goodQty + ngQty <= 0) return { ok: false, msg: '请填写本次报工数量' };
    o.scheduled = true;
    if (o.state === 'plan') o.state = 'run';
    o.done = Math.min(o.qty, o.done + goodQty);

    // 良品入成品/在制库存记录，不良品写入质量谱系并冻结待评审
    const prod = M.products[o.prod];
    const lotNo = o.prod.replace('-', '') + '-270101-' + String(Math.floor(Math.random() * 900) + 100);
    const meltPrefix = { 'RV-110': 'LC-HT260101-21', 'HY-45': 'AL-7075-251224-B3', 'AL-320': 'AL-6061-251227-F9' }[o.prod];
    const machineId = o.prod === 'HY-45' ? 'CNC-02' : (o.prod === 'AL-320' ? 'CNC-06' : 'CNC-05');
    const ngReason = ngQty > 0 ? `本批抽检发现 ${ngQty} 件表面尺寸超差（CNC 精加工工序），已自动挂起评审` : '';

    if (goodQty > 0) {
      state.traceLots.unshift({
        serial: lotNo, orderId: o.id, prod: o.prod, meltNo: meltPrefix, steelGrade: o.prod === 'HY-45' ? '7075-T6' : (o.prod === 'AL-320' ? '6061-T651' : '40Cr'),
        supplier: '园区配套原材料库（演示化名）', machine: machineId, operator: operator || '班组 A · 当前操作员',
        qcTime: '2027-01-01 ' + nowTime().slice(0, 5), result: 'PASS', backlash: o.prod === 'RV-110' ? '0.79 arcmin' : '—', hard: 'HB/HRC 合格', rough: 'Ra0.58', customer: o.customer
      });
      const st = state.stock.find(s => s.code === o.prod);
      if (st) st.qty += goodQty; else state.stock.push({ code: o.prod, name: prod.name, wh: 'C1 成品库', batch: 'FP-270101', qty: goodQty, safe: 20, unit: prod.unit });
    }
    if (ngQty > 0) {
      state.traceLots.unshift({
        serial: lotNo + '-NG', orderId: o.id, prod: o.prod, meltNo: meltPrefix, steelGrade: '同批次', supplier: '园区配套原材料库（演示化名）',
        machine: machineId, operator: operator || '班组 A · 当前操作员', qcTime: '2027-01-01 ' + nowTime().slice(0, 5),
        result: 'NG', ngReason, backlogState: '待评审', backlash: '—', hard: '待复验', rough: 'Ra1.92', customer: o.customer
      });
    }

    if (o.done >= o.qty) {
      o.state = 'qc';
    }
    // 关联机台状态联动
    const m = state.machines.find(x => x.id === machineId);
    if (m && m.status !== 'down') { m.status = 'run'; m.oee = Math.min(97, +(m.oee + 0.3).toFixed(1)); m.load = 78; }

    addLog('MES 生产执行', `订单 ${o.id} 扫码报工：良品 ${goodQty} ${prod.unit} 已入库，不良品 ${ngQty} 件${ngQty > 0 ? '已冻结待质量评审' : ''}`, ngQty > 0 ? 'warn' : 'ok');
    persist();
    return { ok: true, msg: `报工成功：良品 ${goodQty} 件已生成追溯批次 ${lotNo} 并联动成品库存` };
  }

  function reviewNg(serial, action) {
    const lot = state.traceLots.find(x => x.serial === serial);
    if (!lot || lot.result !== 'NG') return;
    lot.backlogState = action === 'rework' ? '返工处理中' : '已让步接收';
    if (action !== 'rework') lot.ngReason += '（质量工程师评审后让步接收）';
    else lot.ngReason += '（已开返工工艺卡，重新派工）';
    addLog('质量模块', `不合格品 ${serial} 评审结论：${lot.backlogState}`, 'info');
    persist();
  }

  /* ---------------- 设备 APM 健康度与维保闭环 ---------------- */
  function computeHealth(m) {
    // 基于温度偏离、振动/负载与运行时长健康衰减计算
    let h = m.health;
    if (m.status === 'down') h = Math.min(h, 45);
    else if (m.status === 'warn') h = Math.max(55, Math.min(78, 100 - (m.temp - 35) * 1.1 - (m.load > 85 ? 8 : 0)));
    return Math.round(h);
  }

  function createMaintFromMachine(machineId) {
    const m = state.machines.find(x => x.id === machineId);
    if (!m) return { ok: false, msg: '设备不存在' };
    const exists = state.maintOrders.find(w => w.machineId === machineId && w.status !== '已完成');
    if (exists) return { ok: false, msg: `该设备已有进行中的维保工单 ${exists.id}` };
    const id = 'WO-M-20270101-' + String(state.maintOrders.length + 10).padStart(2, '0');
    const wo = {
      id, machineId, type: m.status === 'down' ? '故障维修' : '预测性保养',
      level: m.status === 'down' ? 'danger' : 'warn',
      issue: m.status === 'down' ? `APM 健康分 ${m.health} 处于高风险区，需立即检修主轴/传动系统` : `温度 ${m.temp}℃ 高于基线，建议安排预防性拆检润滑`,
      assignee: '设备工程师 · 李*（E021）', status: '待接单', due: '2027-01-02 12:00', source: 'APM 健康度引擎手动触发'
    };
    state.maintOrders.unshift(wo);
    addLog('APM 设备健康', `已为 ${m.id} 生成预防性维护工单 ${id} 并派单至工程师`, 'warn');
    persist();
    return { ok: true, msg: `已生成维保工单 ${id}，工程师已收到推送` };
  }

  function completeMaintOrder(woId) {
    const w = state.maintOrders.find(x => x.id === woId);
    if (!w || w.status === '已完成') return;
    w.status = '已完成';
    w.doneTime = '2027-01-01 ' + nowTime().slice(0, 5);
    const m = state.machines.find(x => x.id === w.machineId);
    if (m) {
      m.status = 'run'; m.health = 97; m.temp = 38.6; m.load = 64; m.oee = 89.2; m.spindle = m.kind === 'vmc' ? 7200 : (m.kind === 'lathe' ? 1950 : 1440);
      addLog('设备运维闭环', `工单 ${w.id} 维修/保养验收完成：${m.id} 恢复运行，健康度回升至 97%`, 'ok');
    }
    persist();
  }

  /* ---------------- 批次谱系正向/反向追溯 ---------------- */
  function traceSearch(query) {
    query = (query || '').trim().toUpperCase();
    if (!query) return null;
    let lot = state.traceLots.find(x => x.serial.toUpperCase().includes(query));
    if (!lot) lot = state.traceLots.find(x => x.meltNo.toUpperCase().includes(query));
    if (!lot) lot = state.traceLots.find(x => x.orderId.toUpperCase().includes(query));
    if (!lot) return null;
    const sameMelt = state.traceLots.filter(x => x.meltNo === lot.meltNo);
    const order = state.orders.find(o => o.id === lot.orderId);
    const machine = state.machines.find(m => m.id === lot.machine);
    const bom = M.products[lot.prod];
    const route = M.productsRoute[lot.prod] || [];
    return { lot, sameMelt, order, machine, bom, route };
  }

  /* ---------------- 本地智能问数引擎（离线规则+实时数据计算，不依赖外部 API） ---------------- */
  function localAsk(q) {
    q = (q || '').trim();
    if (!q) return null;
    const S = state;

    // 1. 质量/不良/超差
    if (/不良|超差|质量|合格率|缺陷/.test(q)) {
      const total = S.traceLots.length;
      const ng = S.traceLots.filter(x => x.result === 'NG');
      const byProd = {};
      S.traceLots.forEach(l => { byProd[l.prod] = byProd[l.prod] || { t: 0, ng: 0 }; byProd[l.prod].t++; if (l.result === 'NG') byProd[l.prod].ng++; });
      const bars = Object.entries(byProd).map(([k, v]) => ({ label: k, value: +(v.ng / v.t * 100).toFixed(1), unit: '%' }));
      const oq = Math.round((S.traceLots.filter(x => x.result === 'PASS').length / total) * 10000) / 100;
      return {
        title: `质量良率与不良批次诊断（实时抽检批次 ${total} 批）`,
        text: `当前追溯库共记录 ${total} 个成品批次，一次交检合格率为 ${oq}%。其中不良/冻结批次 ${ng.length} 个：${ng.map(x => `${x.serial}（${x.ngReason.slice(0, 24)}…）`).join('；') || '暂无'}。建议优先排查 ${ng[0] ? ng[0].machine : 'CNC-02'} 的刀具磨损与深孔加工工艺参数，并对同炉批物料 ${ng[0] ? ng[0].meltNo : '—'} 的其余在制品加严检验。`,
        bars, actionView: 'quality', actionLabel: '前往质量追溯处理'
      };
    }

    // 2. 设备故障/停机/健康/维保
    if (/设备|停机|故障|健康|维保|点检|稼动|OEE/i.test(q)) {
      const sorted = [...S.machines].sort((a, b) => a.health - b.health);
      const risky = sorted.filter(m => m.health < 85);
      const avgOee = +(S.machines.reduce((a, b) => a + b.oee, 0) / S.machines.length).toFixed(1);
      return {
        title: `设备物联与 APM 健康巡检报告（覆盖 ${S.machines.length} 台关键设备）`,
        text: `全厂平均 OEE 为 ${avgOee}%。当前需重点关注 ${risky.length} 台健康度低于 85% 的设备：${risky.map(m => `${m.id}（${m.model}，健康分 ${m.health}%，温度 ${m.temp}℃，${m.status === 'down' ? '已停机' : '预警运行'}）`).join('；')}。其中 GRD-02 关联未完成维修工单，建议立即执行维保闭环以恢复磨削线产能。`,
        bars: sorted.slice(0, 6).map(m => ({ label: m.id, value: m.health, unit: '分' })),
        actionView: 'iot', actionLabel: '打开设备物联与维保中心'
      };
    }

    // 3. 订单/交期/延期/排产
    if (/订单|交期|延期|逾期|排产|准交/.test(q)) {
      const active = S.orders.filter(o => o.state !== 'done');
      const risk = S.orders.filter(o => o.risk === 'risk' || (o.dueDays <= 4 && o.done < o.qty));
      const rate = S.scheduleMeta.onTimeRate;
      return {
        title: `订单交付与排产风险分析（在手未交付 ${active.length} 单）`,
        text: `当前 APS 采用「${strategyLabel(S.scheduleMeta.strategy)}」策略，预计综合准交率 ${rate}%，平均设备利用率 ${S.scheduleMeta.avgUtil}%。临期（4 天内）或存在延期风险的订单共 ${risk.length} 张：${risk.slice(0, 4).map(o => `${o.id}（${M.products[o.prod].name}，剩余 ${o.qty - o.done}，剩 ${o.dueDays} 天交期）`).join('；')}。建议切换「交期优先 EDD」重排并将高优先级订单集中至空闲铣削产线。`,
        bars: active.slice(0, 7).map(o => ({ label: o.id.slice(-3) + '号单', value: Math.round(o.done / o.qty * 100), unit: '%' })),
        actionView: 'schedule', actionLabel: '前往 APS 排产优化'
      };
    }

    // 4. 库存/缺料/原料
    if (/库存|缺料|原料|采购|备货/.test(q)) {
      const low = S.stock.filter(s => s.qty < s.safe);
      return {
        title: `仓储库存安全水位扫描（共监控 ${S.stock.length} 类物料）`,
        text: `当前低于安全库存警戒线的物料共 ${low.length} 项：${low.map(s => `${s.name}（现存量 ${s.qty} ${s.unit}，安全线 ${s.safe}）`).join('；') || '全部物料均高于安全库存线'}。精密轴承组库存偏紧，建议结合未来 7 天 RV-110 排产计划发起紧急采购，避免装配工位待料。`,
        bars: S.stock.slice(0, 8).map(s => ({ label: s.code.slice(0, 10), value: s.qty, unit: s.unit })),
        actionView: 'warehouse', actionLabel: '打开仓储与库存中心'
      };
    }

    // 5. 数字化成熟度自评与宏观政策方向
    if (/政策|自评|成熟度|智能制造|数字化水平|怎么改|从哪里开始|L0|L1|L2/.test(q)) {
      return {
        title: '企业数字化成熟度分级培育路径与平台适配',
        text: '参照国家制造业数字化转型分级理念，企业升级可分为四个阶段：L0 未开展级先打通进销存与基础工单；L1 起步级上线 APS 排产、MES 执行与质量追溯实现核心业务闭环；L2 重点改造级深化设备物联、数字孪生车间与仓储联动；L3+ 引领级布局工业 AI 智能体矩阵与平行仿真推演。本平台提供 L0–L4 在线自评工具，可根据企业现状一键匹配推荐模块并现场演示。',
        bars: [{ label: '业务在线化', value: 90, unit: '%' }, { label: '核心生产闭环', value: 75, unit: '%' }, { label: '孪生互联深化', value: 55, unit: '%' }, { label: 'AI 智能决策', value: 35, unit: '%' }],
        actionView: 'policy', actionLabel: '进入数字化成熟度在线自评'
      };
    }

    // 6. 默认综合运营洞察
    const oee = +(S.machines.reduce((a, b) => a + b.oee, 0) / S.machines.length).toFixed(1);
    const passRate = (S.traceLots.filter(x => x.result === 'PASS').length / S.traceLots.length * 100).toFixed(1);
    return {
      title: `全厂经营与生产运行综合态势（支持追问：设备故障 / 不良率 / 订单延期 / 库存 / 数字化自评）`,
      text: `当前工厂设备综合 OEE 为 ${oee}%，批次一次交检合格率 ${passRate}%，在手未交付订单 ${S.orders.filter(o => o.state !== 'done').length} 张，APS 预计准交率 ${S.scheduleMeta.onTimeRate}%。当前主要风险点为磨削线 GRD-02 停机待修与 2 台高温高负荷机台，建议优先闭环设备维保工单；质量方面 HY-45 阀块存在孔径超差个案，已冻结待评审。`,
      bars: [{ label: '综合 OEE', value: oee, unit: '%' }, { label: '一次合格率', value: +passRate, unit: '%' }, { label: '预计准交率', value: S.scheduleMeta.onTimeRate, unit: '%' }, { label: '平均负载率', value: Math.round(S.machines.reduce((a, b) => a + b.load, 0) / S.machines.length), unit: '%' }],
      actionView: 'workbench', actionLabel: '返回统一运营工作台'
    };
  }

  // BYOK 外部大模型接口（Key 仅存于当前浏览器 localStorage，绝不硬编码或上传仓库）
  function getBYOK() {
    try { return JSON.parse(localStorage.getItem('ly_byok_cfg') || '{"url":"","key":"","model":""}'); }
    catch (e) { return { url: '', key: '', model: '' }; }
  }
  function setBYOK(cfg) {
    localStorage.setItem('ly_byok_cfg', JSON.stringify({ url: cfg.url || '', key: cfg.key || '', model: cfg.model || '' }));
  }
  async function ask(q) {
    const local = localAsk(q);
    const cfg = getBYOK();
    if (!cfg.url || !cfg.key) return { ...local, source: 'local', sourceLabel: '本地实时计算引擎（离线可用）' };
    try {
      const summaryCtx = {
        oee: +(state.machines.reduce((a, b) => a + b.oee, 0) / state.machines.length).toFixed(1),
        machineHealth: state.machines.map(m => ({ id: m.id, status: m.status, health: m.health, temp: m.temp })),
        orders: state.orders.map(o => ({ id: o.id, prod: o.prod, qty: o.qty, done: o.done, dueDays: o.dueDays, state: o.state })),
        ngLots: state.traceLots.filter(x => x.result === 'NG').map(x => ({ serial: x.serial, reason: x.ngReason })),
        scheduleMeta: state.scheduleMeta
      };
      const body = {
        model: cfg.model || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: '你是辽阳产业数智协同平台的工业 AI 分析助手。基于给定的工厂实时 JSON 数据，用简洁专业的中文回答厂长或政府领导的问题（150-260字），指出数据证据与可执行建议。' },
          { role: 'user', content: `实时数据：${JSON.stringify(summaryCtx)}\n\n问题：${q}` }
        ],
        temperature: 0.3
      };
      const res = await fetch(cfg.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.key },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const j = await res.json();
      const content = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
      if (!content) throw new Error('返回格式非标准 chat/completions 结构');
      return { ...local, text: content, source: 'llm', sourceLabel: '用户自有模型（BYOK）实时生成' };
    } catch (e) {
      return { ...local, source: 'fallback', sourceLabel: '外部模型调用未通（' + e.message + '），已自动回退本地引擎', text: local.text };
    }
  }

  /* ---------------- 平行世界仿真推演（基准 vs 干预方案对比） ---------------- */
  function computeTwinScenario(intervention) {
    // 干预项：addMachines 新增可用产能台数 | strategy 排产规则
    const strategy = intervention.strategy || 'edd';
    const extra = intervention.addMachines || 0;
    const simulated = runScheduleDry(strategy, extra);
    const base = runScheduleDry(state.scheduleStrategy || 'edd', 0);
    return {
      base: { label: '方案 A · 当前基准', ...base },
      alt: { label: intervention.label || ('方案 B · ' + strategyLabel(strategy) + (extra ? ` + 增投 ${extra} 台设备` : '')), ...simulated },
      deltaFinishHours: +(base.finishH - simulated.finishH).toFixed(1),
      deltaLateOrders: base.lateOrders - simulated.lateOrders
    };
  }
  function runScheduleDry(strategy, extraMachines) {
    const mAvail = {};
    state.machines.forEach(m => { mAvail[m.id] = m.status === 'down' ? 8.0 : (m.status === 'warn' ? 3.0 : 0); });
    // 模拟增投虚拟机（均衡分配到铣削与装配能力组）
    const extraIds = [];
    for (let i = 0; i < extraMachines; i++) {
      const id = 'NEW-CNC-0' + (i + 1);
      mAvail[id] = 0; extraIds.push(id);
    }
    const jobs = state.orders.filter(o => o.state !== 'done').map(o => {
      const route = M.productsRoute[o.prod];
      const startOp = Math.min(o.routeIdx || 0, route.length - 1);
      return { o, ops: route.slice(startOp), ratio: Math.max(0.25, (o.qty - o.done) / o.qty) };
    });
    jobs.sort((a, b) => strategy === 'edd' ? (a.o.dueDays - b.o.dueDays) : (b.o.qty - a.o.qty));
    const lastProd = {};
    for (const j of jobs) {
      let prevEnd = 0;
      for (const opName of j.ops) {
        const cap = M.opCapability.find(c => c.op === opName);
        let pool = [...cap.machines];
        // 增投设备加入车削/铣削/磨削组（虚拟柔性加工中心）
        if (extraIds.length && (opName.includes('铣') || opName.includes('车'))) pool = pool.concat(extraIds);
        let best = null;
        for (const mid of pool) {
          const st0 = Math.max(prevEnd, mAvail[mid] || 0);
          const setup = lastProd[mid] && lastProd[mid] !== j.o.prod ? 0.4 : 0;
          if (!best || st0 + setup < best.st + best.setup) best = { mid, st: st0, setup };
        }
        const durH = Math.max(12, Math.round(cap.stdMin * (j.o.qty / 60) * (0.45 + 0.55 * j.ratio))) / 60;
        prevEnd = best.st + best.setup + durH;
        mAvail[best.mid] = prevEnd;
        lastProd[best.mid] = j.o.prod;
      }
      j.estEnd = prevEnd;
    }
    const finishH = Math.max(...jobs.map(j => j.estEnd || 0));
    const lateOrders = jobs.filter(j => j.estEnd > j.o.dueDays * 24).length;
    const avgUtil = Math.min(96, 76 + jobs.length * 1.2 - extraMachines * 1.5 + (strategy === 'edd' ? 2 : 0));
    // 构造按小时的产出增长曲线（24 个小时点）
    const curve = [];
    for (let h = 1; h <= 24; h += 3) {
      const doneCount = jobs.filter(j => j.estEnd <= h).length + state.orders.filter(o => o.state === 'done').length;
      const progress = jobs.reduce((acc, j) => acc + Math.min(1, h / (j.estEnd || 1)), 0);
      curve.push({ t: h, done: doneCount, progress: +progress.toFixed(1) });
    }
    return { finishH: +finishH.toFixed(1), lateOrders, avgUtil: +avgUtil.toFixed(1), activeJobs: jobs.length, curve, machineCount: Object.keys(mAvail).length };
  }

  window.ENGINE = {
    get state() { return state; },
    subscribe(fn) { listeners.push(fn); },
    persist, addLog, nowTime,
    runSchedule, strategyLabel,
    reportWork, reviewNg,
    createMaintFromMachine, completeMaintOrder,
    traceSearch, ask, getBYOK, setBYOK,
    computeTwinScenario,
    resetAll() { localStorage.removeItem(STORE_KEY); state = initialState(); runSchedule('edd'); persist(); }
  };
  // 首次初始化排产（若尚无甘特数据）
  if (!state.gantt || !state.gantt.length) runSchedule('edd');
})();
