/* ==========================================================================
   AGSTUDIO：AI 智能体工坊与资产沉淀平台
   Tab1 智能体运行与工具调用（真 LLM Function Calling / 明确标注的本地工作流）
   Tab2 Library 资产库与复用提速（草稿收编、核心提示词封装保护、复用计数与工时统计）
   Tab3 FDE / FDU 现场交付矩阵与能力台账（4 专精岗 + 硅基智能体，能力成长可勾选持久化）
   ========================================================================== */
(function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (s) => esc(s).replace(/\n/g, '<br>');

  let curTab = 'agent';
  let curAgentId = 'aps';
  let running = false;
  let currentTabState = { assetCode: null, resultHtml: '' };

  const FDU_ROLES = [
    { id: 'biz', name: '① 业务接口岗', en: 'Business Lead', duty: '深入车间梳理工艺与痛点，统一业务名词与指标口径，对接客户业务负责人', skill: '业务名词标准化 · 价值场景筛选 · 需求边界确认' },
    { id: 'arch', name: '② 方案设计岗', en: 'Solution Architect', duty: '把模糊业务痛点转化为数据模型、页面原型、工作流蓝图与汇报材料', skill: '本体与数据模型设计 · 原型绘制 · 方案可视化' },
    { id: 'ai', name: '③ AI 研发岗', en: 'AI Engineer', duty: '编写数据处理脚本、配置智能体工具调用接口、完成低代码表单与系统集成', skill: 'Python/SQL 数据处理 · 智能体编排 · API 接口对接' },
    { id: 'qa', name: '④ 质量守门岗', en: 'QA & Security', duty: '测试异常边界与幻觉风险，执行数据脱敏合规检查，组织 UAT 验收测试', skill: '边界异常测试 · 数据脱敏核查 · 验收用例管理' }
  ];
  const STAGES = [
    { name: '1 现场诊断', sub: '挖痛点 · 理名词' },
    { name: '2 数据底座建模', sub: '台账归集 · 统一主数据' },
    { name: '3 智能体与应用搭建', sub: '低代码表单 · 工具链编排' },
    { name: '4 POC 联机验证', sub: '真实数据跑通 · 人机并行比对' },
    { name: '5 验收与资产入库', sub: '标准交接 · 收编复用' }
  ];
  // matrix[roleIdx][stageIdx] = [人做什么, 硅基智能体做什么, 交付物, 关联工具/页面]
  const MATRIX = [
    [
      ['访谈厂长与车间主任，梳理 20 个核心业务名词与痛点优先级', '会议纪要语音转写与痛点聚类归纳', '《业务名词词典与场景优先级清单》', 'workbench'],
      ['核对纸质单据与 Excel 台账字段含义，确认数据责任人', '字段语义识别、同名异义字段提示', '《数据源与口径核对表》', 'lowcode'],
      ['确认审批权责与岗位操作习惯，划定 AI 辅助边界', '生成岗位职责与操作节点流程草图', '《人机协同权责清单》', 'oa'],
      ['组织一线班组长试用界面，收集操作反馈并确认可用性', '自动生成用户试用问题收集分类汇总', '《现场试用反馈与改进闭环单》', 'tour'],
      ['组织业务方确认运行效果，讲解日常管理用法', '生成面向不同岗位的培训课件与操作手册初稿', '《业务侧验收确认单》', 'deck']
    ],
    [
      ['盘点现有 ERP/Excel 数据来源，明确主数据归属', '扫描样本数据识别缺失值与异常值分布', '《数据资产盘点清单》', 'industry'],
      ['设计主数据编码规则（物料、批次、设备、人员）', '自动生成数据模型 Schema 与低代码表单字段', '《主数据模型与数据底座》', 'lowcode'],
      ['确认数据权限分级（班组级/厂长级/集团级）', '自动检查敏感字段脱敏规则覆盖率', '《数据权限与脱敏策略表》', 'deploy'],
      ['执行小批量历史数据试跑，核对数据一致性', '自动比对导入前后数据行数、合计金额与合格率', '《数据对账差异报告》', 'quality'],
      ['将数据模型模板存入 Library 供同类企业复用', '自动抽取通用字段生成行业数据模型模板', '《行业主数据资产模板》', 'library']
    ],
    [
      ['确认智能体需要调用的业务动作（查询/排产/派单）', '根据自然语言需求生成工具函数签名草案', '《智能体业务动作定义表》', 'ai'],
      ['梳理工具输入输出参数与边界校验规则', '自动生成 JSON Schema 与字段校验正则', '《工具接口参数规范》', 'ai'],
      ['编排多步工具调用链（先查快照再重排再派单）与 System Prompt', '生成智能体编排代码、低代码页面与单元测试脚本', '《可运行智能体与前端工作台》', 'ai'],
      ['用真实生产数据测试模型准确率与工具执行成功率', '自动跑回归测试集，统计 Token 消耗与响应延迟', '《POC 性能与准确率测试报告》', 'ai'],
      ['把调试好的提示词与工具链打包为资产卡片', '自动生成资产描述、使用参数说明与版本号', '《智能体标准资产包》', 'library']
    ],
    [
      ['与厂长确认 POC 对标口径（如准交率、换型次数）', '自动汇总原流程基线数据作为对照基准', '《POC 基线与验收指标定义》', 'schedule'],
      ['建立新旧流程并行对照台账，跟踪差异项', '每日自动生成新旧结果差异对比看板', '《并行运行对照日报》', 'workbench'],
      ['处理接口联调问题与边缘工况数据异常', '自动定位报错日志并生成修复建议代码', '《联调问题闭环台账》', 'iot'],
      ['设计极端异常测试用例（断网、脏数据、重复建单）', '批量生成 50 组边界异常测试输入并自动执行', '《边界异常测试报告》', 'iot'],
      ['确认系统运行稳定，签署上线切换确认书', '汇总测试覆盖率、缺陷关闭率与运行指标生成验收附件', '《POC 验收技术报告》', 'appendix']
    ],
    [
      ['主持上线移交会，明确后续运营责任人与迭代需求', '自动整理交付过程知识问答 FAQ 库', '《运营移交与 FAQ 手册》', 'deck'],
      ['归档标准数据模型至企业主数据资产库', '比对相似历史模型，推荐可跨企业复用部分', '《数据模型入库登记》', 'library'],
      ['将项目脚本、提示词与组件收编为团队标准组件', '自动封装核心提示词（黑盒复用保护）并打版本标签', '《Library 标准资产卡片》', 'library'],
      ['对本次交付流程做复盘审计与脱敏终检', '扫描交付包中的敏感人名、密钥与内部路径并标红', '《交付合规与脱敏审计单》', 'appendix'],
      ['维护团队能力矩阵认证，安排下一轮带教', '根据历史项目表现更新成员能力画像与推荐训练项', '《团队 FDE 能力成长档案》', 'fdu_tab']
    ]
  ];

  const FDU_PEOPLE = [
    { id: 'seatA', label: '席位 A', main: '业务接口岗', sub: '方案设计岗', checks: [1, 1, 0, 1, 0] },
    { id: 'seatB', label: '席位 B', main: '方案设计岗', sub: '业务接口岗', checks: [1, 1, 1, 0, 0] },
    { id: 'seatC', label: '席位 C', main: 'AI 研发岗', sub: '质量守门岗', checks: [1, 1, 1, 1, 0] },
    { id: 'seatD', label: '席位 D', main: '质量守门岗', sub: 'AI 研发岗', checks: [1, 1, 1, 1, 1] }
  ];
  const CAP_ITEMS = ['独立完成业务名词梳理', '独立完成 Excel 数据底座建模', '独立配置智能体与工具调用', '独立完成异常与安全脱敏测试', '独立主持客户 POC 交付汇报'];

  let matrixSel = { r: 2, s: 2 };
  let lastResult = null;

  function llmBadgeHTML() {
    const c = AGENT.getLLM();
    if (c.key) {
      return `<span class="badge badge-green" style="font-size:12px;padding:5px 10px">● BYOK 已配置密钥（${esc(AGENT.maskKey(c.key))}）· 点执行将真实调用大模型</span>`;
    }
    return `<span class="badge badge-amber" style="font-size:12px;padding:5px 10px">● 未配置 API Key · 当前以「本地确定性工作流」演示（界面明确标注，非 LLM 冒充）</span>`;
  }

  function viewStudio() {
    const tabs = [
      ['agent', '智能体运行与工具调用'],
      ['library', 'Library 资产沉淀与复用'],
      ['fdu', 'FDE / FDU 交付矩阵与能力台账']
    ];
    return `
      <div class="page-head">
        <div>
          <h1 class="page-title">AI 智能体工坊与企业资产平台</h1>
          <p class="page-desc">真实大模型 Function Calling（兼容百炼千问 / DeepSeek）直连业务引擎 · 核心提示词封装保护 · 企业经验资产化复用 · FDE/FDU 现场交付协同</p>
        </div>
        <div class="page-actions">
          <button class="btn" onclick="AGSTUDIO.openBYOK()">⚙ 配置模型接口（BYOK）</button>
          <button class="btn btn-primary" onclick="AGSTUDIO.pingTest()">⚡ Ping 实测模型连通</button>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;border-bottom:1px solid var(--border);padding-bottom:10px">
        ${tabs.map(t => `<button class="btn ${curTab === t[0] ? 'btn-primary' : ''}" onclick="AGSTUDIO.switchTab('${t[0]}')">${t[1]}</button>`).join('')}
        <div style="margin-left:auto;display:flex;align-items:center;flex-wrap:wrap;gap:8px">${llmBadgeHTML()}</div>
      </div>
      <div id="agStudioBody">${curTab === 'agent' ? renderAgentTab() : (curTab === 'library' ? renderLibraryTab() : renderFduTab())}</div>
    `;
  }

  function renderAgentTab() {
    const ag = AGENT.AGENTS.find(a => a.id === curAgentId) || AGENT.AGENTS[0];
    const snap = AGENT.snapshotData();
    return `
      <div class="ag-studio-grid" style="display:grid;grid-template-columns:250px minmax(0,1fr) 280px;gap:14px;align-items:start">
        <!-- 左：智能体角色与推荐指令 -->
        <div style="display:flex;flex-direction:column;gap:10px">
          ${AGENT.AGENTS.map(a => `
            <div class="card" style="padding:12px;cursor:pointer;border-left:4px solid ${a.id === ag.id ? a.color : 'transparent'};${a.id === ag.id ? 'background:var(--bg-subtle);box-shadow:0 2px 10px rgba(0,0,0,.06)' : ''}" onclick="AGSTUDIO.selectAgent('${a.id}')">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                <b style="font-size:13.5px;color:var(--text-primary)">${esc(a.name)}</b>
                <span class="badge" style="font-size:10.5px">${esc(a.tag)}</span>
              </div>
              <div style="font-size:12px;color:var(--text-secondary);line-height:1.55;margin-top:6px">${esc(a.desc)}</div>
            </div>`).join('')}
          <div class="card" style="padding:12px">
            <div style="font-weight:700;font-size:12.5px;margin-bottom:8px;color:var(--text-primary)">推荐实操指令（点击直接运行）</div>
            ${ag.presets.map(p => `<button class="btn btn-sm" style="width:100%;text-align:left;white-space:normal;height:auto;line-height:1.45;margin-bottom:6px;padding:8px 10px" onclick="AGSTUDIO.runPreset(${esc(JSON.stringify(p))})">${esc(p)}</button>`).join('')}
          </div>
          <div class="card" style="padding:12px;font-size:12px;color:var(--text-secondary);line-height:1.65">
            <b>可用工具函数（5 个）：</b><br>query_factory_snapshot（读车间快照）<br>run_aps_schedule（真实重排甘特）<br>query_quality_trace（炉批追溯查询）<br>create_maintenance_workorder（真实派单）<br>search_safety_kb（安全规程检索）
          </div>
        </div>

        <!-- 中：对话与工具执行流 -->
        <div class="card ag-center-card" style="padding:16px;display:flex;flex-direction:column;min-height:560px">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--border);padding-bottom:10px;margin-bottom:12px;flex-wrap:wrap;gap:8px">
            <div><b id="agCurAgentTitle" style="font-size:14.5px;color:${ag.color}">${esc(ag.name)}</b> <span style="font-size:12px;color:var(--text-muted);margin-left:6px">System Prompt 已加载</span></div>
            <button class="btn btn-sm" onclick="AGSTUDIO.clearRunLog()">清空执行记录</button>
          </div>
          <div id="agRunLog" style="flex:1;max-height:520px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding-right:4px">
            ${lastResult && lastResult.html ? lastResult.html : `<div data-ph="1" style="text-align:center;color:var(--text-muted);font-size:12.5px;padding:40px 16px;border:1px dashed var(--border);border-radius:8px">
              选择一个智能体后点击左侧「推荐实操指令」，或在下方输入任务。<br>配置了百炼/DeepSeek Key 时：大模型自主决定调用哪些工具并基于真实返回数据作答；<br>未配置 Key 时：明确标注由本地确定性工作流执行真实工具，绝不冒充 LLM。
            </div>`}
          </div>
          <div style="display:flex;gap:8px;margin-top:12px;border-top:1px solid var(--border);padding-top:12px">
            <input id="agPromptInput" class="input" style="flex:1" placeholder="输入业务指令，例如：为异常设备派单并把负载均衡重排一下…" onkeydown="if(event.key==='Enter')AGSTUDIO.runCurrent()">
            <button id="agRunBtn" class="btn btn-primary" onclick="AGSTUDIO.runCurrent()">执行</button>
          </div>
        </div>

        <!-- 右：实时系统联动监视器 -->
        <div class="card" style="padding:14px">
          <div style="font-weight:700;font-size:13.5px;margin-bottom:10px;color:var(--text-primary)">实时业务系统状态（同源联动）</div>
          <div id="agMonitorBox">${renderMonitorInner()}</div>
          <div style="display:flex;flex-direction:column;gap:6px;margin-top:12px">
            <button class="btn btn-sm btn-primary" onclick="App.go('schedule')">打开 APS 排产甘特核对 →</button>
            <button class="btn btn-sm" onclick="App.go('iot')">打开设备维保工单核对 →</button>
          </div>
          <div style="font-size:11.5px;color:var(--text-muted);line-height:1.6;margin-top:10px">智能体调用工具后直接改写上方引擎状态。此处数字变化后，跳转到排产甘特或维保页面即可看到完全一致的工单与排程。</div>
        </div>
      </div>
    `;
  }

  function renderMonitorInner() {
    const s = AGENT.snapshotData();
    const S = ENGINE.state;
    const latest = S.maintOrders.slice(0, 5);
    return `
      <div class="kv" style="grid-template-columns:1fr 1fr;gap:8px">
        <div class="kv-item"><label>排产策略</label><b style="font-family:var(--mono)">${esc(s.strategy)}</b></div>
        <div class="kv-item"><label>预计准交率</label><b style="color:var(--brand-600,#2563eb);font-size:16px">${esc(s.onTimeRate)}%</b></div>
        <div class="kv-item"><label>异常/偏低机台</label><b style="color:#dc2626">${s.abnormalMachines.length} 台</b></div>
        <div class="kv-item"><label>未完结维保工单</label><b style="color:#d97706;font-size:16px">${s.openMaintOrders.length} 张</b></div>
      </div>
      <div style="margin-top:10px;font-size:11.5px;font-weight:600;color:var(--text-muted)">维保工单列表（前 5 条）：</div>
      <div style="display:flex;flex-direction:column;gap:5px;margin-top:5px">
        ${latest.map(w => `<div style="display:flex;justify-content:space-between;font-size:11.5px;padding:5px 7px;background:var(--bg-subtle);border-radius:5px"><span style="font-family:var(--mono)">${esc(w.id)}</span><span>${esc(w.machineId)} · ${esc(w.status)}</span></div>`).join('')}
      </div>
    `;
  }

  function refreshMonitor() {
    const el = document.getElementById('agMonitorBox');
    if (el) {
      el.innerHTML = renderMonitorInner();
      el.style.transition = 'background .4s';
      el.style.background = 'rgba(34,197,94,.14)';
      setTimeout(() => { el.style.background = 'transparent'; }, 700);
    }
  }

  /* ---------------- 智能体运行流 ---------------- */
  async function runWithPrompt(prompt, sysOverride) {
    if (running) { UI.toast('上一个任务正在执行，请稍候', 'warn'); return; }
    // 按任务意图智能匹配最贴切的智能体角色（使标题与角色卡保持一致）
    if (/动火|受限空间|氧含量|可燃|安全规程/.test(prompt)) curAgentId = 'safety';
    else if (/追溯|炉批|批次|公差/.test(prompt)) curAgentId = 'quality';
    else if (/维保|派单|维修工单/.test(prompt)) curAgentId = 'maint';
    else curAgentId = 'aps';
    const ag = AGENT.AGENTS.find(a => a.id === curAgentId) || AGENT.AGENTS[0];
    running = true;
    if (document.getElementById('agStudioBody')) { App.render(); }
    const btn = document.getElementById('agRunBtn');
    if (btn) { btn.disabled = true; btn.textContent = '执行中…'; }
    const titleEl = document.getElementById('agCurAgentTitle');
    if (titleEl) { titleEl.textContent = ag.name; titleEl.style.color = ag.color; }
    const log = document.getElementById('agRunLog');
    const runId = 'run_' + Date.now();
    if (log) {
      const ph = log.querySelector('[data-ph]'); if (ph) ph.remove();
      log.insertAdjacentHTML('beforeend', `<div style="display:flex;justify-content:flex-end;width:100%"><div style="width:fit-content;max-width:85%;background:#1d4ed8;color:#fff;padding:10px 14px;border-radius:12px 12px 2px 12px;font-size:13px;line-height:1.6;box-sizing:border-box">${esc(prompt)}</div></div>
        <div id="${runId}" style="display:flex;flex-direction:column;gap:8px;width:100%"></div>`);
      log.scrollTop = log.scrollHeight;
    }
    const box = document.getElementById(runId);
    let thinkingEl = null;
    let toolCount = 0;

    const result = await AGENT.runAgentTask({ prompt: prompt, systemPrompt: sysOverride || ag.systemPrompt }, (type, p) => {
      if (!box) return;
      if (type === 'notice') {
        box.insertAdjacentHTML('beforeend', `<div style="font-size:12px;background:rgba(245,158,11,.12);border:1px solid rgba(245,158,11,.35);color:var(--text-secondary);padding:8px 11px;border-radius:6px;line-height:1.55">⚠ ${esc(p.text)}</div>`);
      } else if (type === 'thinking') {
        box.insertAdjacentHTML('beforeend', `<div style="font-size:12px;color:var(--brand-600,#1d4ed8);padding:4px 6px">⟳ ${esc(p.text)}</div>`);
      } else if (type === 'tool_start') {
        toolCount++;
        thinkingEl = document.createElement('div');
        thinkingEl.style.cssText = 'background:var(--bg-subtle);border:1px solid var(--border);border-left:3px solid #3b82f6;padding:9px 12px;border-radius:6px;font-size:12px';
        thinkingEl.innerHTML = `<b>🔧 工具调用 #${toolCount}：${esc(p.name)}</b><div style="font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:4px">参数：${esc(JSON.stringify(p.args))}</div><div class="t-status" style="margin-top:5px;color:var(--text-secondary)">正在业务引擎中执行…</div>`;
        box.appendChild(thinkingEl);
      } else if (type === 'tool_end') {
        if (thinkingEl) {
          thinkingEl.querySelector('.t-status').innerHTML = `已执行完成（${p.durationMs}ms）<details style="margin-top:4px"><summary style="cursor:pointer;color:var(--brand-600,#1d4ed8)">展开查看工具返回的真实 JSON</summary><pre style="white-space:pre-wrap;font-size:11px;background:var(--bg-panel);padding:6px;border-radius:4px;max-height:160px;overflow:auto;margin:4px 0 0">${esc(JSON.stringify(p.result, null, 1).slice(0, 2200))}</pre></details>`;
        }
        refreshMonitor();
      } else if (type === 'error') {
        box.insertAdjacentHTML('beforeend', `<div style="font-size:12px;background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.35);color:#dc2626;padding:9px 12px;border-radius:6px">接口调用异常：${esc(p.message)}</div>`);
      }
      if (log) log.scrollTop = log.scrollHeight;
    });

    if (box) {
      const isLLM = result.mode === 'llm';
      const badgeColor = isLLM ? 'background:#dcfce7;color:#166534;border:1px solid #86efac' : (result.error ? 'background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5' : 'background:#e0f2fe;color:#075985;border:1px solid #7dd3fc');
      const tokenText = result.usage ? `Tokens：输入 ${result.usage.prompt_tokens} / 输出 ${result.usage.completion_tokens}（共 ${result.usage.total_tokens}）` : 'Token：离线工作流不消耗 Token';
      const cardHtml = `<div style="background:var(--bg-panel);border:1px solid var(--border);border-left:4px solid ${isLLM ? '#16a34a' : '#0284c7'};border-radius:8px;padding:13px 15px;margin-top:2px">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px">
            <span style="font-size:11.5px;padding:3px 8px;border-radius:4px;font-weight:600;${badgeColor}">${esc(result.engineLabel)}</span>
            <span style="font-size:11.5px;color:var(--text-muted);font-family:var(--mono)">${esc(result.model)} · ${(result.durationMs / 1000).toFixed(2)}s</span>
          </div>
          <div style="font-size:13.5px;line-height:1.78;color:var(--text-primary)">${fmt(result.text)}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:10px;padding-top:8px;border-top:1px dashed var(--border);font-size:11px;color:var(--text-muted)">
            <span>Request-ID: ${esc(result.requestId)} ｜ ${esc(tokenText)}</span>
            <button class="btn btn-sm" onclick="AGSTUDIO.openHarvestModal()">✦ 沉淀为 Library 资产</button>
          </div>
        </div>`;
      box.insertAdjacentHTML('beforeend', cardHtml);
      lastResult = { prompt: prompt, result: result, toolCount: toolCount, html: (log ? log.innerHTML : '') };
      if (typeof window.__onAgentRunCompleted === 'function') window.__onAgentRunCompleted(result);
    }
    running = false;
    if (btn) { btn.disabled = false; btn.textContent = '执行'; }
  }

  /* ---------------- BYOK 弹窗与 Ping 测试 ---------------- */
  function openBYOK() {
    const c = AGENT.getLLM();
    UI.modal('模型接口配置（BYOK · Key 仅存当前浏览器）', `
      <div style="font-size:12.5px;line-height:1.7;color:var(--text-secondary);margin-bottom:12px;background:var(--bg-subtle);padding:10px 12px;border-radius:6px">
        支持阿里云百炼（DashScope 兼容模式）、DeepSeek 及任意 OpenAI 兼容 <code>/chat/completions</code> 接口。已实测百炼与 DeepSeek 均允许网页跨域直连。<br>
        <b>安全说明：</b>Key 只写入您当前浏览器 localStorage，不写入网页源码，不会同步到 GitHub 公开仓库。配置后平台智能体通过 OpenAI Function Calling 协议自主调用业务工具。
      </div>
      <div class="kv" style="grid-template-columns:1fr">
        <div class="kv-item"><label>快速选择服务商预设</label>
          <select id="llmPreset" class="input" onchange="AGSTUDIO.applyPresetToForm(this.value)">
            ${Object.keys(AGENT.PRESETS).map(k => `<option value="${k}" ${c.preset === k ? 'selected' : ''}>${AGENT.PRESETS[k].label}</option>`).join('')}
          </select>
        </div>
        <div class="kv-item"><label>接口完整地址 URL</label><input id="llmUrl" class="input" value="${esc(c.url)}" placeholder="https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions"></div>
        <div class="kv-item"><label>模型名称 model（百炼填 qwen-plus / qwen-turbo；DeepSeek 填 deepseek-chat）</label><input id="llmModel" class="input" value="${esc(c.model)}" placeholder="qwen-plus"></div>
        <div class="kv-item"><label>API Key</label><input id="llmKey" type="password" class="input" value="${esc(c.key)}" placeholder="sk-...（输入您自己的密钥）"></div>
      </div>
      <div id="llmTestResult" style="margin-top:10px;font-size:12.5px"></div>`,
      `<button class="btn" onclick="AGENT.clearLLM();UI.closeModal();App.render();UI.toast('已清除本机保存的模型 Key')">清除 Key</button>
       <button class="btn btn-primary" onclick="AGSTUDIO.saveBYOKForm()">保存并启用</button>`);
  }
  function applyPresetToForm(p) {
    const pr = AGENT.PRESETS[p];
    if (!pr) return;
    if (pr.url) document.getElementById('llmUrl').value = pr.url;
    if (pr.model) document.getElementById('llmModel').value = pr.model;
  }
  function saveBYOKForm() {
    AGENT.saveLLM({
      preset: document.getElementById('llmPreset').value,
      url: document.getElementById('llmUrl').value.trim(),
      model: document.getElementById('llmModel').value.trim(),
      key: document.getElementById('llmKey').value.trim()
    });
    UI.closeModal();
    App.render();
    UI.toast('模型配置已保存至当前浏览器', 'ok');
  }

  async function pingTest() {
    let c = AGENT.getLLM();
    if (!c.key || !c.url) {
      openBYOK();
      UI.toast('请先填写您的 API Key，保存后可点击 Ping 实测连通性', 'warn');
      return;
    }
    UI.modal('大模型真实连通性测试', `<div id="pingBox" style="font-size:13px;padding:10px 0;line-height:1.8">正在向 <code>${esc(c.url)}</code> 发送真实 Chat Completions 请求（模型 ${esc(c.model)}）…</div>`, `<button class="btn btn-primary" onclick="UI.closeModal()">关闭</button>`);
    try {
      const r = await AGENT.pingLLM(c);
      document.getElementById('pingBox').innerHTML = `<div class="badge badge-green" style="margin-bottom:10px">✔ 真实接口连通成功</div><br>
        模型返回名称：<b>${esc(r.model)}</b><br>模型回复内容：<b>${esc(r.reply)}</b><br>往返耗时：<b>${r.ms} ms</b><br>
        Token 用量：<code>${esc(JSON.stringify(r.usage))}</code><br>Request ID：<code style="font-size:11px">${esc(r.requestId)}</code>`;
    } catch (e) {
      document.getElementById('pingBox').innerHTML = `<div style="color:#dc2626;font-weight:700">✘ 调用失败</div><div style="margin-top:6px;font-size:12.5px">${esc(e.message)}</div><div style="font-size:12px;color:var(--text-muted);margin-top:8px">请核对 API Key 是否有效、账户是否有额度、模型名称是否与服务商控制台一致。</div>`;
    }
  }

  /* ---------------- 资产沉淀与 Library Tab ---------------- */
  function openHarvestModal() {
    const promptText = lastResult ? lastResult.prompt : '';
    const textPreview = lastResult && lastResult.result ? lastResult.result.text.slice(0, 120) : '';
    UI.modal('将本次能力沉淀为 Library 标准资产', `
      <div style="font-size:12.5px;color:var(--text-secondary);line-height:1.6;margin-bottom:10px">
        收编内容包含：<b>提示词模板 + 绑定工具链 + 执行步骤 + 标准输出结构</b>。入库后默认为「私有草稿」，发布后可被团队成员重复调用并自动统计复用次数与节省工时。<br>
        参考本次任务结果：${esc(textPreview)}…
      </div>
      <div class="kv" style="grid-template-columns:1fr">
        <div class="kv-item"><label>资产名称</label><input id="hvName" class="input" value="${esc(promptText.slice(0, 22) || '车间综合调度辅助模板')}"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div class="kv-item"><label>适用行业</label><input id="hvIndustry" class="input" value="装备制造"></div>
          <div class="kv-item"><label>授权保护级别</label>
            <select id="hvVis" class="input"><option value="core_protected">核心封装（他人仅可调用，提示词不可见）</option><option value="team_shared">团队共享（提示词可见可改）</option></select>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div class="kv-item"><label>传统人工耗时（小时）</label><input id="hvManual" type="number" step="0.5" class="input" value="3"></div>
          <div class="kv-item"><label>复用耗时（分钟）</label><input id="hvMinutes" type="number" class="input" value="3"></div>
        </div>
        <div class="kv-item"><label>资产说明</label><input id="hvDesc" class="input" value="${esc(promptText.slice(0, 40))}"></div>
        <div class="kv-item"><label>沉淀的标准提示词模板（Prompt）</label><textarea id="hvPrompt" class="input" rows="4" style="height:auto">${esc(promptText ? '请基于车间实时数据完成以下任务并输出结构化结论：' + promptText : '你是资深工业工程师，请调用工具获取真实数据后给出分析结论。')}</textarea></div>
      </div>`,
      `<button class="btn" onclick="UI.closeModal()">取消</button><button class="btn btn-primary" onclick="AGSTUDIO.confirmHarvest()">提交入库（私有草稿）</button>`);
  }

  function confirmHarvest() {
    const item = AGENT.saveNewAsset({
      name: document.getElementById('hvName').value.trim() || '未命名资产',
      industry: document.getElementById('hvIndustry').value.trim(),
      visibility: document.getElementById('hvVis').value,
      manualHours: Number(document.getElementById('hvManual').value) || 3,
      estMinutes: Number(document.getElementById('hvMinutes').value) || 3,
      desc: document.getElementById('hvDesc').value.trim(),
      prompt: document.getElementById('hvPrompt').value
    });
    UI.closeModal();
    curTab = 'library';
    App.render();
    UI.toast('资产 ' + item.code + ' 已入库（私有草稿），点击「收编发布」即可全团队复用', 'ok');
  }

  function renderLibraryTab() {
    const assets = AGENT.listAssets();
    const pub = assets.filter(a => a.status === 'published');
    const drafts = assets.filter(a => a.status !== 'published');
    const totalUses = assets.reduce((s, a) => s + (a.uses || 0), 0);
    const logs = AGENT.loadReuseLogs();
    const logSaved = logs.reduce((s, l) => s + l.savedHours, 0);
    const estSaved = Math.round((pub.reduce((s, a) => s + (a.uses * (a.manualHours - a.estMinutes / 60)), 0)) * 10) / 10;
    const coreCount = pub.filter(a => a.visibility === 'core_protected').length;

    return `
      <div class="ag-lib-kpis" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:14px">
        <div class="card" style="padding:14px"><div style="font-size:12.5px;color:var(--text-muted)">企业已发布标准资产</div><div style="font-size:28px;font-weight:800;margin:6px 0">${pub.length}</div><div style="font-size:11.5px;color:var(--text-secondary)">核心封装保护 ${coreCount} 项 · 共享模板 ${pub.length - coreCount} 项</div></div>
        <div class="card" style="padding:14px"><div style="font-size:12.5px;color:var(--text-muted)">私有草稿待收编</div><div style="font-size:28px;font-weight:800;margin:6px 0">${drafts.length}</div><div style="font-size:11.5px;color:var(--text-secondary)">个人/项目经验经收编转为组织资产</div></div>
        <div class="card" style="padding:14px"><div style="font-size:12.5px;color:var(--text-muted)">累计复用调用次数</div><div style="font-size:28px;font-weight:800;margin:6px 0;color:#1d4ed8">${totalUses}</div><div style="font-size:11.5px;color:var(--text-secondary)">每次点击「调用资产」真实累加并运行</div></div>
        <div class="card" style="padding:14px"><div style="font-size:12.5px;color:var(--text-muted)">估算累计节省人工工时</div><div style="font-size:28px;font-weight:800;margin:6px 0;color:#16a34a">${estSaved} h</div><div style="font-size:11.5px;color:var(--text-secondary)">按（人工耗时 − 复用耗时）× 调用次数核算</div></div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px">
        <div style="font-size:12.5px;color:var(--text-secondary)">机制说明：个人在项目中调试好的智能体（提示词+工具链）经收编发布进入 Library；标记为「核心封装」的资产，使用方只能填业务参数调用、看不到底层提示词，保护知识产权。</div>
        <button class="btn btn-sm btn-primary" onclick="AGSTUDIO.switchTab('agent')">+ 去智能体页运行并沉淀新资产</button>
      </div>

      <div class="ag-lib-cards" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">
        ${assets.map(a => {
          const isDraft = a.status !== 'published';
          const visBadge = isDraft
            ? `<span class="badge badge-amber">私有草稿 · 待收编</span>`
            : (a.visibility === 'core_protected' ? `<span class="badge" style="background:#ede9fe;color:#5b21b6">🔒 核心提示词封装 · 黑盒可用</span>` : `<span class="badge badge-green">公开共享模板</span>`);
          return `<div class="card" style="padding:15px;display:flex;flex-direction:column;gap:8px;border-top:3px solid ${isDraft ? '#d97706' : '#1d4ed8'}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
              <span style="font-family:var(--mono);font-size:12px;font-weight:700;color:var(--text-secondary)">${esc(a.code)} · v${a.version}</span>
              ${visBadge}
            </div>
            <div style="font-size:15px;font-weight:700;color:var(--text-primary)">${esc(a.name)}</div>
            <div style="font-size:12.5px;color:var(--text-secondary);line-height:1.6;min-height:38px">${esc(a.desc)}</div>
            <div style="font-size:12px;color:var(--text-muted);display:flex;gap:14px;flex-wrap:wrap">
              <span>行业：${esc(a.industry)}</span><span>人工 ${a.manualHours}h → 复用约 ${a.estMinutes}min</span><span style="font-weight:700;color:var(--brand-600,#2563eb)">已复用 ${a.uses} 次</span>
            </div>
            ${(!isDraft && a.visibility === 'core_protected')
              ? `<div style="font-size:11.5px;padding:7px 10px;background:var(--bg-subtle);border-radius:5px;color:var(--text-muted)">Prompt 模板：<code>••••••••••（核心模板已封装，调用方不可见原文）</code></div>`
              : `<div style="font-size:11.5px;padding:7px 10px;background:var(--bg-subtle);border-radius:5px;color:var(--text-secondary)">Prompt：<code>${esc(String(a.prompt).slice(0, 65))}…</code></div>`}
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
              <button class="btn btn-sm btn-primary" ${isDraft ? 'disabled' : ''} onclick="AGSTUDIO.openRunAsset('${a.code}')">▶ 调用该资产运行</button>
              ${isDraft ? `<button class="btn btn-sm" style="border-color:#16a34a;color:#16a34a" onclick="AGSTUDIO.doPublishAsset('${a.code}')">✔ 收编发布至企业库</button>` : ''}
            </div>
          </div>`;
        }).join('')}
      </div>

      ${currentTabState.resultHtml ? `<div class="card" style="margin-top:14px;padding:16px">${currentTabState.resultHtml}</div>` : ''}

      <div class="card" style="margin-top:14px;padding:14px">
        <div style="font-weight:700;font-size:13.5px;margin-bottom:8px">本机资产复用运行流水（最近记录）</div>
        <div class="table-wrap"><table class="table" style="font-size:12.5px">
          <thead><tr><th>运行时间</th><th>资产编码</th><th>资产名称</th><th>运行引擎</th><th>耗时</th><th>节省工时</th></tr></thead>
          <tbody>${logs.length ? logs.slice(0, 8).map(l => `<tr><td>${esc(l.time)}</td><td style="font-family:var(--mono)">${esc(l.code)}</td><td>${esc(l.name)}</td><td>${l.mode === 'llm' ? '<span class="badge badge-green">真实大模型</span>' : '<span class="badge">本地工作流</span>'}</td><td>${(l.durationMs / 1000).toFixed(2)}s</td><td style="color:#16a34a;font-weight:700">-${l.savedHours}h</td></tr>`).join('') : `<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">暂无本次会话新调用记录，点击上方「调用该资产运行」立即产生流水</td></tr>`}</tbody>
        </table></div>
      </div>
    `;
  }

  function openRunAsset(code) {
    const a = AGENT.listAssets().find(x => x.code === code);
    if (!a) return;
    UI.modal('调用资产：' + esc(a.name), `
      <div style="font-size:12.5px;color:var(--text-secondary);margin-bottom:10px;line-height:1.6">资产编码 <code>${esc(a.code)}</code> · 运行引擎由当前 BYOK 配置决定（未配 Key 时以本地工作流真实执行工具）。</div>
      <label style="font-size:12px;font-weight:600">补充本次业务参数/问题</label>
      <input id="assetRunInput" class="input" style="width:100%;margin-top:6px" value="${esc(a.kind === 'safety' ? '动火作业与受限空间氧含量的具体要求' : (a.kind === 'quality' ? '查询批次 261226 的追溯数据' : '按当前车间实时状态执行标准流程'))}">
      <div style="font-size:12px;color:var(--text-muted);margin-top:10px">运行完成后，该资产的复用次数将真实 +1，并记入资产复用流水。</div>`,
      `<button class="btn" onclick="UI.closeModal()">取消</button><button class="btn btn-primary" onclick="AGSTUDIO.execAssetRun('${a.code}')">立即运行资产</button>`);
  }

  async function execAssetRun(code) {
    const input = document.getElementById('assetRunInput').value;
    UI.closeModal();
    curTab = 'library';
    App.render();
    const holder = document.querySelector('#agStudioBody > .card:last-of-type');
    // 在顶部插入运行结果占位
    currentTabState.resultHtml = `<div style="font-size:13px;color:var(--brand-600,#2563eb)">正在运行资产 ${esc(code)} 并调用工具执行…</div>`;
    App.render();
    const r = await AGENT.runAsset(code, input, () => {});
    currentTabState.resultHtml = `<div style="font-weight:700;font-size:14px;margin-bottom:8px;color:var(--text-primary)">资产运行结果：${esc(r.asset.name)}</div>
      <div style="font-size:12px;margin-bottom:8px"><span class="badge ${r.res.mode === 'llm' ? 'badge-green' : ''}">${esc(r.res.engineLabel)}</span> <span style="color:var(--text-muted)">耗时 ${(r.res.durationMs / 1000).toFixed(2)}s · 模型/引擎 ${esc(r.res.model)} · Request-ID ${esc(r.res.requestId)}</span></div>
      <div style="font-size:13px;line-height:1.75;background:var(--bg-subtle);padding:12px;border-radius:6px;color:var(--text-primary)">${fmt(r.res.text)}</div>`;
    App.render();
    UI.toast('资产运行完成，复用计数已 +1', 'ok');
  }

  function doPublishAsset(code) {
    AGENT.publishAsset(code);
    App.render();
    UI.toast('资产已收编发布至企业标准库，现可全团队调用', 'ok');
  }

  /* ---------------- FDE / FDU 矩阵与能力台账 ---------------- */
  function renderFduTab() {
    const sel = MATRIX[matrixSel.r][matrixSel.s];
    const role = FDU_ROLES[matrixSel.r];
    const stg = STAGES[matrixSel.s];
    const evals = AGENT.loadFDUEval();
    // 合并持久化勾选状态
    const people = FDU_PEOPLE.map(p => ({ ...p, checks: p.checks.map((v, i) => (evals[p.id] && typeof evals[p.id][i] !== 'undefined') ? evals[p.id][i] : v) }));
    let readyCount = 0;
    people.forEach(p => { if (p.checks.filter(Boolean).length >= 4) readyCount++; });

    return `
      <div class="card" style="padding:14px 16px;margin-bottom:14px;background:var(--bg-subtle)">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
          <div style="font-size:13px;line-height:1.65;color:var(--text-secondary)">
            <b style="color:var(--text-primary)">FDE（前沿部署工程师）</b>：扎进客户现场，把模糊业务痛点翻译成数据模型、工作流与可运行应用；<b style="color:var(--text-primary)">FDU（前沿部署作战单元）</b>：由 4 个专精岗分工互补，背靠硅基智能体群协同完成交付。点击下方矩阵任意格查看「碳基做什么、硅基做什么、交付什么标准文档」。
          </div>
          <button class="btn btn-sm" onclick="AGSTUDIO.switchTab('library')">查看关联 Library 资产库 →</button>
        </div>
      </div>

      <div class="table-wrap" style="margin-bottom:14px">
        <table class="table" style="font-size:12px;min-width:880px">
          <thead><tr><th style="width:130px">专精岗位</th>${STAGES.map(s => `<th><div style="font-weight:700">${esc(s.name)}</div><div style="font-size:11px;font-weight:400;color:var(--text-muted)">${esc(s.sub)}</div></th>`).join('')}</tr></thead>
          <tbody>
            ${FDU_ROLES.map((r, ri) => `<tr>
              <td><b style="font-size:12.5px">${esc(r.name)}</b><div style="font-size:11px;color:var(--text-muted);margin-top:3px">${esc(r.en)}</div></td>
              ${STAGES.map((s, si) => `<td style="cursor:pointer;${matrixSel.r === ri && matrixSel.s === si ? 'background:rgba(37,99,235,.12);outline:2px solid #2563eb;outline-offset:-2px' : ''}" onclick="AGSTUDIO.selectMatrix(${ri},${si})">
                <div style="line-height:1.45;font-size:11.5px;color:var(--text-primary)">${esc(MATRIX[ri][si][2])}</div>
                <div style="font-size:10.5px;color:var(--brand-600,#2563eb);margin-top:4px">交付物 · 点击展开</div>
              </td>`).join('')}
            </tr>`).join('')}
          </tbody>
        </table>
      </div>

      <div class="card" style="padding:16px;margin-bottom:16px;border-left:4px solid #1d4ed8">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <b style="font-size:15px">${esc(role.name)} × ${esc(stg.name)}</b>
          <span class="badge">主责：${esc(role.en)}</span>
        </div>
        <div class="ag-matrix-detail" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">
          <div style="background:var(--bg-subtle);padding:12px;border-radius:8px">
            <div style="font-size:12px;font-weight:700;color:#1d4ed8;margin-bottom:6px">👤 碳基（工程师）核心职责</div>
            <div style="font-size:12.5px;line-height:1.65;color:var(--text-primary)">${esc(sel[0])}</div>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:6px">岗位能力要求：${esc(role.skill)}</div>
          </div>
          <div style="background:var(--bg-subtle);padding:12px;border-radius:8px">
            <div style="font-size:12px;font-weight:700;color:#7c3aed;margin-bottom:6px">🤖 硅基（智能体）协同任务</div>
            <div style="font-size:12.5px;line-height:1.65;color:var(--text-primary)">${esc(sel[1])}</div>
          </div>
          <div style="background:var(--bg-subtle);padding:12px;border-radius:8px">
            <div style="font-size:12px;font-weight:700;color:#15803d;margin-bottom:6px">📦 标准交付物与去向</div>
            <div style="font-size:12.5px;line-height:1.65;color:var(--text-primary);font-weight:600">${esc(sel[2])}</div>
            ${sel[3] === 'fdu_tab' ? `<button class="btn btn-sm" style="margin-top:10px" onclick="document.getElementById('fduCapCard').scrollIntoView({behavior:'smooth'})">查看下方团队能力台账</button>` : sel[3] === 'library' ? `<button class="btn btn-sm" style="margin-top:10px" onclick="AGSTUDIO.switchTab('library')">进入 Library 资产库 →</button>` : `<button class="btn btn-sm btn-primary" style="margin-top:10px" onclick="App.go('${sel[3]}')">打开关联业务模块核对 →</button>`}
          </div>
        </div>
      </div>

      <div class="card" id="fduCapCard" style="padding:16px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div><b style="font-size:14.5px">团队 FDE 岗位能力认证与沉淀台账</b><div style="font-size:12px;color:var(--text-muted);margin-top:3px">勾选能力项后实时计算岗位成熟度与可独立交付席位比例，状态保存在本机浏览器。</div></div>
          <span class="badge badge-green" style="font-size:12px">当前可独立上岗席位：${readyCount} / ${people.length}</span>
        </div>
        <div class="table-wrap"><table class="table" style="font-size:12.5px">
          <thead><tr><th>作战席位</th><th>主岗 / 副岗</th>${CAP_ITEMS.map(c => `<th style="font-size:11.5px;min-width:105px">${esc(c)}</th>`).join('')}<th>能力等级评定</th></tr></thead>
          <tbody>
            ${people.map((p, pi) => {
              const cnt = p.checks.filter(Boolean).length;
              const lv = cnt === 5 ? `<span class="badge badge-green">资深 FDE · 可带教</span>` : (cnt >= 4 ? `<span class="badge" style="background:#e0f2fe;color:#0369a1">可独立上岗 FDE</span>` : `<span class="badge badge-amber">在训 / 需导师复核（${cnt}/5）</span>`);
              return `<tr>
                <td><b>${esc(p.label)}</b></td>
                <td style="font-size:12px">主：${esc(p.main)}<br><span style="color:var(--text-muted)">副：${esc(p.sub)}</span></td>
                ${p.checks.map((ck, ci) => `<td style="text-align:center"><input type="checkbox" style="width:16px;height:16px;cursor:pointer" ${ck ? 'checked' : ''} onchange="AGSTUDIO.toggleCap(${pi},${ci},this.checked)"></td>`).join('')}
                <td>${lv}<div style="width:100%;height:5px;background:var(--border);border-radius:3px;margin-top:5px"><div style="height:100%;width:${cnt * 20}%;background:${cnt >= 4 ? '#16a34a' : '#d97706'};border-radius:3px"></div></div></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table></div>
      </div>
    `;
  }

  function toggleCap(pi, ci, checked) {
    const evals = AGENT.loadFDUEval();
    const pid = FDU_PEOPLE[pi].id;
    evals[pid] = evals[pid] || {};
    evals[pid][ci] = checked ? 1 : 0;
    AGENT.saveFDUEval(evals);
    App.render();
  }

  function switchTab(t) { curTab = t; App.render(); }
  function selectAgent(id) { curAgentId = id; App.render(); }
  function runPreset(p) {
    App.render();
    setTimeout(() => { const el = document.getElementById('agPromptInput'); if (el) el.value = p; runWithPrompt(p); }, 30);
  }
  function runCurrent() {
    const el = document.getElementById('agPromptInput');
    const q = el ? el.value.trim() : '';
    if (!q) { UI.toast('请输入任务指令或点击左侧推荐指令', 'warn'); return; }
    if (el) el.value = '';
    runWithPrompt(q);
  }
  function clearRunLog() {
    lastResult = null;
    const log = document.getElementById('agRunLog');
    if (log) log.innerHTML = '';
  }
  function selectMatrix(r, s) { matrixSel = { r: r, s: s }; App.render(); }

  window.AGSTUDIO = {
    viewStudio, switchTab, selectAgent, runPreset, runCurrent, clearRunLog,
    openBYOK, applyPresetToForm, saveBYOKForm, pingTest,
    openHarvestModal, confirmHarvest, openRunAsset, execAssetRun, doPublishAsset,
    selectMatrix, toggleCap
  };
})();
