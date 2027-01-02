/* CHQ 工业数智云 · 政企方案汇报（18 页 · 客观架构、平台运行实录与行业机理复现） */
window.DECK_SLIDES = [
  /* 01 封面 */
  {
    title: "CHQ 工业数智云：数据底座、智能体与本地化部署方案",
    render: function (skin) {
      const dark = skin === "dark";
      return `<div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding-bottom:8px">
        <div style="display:inline-flex;align-items:center;gap:10px;align-self:flex-start;padding:7px 18px;border-radius:999px;font-size:14px;font-weight:700;letter-spacing:2px;margin-bottom:28px;${dark ? 'background:rgba(56,189,248,.12);border:1px solid rgba(56,189,248,.45);color:#38bdf8' : 'background:#eff6ff;border:1px solid #bfdbfe;color:#1d4ed8'}">
          CHQ 工业数智云 · CHQ INDUSTRIAL CLOUD
        </div>
        <h1 style="font-size:74px;font-weight:900;line-height:1.15;letter-spacing:1px;margin:0 0 20px;${dark ? 'color:#ffffff' : 'color:#0f172a'}">AI 原生 · 数据筑基 · 智造落地</h1>
        <div style="font-size:27px;font-weight:500;letter-spacing:1px;margin-bottom:42px;${dark ? 'color:#c7d2fe' : 'color:#334155'}">面向制造企业数字化转型的数据底座建模、大模型智能体应用与本地化部署方案</div>
        <div class="grid g3" style="gap:22px;margin-bottom:38px">
          ${[["L0 与存量双路径", "从无底座建模到既有系统叠加 AI", "Excel/CSV 快速建模 ｜ 既有系统接口集成与 AI 增强"], ["OpenAI 兼容接口", "大模型 Function Calling 架构", "兼容百炼千问 / DeepSeek / 企业私有模型，Key 仅存使用者本机"], ["SaaS · 私有化 · 一体机", "三种交付与部署形态", "支持公有云服务、本地私有化部署与软硬一体数智一体机"]].map(([n, t, d]) => `
          <div class="card card-blue" style="padding:24px 26px">
            <div style="font-size:25px;font-weight:800;letter-spacing:0;margin-bottom:10px">${n}</div>
            <div style="font-size:16px;font-weight:700;margin-bottom:8px">${t}</div>
            <div style="font-size:13.5px;opacity:.88;line-height:1.55">${d}</div>
          </div>`).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:20px;font-size:15px;${dark ? 'border-top:1px solid rgba(148,163,184,.25);color:#94a3b8' : 'border-top:1px solid #cbd5e1;color:#475569'}">
          <span>CHQ 工业数智云 ｜ 制造执行 · 智能排产 · 质量追溯 · 知识资产平台</span>
          <span>2027 · 政企数字化解决方案</span>
        </div>
      </div>`;
    }
  },

  /* 02 政策支持范围与平台功能对照 */
  {
    title: "政策支持品类与平台功能对照",
    render: function (skin) {
      const dark = skin === "dark";
      const rows = [
        ["云服务", "云服务 SaaS 模式", "云端多租户架构、订阅式开通、按需扩展"],
        ["轻量级数字化工具 / 低代码开发平台", "数据建模与低代码平台", "导入 Excel/CSV 台账自动生成字段模型、数据台账与录入表单；可视化改字段、配审批流"],
        ["ERP / SCM / 进销存", "ERP 订单与 BOM / 进销存与供应链 SCM", "销售订单、物料 BOM、采购入库、领料出库、库存预警与凭证过账"],
        ["MES / APS / OA", "MES 生产执行 / APS 高级智能排产 / OA 协同审批", "工单派工与移动报工、多策略约束排产甘特、多级审批流转"],
        ["CRM / 设备管理 / 巡检系统", "CRM 客户关系 / 设备管理与巡检系统", "线索与销售漏斗、机台物模型健康评分、移动巡检异常一键转维保工单"],
        ["质检管理 / 数字化一体机", "QMS 质检与追溯 / 数智一体机部署模式", "三坐标公差检测、炉批号正反向追溯、软硬一体预装机柜"],
        ["【鼓励】融合 AI 与大数据", "AI 智能体工坊与资产库", "大模型工具调用（Function Calling）、Library 资产沉淀，内置高炉/港口/煤矿机理智能体实证沙盘"],
        ["【鼓励】重要数据优先本地化", "本地化部署与云服务模块", "支持本地私有化部署与本地模型推理接口，重要生产数据本地存储"]
      ];
      return `<div class="s-head"><div class="kicker">02 · 政策产品对照 POLICY ALIGNMENT</div><h2>数字化支持品类与平台模块逐项对应</h2><p>平台产品形态覆盖云服务、低代码工具、生产管理 SaaS 全系列，并支持 AI 融合与本地化部署</p></div>
      <div class="s-body">
        <div class="card card-deep" style="flex:1;padding:16px 22px;display:flex;flex-direction:column;justify-content:center">
          <table style="width:100%;border-collapse:collapse;font-size:15px">
            <thead><tr style="border-bottom:2px solid ${dark ? '#475569' : '#cbd5e1'}"><th style="text-align:left;padding:10px 8px;width:27%;color:${dark ? '#7dd3fc' : '#1d4ed8'}">支持范围品类</th><th style="text-align:left;padding:10px 8px;width:29%">对应平台模块</th><th style="text-align:left;padding:10px 8px">核心功能构成</th></tr></thead>
            <tbody>${rows.map(r => `<tr style="border-bottom:1px solid ${dark ? 'rgba(148,163,184,.15)' : '#e2e8f0'}"><td style="padding:8.5px 8px;font-weight:700">${r[0]}</td><td style="padding:8.5px 8px;font-weight:600;color:${dark ? '#e0f2fe' : '#1e3a8a'}">${r[1]}</td><td style="padding:8.5px 8px;font-size:13.5px;opacity:.9">${r[2]}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>`;
    }
  },

  /* 03 两条建设路径 */
  {
    title: "双路径建设逻辑：L0 数据建模与存量 +AI",
    render: function (skin) {
      const dark = skin === "dark";
      const box = (t, sub, bg, color) => `<div style="padding:12px 14px;border-radius:8px;background:${bg};color:${color};margin-bottom:10px">
        <div style="font-size:16.5px;font-weight:800;line-height:1.35">${t}</div><div style="font-size:13px;opacity:.86;margin-top:4px">${sub}</div></div>`;
      const arrow = `<div style="text-align:center;font-size:18px;line-height:1;margin-bottom:10px;opacity:.55">▼</div>`;
      return `<div class="s-head"><div class="kicker">03 · 建设逻辑 ARCHITECTURE PATHS</div><h2>依据企业数据基础选择「数据底座建模」或「存量系统叠加 AI」</h2><p>不以统一采购新系统为前提：无基础企业从现有台账快速结构化，有系统企业保留既有账务并打通数据链</p></div>
      <div class="s-body">
        <div class="grid g2" style="flex:1;gap:24px">
          <div class="card card-deep" style="padding:22px 26px;border-top:5px solid #2563eb">
            <div style="font-size:21px;font-weight:800;margin-bottom:4px;color:${dark ? '#7dd3fc' : '#1d4ed8'}">路径 A：数据底座相对薄弱企业（L0 / L1）</div>
            <div style="font-size:13.5px;opacity:.8;margin-bottom:16px">现状特征：生产台账、设备记录、质量数据主要存放在 Excel 或纸质单据中，缺少统一字段口径</div>
            ${box("① 现有 Excel / CSV 台账与业务单据", "保留原有业务习惯，无需推倒重录", dark ? 'rgba(37,99,235,.2)' : '#eff6ff', dark ? '#dbeafe' : '#1e3a8a')}${arrow}
            ${box("② 自动解析列类型并生成数据模型", "识别文本 / 数值 / 日期 / 枚举下拉字段，建立结构化台账", dark ? 'rgba(37,99,235,.2)' : '#eff6ff', dark ? '#dbeafe' : '#1e3a8a')}${arrow}
            ${box("③ 低代码配置录入表单与审批流程", "字段名称可改、节点可加，提交数据实时写回业务台账", dark ? 'rgba(37,99,235,.2)' : '#eff6ff', dark ? '#dbeafe' : '#1e3a8a')}${arrow}
            ${box("④ 在自有数据底座上部署业务智能体", "查询、统计、异常派单与报表生成直接读取结构化数据", dark ? 'rgba(37,99,235,.32)' : '#dbeafe', dark ? '#ffffff' : '#1e3a8a')}
          </div>
          <div class="card card-deep" style="padding:22px 26px;border-top:5px solid #0f766e">
            <div style="font-size:21px;font-weight:800;margin-bottom:4px;color:${dark ? '#5eead4' : '#0f766e'}">路径 B：已建 ERP / 财务等存量系统企业（+AI）</div>
            <div style="font-size:13.5px;opacity:.8;margin-bottom:16px">现状特征：已有 ERP、财务或进销存软件，但系统间数据割裂，缺乏智能分析与自动化执行能力</div>
            ${box("① 保留既有 ERP / 财务主账系统", "不推翻原系统账务，不改变成熟财务核算流程", dark ? 'rgba(15,118,110,.22)' : '#f0fdfa', dark ? '#ccfbf1' : '#115e59')}${arrow}
            ${box("② 标准接口集成与数据链补齐", "API 接口 / 数据库只读视图 / OPC UA 采集对接，统一物料与批次编码", dark ? 'rgba(15,118,110,.22)' : '#f0fdfa', dark ? '#ccfbf1' : '#115e59')}${arrow}
            ${box("③ 叠加智能体工具调用（Tool Calling）", "按需补充排产、质量追溯、设备维保与协同审批应用", dark ? 'rgba(15,118,110,.22)' : '#f0fdfa', dark ? '#ccfbf1' : '#115e59')}${arrow}
            ${box("④ 人机确认后受控执行", "AI 给出方案与依据，关键写单与审批操作由业务责任人确认", dark ? 'rgba(15,118,110,.34)' : '#ccfbf1', dark ? '#ffffff' : '#115e59')}
          </div>
        </div>
      </div>`;
    }
  },

  /* 04 L0 数据底座实操界面 */
  {
    title: "L0 数据底座建模平台运行界面",
    render: function (skin) {
      const dark = skin === "dark";
      return `<div class="s-head"><div class="kicker">04 · 数据底座实操 LIVE CAPTURE</div><h2>Excel / CSV 台账一键转为结构化数据底座与录入系统</h2><p>平台「数据建模与低代码平台」模块实际运行画面（CSV 文件上传或 Excel 直接复制粘贴均可）</p></div>
      <div class="s-body">
        <div style="display:grid;grid-template-columns:69% 29%;gap:2%;flex:1;min-height:0">
          <div class="card card-deep" style="padding:10px;background:#ffffff;display:flex;align-items:center;justify-content:center;overflow:hidden">
            <img src="assets/shot_lowcode_excel.png" style="max-width:100%;max-height:100%;object-fit:contain;display:block;border-radius:4px" alt="Excel台账导入生成数据底座平台界面">
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;min-height:0">
            ${[
              ["自动识别字段类型", "按列数据特征自动判别文本、数值、日期与枚举下拉类型；示例台账生成 7 个字段。"],
              ["历史数据真实导入", "示例 5 行设备台账（CNC-101 至 ASM-401）全部写入数据底座台账，生成 IMP-0001 至 IMP-0005 记录。"],
              ["零代码二次修改", "字段名称可直接改字，支持增删字段、勾选必填项、添加多级审批节点。"],
              ["数据结构可导出", "内置 JSON 数据结构查看器，建模结果可直接对接后续业务与智能体调用。"]
            ].map(([t, d], i) => `<div class="card ${i === 0 ? 'card-blue' : 'card-deep'}" style="padding:14px 16px;flex:1">
              <div style="font-size:16px;font-weight:800;margin-bottom:6px">${t}</div>
              <div style="font-size:13px;line-height:1.6;opacity:.9">${d}</div>
            </div>`).join('')}
          </div>
        </div>
      </div>`;
    }
  },

  /* 05 大模型 Function Calling 机制与工具清单 */
  {
    title: "大模型 Function Calling 工具调用架构",
    render: function (skin) {
      const dark = skin === "dark";
      const steps = [
        ["业务指令输入", "厂长或业务人员用自然语言下达任务"],
        ["大模型推理决策", "调用百炼 / DeepSeek 等兼容接口，自主判断所需工具"],
        ["工具函数执行", "在本地业务引擎执行查询、排产或派单函数"],
        ["结果回传与总结", "工具 JSON 结果回传模型，生成基于事实的结论"]
      ];
      const tools = [
        ["query_factory_snapshot", "无（读取当前实时状态）", "只读：机台健康度/温度/负载、在产订单、准交率、未完结工单"],
        ["run_aps_schedule", "strategy: edd / changeover / balance", "写操作：调用 APS 排产引擎真实重算机台甘特并返回准交率对比"],
        ["create_maintenance_workorder", "machine_id, fault_desc", "写操作：真实生成维保工单（内置防重复建单保护）"],
        ["query_quality_trace", "keyword（批次或型号）", "只读：检索炉批追溯、加工机台与三坐标实测明细"],
        ["search_safety_kb", "query（作业或工艺关键词）", "只读：检索内置安全规程参考切片并返回条目编号供引用"]
      ];
      return `<div class="s-head"><div class="kicker">05 · 模型调用机制 LLM TOOL CALLING</div><h2>基于 OpenAI 兼容协议的大模型工具调用（Function Calling）</h2><p>模型不脱离业务凭空作答，通过标准工具接口读写真实业务数据；支持百炼千问、DeepSeek 或企业私有化模型</p></div>
      <div class="s-body" style="gap:14px">
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">
          ${steps.map(([t, d], i) => `<div class="card ${i % 2 === 0 ? 'card-blue' : 'card-teal'}" style="padding:13px 16px">
            <div style="font-size:11.5px;font-weight:700;opacity:.85">STEP ${i + 1}</div>
            <div style="font-size:17px;font-weight:800;margin:4px 0">${t}</div>
            <div style="font-size:12.5px;line-height:1.45;opacity:.9">${d}</div>
          </div>`).join('')}
        </div>
        <div class="card card-deep" style="flex:1;padding:12px 20px">
          <table style="width:100%;border-collapse:collapse;font-size:14px">
            <thead><tr style="border-bottom:2px solid ${dark ? '#475569' : '#cbd5e1'}"><th style="text-align:left;padding:8px;width:27%">工具函数名</th><th style="text-align:left;padding:8px;width:27%">输入参数</th><th style="text-align:left;padding:8px">业务系统真实动作</th></tr></thead>
            <tbody>${tools.map(r => `<tr style="border-bottom:1px solid ${dark ? 'rgba(148,163,184,.14)' : '#e2e8f0'}"><td style="padding:7px 8px;font-family:var(--mono);font-weight:700;font-size:12.5px;color:${dark ? '#7dd3fc' : '#1d4ed8'}">${r[0]}</td><td style="padding:7px 8px;font-size:12.5px">${r[1]}</td><td style="padding:7px 8px;font-size:13px">${r[2]}</td></tr>`).join('')}</tbody>
          </table>
        </div>
        <div class="p-matrix-box" style="padding:10px 16px;font-size:13px">安全机制：API Key 仅保存在使用者本机浏览器 localStorage，不写入网页源码；模型调用失败时明确报错并停止，不以伪造文本冒充模型输出。</div>
      </div>`;
    }
  },

  /* 06 智能体运行实录截图 */
  {
    title: "智能体调用工具联动业务系统运行实录",
    render: function (skin) {
      return `<div class="s-head"><div class="kicker">06 · 智能体运行实录 LIVE EXECUTION</div><h2>指令下发后真实生成维保工单并重排产线甘特</h2><p>平台「AI 智能体工坊与资产库」执行画面：右侧实时状态与系统菜单维保角标同步更新</p></div>
      <div class="s-body">
        <div style="display:grid;grid-template-columns:73% 25%;gap:2%;flex:1;min-height:0">
          <div class="card card-deep" style="padding:10px;background:#ffffff;display:flex;align-items:center;justify-content:center;overflow:hidden">
            <img src="assets/shot_agent_tools.png" style="max-width:100%;max-height:100%;object-fit:contain;display:block;border-radius:4px" alt="智能体工具调用联动维保工单与排产">
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;min-height:0">
            ${[
              ["真实写入业务引擎", "本轮通过 create_maintenance_workorder 工具新建工单 WO-M-20270101-12（机台 CNC-03），右侧未完结工单由 2 张变为 3 张。"],
              ["真实触发 APS 重排", "调用 run_aps_schedule（balance 负载均衡策略）改写系统排产策略，跳转「APS 高级智能排产」可直接核对甘特变化。"],
              ["引擎类型透明标注", "本图为未配置外部 Key 时的本地确定性工作流实录，页面明确标注「非 LLM 推理」；填入百炼或 DeepSeek Key 后即由真实大模型决策工具并显示 Token 用量与 Request ID。"]
            ].map(([t, d], i) => `<div class="card ${i === 0 ? 'card-blue' : 'card-deep'}" style="padding:14px 16px;flex:1">
              <div style="font-size:15.5px;font-weight:800;margin-bottom:7px">${t}</div>
              <div style="font-size:12.8px;line-height:1.62;opacity:.9">${d}</div>
            </div>`).join('')}
          </div>
        </div>
      </div>`;
    }
  },


  /* 07 工业机理实证总口径与钢铁高炉三维平行世界寻优 */
  {
    title: "钢铁高炉：机理寻优与三维平行对照世界",
    render: function (skin) {
      const dark = skin === "dark";
      const kpis = [
        ["4.88 元/吨铁", "吨铁净燃料成本节约（模型实时算出）"],
        ["366.58 → 363.94", "干焦比 kg/t（↓2.64 kg/t）"],
        ["4,880 万元/年", "1,000 万吨/年产能口径测算（单座 278 万吨高炉约 1,357 万元/年）"],
        ["57 次 / 0.2 ms", "约束微调窗口正演评估次数与耗时"]
      ];
      return `<div class="s-head"><div class="kicker">07 · 工业机理实证 STEEL BLAST FURNACE</div><h2>钢铁高炉机理寻优：吨铁节约能耗账本与平行世界对照</h2><p>复现公开报道「高炉智能体盯准炉温配比每吨钢省约 5 元能耗」的最小闭环机理逻辑（机理代理模型测算，非特定钢企 DCS 实测）</p></div>
      <div class="s-body" style="gap:12px">
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">
          ${kpis.map(([v, l], i) => `<div class="card ${i === 0 ? 'card-blue' : 'card-deep'}" style="padding:10px 16px"><div style="font-size:24px;font-weight:900;color:${i === 0 ? '' : (dark ? '#5eead4' : '#0f766e')}">${v}</div><div style="font-size:12px;opacity:.88;margin-top:3px">${l}</div></div>`).join('')}
        </div>
        <div style="display:grid;grid-template-columns:59% 39%;gap:2%;flex:1;min-height:0">
          <div class="card card-deep" style="padding:8px;background:#ffffff;display:flex;align-items:center;justify-content:center;overflow:hidden">
            <img src="assets/ppt_bf_twin_panel.png" style="max-width:100%;max-height:100%;object-fit:contain" alt="高炉三维平行对照世界运行面板">
          </div>
          <div class="card card-deep" style="padding:8px;background:#ffffff;display:flex;align-items:center;justify-content:center;overflow:hidden">
            <img src="assets/ppt_bf_opt_console.png" style="max-width:100%;max-height:100%;object-fit:contain" alt="高炉寻优控制台运行面板">
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;font-size:12px;line-height:1.5;color:${dark ? '#cbd5e1' : '#475569'}">
          <span>核算公式：吨铁综合燃料成本 = 干焦比×焦价(1850 元/t) + 喷煤比×煤价(1120 元/t) + 富氧制备成本(6.5 元/(t铁·%))；年收益 = 单吨节约 × 铁水年产量，全部由模型实时相乘。原文公开引用口径：「每吨钢省五块钱能耗，千万吨钢厂一年多五千万元纯利」（外部案例引用，非本平台既有客户业绩）。</span>
          <a href="../index.html#/bfagent" target="_top" style="flex-shrink:0;text-decoration:none;font-weight:700;font-size:13px;padding:8px 14px;border-radius:6px;background:#1d4ed8;color:#fff">打开高炉沙盘 →</a>
        </div>
      </div>`;
    }
  },

  /* 08 工业智能体动作边界与老师傅手艺复刻 */
  {
    title: "高炉安全联锁与老师傅规则复刻",
    render: function (skin) {
      const dark = skin === "dark";
      return `<div class="s-head"><div class="kicker">08 · 权限边界与经验复用 SAFETY & KNOW-HOW</div><h2>幻觉指令写路径硬拦截 ｜ 二十年老师傅手艺规则化迁移</h2><p>约束硬编码在写路径而非提示词：调参提案必须经工长审核签字并过全部安全联锁，绝不越权直接接管控制</p></div>
      <div class="s-body" style="gap:12px">
        <div style="display:grid;grid-template-columns:32% 66%;gap:2%;flex:1;min-height:0">
          <div class="card card-deep" style="padding:8px;background:#ffffff;display:flex;align-items:center;justify-content:center;overflow:hidden">
            <img src="assets/ppt_bf_interlock_panel.png" style="max-width:100%;max-height:100%;object-fit:contain" alt="外部LLM幻觉指令被6条硬联锁拦截实测">
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;min-height:0">
            <div class="card card-deep" style="padding:8px;background:#ffffff;display:flex;align-items:center;justify-content:center;overflow:hidden;flex:1;min-height:0">
              <img src="assets/ppt_bf_rules_panel.png" style="max-width:100%;max-height:100%;object-fit:contain" alt="老师傅经验规则库与中小高炉诊断面板">
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <div class="card card-blue" style="padding:10px 14px">
                <div style="font-size:14.5px;font-weight:800;margin-bottom:4px">实测：6 条硬联锁拦截大模型幻觉</div>
                <div style="font-size:12px;line-height:1.55;opacity:.92">注入「风温 +80℃、富氧 +6%、煤比 -25kg/t」危险提案，风温步长/上限、富氧步长/上限、煤比步长、布料倾角 6 条联锁同时触发，写入参数 0 项。</div>
              </div>
              <div class="card card-deep" style="padding:10px 14px">
                <div style="font-size:14.5px;font-weight:800;margin-bottom:4px">手艺复刻：经验转为 IF-THEN 规则库</div>
                <div style="font-size:12px;line-height:1.55;opacity:.9">现场录入铁水温度、含硅、煤气利用率阈值与调参动作，立即用于中小高炉炉温向凉诊断，共享同一套工长审批与硬联锁安全通道。</div>
              </div>
            </div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;font-size:12px;color:${dark ? '#94a3b8' : '#475569'}">
          <span>公开行业参照（公开资料整理引用口径，具体数据以各企业官方披露为准）：宝钢 AI 智慧高炉吨铁燃料 -2 kg（单座年降本超千万）；永钢高炉专家智能体异常响应 +83%、交接班 30→5 min；鞍钢上线 53 个工业智能体。</span>
          <a href="../index.html#/bfagent" target="_top" style="flex-shrink:0;text-decoration:none;font-weight:700;font-size:13px;padding:8px 14px;border-radius:6px;background:#1d4ed8;color:#fff">实测规则与联锁 →</a>
        </div>
      </div>`;
    }
  },

  /* 09 港口泊位智能调度实证 */
  {
    title: "港口泊位调度与大风扰动重排",
    render: function (skin) {
      const dark = skin === "dark";
      const kpis = [
        ["38.33 → 35.37 h", "常态平均在港时间：本沙盘实例降幅 7.71%（公开参考口径 7%）"],
        ["40.33 → 37.02 h", "注入 T+8~10h 大风封港后：在港时间仍降 8.22%"],
        ["2.2 ms", "约束排班单次重算耗时（EDF/SJF 初排 + 2500 次局部搜索）"],
        ["2,868.7 万元/年", "300 万标箱码头年增收模型拆解测算（公开引用 2,900 万）"]
      ];
      return `<div class="s-head"><div class="kicker">09 · 复杂约束调度 PORT SCHEDULING</div><h2>港口智能调度：泊位求解、大风封港重排与年增收账本</h2><p>复现公开报道天津港「排班 24h 缩至 10min、货轮在港省 7%、300 万标箱码头年增收 2900 万」最小机理闭环（外部案例引用，非本平台业绩）</p></div>
      <div class="s-body" style="gap:12px">
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">
          ${kpis.map(([v, l], i) => `<div class="card ${i === 1 ? 'card-blue' : 'card-deep'}" style="padding:10px 16px"><div style="font-size:22px;font-weight:900">${v}</div><div style="font-size:11.8px;opacity:.88;margin-top:4px;line-height:1.45">${l}</div></div>`).join('')}
        </div>
        <div style="display:grid;grid-template-columns:52% 46%;gap:2%;flex:1;min-height:0">
          <div class="card card-deep" style="padding:8px;background:#ffffff;display:flex;align-items:center;justify-content:center;overflow:hidden">
            <img src="assets/ppt_port_3d_panel.png" style="max-width:100%;max-height:100%;object-fit:contain" alt="三维集装箱码头大风封港运行面板">
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;min-height:0">
            <div class="card card-deep" style="padding:6px;background:#ffffff;display:flex;align-items:center;justify-content:center;overflow:hidden;flex:1;min-height:0">
              <img src="assets/ppt_port_gantt_panel.png" style="max-width:100%;max-height:100%;object-fit:contain" alt="智能方案与人工先到先排甘特图对照">
            </div>
            <div class="card card-deep" style="padding:9px 14px;font-size:12px;line-height:1.6;color:${dark ? '#e2e8f0' : '#1e293b'}">
              <b>「2900 万增收」账本拆解（可调参数实时重算）：</b>① 泊位释放转新增吞吐：新增 2.82 万 TEU × 560 元/TEU ≈ <b>1,580.5 万</b>；② 船期准点与滞期改善：年挂靠 1,667 艘次 × 单船省 2.38h 折算 <b>964.9 万</b>；③ 大风压港恢复与编制效率提升：<b>323.3 万</b>。三项合计 2,868.7 万，与公开引用口径互证。
            </div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;font-size:12px;color:${dark ? '#94a3b8' : '#475569'}">
          <span>原文引用口径：天津港年吞吐两千万标箱码头，调度计划由人工 24h 缩至 AI 求解 10 min、在港时间省 7%。本沙盘为 12 船 × 3 泊位实例模型，非天津港生产排班系统。</span>
          <a href="../index.html#/portagent" target="_top" style="flex-shrink:0;text-decoration:none;font-weight:700;font-size:13px;padding:8px 14px;border-radius:6px;background:#1d4ed8;color:#fff">打开港口沙盘 →</a>
        </div>
      </div>`;
    }
  },

  /* 10 煤矿视觉样本与洗煤寻优实证 */
  {
    title: "煤矿视觉样本筛选与选煤寻优",
    render: function (skin) {
      const dark = skin === "dark";
      const kpis = [
        ["85.0%", "人工标注量减少比例（200 张中 AI 自动放行 170 张，只需人工复核 30 张）"],
        ["97.06%", "高置信自动入池子集准确率（置信度阈值 τ=0.90，高于 95% 口径）"],
        ["88.5%", "不做分层全量直判基线准确率（证明「只放行有把握的」机制价值）"],
        ["+2.64 个百分点", "洗煤精煤产率提升：64.00% → 66.64%（精煤灰分 ≤10.5% 约束下）"]
      ];
      return `<div class="s-head"><div class="kicker">10 · 视觉分层与工艺寻优 COAL VISION & WASHING</div><h2>煤矿与选煤实证：「省 85% 标注」与「准确率 >95%」同时成立</h2><p>复现公开报道山东能源集团「视觉识别准确率超 95%、缺陷样本筛选省 85% 人工标注量」机制（外部案例引用，非本平台业绩）</p></div>
      <div class="s-body" style="gap:12px">
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">
          ${kpis.map(([v, l], i) => `<div class="card ${i === 0 ? 'card-blue' : 'card-deep'}" style="padding:10px 16px"><div style="font-size:23px;font-weight:900">${v}</div><div style="font-size:11.8px;opacity:.88;margin-top:4px;line-height:1.45">${l}</div></div>`).join('')}
        </div>
        <div style="display:grid;grid-template-columns:53% 45%;gap:2%;flex:1;min-height:0">
          <div class="card card-deep" style="padding:8px;background:#ffffff;display:flex;flex-direction:column;justify-content:center;gap:8px;overflow:hidden">
            <img src="assets/ppt_mine_queue_strip.png" style="max-width:100%;max-height:100%;object-fit:contain;display:block" alt="井下视觉低置信待复核样本队列">
            <div style="font-size:12px;line-height:1.5;color:${dark ? '#cbd5e1' : '#475569'};padding:0 4px"><b>机制原理：</b>模型对每张图输出类别与置信度。把置信度 ≥0.90 的确定样本直接自动入池，把粉尘遮挡导致「拿不准」的 15% 模糊图挑给人工看图点选——因此系统入池标签准确率（>95%）与人工工作量下降（85%）来自同一套分层逻辑，并不矛盾。</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;min-height:0">
            <div class="card card-deep" style="padding:6px;background:#ffffff;display:flex;align-items:center;justify-content:center;overflow:hidden;flex:1;min-height:0">
              <img src="assets/ppt_wash_model_panel.png" style="max-width:100%;max-height:100%;object-fit:contain" alt="重介洗煤双轴曲线与物料平衡模型">
            </div>
            <div class="card card-deep" style="padding:8px 14px;font-size:12px;line-height:1.55;color:${dark ? '#cbd5e1' : '#334155'}">
              <b>选煤预测模型约束寻优：</b>以重介分选密度 δ 为决策变量，在商品精煤灰分 ≤10.5% 约束下搜索最大精煤产率，物料平衡守恒（尾煤灰分由平衡推导）。按年入洗原煤 240 万吨测算，较 δ=1.45 基准精煤产率提升 2.64 个百分点，年多产精煤约 6.3 万吨（收益取决于当地精煤价差）。
            </div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;font-size:12px;color:${dark ? '#94a3b8' : '#475569'}">
          <span>口径说明：样本缩略图为按视觉特征参数在浏览器 Canvas 实时绘制的粉尘干扰模拟监控画面，分类器与复核指标在本机实时计算；非特定煤矿生产监控系统实测回放。</span>
          <a href="../index.html#/mineralagent" target="_top" style="flex-shrink:0;text-decoration:none;font-weight:700;font-size:13px;padding:8px 14px;border-radius:6px;background:#1d4ed8;color:#fff">打开煤矿沙盘 →</a>
        </div>
      </div>`;
    }
  },

  /* 11 资产沉淀与分级复用 */
  {
    title: "企业知识资产沉淀与分级复用机制",
    render: function (skin) {
      const dark = skin === "dark";
      const flow = [
        ["1. 项目调优", "项目现场打磨可用的提示词与工具链"],
        ["2. 收编入库", "提交为 Library 资产卡片（含版本号）"],
        ["3. 分级授权", "私有草稿 → 发布标准库；核心模板黑盒封装"],
        ["4. 复用提速", "一键调用模板跑新业务数据，复用次数累加"]
      ];
      return `<div class="s-head"><div class="kicker">11 · 知识资产沉淀 KNOWLEDGE REUSE</div><h2>Library 资产库：将个人项目经验转化为企业可复用数字资产</h2><p>每个沉淀资产绑定标准提示词模板、工具调用链与输入说明，支持分级授权与复用效果统计</p></div>
      <div class="s-body" style="gap:12px">
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">
          ${flow.map(([t, d]) => `<div class="card card-blue" style="padding:10px 14px"><div style="font-size:15.5px;font-weight:800;margin-bottom:4px">${t}</div><div style="font-size:12.5px;opacity:.9">${d}</div></div>`).join('')}
        </div>
        <div style="display:grid;grid-template-columns:63% 35%;gap:2%;flex:1;min-height:0">
          <div class="card card-deep" style="padding:8px;background:#ffffff;display:flex;align-items:center;justify-content:center;overflow:hidden">
            <img src="assets/shot_asset_lib.png" style="max-width:100%;max-height:100%;object-fit:contain;display:block;border-radius:4px" alt="Library资产沉淀与黑盒复用库界面">
          </div>
          <div class="card card-deep" style="padding:16px 18px;display:flex;flex-direction:column;justify-content:space-between">
            <div>
              <div style="font-size:17px;font-weight:800;margin-bottom:10px;color:${dark ? '#7dd3fc' : '#1d4ed8'}">平台资产治理规则</div>
              ${[
                "私有草稿仅创建者可见，收编发布后进入企业标准库供团队调用。",
                "核心提示词采用封装保护：调用方输入业务参数即可运行，但无法查看底层 Prompt 原文。",
                "每次资产运行均真实记录复用次数、运行引擎类型、耗时与估算节省工时，形成复用流水台账。"
              ].map(x => `<div style="font-size:13.5px;line-height:1.65;margin-bottom:10px">▸ ${x}</div>`).join('')}
            </div>
            <div style="padding:10px 12px;border-radius:6px;background:${dark ? 'rgba(37,99,235,.25)' : '#eff6ff'};font-size:13px;line-height:1.55;color:${dark ? '#dbeafe' : '#1e3a8a'};font-weight:600">效果核算口径：按「（人工基准耗时 − 复用耗时）× 实际调用次数」累计估算节省工时，数据随每次调用实时更新。</div>
          </div>
        </div>
      </div>`;
    }
  },

  /* 12 FDE / FDU 现场交付组织模型 */
  {
    title: "FDE / FDU 现场交付分工与能力矩阵",
    render: function (skin) {
      const dark = skin === "dark";
      const rows = [
        ["业务接口岗", "梳理工艺痛点与业务名词，确认指标口径与人机权责", "会议纪要归纳、痛点聚类、需求文档初稿", "《业务名词词典》《场景优先级清单》"],
        ["方案设计岗", "设计数据模型、页面原型、集成蓝图与验收指标", "字段 Schema 生成、原型辅助绘制", "《主数据模型》《数据权限策略》"],
        ["AI 研发岗", "编写数据处理脚本、配置智能体工具与接口集成", "工具函数代码生成、单元测试与联调排错", "《可运行智能体与低代码工作台》"],
        ["质量守门岗", "边界异常测试、数据脱敏核查、UAT 验收组织", "批量异常用例生成、敏感信息扫描标红", "《边界测试报告》《脱敏审计单》"]
      ];
      return `<div class="s-head"><div class="kicker">12 · 交付组织模型 FDE & FDU</div><h2>FDE 前沿部署工程师与 FDU 前沿部署作战单元协同模式</h2><p>FDU 由 4 个专精岗位组成最小自洽团队，硅基智能体承担信息处理与重复性工作，碳基人员负责现场判断与交付责任</p></div>
      <div class="s-body" style="gap:14px">
        <div class="card card-deep" style="padding:14px 20px">
          <table style="width:100%;border-collapse:collapse;font-size:14px">
            <thead><tr style="border-bottom:2px solid ${dark ? '#475569' : '#cbd5e1'}"><th style="text-align:left;padding:9px 8px;width:15%;color:${dark ? '#7dd3fc' : '#1d4ed8'}">专精岗位</th><th style="text-align:left;padding:9px 8px;width:31%">碳基工程师职责</th><th style="text-align:left;padding:9px 8px;width:27%">硅基智能体协同</th><th style="text-align:left;padding:9px 8px">标准阶段交付物</th></tr></thead>
            <tbody>${rows.map(r => `<tr style="border-bottom:1px solid ${dark ? 'rgba(148,163,184,.15)' : '#e2e8f0'}"><td style="padding:10px 8px;font-weight:800">${r[0]}</td><td style="padding:10px 8px;font-size:13px">${r[1]}</td><td style="padding:10px 8px;font-size:13px;opacity:.88">${r[2]}</td><td style="padding:10px 8px;font-size:12.5px;font-weight:600;color:${dark ? '#e0f2fe' : '#1e3a8a'}">${r[3]}</td></tr>`).join('')}</tbody>
          </table>
        </div>
        <div class="grid g3" style="gap:14px">
          ${[["现场五阶段流水线", "现场诊断 → 数据底座建模 → 智能体与应用搭建 → POC 联机验证 → 验收与资产入库，每个交叉节点在平台「FDE/FDU 矩阵」中可点击查看职责与工具。"], ["岗位能力可度量", "平台内置岗位能力认证台账（业务梳理、数据建模、智能体配置、脱敏测试、POC 汇报 5 项指标），实时计算可独立上岗席位比例。"], ["交付成果持续归集", "项目中调试成熟的智能体与脚本统一收编进入 Library，后续同类企业项目直接复用既有资产模板，缩短现场开发周期。"]].map(([t, d], i) => `<div class="card ${i === 1 ? 'card-teal' : 'card-blue'}" style="padding:14px 18px">
            <div style="font-size:15.5px;font-weight:800;margin-bottom:6px">${t}</div>
            <div style="font-size:12.5px;line-height:1.6;opacity:.92">${d}</div>
          </div>`).join('')}
        </div>
      </div>`;
    }
  },

  /* 13 企业—平台—人 共创与资产沉淀体系 */
  {
    title: "企业—平台—人：共创与资产沉淀体系",
    render: function (skin) {
      const dark = skin === "dark";
      const pillars = [
        ["人 · 协同团队与骨干成长", ["4 专精岗与客户业务骨干三方结对", "L1 会用 → L2 会配 → L3 会收编认证", "标准交付物在线可查可核"], "#1d4ed8"],
        ["企业 · 本厂资产与经验沉淀", ["本厂 Library 黑盒封装与收编发布", "老师傅 IF-THEN 规则库现场可录入", "业务名词与口径词典本地持久化"], "#0d9488"],
        ["平台 · 模板货架与复用引擎", ["预置智能体模板与机理沙盘货架", "一键复用生成新场景草稿并试跑", "与底层生产/质量/工单引擎数据互通"], "#7c3aed"]
      ];
      return `<div class="s-head"><div class="kicker">13 · 企业平台人协同体系 ASSET & TEAM ECOSYSTEM</div><h2>交付一套系统，留下一套会生长的本厂数字资产库</h2><p>人负责现场判断与协同，平台承载工具链与模板货架，企业沉淀自己的规则与资产；每次交付同步培养客户自主运营能力</p></div>
      <div class="s-body" style="gap:10px">
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">
          ${pillars.map(([t, list, c]) => `<div class="card card-deep" style="padding:10px 14px;border-top:4px solid ${c}">
            <div style="font-size:15px;font-weight:800;margin-bottom:5px;color:${dark ? '#7dd3fc' : c}">${t}</div>
            ${list.map(x => `<div style="font-size:12px;line-height:1.55;opacity:.92">▸ ${x}</div>`).join('')}
          </div>`).join('')}
        </div>
        <div style="display:grid;grid-template-columns:62% 36%;gap:2%;flex:1;min-height:0">
          <div class="card card-deep" style="padding:6px;background:#ffffff;display:flex;align-items:center;justify-content:center;overflow:hidden">
            <img src="assets/ppt_cocreate_space.png" style="max-width:100%;max-height:100%;object-fit:contain;display:block;border-radius:4px" alt="共创团队与资产中心团队空间运行界面">
          </div>
          <div class="card card-deep" style="padding:13px 15px;display:flex;flex-direction:column;justify-content:space-between">
            <div>
              <div style="font-size:15.5px;font-weight:800;margin-bottom:7px;color:${dark ? '#7dd3fc' : '#1d4ed8'}">每次项目交付固定留下「三个一」</div>
              ${[
                "一套本厂工艺规则库：老师傅经验转为可执行 IF-THEN 规则。",
                "一套本厂资产库：共创模板经草稿试跑后收编发布全员复用。",
                "一批认证骨干：客户人员按 L1–L3 标准考核晋级、能独立带教。"
              ].map(x => `<div style="font-size:12px;line-height:1.5;margin-bottom:6px">✔ ${x}</div>`).join('')}
              <div style="padding:7px 9px;border-radius:6px;background:${dark ? 'rgba(37,99,235,.25)' : '#eff6ff'};font-size:11.5px;line-height:1.5;color:${dark ? '#dbeafe' : '#1e3a8a'};font-weight:600">核心提示词黑盒封装保护 IP · 规则数据本地归属 · 硬联锁与人工审批兜底</div>
            </div>
            <a href="../index.html#/cocreate" target="_top" style="margin-top:8px;display:block;text-align:center;text-decoration:none;font-weight:700;font-size:13px;padding:8px 12px;border-radius:6px;background:#1d4ed8;color:#ffffff">打开共创团队与资产中心 →</a>
          </div>
        </div>
      </div>`;
    }
  },

  /* 14 一键复用闭环运行实录 */
  {
    title: "一键复用闭环运行实录",
    render: function (skin) {
      const dark = skin === "dark";
      const kpis = [
        ["4 → 5 项", "企业标准库已发布资产", "本厂共创收编 +1 项"],
        ["12 → 14 次", "全库累计复用调用次数", "黑盒保护资产同步受控"],
        ["32.6 → 38.5 h", "估算累计节省人工工时", "按实际复用公式自动核算"]
      ];
      return `<div class="s-head"><div class="kicker">14 · 跨场景复用运行实录 REUSE IN ACTION</div><h2>一键复用实录：成熟模板转化为新产线本厂标准资产</h2><p>以「壳体批次追溯模板」复用至「新产线炉批质量追溯与公差复核」为例，现场完成建草稿、业务数据试跑与收编发布</p></div>
      <div class="s-body" style="gap:10px">
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px">
          ${[
            ["1. 选源模板与目标场景", "从已发布标准库选源，指定新场景"],
            ["2. 映射口径与审批边界", "带入批次谱系与质检复核权责"],
            ["3. 草稿入库并黑盒试跑", "调工具真实检索质量追溯台账"],
            ["4. 验证通过收编发布", "进入标准库全员可复用、工时入账"]
          ].map(([t, d]) => `<div class="card card-blue" style="padding:8px 12px"><div style="font-size:13.5px;font-weight:800">${t}</div><div style="font-size:11.5px;opacity:.88;margin-top:2px">${d}</div></div>`).join('')}
        </div>
        <div style="display:grid;grid-template-columns:64% 34%;gap:2%;flex:1;min-height:0">
          <div class="card card-deep" style="padding:6px;background:#ffffff;display:flex;align-items:center;justify-content:center;overflow:hidden">
            <img src="assets/ppt_cocreate_reuse.png" style="max-width:100%;max-height:100%;object-fit:contain;display:block;border-radius:4px" alt="一键复用生成新场景资产草稿试跑与收编实录">
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;min-height:0">
            <div style="display:grid;grid-template-columns:1fr;gap:6px">
              ${kpis.map(([v, l, s]) => `<div class="card card-deep" style="padding:7px 12px"><div style="font-size:18px;font-weight:900;color:${dark ? '#38bdf8' : '#1d4ed8'}">${v} <span style="font-size:11.5px;font-weight:600;opacity:.85">${l}</span></div><div style="font-size:11px;opacity:.78">${s}</div></div>`).join('')}
            </div>
            <div class="p-matrix-box" style="padding:10px 12px;font-size:12px;line-height:1.65"><div>试跑当场检出：查 <b>261226</b> 命中 3 条，识别出 <b>HY45-261226-C019 超差 NG</b>（孔径 φ12.08mm 超上限 φ12.03mm），已挂待评审。</div></div>
            <a href="../index.html#/cocreate" target="_top" style="display:block;text-align:center;text-decoration:none;font-weight:700;font-size:13px;padding:8px 12px;border-radius:6px;background:#1d4ed8;color:#ffffff">现场演示一键复用 →</a>
          </div>
        </div>
      </div>`;
    }
  },

  /* 15 业务价值链 SaaS 与三维数字孪生 */
  {
    title: "企业业务价值链 SaaS 与三维数字孪生联动",
    render: function (skin) {
      return `<div class="s-head"><div class="kicker">15 · 业务系统矩阵 CORE APPLICATIONS</div><h2>覆盖研产供销服全链路的标准化 SaaS 与三维车间孪生</h2><p>标准模块开箱可用，支持按企业实际成熟度裁剪组合，并通过统一数据引擎保持跨模块状态一致</p></div>
      <div class="s-body" style="gap:12px">
        <div style="display:flex;flex-wrap:wrap;gap:8px">
          ${["CRM 客户关系", "ERP 订单与 BOM", "SCM 进销存", "APS 智能排产", "MES 生产执行", "QMS 质检追溯", "设备管理与巡检", "OA 协同审批"].map(x => `<span class="tag-pill" style="font-size:13px;padding:6px 12px">${x}</span>`).join('')}
        </div>
        <div style="display:grid;grid-template-columns:58% 40%;gap:2%;flex:1;min-height:0">
          <div class="card card-deep" style="padding:10px;display:flex;flex-direction:column;overflow:hidden">
            <div style="flex:1;min-height:0;border-radius:6px;overflow:hidden;background:#0b1324">
              <img src="assets/shot_twin_clean.png" style="width:100%;height:100%;object-fit:cover;display:block" alt="三维数字孪生车间">
            </div>
            <div style="margin-top:8px;font-size:13.5px;font-weight:700">三维数字孪生车间：园区—车间—产线—机台层级穿透与实时状态映射</div>
          </div>
          <div style="display:grid;grid-template-rows:1fr 1fr;gap:10px;min-height:0">
            <div class="card card-deep" style="padding:10px;display:flex;flex-direction:column;overflow:hidden">
              <div style="flex:1;min-height:0;border-radius:5px;overflow:hidden;background:#f8fafc"><img src="assets/shot_workbench.png" style="width:100%;height:100%;object-fit:cover;object-position:top left;display:block" alt="统一运营工作台"></div>
              <div style="font-size:13px;font-weight:700;margin-top:6px">统一运营工作台：订单进度、安灯异常与机台健康总览</div>
            </div>
            <div class="card card-deep" style="padding:10px;display:flex;flex-direction:column;overflow:hidden">
              <div style="flex:1;min-height:0;border-radius:5px;overflow:hidden;background:#f8fafc"><img src="assets/shot_schedule.png" style="width:100%;height:100%;object-fit:cover;object-position:top left;display:block" alt="APS智能排产"></div>
              <div style="font-size:13px;font-weight:700;margin-top:6px">APS 智能排产：交期优先 / 换型最小 / 负载均衡策略实时重算</div>
            </div>
          </div>
        </div>
      </div>`;
    }
  },

  /* 14 本地化部署与数据安全 */
  {
    title: "本地化部署、云服务与数智一体机安全方案",
    render: function (skin) {
      const dark = skin === "dark";
      const cols = [
        ["云服务 SaaS 模式", "公有云 / 园区云平台", "多租户云端数据库隔离", "通过 HTTPS 调用百炼 / DeepSeek 或企业指定模型接口；重要数据可按策略本地留存", "适合中小企业快速开通轻量级数字化工具"],
        ["本地私有化部署", "企业自有服务器 / 内网机房", "全部业务数据本地存储，支持物理断外网运行", "支持对接企业内网本地大模型服务（OpenAI 兼容协议）或受控专线调用外部模型", "适合工艺配方、客户订单等敏感数据较高的规上企业"],
        ["软硬一体数智一体机", "预装机架式/塔式整机现场交付", "内置本地存储与备份盘，开箱即接入内网", "集成数据采集网关与模型推理适配层，现场插电接入产线即可使用", "适合希望减少 IT 运维投入、快速落地的工厂"]
      ];
      return `<div class="s-head"><div class="kicker">16 · 本地化与安全 DEPLOYMENT & SECURITY</div><h2>三种部署形态支持「重要数据优先本地化存储」</h2><p>在「本地化部署与云服务」模块中可切换拓扑图并勾选敏感数据类别，实时验证本地化部署推荐逻辑</p></div>
      <div class="s-body">
        <div class="grid g3" style="flex:1;gap:18px">
          ${cols.map(([t, loc, data, model, suit], i) => `<div class="card ${i === 1 ? 'card-blue' : 'card-deep'}" style="padding:20px 22px;display:flex;flex-direction:column;border-top:4px solid ${i === 1 ? '#38bdf8' : '#2563eb'}">
            <div style="font-size:21px;font-weight:800;margin-bottom:14px">${t}</div>
            ${[["部署位置", loc], ["数据存储", data], ["模型调用方式", model], ["适用场景", suit]].map(([k, v]) => `<div style="margin-bottom:12px">
              <div style="font-size:12px;font-weight:700;opacity:.75;margin-bottom:3px">${k}</div>
              <div style="font-size:13.5px;line-height:1.55;font-weight:600">${v}</div>
            </div>`).join('')}
          </div>`).join('')}
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:14px">
          ${["API Key 仅存使用者本机浏览器", "支持角色分级权限与操作留痕", "敏感台账脱敏后用于外部测试", "内网离线环境支持本地工作流运行"].map(x => `<div class="p-matrix-box" style="padding:11px 12px;font-size:13px;text-align:center;font-weight:700">${x}</div>`).join('')}
        </div>
      </div>`;
    }
  },

  /* 17 分阶段实施计划与交付边界 */
  {
    title: "分阶段实施计划与交付边界",
    render: function (skin) {
      const dark = skin === "dark";
      const rows = [
        ["阶段一：现场诊断与 POC 验证", "第 1–2 周", "梳理业务名词与现有台账，选取 1 个最小闭环场景接入真实数据搭建原型", "《诊断蓝图》《业务名词词典》《可运行 POC》", "关键业务方确认原型可用"],
        ["阶段二：首场景上线与并行试运行", "第 3–6 周", "部署首场景正式模块，与原有 Excel 或既有系统并行运行核对数据一致性", "《上线模块》《数据对账表》《操作手册》", "并行数据一致，核心流程跑通"],
        ["阶段三：扩展集成与验收培训", "第 7–12 周", "按确认范围集成既有 ERP / 财务接口，扩展智能体场景，开展分岗位操作培训", "《接口对接文档》《测试报告》《验收单》", "UAT 用例通过并完成培训签到"],
        ["持续运营：知识资产沉淀", "长期运营", "将运行成熟的提示词、SOP 与数据模型收编入企业 Library 持续迭代复用", "《企业 Library 资产目录》", "按季度评估复用率与业务指标"]
      ];
      return `<div class="s-head"><div class="kicker">17 · 实施路径 IMPLEMENTATION ROADMAP</div><h2>小切口验证、分阶段推进的工程实施计划</h2><p>先在单一业务闭环验证成效再扩展模块，避免一次性全栈铺开带来的实施与投资风险</p></div>
      <div class="s-body" style="gap:12px">
        <div class="card card-deep" style="flex:1;padding:14px 20px;display:flex;flex-direction:column;justify-content:center">
          <table style="width:100%;border-collapse:collapse;font-size:14px">
            <thead><tr style="border-bottom:2px solid ${dark ? '#475569' : '#cbd5e1'}">
              <th style="text-align:left;padding:10px 8px;width:21%;color:${dark ? '#7dd3fc' : '#1d4ed8'}">实施阶段</th>
              <th style="text-align:left;padding:10px 8px;width:10%">参考周期</th>
              <th style="text-align:left;padding:10px 8px;width:31%">核心工作内容</th>
              <th style="text-align:left;padding:10px 8px;width:23%">阶段交付物</th>
              <th style="text-align:left;padding:10px 8px">准出标准</th></tr></thead>
            <tbody>${rows.map(r => `<tr style="border-bottom:1px solid ${dark ? 'rgba(148,163,184,.15)' : '#e2e8f0'}">
              <td style="padding:11px 8px;font-weight:800;font-size:13.5px">${r[0]}</td>
              <td style="padding:11px 8px;font-weight:700;color:${dark ? '#7dd3fc' : '#1d4ed8'}">${r[1]}</td>
              <td style="padding:11px 8px;font-size:13px;line-height:1.5">${r[2]}</td>
              <td style="padding:11px 8px;font-size:12.5px">${r[3]}</td>
              <td style="padding:11px 8px;font-size:12.5px;font-weight:600">${r[4]}</td></tr>`).join('')}</tbody>
          </table>
        </div>
        <div class="p-matrix-box" style="padding:12px 16px;font-size:13px;line-height:1.55">说明：上表参考周期以单一场景最小闭环为标准测算基准；实际总工期取决于企业现有数据完整度、既有系统接口开放程度、定制开发范围与软硬件采购进度，以现场调研后双方确认的正式项目计划为准。</div>
      </div>`;
    }
  },

  /* 18 平台直达入口 */
  {
    title: "平台模块直达与方案交流",
    render: function (skin) {
      const dark = skin === "dark";
      const entries = [
        ["共创团队与资产中心", "团队共创空间、本厂资产库与一键复用闭环演示", "cocreate"],
        ["AI 智能体工坊与资产库", "Function Calling 工具调用、Library 复用与 FDE/FDU", "ai"],
        ["本地化部署与云服务", "三种部署拓扑与重要数据本地化自检逻辑", "deploy"],
        ["高炉寻优与硬联锁", "三维平行世界寻优省 4.88 元/t、6 联锁防幻觉与老师傅规则库", "bfagent"],
        ["港口智能调度", "三维码头泊位求解、大风封港毫秒级重排与增收拆解", "portagent"],
        ["煤矿视觉与选煤", "高置信自动入池省 85% 标注与重介洗煤产率寻优", "mineralagent"]
      ];
      return `<div style="flex:1;display:flex;flex-direction:column;justify-content:center">
        <div style="font-size:15px;font-weight:700;letter-spacing:2px;color:${dark ? '#38bdf8' : '#1d4ed8'};margin-bottom:12px">PLATFORM ACCESS · 平台直达</div>
        <h1 style="font-size:56px;font-weight:900;letter-spacing:1px;margin-bottom:14px;${dark ? 'color:#fff' : 'color:#0f172a'}">CHQ 工业数智云</h1>
        <p style="font-size:21px;color:${dark ? '#a5b4fc' : '#475569'};margin-bottom:34px">所有核心能力均提供可交互运行的系统模块，支持按企业真实业务数据开展 POC 验证</p>
        <div class="grid g3" style="gap:14px;margin-bottom:24px">
          ${entries.map(([t, d, v], i) => `<div class="card ${i === 1 ? 'card-blue' : 'card-deep'}" style="padding:16px 18px;display:flex;flex-direction:column;justify-content:space-between;min-height:138px">
            <div><div style="font-size:17px;font-weight:800;margin-bottom:6px">${t}</div><div style="font-size:13.5px;line-height:1.6;opacity:.9">${d}</div></div>
            <a href="../index.html#/${v}" target="_top" style="margin-top:10px;display:inline-block;text-align:center;text-decoration:none;font-weight:700;font-size:13px;padding:7px 12px;border-radius:6px;background:${i === 1 ? '#ffffff' : '#1d4ed8'};color:${i === 1 ? '#1d4ed8' : '#ffffff'}">进入该模块 →</a>
          </div>`).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:20px;border-top:1px solid ${dark ? 'rgba(148,163,184,.25)' : '#cbd5e1'};font-size:14px;color:${dark ? '#94a3b8' : '#475569'}">
          <span>© 2027 CHQ国际 · 陈宏强（CHENHONGQIANG）版权所有 · 专有软件许可</span>
          <a href="../index.html" target="_top" style="text-decoration:none;background:#1d4ed8;color:#fff;padding:11px 24px;border-radius:8px;font-size:15px;font-weight:700">返回平台首页 →</a>
        </div>
      </div>`;
    }
  }
];
