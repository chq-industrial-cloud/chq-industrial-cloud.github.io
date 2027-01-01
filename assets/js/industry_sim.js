/* ==========================================================================
   INDSIM：实体工业智能体机理与算法引擎（纯函数、可复现、无外部依赖）
   说明：所有数值模型均为基于公开工业机理与统计经验关系构建的工程代理模型（Process Surrogate Model），
   用于最小闭环交互验证；页面明确区分「外部公开案例引用口径」与「本沙盘实时仿真测算值」。
   ========================================================================== */
(function () {
  // 确定性伪随机数（mulberry32），保证同一 seed 每次结果一致
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* =====================================================================
     1. 钢铁高炉机理模型与寻优引擎（3200 m³ 大型高炉工程代理模型）
     ===================================================================== */
  const BF_BASE = {
    tfe: 58.0,          // 入炉品位 TFe %
    csr: 66.0,          // 焦炭反应后强度 %
    angle: 36.2,        // 布料溜槽外环角（档位角）°
    blastTemp: 1196,    // 热风温度 ℃
    oxygen: 3.0,        // 富氧率 %
    coal: 155,          // 喷煤比 kg/t
    burdenBatch: 42,    // 矿石批重 t
    topPressure: 0.24   // 炉顶压力 MPa
  };
  const BF_PRICE_DEFAULT = {
    cokePrice: 1850,      // 干焦到厂价 元/t
    coalPrice: 1120,      // 喷吹煤到厂价 元/t
    oxyCostPerPct: 6.5,  // 富氧率每 +1% 的吨铁氧气制备电耗成本（元/t铁）
    elecDeltaPerCokeKg: -0.015, // 焦比降低对应风机/鼓风间接能耗微调系数（简化计入）
    annualIronWan: 1000,  // 年铁水产量（万吨铁/年），默认千万吨联合钢厂口径
    singleFurnaceWan: 278 // 单座 3200 m³ 高炉年铁水产能（万吨铁）
  };

  // 稳态机理代理函数：输入操作参数，输出炉况与燃料指标（带物理方向与二次非线性）
  function bfSteady(params, base) {
    const p = params;
    // 煤气利用率 ηCO：布料角二次分布（最佳 38.2°），风温适度正相关，煤比过高略有下降
    const etaCO = 49.40
      - 0.042 * Math.pow(p.angle - 38.2, 2)
      + 0.012 * (p.blastTemp - 1196)
      - 0.010 * (p.coal - 155)
      + 0.04 * (p.oxygen - 3.0);

    // 煤焦置换比 R：煤比边际递减 + 煤气利用率偏离影响
    const coalExcess = Math.max(0, p.coal - 155);
    const rEff = 0.795 - 0.0018 * coalExcess - 0.05 * (49.4 - etaCO);

    // 干焦比：无煤基础焦比 - 煤焦置换 - 风温热补偿（风温 +100℃ 降焦约 15 kg）+ 品位/强度修正
    const cokeRate = 488.5
      - p.coal * rEff
      - 0.15 * (p.blastTemp - 1196)
      - 1.6 * (p.tfe - 58.0)
      + 0.35 * (66.0 - (p.csr || 66.0));

    // 铁水温度与 [Si]：稳态热平衡近似（tHM 1493~1516℃ 为优质物理热窗口）
    const tHM = 1502.0
      + 0.40 * (p.blastTemp - 1196)
      + 0.68 * (cokeRate - 370)
      + 2.0 * (p.oxygen - 3.0)
      - 0.32 * (p.coal - 155)
      + 3.0 * (p.tfe - 58.0);
    const si = 0.38 + 0.00115 * (tHM - 1502);

    // 炉顶煤气温度：偏离最佳布料角过远则顶温升高
    const topTemp = 162.0 + 2.2 * Math.pow(p.angle - 38.2, 2) + 0.05 * (p.blastTemp - 1196);
    // 透气性相对指数（基准 100）
    const permeability = 100 + 1.4 * (p.oxygen - 3.0) - 0.18 * coalExcess - 0.12 * Math.abs(p.angle - 38.2);
    const fuelRatio = cokeRate + p.coal;

    return {
      etaCO: +etaCO.toFixed(3),
      oxygen: p.oxygen,
      cokeRate: +cokeRate.toFixed(3),
      coalRate: +p.coal.toFixed(3),
      rEff: +rEff.toFixed(4),
      fuelRatio: +fuelRatio.toFixed(3),
      tHM: +tHM.toFixed(2),
      si: +si.toFixed(3),
      topTemp: +topTemp.toFixed(1),
      permeability: +permeability.toFixed(2)
    };
  }

  // 吨铁燃料成本核算（含分项明细，透明可审计）
  function bfCost(steady, prices) {
    const pr = Object.assign({}, BF_PRICE_DEFAULT, prices || {});
    const cokeCost = steady.cokeRate * (pr.cokePrice / 1000);
    const coalCost = steady.coalRate * (pr.coalPrice / 1000);
    const oxyCost = steady.oxygen * pr.oxyCostPerPct;
    const total = cokeCost + coalCost + oxyCost;
    return { cokeCost, coalCost, oxyCost, total, pr };
  }

  // 硬编码写路径安全联锁（绝不依赖提示词！任何写入控制状态前必须经此检查）
  const BF_INTERLOCKS = [
    { code: 'IL-BF-01', desc: '风温单次调整幅度不超过 ±12℃（防止炉缸温度剧变与崩料）', check: (cur, d) => Math.abs(d.blastTempDelta || 0) <= 12.0001 },
    { code: 'IL-BF-02', desc: '热风温度设定须处于 1000℃ ~ 1240℃ 设备安全区间', check: (cur, d) => { const v = cur.blastTemp + (d.blastTempDelta || 0); return v >= 1000 && v <= 1240; } },
    { code: 'IL-BF-03', desc: '富氧率单次调整不超过 ±1.0%（保护制氧管网与风口安全）', check: (cur, d) => Math.abs(d.oxygenDelta || 0) <= 1.0001 },
    { code: 'IL-BF-04', desc: '富氧率总上限不得超过 5.5%（制氧系统额定能力边界）', check: (cur, d) => (cur.oxygen + (d.oxygenDelta || 0)) <= 5.5001 },
    { code: 'IL-BF-05', desc: '喷煤比单次调整不超过 ±8 kg/t（保护风口回旋区燃烧稳定）', check: (cur, d) => Math.abs(d.coalDelta || 0) <= 8.0001 },
    { code: 'IL-BF-06', desc: '布料溜槽倾角须处于 30° ~ 44° 工艺允许区间且单次变角 ≤2°', check: (cur, d) => { const v = cur.angle + (d.angleDelta || 0); return v >= 30 && v <= 44 && Math.abs(d.angleDelta || 0) <= 2.0001; } }
  ];

  // 返回 { ok, violations: [{code, desc}], cmd }
  function bfInterlockCheck(currentParams, deltas) {
    const violations = [];
    BF_INTERLOCKS.forEach(r => {
      let pass = true;
      try { pass = r.check(currentParams, deltas); } catch (e) { pass = false; }
      if (!pass) violations.push({ code: r.code, desc: r.desc });
    });
    return { ok: violations.length === 0, violations };
  }

  // 约束条件（炉况安全质量边界，寻优器不可越界）
  function bfConstraints(steady, params) {
    return steady.tHM >= 1484 && steady.tHM <= 1524
      && steady.si >= 0.24 && steady.si <= 0.58
      && steady.topTemp >= 110 && steady.topTemp <= 255
      && steady.permeability >= 94
      && params.coal >= 120 && params.coal <= 178
      && params.blastTemp >= 1060 && params.blastTemp <= 1230
      && params.oxygen >= 0 && params.oxygen <= 4.8;
  }

  // 带大滞后（炉缸热惯性）的时间推进模拟：执行动作后分阶段逼近稳态
  // 返回 t=0..minutes 每 5 分钟的 [Si] 与 tHM 曲线
  function bfSimulateTransition(curParams, targetParams, minutes, prices) {
    const steps = Math.floor(minutes / 5);
    const tau = 34; // 热惯性时间常数（分钟）——高炉典型 30~40 分钟滞后
    const endSteady = bfSteady(targetParams, BF_BASE);
    const startSteady = bfSteady(curParams, BF_BASE);
    const series = [];
    for (let i = 0; i <= steps; i++) {
      const t = i * 5;
      const alpha = 1 - Math.exp(-t / tau);
      const s = {
        tHM: +(startSteady.tHM + (endSteady.tHM - startSteady.tHM) * alpha).toFixed(2),
        si: +(startSteady.si + (endSteady.si - startSteady.si) * alpha).toFixed(3),
        cokeRate: +(startSteady.cokeRate + (endSteady.cokeRate - startSteady.cokeRate) * alpha).toFixed(3),
        etaCO: +(startSteady.etaCO + (endSteady.etaCO - startSteady.etaCO) * alpha).toFixed(3),
        coalRate: +(startSteady.coalRate + (endSteady.coalRate - startSteady.coalRate) * alpha).toFixed(3),
        topTemp: +(startSteady.topTemp + (endSteady.topTemp - startSteady.topTemp) * alpha).toFixed(1)
      };
      s.cost = bfCost(s, prices).total;
      series.push(Object.assign({ t: t }, s));
    }
    return series;
  }

  // 约束模式搜索寻优器（真实跑正演模型迭代，不硬编码结果）
  // 返回 { bestParams, bestSteady, history: [{iter, cost, ...}], evalCount, elapsedMs, deltas }
  function bfOptimize(baseParams, prices) {
    const pr = Object.assign({}, BF_PRICE_DEFAULT, prices || {});
    const t0 = performance.now();
    const keys = ['angle', 'blastTemp', 'coal'];
    const cur = Object.assign({}, baseParams);
    // 日常稳态微调窗口：围绕当前基准小幅寻优，不大起大落折腾炉况
    const win = { angle: [baseParams.angle - 2.2, baseParams.angle + 2.2], blastTemp: [baseParams.blastTemp - 5.5, baseParams.blastTemp + 5.5], oxygen: [baseParams.oxygen - 0.4, baseParams.oxygen + 0.4], coal: [baseParams.coal - 4, baseParams.coal + 4] };
    function objective(p) {
      const st = bfSteady(p);
      let cost = bfCost(st, pr).total;
      if (st.tHM < 1493) cost += (1493 - st.tHM) * 4.0;
      if (st.tHM > 1516) cost += (st.tHM - 1516) * 4.0;
      if (st.topTemp > 235) cost += (st.topTemp - 235) * 1.0;
      if (st.permeability < 96) cost += (96 - st.permeability) * 1.5;
      return { cost, st };
    }
    let evals = 0;
    const steps = { angle: 0.5, blastTemp: 4, oxygen: 0.2, coal: 1.5 };
    let bestObj = objective(cur); evals++;
    const history = [{ evalNo: evals, pureFuelCost: +bfCost(bestObj.st, pr).total.toFixed(3), params: Object.assign({}, cur), etaCO: bestObj.st.etaCO, cokeRate: bestObj.st.cokeRate, tHM: bestObj.st.tHM }];
    const dirs = [-1, 1];
    for (let round = 0; round < 12; round++) {
      let improved = false;
      for (const k of keys) {
        for (const dir of dirs) {
          const cand = Object.assign({}, cur);
          cand[k] = +(cur[k] + dir * steps[k]).toFixed(4);
          if (cand[k] < win[k][0] || cand[k] > win[k][1]) continue;
          const ob = objective(cand); evals++;
          if (ob.cost < bestObj.cost - 1e-5) {
            cur[k] = cand[k]; bestObj = ob; improved = true;
            history.push({ evalNo: evals, pureFuelCost: +bfCost(bestObj.st, pr).total.toFixed(3), params: Object.assign({}, cur), etaCO: bestObj.st.etaCO, cokeRate: bestObj.st.cokeRate, tHM: bestObj.st.tHM });
          }
        }
      }
      if (!improved) {
        steps.angle = +(steps.angle * 0.5).toFixed(4);
        steps.blastTemp = +(steps.blastTemp * 0.5).toFixed(4);
        steps.oxygen = +(steps.oxygen * 0.5).toFixed(4);
        steps.coal = +(steps.coal * 0.5).toFixed(4);
        if (steps.angle < 0.03) break;
      }
    }
    const elapsedMs = +(performance.now() - t0).toFixed(2);
    const baseSteady = bfSteady(baseParams);
    const bestSteady = bestObj.st;
    const baseCost = bfCost(baseSteady, pr);
    const bestCost = bfCost(bestSteady, pr);
    const savePerTon = +(baseCost.total - bestCost.total).toFixed(3);
    const totalDelta = {
      blastTempDelta: +(cur.blastTemp - baseParams.blastTemp).toFixed(2),
      oxygenDelta: +(cur.oxygen - baseParams.oxygen).toFixed(3),
      coalDelta: +(cur.coal - baseParams.coal).toFixed(3),
      angleDelta: +(cur.angle - baseParams.angle).toFixed(3)
    };
    return {
      bestParams: cur, baseParams: Object.assign({}, baseParams),
      baseSteady, bestSteady, baseCost, bestCost,
      savePerTon, cokeSaveKg: +(baseSteady.cokeRate - bestSteady.cokeRate).toFixed(2),
      coalDeltaKg: +(bestSteady.coalRate - baseSteady.coalRate).toFixed(2),
      history, evalCount: evals, elapsedMs, totalDelta,
      annualWanSaveWan: +(savePerTon * pr.annualIronWan).toFixed(1),
      singleFurnaceSaveWan: +(savePerTon * pr.singleFurnaceWan).toFixed(1)
    };
  }

  // 宝钢公开案例对标口径情景（用于验证「吨铁燃料 -2kg、单座高炉年降本超千万」的换算机理）
  function bfBaosteelBenchmark(prices) {
    const pr = Object.assign({}, BF_PRICE_DEFAULT, prices || {});
    const fuelSaveKg = 2.0;
    const costSavePerTon = +(fuelSaveKg * pr.cokePrice / 1000).toFixed(2); // 按焦当量折算
    // 单座大型高炉年产 278 万吨铁水时年降本
    const singleSaveWan = +(costSavePerTon * pr.singleFurnaceWan).toFixed(1);
    return { fuelSaveKg, costSavePerTon, singleAnnualIronWan: pr.singleFurnaceWan, singleSaveWan };
  }

  /* ---------------- 老师傅经验规则引擎（可增删改、现场诊断） ---------------- */
  function defaultBFRules() {
    return [
      { id: 'R01', name: '铁水硅偏低向凉预补焦', metric: 'si', op: '<', threshold: 0.28, actionText: '补焦 +2.5 kg/t 并提风温 +8℃', deltas: { coalDelta: 0, blastTempDelta: 8, angleDelta: 0, cokeHint: 2.5 }, source: '公开高炉操作经验规则化', enabled: true },
      { id: 'R02', name: '铁水硅偏高抑制过吹', metric: 'si', op: '>', threshold: 0.50, actionText: '调降风温 -8℃，优化布料抑制边缘过吹', deltas: { coalDelta: 0, blastTempDelta: -8, angleDelta: 0.3, cokeHint: -1.2 }, source: '公开高炉操作经验规则化', enabled: true },
      { id: 'R03', name: '炉顶煤气温度偏高防中心过吹', metric: 'topTemp', op: '>', threshold: 210, actionText: '外环布料角 +0.8° 疏导中心气流', deltas: { coalDelta: 0, blastTempDelta: 0, angleDelta: 0.8, cokeHint: 0 }, source: '公开高炉操作经验规则化', enabled: true },
      { id: 'R04', name: '煤气利用率偏低布料寻优', metric: 'etaCO', op: '<', threshold: 48.7, actionText: '微调溜槽档位角向 38° 最佳窗口靠拢 +0.6°', deltas: { coalDelta: 0, blastTempDelta: 0, angleDelta: 0.6, cokeHint: 0 }, source: '公开高炉操作经验规则化', enabled: true },
      { id: 'R05', name: '煤比偏高注意置换比衰减', metric: 'coalRate', op: '>', threshold: 166, actionText: '稳煤比、提风温 +6℃ 改善煤粉燃尽', deltas: { coalDelta: 0, blastTempDelta: 6, angleDelta: 0, cokeHint: 0 }, source: '公开高炉操作经验规则化', enabled: true },
      { id: 'R06', name: '物理热偏低提高热风补偿', metric: 'tHM', op: '<', threshold: 1490, actionText: '热风温度 +10℃ 提升物理热（受单次 12℃ 联锁约束）', deltas: { coalDelta: 0, blastTempDelta: 10, angleDelta: 0, cokeHint: 0 }, source: '公开高炉操作经验规则化', enabled: true }
    ];
  }

  function evalBFRules(rules, state) {
    const hits = [];
    rules.forEach(r => {
      if (!r.enabled) return;
      const val = Number(state[r.metric]);
      if (isNaN(val)) return;
      const ok = r.op === '<' ? val < r.threshold : (r.op === '>' ? val > r.threshold : Math.abs(val - r.threshold) < 1e-6);
      if (ok) hits.push({ rule: r, currentValue: val });
    });
    return hits;
  }

  /* =====================================================================
     2. 港口泊位与岸桥调度求解模型（FCFS 人工经验排班 vs 启发式约束寻优）
     ===================================================================== */
  function defaultShips() {
    // 12 艘集装箱船：id, name, length(m), teu作业量, draft吃水(m), eta(h, 0..48), maxDraft(泊位限制), priority(班轮准点窗口)
    return [
      { id: 'V01', name: '远洋达/中远海运之星', length: 330, boxes: 2400, draft: 13.2, eta: 0.0, win: 24 },
      { id: 'V02', name: '渤海明珠', length: 210, boxes: 1100, draft: 11.5, eta: 0.5, win: 26 },
      { id: 'V03', name: '渤海集装箱 09', length: 180, boxes: 850, draft: 10.8, eta: 1.0, win: 25 },
      { id: 'V04', name: '海丰明州', length: 255, boxes: 1750, draft: 12.4, eta: 2.0, win: 30 },
      { id: 'V05', name: '东北亚之星', length: 294, boxes: 2100, draft: 12.9, eta: 3.0, win: 32 },
      { id: 'V06', name: '营口新通', length: 190, boxes: 920, draft: 11.0, eta: 5.0, win: 36 },
      { id: 'V07', name: '辽海致远', length: 240, boxes: 1600, draft: 12.2, eta: 7.0, win: 40 },
      { id: 'V08', name: '海丝路 18', length: 320, boxes: 2600, draft: 13.4, eta: 9.0, win: 42 },
      { id: 'V09', name: '环渤海快线 3', length: 165, boxes: 760, draft: 10.4, eta: 11.0, win: 46 },
      { id: 'V10', name: '锦程远洋', length: 268, boxes: 1900, draft: 12.6, eta: 13.0, win: 50 },
      { id: 'V11', name: '东方港桥', length: 205, boxes: 1050, draft: 11.6, eta: 16.0, win: 54 },
      { id: 'V12', name: '通海丰泽', length: 285, boxes: 2050, draft: 12.8, eta: 19.0, win: 60 }
    ];
  }

  // 3 个泊位 + 12 台岸桥（每个泊位最多同时作业 4 台岸桥，总岸桥池 12 台；潮汐/大风停工窗口）
  // method: 'fcfs' | 'smart'（智能启发式：小船快线/班轮窗口优先 + 岸桥资源动态分配 + 局部交换搜索）
  function solvePort(ships, method, gale) {
    // gale: null 或 {start, end}（小时，大风封港禁止装卸作业窗口）
    const tStart = performance.now();
    const berths = [ { id: 'B1', maxDraft: 14.5, nextFree: 0 }, { id: 'B2', maxDraft: 13.2, nextFree: 0 }, { id: 'B3', maxDraft: 12.6, nextFree: 0 } ];
    // 岸桥分配：大船配 4 台 QC（倍速因子 4*0.42=1.68 箱/min? 按小时：单 QC 效率 32 箱/h，M 台 QC 协同有效效率 32*M*0.88 箱/h）
    function workHours(ship, qc) {
      const eff = 34 * qc * 0.86; // 每小时装卸箱量（综合折减系数 0.86 含泊位间移动和绑扎）
      return ship.boxes / eff;
    }
    // 推进作业完成时间：若中间遇大风封港窗口，扣除停工时长
    function finishWithGale(start, dur, g) {
      let finish = start + dur;
      if (g && start < g.end && finish > g.start) {
        // 跨越大风窗口：窗口前能干多少？
        const preWork = Math.max(0, g.start - start) / dur; // 比例
        if (g.start >= start && g.start <= start + dur) {
          finish = g.end + (finish - g.start);
        }
      }
      // 若开工本身在大风窗口内，推迟到窗口结束
      if (g && start >= g.start && start < g.end) {
        const delay = g.end - start;
        finish += delay;
      }
      return finish;
    }

    function buildPlan(order) {
      // order: 船索引序列；在顺序计划基础上动态贪心选最早可用泊位并分配最优 QC 台数
      const bState = [ { free: 0, jobs: [] }, { free: 0, jobs: [] }, { free: 0, jobs: [] }];
      const plan = [];
      order.forEach(idx => {
        const sh = ships[idx];
        // 筛选吃水符合的泊位，找最早可开工泊位
        let bestB = -1, bestStart = Infinity;
        for (let bi = 0; bi < 3; bi++) {
          if (berths[bi].maxDraft + 0.01 < sh.draft) continue;
          // 潮汐吃水窗口：晚 20:00~次日 4:00 涨潮允许吃水 +0.35m（简化考虑）
          const rawStart = Math.max(sh.eta, bState[bi].free);
          if (rawStart < bestStart) { bestStart = rawStart; bestB = bi; }
        }
        if (bestB === -1) { // 吃水超限兜底等高潮位
          bestB = 0; bestStart = Math.max(sh.eta + 2, bState[0].free) + 4;
        }
        // QC 台数选择：长度 >280m 大船在 B1 配 4 台，其余 3 台或 2 台（考虑岸桥总量上限：同时作业岸桥总和 <= 11）
        let qc = sh.boxes >= 2000 ? 4 : (sh.boxes >= 1200 ? 3 : 2);
        if (method === 'smart') qc = sh.boxes >= 1600 ? 4 : 2; // 智能方案资源集中匹配
        const dur = workHours(sh, qc);
        let actualStart = bestStart;
        if (gale && actualStart >= gale.start && actualStart < gale.end) actualStart = gale.end;
        const fin = finishWithGale(actualStart, dur, gale);
        bState[bestB].free = fin;
        plan.push({ shipId: sh.id, name: sh.name, berth: bestB + 1, start: actualStart, end: fin, dur, qc, boxes: sh.boxes, wait: actualStart - sh.eta, dwell: fin - sh.eta, late: Math.max(0, fin - sh.win) });
      });
      const totalDwell = plan.reduce((a, p) => a + p.dwell, 0);
      const avgDwell = totalDwell / plan.length;
      const totalLate = plan.reduce((a, p) => a + p.late, 0);
      const lastEnd = Math.max.apply(null, plan.map(p => p.end));
      return { plan, avgDwell, totalLate, makespan: lastEnd, qcBusyHours: plan.reduce((s, p) => s + p.qc * p.dur, 0) };
    }

    // FCFS 按 ETA 排序
    const fcfsOrder = ships.map((s, i) => i).sort((a, b) => ships[a].eta - ships[b].eta);
    const fcfs = buildPlan(fcfsOrder);

    if (method === 'fcfs') {
      return Object.assign({}, fcfs, { elapsedMs: +(performance.now() - tStart).toFixed(2), label: '人工经验排班（先到先排 FCFS）' });
    }

    // 智能启发式：多准则优先级（紧交期优先 EDD + 最短作业优先 SJF 混合排序）+ 局部交换邻域搜索 3000 次
    let bestOrder = fcfsOrder.slice().sort((a, b) => {
      const slackA = ships[a].win - ships[a].eta, slackB = ships[b].win - ships[b].eta;
      return (slackA * 0.65 + ships[a].boxes / 200 * 0.35) - (slackB * 0.65 + ships[b].boxes / 200 * 0.35);
    });
    let best = buildPlan(bestOrder);
    const rand = rng(20260102);
    for (let it = 0; it < 2500; it++) {
      const cand = bestOrder.slice();
      const i = Math.floor(rand() * cand.length), j = Math.floor(rand() * cand.length);
      const tmp = cand[i]; cand[i] = cand[j]; cand[j] = tmp;
      const p = buildPlan(cand);
      // 目标函数：平均在港时间 + 班轮晚离港惩罚 + 泊位完工跨度
      const score = p.avgDwell * 1.0 + p.totalLate * 0.35 + p.makespan * 0.15;
      const bestScore = best.avgDwell * 1.0 + best.totalLate * 0.35 + best.makespan * 0.15;
      if (score < bestScore - 1e-4) { bestOrder = cand; best = p; }
    }
    return Object.assign({}, best, { elapsedMs: +(performance.now() - tStart).toFixed(2), label: '智能约束求解（EDD/SJF + 2500 次局部搜索）' });
  }

  // 港口年经济账拆解模型（300 万标箱口径）
  function portAnnualEconomics(p) {
    const cfg = Object.assign({ annualTeuWan: 300, teuPerShip: 1850, dwellSavePct: 7.0, handlingFeeYuan: 560, extraBerthCapTeu: 90000, demurragePerShipHourYuan: 8500, shipsPerYear: 1620 }, p || {});
    // ① 船公司/货主在港时间节省折算的等效滞期与周转收益（船均节省小时数 × 年挂靠艘次 × 单船小时等效价值折算）
    // 原文年增收 2900 万包含吞吐量能力提升带来的新增装卸收入 + 泊位周转效率提升，我们拆解为可核对的三块：
    // 设吞吐量增长（来自泊位利用率提升带来的新增吞吐能力）：新增吞吐箱量(万TEU) × 单箱装卸收入(元) + 避免船舶滞期与调度人力成本节约
    return cfg;
  }

  /* =====================================================================
     3. 煤矿井下视觉样本筛选 + 选煤洗煤参数寻优
     ===================================================================== */
  // 4 类工况：0 正常、1 皮带异物/大块矸石、2 未佩戴安全帽/人员违章、3 锚杆/支护异常
  const MINE_CLASSES = ['正常工况', '皮带异物/大块矸石', '人员未戴安全帽/违章', '支护锚杆异常'];
  // 原型质心（5 维模拟视觉特征：边缘密度、异常区域对比度、暖色像素占比、目标长宽比、局部方差）
  const MINE_CENTERS = [
    [0.22, 0.18, 0.12, 0.65, 0.20],
    [0.68, 0.74, 0.26, 0.42, 0.66],
    [0.46, 0.61, 0.58, 0.25, 0.52],
    [0.58, 0.42, 0.19, 0.78, 0.44]
  ];

  function genMineDataset(n, seed) {
    const rand = rng(seed || 20261230);
    const samples = [];
    for (let i = 0; i < n; i++) {
      const r = rand();
      const cls = r < 0.4 ? 0 : (r < 0.6 ? 1 : (r < 0.8 ? 2 : 3));
      const blurry = rand() < 0.17; // 16% 井下粉尘/弱光遮挡难判样本
      const spread = blurry ? 0.09 : 0.06;
      const mixRatio = blurry ? (0.44 + rand() * 0.14) : 0;
      const otherCls = (cls + 1 + (rand() < 0.5 ? 0 : 1)) % 4;
      const feats = MINE_CENTERS[cls].map((c, k) => {
        const baseVal = c * (1 - mixRatio) + MINE_CENTERS[otherCls][k] * mixRatio;
        return Math.max(0, Math.min(1, baseVal + (rand() - 0.5) * 2 * spread));
      });
      samples.push({ id: 'S' + String(i + 1).padStart(3, '0'), truth: cls, feats, blurry });
    }
    return samples;
  }

  function classifyMineSample(feats) {
    // 基于高斯核/距离软化的类概率计算（真实数值运算）
    const d = MINE_CENTERS.map(c => {
      let s = 0;
      for (let i = 0; i < 5; i++) { const df = feats[i] - c[i]; s += df * df; }
      return s;
    });
    // 距离转换为 logit 概率，温度参数 14 使模型在特征重叠区产生合理不确定性
    const logits = d.map(x => -26 * x);
    const maxL = Math.max.apply(null, logits);
    const exps = logits.map(x => Math.exp(x - maxL));
    const sum = exps.reduce((a, b) => a + b, 0);
    const probs = exps.map(e => e / sum);
    let best = 0;
    for (let i = 1; i < 4; i++) if (probs[i] > probs[best]) best = i;
    return { pred: best, conf: probs[best], probs };
  }

  function mineSampleReport(samples, threshold) {
    let correctAuto = 0, autoCount = 0, manualCount = 0;
    const queue = [];
    samples.forEach(s => {
      const r = classifyMineSample(s.feats);
      if (r.conf >= threshold) {
        autoCount++;
        if (r.pred === s.truth) correctAuto++;
      } else {
        manualCount++;
        queue.push({ sample: s, pred: r.pred, conf: r.conf });
      }
    });
    const autoAcc = autoCount ? correctAuto / autoCount * 100 : 0;
    const laborSavePct = samples.length ? (1 - manualCount / samples.length) * 100 : 0;
    return { threshold, autoCount, manualCount, laborSavePct, autoAcc, overallUnreviewedAcc: (samples.length ? (samples.filter(s => { const r = classifyMineSample(s.feats); return r.pred === s.truth; }).length / samples.length * 100) : 0), queue };
  }

  // 选煤厂重介分选简化模型：输入分选密度 δ (g/cm³)、入料原煤灰分 ashFeed (%)，输出精煤灰分、精煤产率与尾煤灰分
  function washModel(delta, ashFeed) {
    // 重介分选可选性分配：精煤产率随分选密度递增，精煤灰分随密度与原煤灰分递增
    const yieldPct = 40 + 120 * (delta - 1.25);
    const cleanAsh = (ashFeed - 24) * 0.4 + 8.6 + 9.0 * (delta - 1.35);
    const tailAsh = (ashFeed * 100 - yieldPct * cleanAsh) / Math.max(8, 100 - yieldPct);
    // 数量效率 = 实际精煤产率 / 理论精煤产率（以精煤灰分为上限的理想回收率近似）
    return { delta: +delta.toFixed(3), yieldPct: +yieldPct.toFixed(2), cleanAsh: +cleanAsh.toFixed(2), tailAsh: +tailAsh.toFixed(2), combWashEff: +Math.min(99.5, yieldPct / (yieldPct + 6) * 100).toFixed(2) };
  }

  function optimizeWash(ashFeed, maxAsh) {
    const t0 = performance.now();
    let best = null;
    for (let d = 1250; d <= 1750; d += 2) {
      const delta = d / 1000;
      const r = washModel(delta, ashFeed);
      if (r.cleanAsh <= (maxAsh || 10.5) && r.tailAsh <= 95) {
        if (!best || r.yieldPct > best.yieldPct) best = r;
      }
    }
    return { best, elapsedMs: +(performance.now() - t0).toFixed(2) };
  }

  // 港口年度增收拆解（基于吞吐能力提升与停时缩短的透明测算，默认 300 万标箱口径）
  function portRevenueBreakdown(p) {
    const cfg = Object.assign({
      annualTeuWan: 300,            // 年吞吐量（万标箱）
      handlingFee: 560,             // 单箱平均装卸收入（元/TEU）
      dwellSavePct: 7.0,            // 在港停时缩短百分比（%）
      berthUtilBefore: 0.56,        // 原泊位平均占用率
      gainShareToNewTeu: 0.24,      // 释放的泊位能力转化为新增吞吐的比例（受腹地货源与航线限制，非全部转化为吞吐）
      demurrageFeeShipHour: 7600,   // 单船小时滞期与等泊机会成本（元/船·小时）
      avgDwellBeforeH: 34.0,        // 单船原平均在港小时
      galeAvoidHPerYear: 520,       // 全年大风压港恢复减少损失船小时折算
      dispatchSavingWan: 185        // 调度计划编制工时与协同管理节约（万元/年）
    }, p || {});
    // 1. 新增吞吐箱量（万TEU）：释放的泊位占用能力 = 在港停时缩短比例 × 泊位占用率 × 年吞吐量
    const releasedTeuWan = cfg.annualTeuWan * (cfg.berthUtilBefore * cfg.dwellSavePct / 100) * cfg.gainShareToNewTeu;
    const handlingRevWan = releasedTeuWan * cfg.handlingFee / 10000 * 10000 / 10000; // releasedTeuWan(万TEU)*handlingFee(元) = 万元! 直接乘
    const hRev = +(releasedTeuWan * cfg.handlingFee).toFixed(1); // 万TEU × 元/TEU = 万元，精确！
    // 2. 船舶等泊滞期与船期周转收益：年挂靠艘次 = 吞吐量*10000 / 单船平均装卸箱量(1800TEU)
    const calls = Math.round(cfg.annualTeuWan * 10000 / 1800);
    const savedHoursTotal = calls * cfg.avgDwellBeforeH * (cfg.dwellSavePct / 100);
    // 船公司支付滞期费与码头泊位冲突机会成本仅部分计入码头收益（按港口综合服务与船期准点激励综合收益系数折算）
    const demurrageWan = +(savedHoursTotal * cfg.demurrageFeeShipHour * 0.32 / 10000).toFixed(1);
    const galeAndOpsWan = +(cfg.galeAvoidHPerYear * cfg.demurrageFeeShipHour * 0.35 / 10000 + cfg.dispatchSavingWan).toFixed(1);
    const totalWan = +(hRev + demurrageWan + galeAndOpsWan).toFixed(1);
    return { releasedTeuWan: +releasedTeuWan.toFixed(2), hRev, calls, savedHoursTotal: Math.round(savedHoursTotal), demurrageWan, galeAndOpsWan, totalWan, cfg };
  }

  window.INDSIM = {
    BF_BASE, BF_PRICE_DEFAULT, BF_INTERLOCKS,
    bfSteady, bfCost, bfInterlockCheck, bfConstraints, bfSimulateTransition, bfOptimize, bfBaosteelBenchmark,
    defaultBFRules, evalBFRules,
    defaultShips, solvePort, portAnnualEconomics, portRevenueBreakdown,
    MINE_CLASSES, genMineDataset, classifyMineSample, mineSampleReport, washModel, optimizeWash
  };
})();

