/* CHQ 工业数智云 · 业务场景联机演示控制模块（直接驱动真实业务 API 与状态引擎，非静态文案页） */
(function () {
  let curScene = -1;
  let urgentSeq = 0;

  function S() { return ENGINE.state; }
  function esc(s) { return (window.UI && UI.esc) ? UI.esc(String(s == null ? '' : s)) : String(s == null ? '' : s); }

  const SCENES = [
    {
      key: 'gov', title: '场景一 · 产业治理与企业分级培育', audience: '园区 / 工信领导视角',
      question: '园区产业家底如何一屏掌握？企业数字化水平如何分级培育？',
      mods: ['产业大脑', '一企一档画像', 'L0–L4 自评'],
      homeView: 'industry',
      actions: [
        {
          label: '① 打开重点企业画像', run() {
            App.go('industry');
            setTimeout(() => { try { GOV.openEnterprise(0); } catch (e) {} }, 120);
            return '已打开园区重点企业数字画像抽屉，可查看等级、产值规模与推荐建设模块；关闭后也可点击表格任意企业行。';
          }
        },
        {
          label: '② 在线做数字化自评', run() {
            App.go('policy');
            setTimeout(() => {
              const vals = { assess1: '2', assess2: '2', assess3: '1', assess4: '1' };
              Object.keys(vals).forEach(id => { const el = document.getElementById(id); if (el) el.value = vals[id]; });
              if (window.POLICY) POLICY.calc();
            }, 120);
            return '已进入数字化成熟度自评，并载入一组典型企业数据（综合 L2 核心改造级）；您可手动更改右侧下拉项观察等级实时变化。';
          }
        },
        {
          label: '③ 查看企业运营驾驶舱', run() {
            if (App.role !== 'operator') App.setRole('operator');
            App.go('workbench');
            return '已切换到企业决策层视角并打开统一运营工作台，展示订单、生产、质量、设备的实时汇总指标。';
          }
        }
      ]
    },
    {
      key: 'aps', title: '场景二 · 紧急插单与 APS 智能排产', audience: '企业厂长 / 计划员视角',
      question: '客户临时追加急单，如何在几分钟内算出对原订单交期的影响并重排？',
      mods: ['订单与 BOM', 'APS 智能排产', '三维任务联动'],
      homeView: 'schedule',
      actions: [
        {
          label: '① 注入急单并自动重排', run() {
            urgentSeq += 1;
            const oid = 'SO-URG-' + String(Date.now()).slice(-4) + String(urgentSeq);
            S().orders.unshift({ id: oid, prod: 'RV-110', qty: 240, done: 0, customer: '重点客户紧急大单追加（仿真）', industry: '装备制造', dueDays: 1, prio: 3, state: 'plan', routeIdx: 0 });
            ENGINE.runSchedule('edd');
            App.go('schedule');
            return `已注入紧急插单 ${oid}（240 件、交期 1 天、最高优先级），并立即调用 EDD 交期优先算法完成全厂重排：甘特条与顶部准交率已实时更新。`;
          }
        },
        {
          label: '② 换型最小化策略重算', run() {
            App.go('schedule');
            setTimeout(() => {
              const sel = document.getElementById('schedStrategy');
              if (sel) { sel.value = 'changeover'; BIZ.previewStrategy('changeover'); }
              BIZ.runSched();
            }, 100);
            return '已切换为「换型最小化」策略并重新排产，对比不同策略下的换刀调试次数与交付准交率差异。';
          }
        },
        {
          label: '③ 去三维车间看排产映射', run() {
            App.go('twin');
            return '已打开三维数字孪生车间，上方排产重算后的机台任务与负载已同步映射到三维现场。';
          }
        }
      ]
    },
    {
      key: 'mes', title: '场景三 · 生产报工与质量追溯闭环', audience: '车间主任 / 质量工程师视角',
      question: '车间现场如何报工？出现质量超差时如何 10 秒内锁定波及批次与原因？',
      mods: ['MES 泳道看板', '扫码报工', '正反批次追溯'],
      homeView: 'mes',
      actions: [
        {
          label: '① 模拟现场报工（触发异常）', run() {
            const o = S().orders.find(x => x.state !== 'done' && (x.qty - x.done) >= 10) || S().orders[0];
            const good = Math.max(5, Math.min(50, (o.qty - o.done) - 2));
            const r = ENGINE.reportWork(o.id, good, 2, '班组 A · 移动端报工');
            App.go('mes');
            return `已向真实生产引擎提交工单 ${o.id} 报工（合格 ${good} 件、不良 2 件）：${r.msg || 'MES 进度与追溯批次已同步回写'}，并同步生成质量批次记录。`;
          }
        },
        {
          label: '② 追溯超差阀块批次', run() {
            App.go('quality');
            setTimeout(() => { try { BIZ.presetTrace('HY45-261226-C019'); } catch (e) {} }, 120);
            return '已在 QMS 中执行超差批次 HY45-261226-C019 的全链路追溯：展示原材料炉批、加工机台、工艺参数与检测结论。';
          }
        },
        {
          label: '③ 追溯合格批次对照', run() {
            App.go('quality');
            setTimeout(() => { try { BIZ.presetTrace('RV110-261227-A105'); } catch (e) {} }, 120);
            return '已切换查询合格减速器批次 RV110-261227-A105，对比 PASS 批次的完整质量谱系与客户交付记录。';
          }
        }
      ]
    },
    {
      key: 'iot', title: '场景四 · 设备维保与数字孪生推演', audience: '设备主管 / 生产调度视角',
      question: '机台异常报警后如何闭环维保？干预方案效果如何提前仿真验证？',
      mods: ['设备物联 APM', '三维数字孪生', '平行世界推演'],
      homeView: 'iot',
      actions: [
        {
          label: '① 一键生成维保工单', run() {
            App.go('iot');
            setTimeout(() => { try { IOT.createWO('CNC-04'); } catch (e) {} }, 120);
            return '已为预警机台 CNC-04 调用维保引擎生成保养/维修工单，左侧导航「设备物联」红点数字与工单列表已实时 +1。';
          }
        },
        {
          label: '② 三维孪生平行推演', run() {
            App.go('twin');
            setTimeout(() => { try { TWINV.runSimulation(); } catch (e) {} }, 650);
            return '已进入三维数字孪生车间并启动平行方案推演：上方同步展示「干预世界 vs 对照世界」关键指标曲线分叉，也可拖动参数滑块干预。';
          }
        },
        {
          label: '③ 聚焦高风险机台', run() {
            App.go('twin');
            setTimeout(() => { try { TWINV.focusMachine('GRD-02'); } catch (e) {} }, 500);
            return '已将三维镜头聚焦至磨床 GRD-02，可在场景中旋转、缩放并点选任意机台查看实时物模型数据。';
          }
        }
      ]
    },
    {
      key: 'ai', title: '场景五 · AI 经营问数与决策下钻', audience: '企业高层 / 经营分析视角',
      question: '不用翻报表，直接用一句话向系统要结论、要图表、要处理入口？',
      mods: ['AI 智能体集市', '实时数据问数', '一键跳转处理'],
      homeView: 'ai',
      actions: [
        {
          label: '① 问：订单延期风险', run() {
            App.go('ai');
            setTimeout(() => { try { IOTAI.ask('本周哪些订单有延期风险？'); } catch (e) {} }, 120);
            return 'AI 智能体正在读取当前订单与 APS 排产数据，输出延期风险清单与图表，底部按钮可直接跳转到排产模块处理。';
          }
        },
        {
          label: '② 问：设备停机风险', run() {
            App.go('ai');
            setTimeout(() => { try { IOTAI.ask('当前设备健康与停机风险如何？'); } catch (e) {} }, 120);
            return 'AI 已实时汇总机台健康度、主轴温度与维保工单数据，给出停机风险排序及一键进入设备管理入口。';
          }
        },
        {
          label: '③ 问：不良率超差原因', run() {
            App.go('ai');
            setTimeout(() => { try { IOTAI.ask('最近产品不良率超差原因是什么？'); } catch (e) {} }, 120);
            return 'AI 正在分析质量批次与检测数据，定位不良集中工序与机台并生成对比图表。';
          }
        }
      ]
    }
  ];

  function renderDock(msg) {
    let dock = document.getElementById('tourDock');
    if (curScene < 0) { if (dock) dock.remove(); document.body.classList.remove('tour-dock-active'); return; }
    document.body.classList.add('tour-dock-active');
    const sc = SCENES[curScene];
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'tourDock';
      document.body.appendChild(dock);
    }
    const isMobile = window.innerWidth <= 820;
    dock.style.cssText = isMobile
      ? `position:fixed;left:8px;right:8px;bottom:calc(60px + env(safe-area-inset-bottom,0px));z-index:105;background:#0f172a;color:#f8fafc;border:1px solid #eab308;border-radius:14px;padding:10px 12px;box-shadow:0 12px 36px rgba(15,23,42,.38);font-size:12.5px;max-height:31vh;overflow-y:auto`
      : `position:fixed;left:50%;transform:translateX(-50%);bottom:14px;width:min(1020px,calc(100vw - 36px));z-index:105;background:#0f172a;color:#f8fafc;border:1.5px solid rgba(250,204,21,.75);border-radius:14px;padding:12px 18px;box-shadow:0 14px 40px rgba(15,23,42,.32)`;
    dock.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:8px;font-weight:800;font-size:${isMobile ? '12.5px' : '13.5px'};color:#fde047">
          <span>● 场景演示导览 ${curScene + 1} / ${SCENES.length}</span>
          <span style="color:#f8fafc;font-weight:700">${esc(sc.title.replace(/^场景[一二三四五] · /, ''))}</span>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button onclick="DEMO_TOUR.step(-1)" style="background:#1e293b;color:#f8fafc;border:1px solid #475569;border-radius:7px;padding:5px 11px;font-size:12px;font-weight:700;cursor:pointer">← 上一场景</button>
          <button onclick="DEMO_TOUR.step(1)" style="background:#eab308;color:#111827;border:none;border-radius:7px;padding:5px 12px;font-size:12px;font-weight:800;cursor:pointer">下一场景 →</button>
          <button onclick="DEMO_TOUR.stop()" title="退出导览" style="background:transparent;color:#cbd5e1;border:1px solid #475569;border-radius:7px;padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer">退出</button>
        </div>
      </div>
      ${msg ? `<div style="margin-top:7px;font-size:${isMobile ? '12px' : '12.5px'};color:#e2e8f0;line-height:1.5;background:rgba(56,189,248,.12);border-left:3px solid #38bdf8;padding:6px 10px;border-radius:4px">▸ ${esc(msg)}</div>` : `<div style="margin-top:6px;font-size:12px;color:#cbd5e1">点击以下按钮直接执行系统真实操作（或在系统界面中自由点击体验）：</div>`}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:9px">
        ${sc.actions.map((a, i) => `<button onclick="DEMO_TOUR.runAction(${i})" style="flex:1 1 ${isMobile ? '28%' : '200px'};min-width:${isMobile ? '100px' : '200px'};background:${i === 0 ? '#2563eb' : '#1e293b'};color:#ffffff;border:1px solid ${i === 0 ? '#3b82f6' : '#64748b'};border-radius:8px;padding:${isMobile ? '7px 6px' : '8px 12px'};font-size:${isMobile ? '11.5px' : '12.5px'};line-height:1.35;font-weight:700;cursor:pointer;min-height:36px">${esc(a.label)}</button>`).join('')}
      </div>`;
  }

  window.DEMO_TOUR = {
    SCENES: SCENES,
    start(i) {
      curScene = i;
      const sc = SCENES[i];
      App.go(sc.homeView);
      renderDock('场景已就绪：当前为「' + sc.title.split(' · ')[1] + '」对应的真实系统界面。可直接点击下方第 ① 个动作开始演示，也可直接在页面上操作。');
    },
    runAction(idx) {
      if (curScene < 0) return;
      try { if (UI.closeModal) UI.closeModal(); if (UI.closeDrawer) UI.closeDrawer(); } catch (e) {}
      const msg = SCENES[curScene].actions[idx].run();
      renderDock(msg);
      setTimeout(() => { renderDock(msg); }, 450);
    },
    step(d) {
      const next = (curScene + d + SCENES.length) % SCENES.length;
      this.start(next);
    },
    stop() {
      curScene = -1;
      renderDock();
      UI.toast('已退出场景演示导览，您可继续自由操作系统各模块', 'info');
    },
    viewTour() {
      const st = S();
      const openWO = st.maintOrders.filter(w => w.status !== '已完成').length;
      const oee = (st.machines.reduce((a, b) => a + b.oee, 0) / st.machines.length).toFixed(1);
      return `
        <div class="page-head">
          <div><h1 class="page-title">业务场景联机演示</h1><p class="page-desc">以下场景直接驱动平台真实业务模块与数据引擎运行 · 所有排产、报工、追溯、工单与 AI 分析结果实时计算</p></div>
          <div class="page-actions"><button class="btn btn-primary" onclick="App.go('deck')">${Icon('presentation')} 先看汇报 PPT</button></div>
        </div>
        <div class="grid grid-kpi" style="margin-bottom:16px">
          <div class="kpi-card"><div class="kpi-label">当前在手生产订单</div><div class="kpi-val">${st.orders.length}<small>张</small></div><div class="kpi-foot">实时读取 MES/APS 订单池</div></div>
          <div class="kpi-card"><div class="kpi-label">APS 预计准交率</div><div class="kpi-val">${st.scheduleMeta.onTimeRate}<small>%</small></div><div class="kpi-foot">插单重排后指标实时变化</div></div>
          <div class="kpi-card"><div class="kpi-label">未闭环维保工单</div><div class="kpi-val">${openWO}<small>张</small></div><div class="kpi-foot">派单与完工闭环实时同步</div></div>
          <div class="kpi-card"><div class="kpi-label">设备平均综合 OEE</div><div class="kpi-val">${oee}<small>%</small></div><div class="kpi-foot">来自设备物联模型实时均值</div></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:14px">
          ${SCENES.map((sc, i) => `<div class="panel" style="display:flex;flex-direction:column;justify-content:space-between;margin-bottom:0;border-top:4px solid ${i === 0 ? '#1d4ed8' : (i === 1 ? '#2563eb' : (i === 2 ? '#0ea5e9' : (i === 3 ? '#0f766e' : '#7c3aed')))}">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                <span class="status info">${sc.audience}</span>
                <span class="mono text-muted" style="font-size:12px">0${i + 1}</span>
              </div>
              <div class="panel-title" style="font-size:16px;margin-bottom:8px;line-height:1.4">${sc.title.split(' · ')[1]}</div>
              <div style="font-size:12.5px;color:var(--text-secondary);line-height:1.65;margin-bottom:12px">${sc.question}</div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px">
                ${sc.mods.map(m => `<span style="padding:4px 9px;border-radius:5px;background:var(--bg-subtle);border:1px solid var(--border);font-size:11.5px;font-weight:600;color:var(--text-primary)">${m}</span>`).join('')}
              </div>
            </div>
            <div style="display:flex;gap:8px;padding-top:12px;border-top:1px dashed var(--border)">
              <button class="btn btn-primary" style="flex:1" onclick="DEMO_TOUR.start(${i})">▶ 启动此场景演示</button>
              <button class="btn" onclick="App.go('${sc.homeView}')">直接打开</button>
            </div>
          </div>`).join('')}
        </div>`;
    }
  };

  // 监听窗口大小改变时保持导览条位置自适应
  window.addEventListener('resize', function () { if (curScene >= 0) renderDock(); });
})();
