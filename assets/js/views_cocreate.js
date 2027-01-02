/* ==========================================================================
   COCREATE：共创团队与资产中心（企业 · 平台 · 人 三层智能资产协同体系）
   ① 团队空间：人机结对席位、标准交付物预览、客户骨干 L1-L3 成长认证
   ② 企业资产库：本厂共创 / 预置应用货架 / 本厂规则与口径库（黑盒调用与收编）
   ③ 复用引擎：源资产一键复用到新场景、挂载审批边界、入库并试跑验证
   数据与平台统一 AGENT 资产引擎、规则库存储实时共享，状态持久化于本机浏览器
   ========================================================================== */
(function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (s) => esc(s).replace(/\n/g, '<br>');
  const LS_GROWTH = 'chq_cc_growth_v1';
  const LS_GLOSS = 'chq_cc_glossary_v1';
  const LS_BF_RULES = 'chq_bf_custom_rules_v1';

  let curTab = 'space';
  let curTeam = 'steel';
  let curShelf = 'co';
  let curReuseSource = 'AST-APS-001';
  let curSceneKey = 'conv';
  let customSceneName = '';
  let reuseBusy = false;
  let reuseStepsDone = 0;
  let reuseDraft = null;      // 复用生成的草稿快照（含 sceneKey 等扩展信息存内存）
  let reuseDraftScene = null; // 当前草稿对应的场景模板
  let reuseTrialHtml = '';
  let runState = { code: null, input: '', running: false, html: '' };

  /* ---------------- 基础数据源 ---------------- */
  const TEAMS = [
    { id: 'steel', name: '钢铁冶炼智能化共创团队', tag: '示范空间 · 流程工业', desc: '聚焦高炉炉温寻优、老师傅经验规则复刻与炉前/炼钢排产协同', color: '#1d4ed8', keywords: ['aps', 'maint', 'quality'], sceneDefault: 'conv', focus: '2 号高炉炉温配比寻优与向凉预警规则共创' },
    { id: 'port', name: '港口调度与应急联动团队', tag: '协同空间 · 港航物流', desc: '聚焦大风封港应急重排、泊位甘特联动与多船多车协同调度', color: '#0e7490', keywords: ['aps'], sceneDefault: 'conv', focus: '大风封港后的泊位动态重排与应急审批流共创' },
    { id: 'coal', name: '煤矿视觉与选煤智能化团队', tag: '联合空间 · 能源矿山', desc: '聚焦煤矸视觉样本复核、选煤配比寻优与井下作业安全规程核对', color: '#7c3aed', keywords: ['quality', 'safety'], sceneDefault: 'safe', focus: '低置信煤矸样本复核闭环与特殊作业票证核对共创' }
  ];

  // 4 组人机结对席位（平台专精岗 × 客户骨干角色 × 硅基智能体）
  const SEAT_GROUPS = [
    {
      color: '#1d4ed8', roleName: '业务接口岗', customerRole: '生产副厂长 / 工艺主任', agentRole: '业务名词与规程归纳助手',
      stage: '阶段 3 · 智能体与应用搭建', progress: 62,
      summary: '梳理现场痛点与 20 个核心业务名词，划定 AI 辅助与人工审批权责边界。',
      docs: ['业务名词词典', '人机协同权责清单'],
      stages: [
        ['访谈厂长与车间主任，梳理核心业务名词与痛点优先级', '会议纪要归纳与痛点聚类', '《业务名词词典与场景优先级清单》'],
        ['核对纸质单据与 Excel 台账字段含义，确认数据责任人', '字段语义识别与同名异义提示', '《数据源与口径核对表》'],
        ['确认审批权责与岗位操作习惯，划定 AI 辅助边界', '生成岗位职责与操作节点流程草图', '《人机协同权责清单》'],
        ['组织一线班组长试用界面，收集操作反馈', '自动汇总试用问题分类清单', '《现场试用反馈闭环单》'],
        ['组织业务方确认运行效果，讲解日常管理用法', '生成分岗位操作手册与培训课件', '《业务侧验收确认单》']
      ]
    },
    {
      color: '#0d9488', roleName: '方案设计岗', customerRole: '信息化主管 / 自动化工程师', agentRole: '数据模型与原型生成助手',
      stage: '阶段 4 · POC 联机验证', progress: 78,
      summary: '把业务痛点转成数据模型、主数据编码与页面原型，统一跨系统数据口径。',
      docs: ['业务名词词典', '智能体业务动作定义表'],
      stages: [
        ['盘点现有 ERP/Excel 数据来源，明确主数据归属', '扫描样本数据识别缺失与异常', '《数据资产盘点清单》'],
        ['设计主数据编码规则（物料、批次、设备、人员）', '自动生成数据 Schema 与低代码字段', '《主数据模型与数据底座》'],
        ['确认数据权限分级与敏感字段脱敏规则', '自动检查脱敏规则覆盖率', '《数据权限与脱敏策略表》'],
        ['执行小批量历史数据试跑，核对一致性', '自动比对行数、合计与合格率差异', '《数据对账差异报告》'],
        ['将数据模型模板入库供同类场景复用', '抽取通用字段生成行业模型模板', '《行业主数据资产模板》']
      ]
    },
    {
      color: '#7c3aed', roleName: 'AI 研发岗', customerRole: '工艺技术骨干 / IT 开发', agentRole: '代码生成与工具链编排引擎',
      stage: '阶段 3 · 智能体与工具编排', progress: 70,
      summary: '配置智能体工具调用接口、编排多步工作流并封装核心提示词模板。',
      docs: ['智能体业务动作定义表', 'POC 验收指标定义'],
      stages: [
        ['确认智能体需要调用的业务动作（查询/排产/派单）', '根据自然语言需求生成工具函数签名草案', '《智能体业务动作定义表》'],
        ['梳理工具输入输出参数与边界校验规则', '自动生成参数校验规范与类型约束', '《工具接口参数规范》'],
        ['编排多步工具调用链与核心提示词模板', '生成编排代码、低代码页面与测试脚本', '《可运行智能体与工作台》'],
        ['用真实生产数据测试准确率与工具成功率', '自动跑回归测试并统计响应延迟', '《POC 性能测试报告》'],
        ['把调试好的模板打包为黑盒资产卡片', '自动生成参数说明、版本号并封装核心提示词', '《智能体标准资产包》']
      ]
    },
    {
      color: '#d97706', roleName: '质量守门岗', customerRole: '安全员 / 质量与点检员', agentRole: '边界测试与脱敏审计助手',
      stage: '阶段 5 · 验收与资产入库', progress: 88,
      summary: '负责极端工况测试、硬联锁边界核验、数据脱敏审计与上线验收签字组织。',
      docs: ['POC 验收指标定义', '人机协同权责清单'],
      stages: [
        ['与厂长确认对标口径（如准交率、燃料比）', '自动汇总原流程基线数据作对照基准', '《POC 基线与验收指标定义》'],
        ['建立新旧流程并行对照台账，跟踪差异', '每日生成新旧结果差异看板', '《并行运行对照日报》'],
        ['处理接口联调问题与边缘工况异常', '自动定位异常日志并生成排查建议', '《联调问题闭环台账》'],
        ['设计极端异常用例（断网、超阈值、脏数据）', '批量生成异常测试输入并核验拦截率', '《硬联锁边界测试报告》'],
        ['确认系统稳定，签署上线切换确认书', '汇总测试覆盖与验收附件归档', '《验收技术报告与资产归档单》']
      ]
    }
  ];

  const STAGE_NAMES = ['1 现场诊断', '2 数据底座建模', '3 应用搭建', '4 POC 验证', '5 验收入库'];

  // 标准交付物实体内容样例（点击交付物可直接查看结构化内容，非空标题）
  const DOC_CONTENT = {
    '业务名词词典': {
      title: '《业务名词词典与场景优先级清单》（示范节选）',
      html: `<div style="font-size:12px;color:var(--text-muted);margin-bottom:10px">用途：统一客户现场与研发团队对同一指标的理解，作为后续数据建模与智能体调用的唯一口径来源。</div>
      <div class="table-wrap"><table class="table" style="font-size:12.5px"><thead><tr><th>业务名词</th><th>统一口径 / 计算公式</th><th>归口岗位</th><th>优先级</th></tr></thead>
      <tbody>
        <tr><td><b>吨铁干焦比</b></td><td>干焦炭消耗量(kg) ÷ 合格铁水产量(t)</td><td>高炉工艺工程师</td><td>P0</td></tr>
        <tr><td><b>铁水物理热窗口</b></td><td>铁水温度维持在 1493～1516℃ 优质热平衡区间</td><td>值班工长</td><td>P0</td></tr>
        <tr><td><b>订单准交率</b></td><td>按承诺交期完成交付订单数 ÷ 到期订单总数</td><td>生产计划员</td><td>P0</td></tr>
        <tr><td><b>紧急插单重排</b></td><td>新插入高优订单后触发机台负载与换型约束重排</td><td>生产调度主管</td><td>P1</td></tr>
        <tr><td><b>低置信视觉样本</b></td><td>识别置信度低于设定阈值、需人工复核的图像样本</td><td>选煤质检班长</td><td>P1</td></tr>
      </tbody></table></div>`
    },
    '人机协同权责清单': {
      title: '《人机协同权责与审批边界清单》',
      html: `<div style="font-size:12px;color:var(--text-muted);margin-bottom:10px">原则：AI 负责计算、检索与提案，人负责判断、审批与最终责任，安全边界由系统硬联锁强制执行。</div>
      <div class="table-wrap"><table class="table" style="font-size:12.5px"><thead><tr><th>动作类别</th><th>AI 权限</th><th>人工与系统边界</th></tr></thead>
      <tbody>
        <tr><td>数据查询与报表生成</td><td>✅ 可自主调用工具查询、汇总并生成分析草稿</td><td>只读操作，留痕可查</td></tr>
        <tr><td>排产策略调整建议</td><td>✅ 可在沙箱内运行重排测算并输出前后对照</td><td>正式下发需生产计划主管确认</td></tr>
        <tr><td>工艺参数优化下发</td><td>⚠️ 仅生成参数建议包（如喷煤、风温调整量）</td><td>必须通过工长审批抽屉勾选确认并签字后才进入写路径</td></tr>
        <tr><td>超出安全联锁阈值参数</td><td>⛔ 硬联锁自动拦截（0 项写入），不依赖模型自觉</td><td>例：热风温度单次调整不得超过 12℃ 联锁上限</td></tr>
        <tr><td>核心提示词与模型密钥</td><td>🔒 黑盒封装不可见，API Key 仅存本机</td><td>企业核心知识产权与凭据隔离保护</td></tr>
      </tbody></table></div>`
    },
    '智能体业务动作定义表': {
      title: '《智能体业务动作（工具）定义表》',
      html: `<div class="table-wrap"><table class="table" style="font-size:12px"><thead><tr><th>工具函数</th><th>业务用途</th><th>读/写属性</th><th>边界与防呆机制</th></tr></thead>
      <tbody>
        <tr><td style="font-family:var(--mono)">query_factory_snapshot</td><td>获取机台负载、OEE、异常机台与订单快照</td><td><span class="badge badge-green">只读</span></td><td>返回结构化实时快照，禁止凭空编造设备编号</td></tr>
        <tr><td style="font-family:var(--mono)">run_aps_schedule</td><td>按 EDD / 换型最小 / 负载均衡策略重排产线</td><td><span class="badge badge-amber">沙箱测算</span></td><td>输出重排前后准交率对照，正式切换需人工确认</td></tr>
        <tr><td style="font-family:var(--mono)">create_maintenance_workorder</td><td>为异常机台创建维保工单</td><td><span class="badge badge-amber">受控写入</span></td><td>内置防重复建单保护：同机台已有进行中工单自动跳过</td></tr>
        <tr><td style="font-family:var(--mono)">query_quality_trace</td><td>按炉批/批次检索质量追溯明细</td><td><span class="badge badge-green">只读</span></td><td>严格按批次号匹配实测数据与公差带</td></tr>
        <tr><td style="font-family:var(--mono)">search_safety_kb</td><td>检索内置安全规程知识切片</td><td><span class="badge badge-green">只读</span></td><td>必须引用返回条目编号作答，无命中明确说明</td></tr>
      </tbody></table></div>`
    },
    'POC 验收指标定义': {
      title: '《POC 基线与验收指标定义》（模板）',
      html: `<div class="table-wrap"><table class="table" style="font-size:12.5px"><thead><tr><th>验收维度</th><th>基线采集方式</th><th>平台核算口径</th><th>验收凭证</th></tr></thead>
      <tbody>
        <tr><td>计算与调用效率</td><td>记录人工完成单次评估所需工时</td><td>（人工耗时 − 复用耗时）× 实际调用次数</td><td>Library 资产复用流水台账</td></tr>
        <tr><td>机理模型符合度</td><td>现场历史稳态工况参数区间</td><td>铁水温度、焦比等物理量是否在工艺合理区间</td><td>平行对照世界运行曲线与快照</td></tr>
        <tr><td>安全联锁拦截率</td><td>构造超阈值/未授权测试集</td><td>越界参数拦截率 100%，未勾选审批写入拦截率 100%</td><td>边界测试日志与拦截提示截图</td></tr>
        <tr><td>数据主权与脱敏</td><td>核查部署环境与本地存储项</td><td>敏感数据本地私有化存储，API Key 不上传代码库</td><td>部署架构核对单与合规审计单</td></tr>
      </tbody></table></div>`
    }
  };

  const GROWTH_PEOPLE = [
    { id: 'gp1', label: '生产调度骨干', role: '生产计划 / 调度员', lv: 2, items: ['完成排产看板与智能体重排操作', '完成订单插单场景模拟演练', '完成异常工单复核确认流程'] },
    { id: 'gp2', label: '工艺技术骨干', role: '工艺工程师', lv: 2, items: ['独立完成老师傅 IF-THEN 规则录入', '完成炉况诊断结果与机理曲线核对', '掌握规则启停与阈值调整方法'] },
    { id: 'gp3', label: '设备运维骨干', role: '点检 / 维保班组长', lv: 1, items: ['掌握机台健康度查看与异常识别', '完成预防性维保派单流程演练', '完成工单闭环与防重复建单核验'] },
    { id: 'gp4', label: '信息化运维骨干', role: '企业 IT 管理员', lv: 3, items: ['独立完成低代码表单与字段维护', '独立完成本厂资产库收编与权限配置', '掌握本地模型 Key 配置与备份方法'] }
  ];
  const GROWTH_LEVELS = [
    { lv: 1, short: 'L1 会使用', desc: '会看报表与智能体问答，能按标准模板执行业务查询与重排', color: '#0284c7' },
    { lv: 2, short: 'L2 会配置', desc: '会调低代码表单、改规则阈值、设置模板业务参数', color: '#0d9488' },
    { lv: 3, short: 'L3 会收编', desc: '能独立封装新资产入库、组织本厂场景验收与带教', color: '#16a34a' }
  ];

  const DEFAULT_GLOSS = [
    { term: '吨铁干焦比', def: '干焦炭消耗量(kg) ÷ 合格铁水产量(t)，越低代表燃料利用越高效', owner: '高炉工艺组', custom: false },
    { term: '铁水物理热窗口', def: '铁水温度 1493～1516℃ 的优质物理热平衡区间', owner: '值班工长', custom: false },
    { term: '订单准交率', def: '按承诺交期完成交付的订单数 ÷ 到期订单总数 × 100%', owner: '生产计划部', custom: false },
    { term: '综合燃料净成本', def: '焦炭、喷吹煤、热风等燃料成本扣除回收煤气收益后的吨铁净成本', owner: '成本核算岗', custom: false },
    { term: '资产复用节省工时', def: '（人工基准耗时 − 复用耗时）× 实际有效调用次数', owner: '数字化推进办', custom: false }
  ];

  // 一键复用目标场景模板（本地确定性工作流可通过 prompt 关键词路由到真实业务工具）
  const SCENE_PRESETS = [
    { key: 'conv', name: '炼钢车间紧急插单与节拍重排', industry: '钢铁冶金', kind: 'aps', manualHours: 4, estMinutes: 3,
      promptHint: '请调用工具完成紧急插单排产重排评估（插单 排产 重排 换型 准交），优先按换型最小化策略对比重排前后准交率与产线负载，并输出调度调整建议。',
      defaultInput: '紧急插入 3 张高优先级订单，按换型最小化策略重排并评估准交率影响',
      maps: [['源工艺约束模板', '转炉炉次—浇铸批次衔接约束'], ['交期优先级规则', '订单承诺交期 EDD + 插单优先级权重'], ['机台能力口径', '转炉/精炼/连铸工序标准节拍'], ['审批边界', 'AI 沙箱试算 → 调度长确认后正式重排']] },
    { key: 'blast', name: '热风炉与鼓风机温升异常派单', industry: '钢铁冶金', kind: 'maint', manualHours: 2.5, estMinutes: 2,
      promptHint: '请执行维保派单工作流：排查异常机台与温升（维保 工单 异常机台 派单），检索安全规程并对未派单机台创建维保工单。',
      defaultInput: '重点排查高温高负载异常机台并生成维保派单',
      maps: [['温升阈值规则', '主轴/轴承温度偏高与负载联动判据'], ['点检规程库', '设备润滑与冷却水检查要点'], ['防重复建单', '同机台已有进行中工单自动跳过'], ['审批边界', '系统防呆校验 → 班组长确认派单']] },
    { key: 'quality', name: '新产线炉批质量追溯与公差复核', industry: '装备制造', kind: 'quality', manualHours: 3, estMinutes: 3,
      promptHint: '请执行批次质量追溯（追溯 炉批 批次 公差 质量），检索绑定机台与实测明细并输出公差风险结论。',
      defaultInput: '查询批次 261226 的炉批追溯与公差数据',
      maps: [['批次谱系结构', '炉批号—浇铸批次—加工批次绑定'], ['公差判定带', '关键尺寸实测上下公差区间'], ['机台溯源链', '绑定设备编号与工艺参数快照'], ['审批边界', '系统初筛 → 质检工程师复核签发']] },
    { key: 'safe', name: '检维修动火与受限空间票证核对', industry: '通用工业', kind: 'safety', manualHours: 1.5, estMinutes: 1,
      promptHint: '请检索内置安全规程库（安全 规程 动火 受限空间 氧含量）并逐条核对作业前检查项与气体阈值。',
      defaultInput: '动火作业与受限空间氧含量核对要求',
      maps: [['气体分析时限', '动火前 30 分钟内完成气体取样分析'], ['氧含量阈值', '受限空间氧含量 19.5%～21% 合格线'], ['票证审批链', '作业人 → 监护人 → 安全员三级确认'], ['审批边界', '知识库只读引用，严禁跳过现场实测']] }
  ];

  function loadGrowth() {
    try {
      const o = JSON.parse(localStorage.getItem(LS_GROWTH) || 'null');
      if (o && typeof o === 'object' && Object.keys(o).length) return o;
    } catch (e) {}
    const init = {};
    GROWTH_PEOPLE.forEach(p => { init[p.id] = p.lv; });
    return init;
  }
  function saveGrowth(o) { try { localStorage.setItem(LS_GROWTH, JSON.stringify(o)); } catch (e) {} }

  function loadGloss() {
    try {
      const arr = JSON.parse(localStorage.getItem(LS_GLOSS) || 'null');
      if (Array.isArray(arr) && arr.length) return arr;
    } catch (e) {}
    return DEFAULT_GLOSS.slice();
  }
  function saveGloss(arr) { try { localStorage.setItem(LS_GLOSS, JSON.stringify(arr)); } catch (e) {} }

  function getRuleStats() {
    let custom = 0;
    try {
      const arr = JSON.parse(localStorage.getItem(LS_BF_RULES) || '[]');
      if (Array.isArray(arr)) custom = arr.filter(r => !r.builtin).length;
    } catch (e) {}
    let builtin = 0;
    try { if (window.INDSIM && INDSIM.defaultBFRules) builtin = INDSIM.defaultBFRules().length; } catch (e) {}
    let samples = [];
    try {
      const arr = JSON.parse(localStorage.getItem(LS_BF_RULES) || '[]');
      if (Array.isArray(arr)) samples = arr.filter(r => !r.builtin).slice(0, 4);
    } catch (e) {}
    return { custom, builtin, samples };
  }

  function getLibStats() {
    const assets = window.AGENT ? AGENT.listAssets() : [];
    const pub = assets.filter(a => a.status === 'published');
    const drafts = assets.filter(a => a.status !== 'published');
    const customPub = pub.filter(a => !a.builtin).length;
    const totalUses = assets.reduce((s, a) => s + (a.uses || 0), 0);
    const estSaved = Math.round(pub.reduce((s, a) => s + (a.uses * (a.manualHours - a.estMinutes / 60)), 0) * 10) / 10;
    const coreCount = pub.filter(a => a.visibility === 'core_protected').length;
    return { assets, pub, drafts, customPub, totalUses, estSaved, coreCount };
  }

  function viewCocreate() {
    const st = getLibStats();
    const rs = getRuleStats();
    const g = loadGrowth();
    const avgLv = (Object.values(g).reduce((s, v) => s + Number(v || 1), 0) / GROWTH_PEOPLE.length);
    const tabs = [
      ['space', '① 团队空间 · 协同与人员成长'],
      ['assets', '② 企业资产库 · 三层货架与调用'],
      ['reuse', '③ 复用引擎 · 一键复用新场景']
    ];
    return `
      <div class="page-head">
        <div>
          <h1>共创团队与资产中心 <span class="badge badge-green cc-title-badge" style="vertical-align:middle;font-size:12px;margin-left:6px">企业 · 平台 · 人 三位一体</span></h1>
          <p class="page-desc">交付一套系统，沉淀一套本厂专属的数字资产库：团队协同共创、经验黑盒入库、骨干认证上岗、跨场景一键复用</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-primary" onclick="COCREATE.switchTab('reuse')">▶ 演示一键复用闭环</button>
          <button class="btn" onclick="COCREATE.goLibrary()">查看底层 Library 明细 →</button>
        </div>
      </div>

      <div class="cc-kpis" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:14px">
        <div class="card" style="padding:14px 16px;border-top:3px solid #1d4ed8"><div style="font-size:12.5px;color:var(--text-muted)">企业标准库已发布资产</div><div style="font-size:28px;font-weight:800;margin:4px 0">${st.pub.length} <span style="font-size:13px;font-weight:600;color:var(--text-muted)">项</span></div><div style="font-size:11.5px;color:var(--text-secondary)">含本厂共创收编 ${st.customPub} 项 · 待收编草稿 ${st.drafts.length} 项</div></div>
        <div class="card" style="padding:14px 16px;border-top:3px solid #7c3aed"><div style="font-size:12.5px;color:var(--text-muted)">累计复用调用次数</div><div style="font-size:28px;font-weight:800;margin:4px 0;color:#6d28d9">${st.totalUses}</div><div style="font-size:11.5px;color:var(--text-secondary)">核心提示词黑盒保护 ${st.coreCount} 项 · 点调用即真实运行</div></div>
        <div class="card" style="padding:14px 16px;border-top:3px solid #16a34a"><div style="font-size:12.5px;color:var(--text-muted)">估算累计节省人工工时</div><div style="font-size:28px;font-weight:800;margin:4px 0;color:#15803d">${st.estSaved} h</div><div style="font-size:11.5px;color:var(--text-secondary)">按（人工耗时 − 复用耗时）× 调用次数实时核算</div></div>
        <div class="card" style="padding:14px 16px;border-top:3px solid #0d9488"><div style="font-size:12.5px;color:var(--text-muted)">客户团队自主运维准备度</div><div style="font-size:28px;font-weight:800;margin:4px 0;color:#0f766e">${avgLv.toFixed(1)} <span style="font-size:13px;font-weight:600;color:var(--text-muted)">/ 3.0 级</span></div><div style="font-size:11.5px;color:var(--text-secondary)">本厂自定义工艺规则 ${rs.custom} 条 · 内置规则 ${rs.builtin} 条</div></div>
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px">
        ${tabs.map(([k, label]) => `<button class="btn ${curTab === k ? 'btn-primary' : ''}" style="font-size:13.5px;padding:9px 16px" onclick="COCREATE.switchTab('${k}')">${label}</button>`).join('')}
      </div>

      ${curTab === 'space' ? renderSpaceTab() : (curTab === 'assets' ? renderAssetsTab() : renderReuseTab())}
    `;
  }

  /* ---------------- Tab 1：团队空间 · 人 ---------------- */
  function renderSpaceTab() {
    const team = TEAMS.find(t => t.id === curTeam) || TEAMS[0];
    const g = loadGrowth();
    const vals = GROWTH_PEOPLE.map(p => Number(g[p.id] || 1));
    const avgLv = vals.reduce((a, b) => a + b, 0) / vals.length;
    const readyPct = Math.round((avgLv / 3) * 100);

    return `
      <div style="font-size:13px;font-weight:700;color:var(--text-secondary);margin-bottom:8px">进入你的共创团队空间（点击切换不同示范团队，查看对应人机席位与攻坚场景）</div>
      <div class="cc-grid-3" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:14px">
        ${TEAMS.map(t => {
          const active = t.id === team.id;
          return `<div class="card" onclick="COCREATE.selectTeam('${t.id}')" style="cursor:pointer;padding:14px 16px;border:2px solid ${active ? t.color : 'var(--border)'};${active ? 'box-shadow:0 6px 20px rgba(29,78,216,.12)' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px">
              <span class="badge" style="background:${t.color}18;color:${t.color};font-size:11px">${esc(t.tag)}</span>
              ${active ? `<span style="font-size:12px;font-weight:700;color:${t.color}">● 当前空间</span>` : ''}
            </div>
            <div style="font-size:15.5px;font-weight:800;color:var(--text-primary)">${esc(t.name)}</div>
            <div style="font-size:12px;color:var(--text-secondary);margin-top:6px;line-height:1.55">${esc(t.desc)}</div>
          </div>`;
        }).join('')}
      </div>

      <div style="border-radius:14px;padding:20px 24px;margin-bottom:16px;background:linear-gradient(120deg,#0f2557 0%,#1d4ed8 62%,#0e7490 100%);color:#fff">
        <div class="cc-banner-row" style="display:flex;justify-content:space-between;align-items:flex-start;gap:18px;flex-wrap:wrap">
          <div style="flex:1;min-width:260px">
            <div style="font-size:12px;opacity:.85;letter-spacing:1px;font-weight:600">CHQ 工业数智云 · 企业专属智能化共创空间（演示样板）</div>
            <div style="font-size:23px;font-weight:900;margin:6px 0 8px">${esc(team.name)}</div>
            <div style="font-size:13px;opacity:.92;line-height:1.65">当前联合攻坚课题：<b>${esc(team.focus)}</b><br>组织方式：平台 4 专精岗 + 客户业务骨干 + 硅基智能体群结对作业；项目成果统一沉淀至本企业 Library 资产库与工艺规则库。</div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <div style="background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22);border-radius:10px;padding:10px 16px;min-width:112px"><div style="font-size:11.5px;opacity:.85">客户骨干认证均值</div><div style="font-size:24px;font-weight:900;margin-top:2px">${avgLv.toFixed(1)} <span style="font-size:12px;font-weight:500">/ 3</span></div></div>
            <div style="background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22);border-radius:10px;padding:10px 16px;min-width:112px"><div style="font-size:11.5px;opacity:.85">自主运维准备度</div><div style="font-size:24px;font-weight:900;margin-top:2px">${readyPct}%</div></div>
          </div>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:6px">
        <div style="font-weight:800;font-size:15px">人机结对协作席位（平台专精岗 × 客户骨干角色） <span style="font-weight:500;font-size:12px;color:var(--text-muted)">· 点击交付物名称可直接查看结构化内容</span></div>
      </div>
      <div class="cc-grid-4" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:18px">
        ${SEAT_GROUPS.map((s, idx) => `<div class="card" style="padding:15px;border-top:4px solid ${s.color};display:flex;flex-direction:column;gap:9px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:4px">
            <span style="font-size:15px;font-weight:800">${esc(s.roleName)}</span>
            <span class="badge" style="font-size:10.5px;background:${s.color}16;color:${s.color}">三方结对</span>
          </div>
          <div style="font-size:12px;line-height:1.6;background:var(--bg-subtle);padding:8px 10px;border-radius:6px">
            <div>🤝 <b>结对客户角色：</b>${esc(s.customerRole)}</div>
            <div style="margin-top:3px">🤖 <b>硅基助手：</b>${esc(s.agentRole)}</div>
          </div>
          <div style="font-size:12px;color:var(--text-secondary);line-height:1.55">${esc(s.summary)}</div>
          <div>
            <div style="font-size:11px;color:var(--text-muted);margin-bottom:4px">${esc(s.stage)} · ${s.progress}%</div>
            <div style="height:5px;background:var(--border);border-radius:3px"><div style="height:100%;width:${s.progress}%;background:${s.color};border-radius:3px"></div></div>
          </div>
          <div style="font-size:11.5px">
            <div style="color:var(--text-muted);margin-bottom:3px">核心交付物（点看内容）：</div>
            ${s.docs.map(d => `<a href="javascript:void(0)" onclick="COCREATE.openDoc('${d}')" style="display:block;color:var(--brand-600,#1d4ed8);font-weight:600;text-decoration:none;padding:3px 0">📄 《${esc(d)}》</a>`).join('')}
          </div>
          <button class="btn btn-sm" style="margin-top:auto" onclick="COCREATE.openSeatMatrix(${idx})">查看 5 阶段协同分工 →</button>
        </div>`).join('')}
      </div>

      <div class="card" style="padding:16px 18px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">
          <div>
            <b style="font-size:15px">客户骨干成长认证看板（L1 会用 → L2 会配 → L3 会收编）</b>
            <div style="font-size:12px;color:var(--text-secondary);margin-top:3px">把「陪跑」做成可考核的晋级标准：每次项目交付同步培养客户自己的运营骨干，认证结果保存在本机浏览器。</div>
          </div>
          <button class="btn btn-sm" onclick="COCREATE.resetGrowth()">重置演示台账</button>
        </div>
        <div class="cc-grid-3" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:14px">
          ${GROWTH_LEVELS.map(l => `<div style="padding:10px 12px;border-radius:8px;background:${l.color}12;border-left:4px solid ${l.color}">
            <div style="font-weight:800;color:${l.color};font-size:13px">${esc(l.short)}</div>
            <div style="font-size:12px;color:var(--text-secondary);margin-top:3px;line-height:1.5">${esc(l.desc)}</div>
          </div>`).join('')}
        </div>
        <div class="cc-grid-4" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px">
          ${GROWTH_PEOPLE.map(p => {
            const lv = Number(g[p.id] || 1);
            const meta = GROWTH_LEVELS[lv - 1];
            return `<div style="border:1px solid var(--border);border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:8px">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                <b style="font-size:13.5px">${esc(p.label)}</b>
                <span class="badge" style="background:${meta.color}18;color:${meta.color};font-weight:800">${meta.short}</span>
              </div>
              <div style="font-size:11.5px;color:var(--text-muted)">岗位：${esc(p.role)}</div>
              <div style="height:6px;background:var(--border);border-radius:3px"><div style="height:100%;width:${(lv / 3) * 100}%;background:${meta.color};border-radius:3px"></div></div>
              <div style="font-size:11.5px;color:var(--text-secondary);line-height:1.55">${p.items.slice(0, lv).map(t => '✓ ' + esc(t)).join('<br>')}</div>
              <button class="btn btn-sm ${lv < 3 ? 'btn-primary' : ''}" ${lv < 3 ? '' : 'disabled'} onclick="COCREATE.promoteGrowth('${p.id}')">${lv < 3 ? '▶ 模拟考核通过 · 晋级下一级' : '✔ 已达最高级 · 可独立带教'}</button>
            </div>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  /* ---------------- Tab 2：企业资产库 ---------------- */
  function assetCardHTML(a, sourceLabel) {
    const isDraft = a.status !== 'published';
    const badge = isDraft
      ? `<span class="badge badge-amber">私有草稿 · 待收编</span>`
      : (a.visibility === 'core_protected' ? `<span class="badge" style="background:#ede9fe;color:#5b21b6">🔒 黑盒封装保护</span>` : `<span class="badge badge-green">共享模板</span>`);
    const tag = a.builtin ? `<span class="badge">平台预置</span>` : `<span class="badge badge-green">本厂共创</span>`;
    return `<div class="card" style="padding:15px;border-top:3px solid ${isDraft ? '#d97706' : '#1d4ed8'};display:flex;flex-direction:column;gap:8px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
        <span style="font-family:var(--mono);font-size:11.5px;color:var(--text-muted)">${esc(a.code)} · v${a.version}</span>
        <span style="display:flex;gap:4px;flex-wrap:wrap">${tag}${badge}</span>
      </div>
      <div style="font-size:14.5px;font-weight:800;color:var(--text-primary)">${esc(a.name)}</div>
      <div style="font-size:12.5px;color:var(--text-secondary);line-height:1.55;flex:1">${esc(a.desc)}</div>
      <div style="font-size:11.5px;color:var(--text-muted);display:flex;gap:10px;flex-wrap:wrap">
        <span>人工 ${a.manualHours}h → 复用 ${a.estMinutes}min</span><span style="font-weight:700;color:#1d4ed8">已复用 ${a.uses} 次</span>
      </div>
      <div style="font-size:11.5px;padding:6px 9px;background:var(--bg-subtle);border-radius:5px;color:var(--text-muted)">
        ${a.visibility === 'core_protected' && !isDraft ? 'Prompt 模板：<code>••••••••••（核心逻辑已黑盒封装，调用方不可见原文）</code>' : '模板逻辑：<code>' + esc(String(a.prompt).slice(0, 46)) + '…</code>'}
      </div>
      <div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:2px">
        ${isDraft
          ? `<button class="btn btn-sm" style="border-color:#16a34a;color:#16a34a;font-weight:700" onclick="COCREATE.publishHere('${a.code}')">✔ 收编发布至本厂标准库</button>`
          : `<button class="btn btn-sm btn-primary" onclick="COCREATE.toggleRunPanel('${a.code}')">▶ 黑盒调用运行</button>`}
        <button class="btn btn-sm" onclick="COCREATE.reuseAsset('${a.code}')">以此为基础复用 →</button>
      </div>
    </div>`;
  }

  function renderRunPanel() {
    if (!runState.code) return '';
    const a = (window.AGENT ? AGENT.listAssets() : []).find(x => x.code === runState.code);
    if (!a) return '';
    return `<div class="card" style="padding:16px;margin-bottom:14px;border:2px solid #1d4ed8;background:var(--bg-panel)">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <b style="font-size:14.5px">▶ 黑盒资产调用台：${esc(a.name)} <span style="font-size:12px;font-weight:500;color:var(--text-muted)">（${esc(a.code)}）</span></b>
        <button class="btn btn-sm" onclick="COCREATE.closeRunPanel()">收起 ✕</button>
      </div>
      <div style="font-size:12px;color:var(--text-secondary);margin-bottom:8px">底层提示词与工具链已封装保护，您只需填写本次业务参数。运行将真实调用平台工具引擎，完成后复用次数与节省工时实时更新。</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <input id="ccAssetRunInput" class="input" style="flex:1;min-width:220px" value="${esc(runState.input || defaultAssetInput(a))}" placeholder="输入业务参数或场景描述">
        <button class="btn btn-primary" ${runState.running ? 'disabled' : ''} onclick="COCREATE.execRunHere('${a.code}')">${runState.running ? '正在调用工具运行…' : '立即运行资产'}</button>
      </div>
      ${runState.html ? `<div style="margin-top:12px;padding:12px;background:var(--bg-subtle);border-radius:8px;border-left:4px solid #16a34a">${runState.html}</div>` : ''}
    </div>`;
  }
  function defaultAssetInput(a) {
    if (a.kind === 'safety') return '动火作业与受限空间氧含量的具体要求';
    if (a.kind === 'quality') return '查询批次 261226 的追溯数据';
    if (a.kind === 'maint') return '排查异常机台并自动派单维保';
    return '按当前车间实时状态执行排产重排评估';
  }

  function renderAssetsTab() {
    const st = getLibStats();
    const rs = getRuleStats();
    let bodyHtml = '';
    if (curShelf === 'co') {
      // 本厂共创优先，后接平台模板，全部来自统一 AGENT 库
      bodyHtml = `
        ${renderRunPanel()}
        <div style="font-size:12.5px;color:var(--text-secondary);margin-bottom:10px">以下资产直接读取平台统一的 Library 引擎：本厂项目共创与复用生成的资产排在前列；私有草稿收编发布后，企业全员即可调用。您也可到「AI 智能体工坊 → Library」交叉核对，数据完全同步。</div>
        <div class="cc-grid-2" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">
          ${st.assets.map(a => assetCardHTML(a)).join('')}
        </div>`;
    } else if (curShelf === 'mkt') {
      const sandboxes = [
        { title: '高炉炉温寻优与三维平行对照沙盘', desc: '内置高炉热平衡代理机理模型、三维双世界对照与老师傅规则引擎，AI 提案须经硬联锁校验与工长签字下发。', key: 'bfagent', tag: '流程工业 · 机理复现', color: '#1d4ed8' },
        { title: '港口泊位调度与大风应急沙盘', desc: '三维集装箱码头与泊位甘特联动，支持大风封港情景一键应急推演，重新计算泊位占用与作业窗口。', key: 'portagent', tag: '港航物流 · 应急推演', color: '#0d9488' },
        { title: '煤矿视觉复核与选煤寻优沙盘', desc: '高置信样本自动入池、低置信样本由人工一次性复核并回流模型；洗选配比按质量约束实时寻优。', key: 'mineralagent', tag: '能源矿山 · 人机闭环', color: '#7c3aed' }
      ];
      bodyHtml = `
        <div style="font-weight:800;font-size:14.5px;margin-bottom:10px">预置智能体模板货架（选中即可改造为本厂定制版）</div>
        <div class="cc-grid-2" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-bottom:20px">
          ${st.assets.filter(a => a.builtin).map(a => assetCardHTML(a)).join('')}
        </div>
        <div style="font-weight:800;font-size:14.5px;margin-bottom:10px">行业机理沙盘应用货架（点击直达真系统实操）</div>
        <div class="cc-grid-3" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">
          ${sandboxes.map(s => `<div class="card" style="padding:16px;border-top:4px solid ${s.color};display:flex;flex-direction:column;gap:9px">
            <span class="badge" style="align-self:flex-start;background:${s.color}15;color:${s.color}">${esc(s.tag)}</span>
            <div style="font-size:15.5px;font-weight:800">${esc(s.title)}</div>
            <div style="font-size:12.5px;color:var(--text-secondary);line-height:1.65;flex:1">${esc(s.desc)}</div>
            <button class="btn btn-primary btn-sm" style="align-self:flex-start" onclick="App.go('${s.key}')">进入真沙盘实操 →</button>
          </div>`).join('')}
        </div>`;
    } else {
      const gloss = loadGloss();
      bodyHtml = `
        <div class="cc-grid-2" style="display:grid;grid-template-columns:1.15fr 1fr;gap:14px">
          <div class="card" style="padding:16px">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
              <b style="font-size:14.5px">本厂业务名词与口径词典</b>
              <span class="badge badge-green">已收录 ${gloss.length} 个标准词条</span>
            </div>
            <div style="font-size:12px;color:var(--text-secondary);margin-bottom:10px">沉淀企业自己的「业务语言」，让智能体与数据模型使用统一口径。支持现场录入新词条并持久化保存。</div>
            <div class="table-wrap" style="max-height:330px;overflow-y:auto"><table class="table" style="font-size:12px">
              <thead><tr><th>业务名词</th><th>计算口径 / 定义</th><th>归口岗位</th><th></th></tr></thead>
              <tbody>
                ${gloss.map((g, i) => `<tr><td style="font-weight:700;white-space:nowrap">${esc(g.term)}</td><td>${esc(g.def)}</td><td style="white-space:nowrap">${esc(g.owner)}</td><td>${g.custom ? `<button class="btn btn-sm" style="padding:2px 7px;color:#dc2626" onclick="COCREATE.delGloss(${i})">删</button>` : ''}</td></tr>`).join('')}
              </tbody>
            </table></div>
            <div style="margin-top:12px;display:grid;grid-template-columns:1fr;gap:7px">
              <input id="ccGlossTerm" class="input" placeholder="新名词名称（如：高炉休风率）">
              <input id="ccGlossDef" class="input" placeholder="计算口径或业务定义（如：休风时间 ÷ 日历作业时间 × 100%）">
              <div style="display:flex;gap:8px"><input id="ccGlossOwner" class="input" style="flex:1" placeholder="归口岗位（如：炼铁厂生产技术科）"><button class="btn btn-primary" onclick="COCREATE.addGloss()">+ 收录词条</button></div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px">
            <div class="card" style="padding:16px;border-left:4px solid #0d9488">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
                <b style="font-size:14.5px">本厂老师傅经验规则库</b>
                <span class="badge badge-green">内置 ${rs.builtin} 条 + 本厂自定义 ${rs.custom} 条</span>
              </div>
              <div style="font-size:12.5px;color:var(--text-secondary);margin-top:8px;line-height:1.65">把老师傅「凭经验看炉况、调参数」的手艺转化为可执行的 IF-THEN 规则，无需训练大模型即可在现场即时生效，经验保存在企业本地。</div>
              ${rs.samples.length ? `<div style="margin-top:8px;font-size:12px;background:var(--bg-subtle);padding:8px 10px;border-radius:6px">${rs.samples.map(r => `<div style="padding:2px 0">▸ <b>${esc(r.name || r.id)}</b>：${esc(r.metric || '')} ${esc(r.op || '')} ${esc(r.threshold != null ? r.threshold : '')} → ${esc(String(r.actionText || '').slice(0, 32))}</div>`).join('')}</div>` : ''}
              <button class="btn btn-sm btn-primary" style="margin-top:10px" onclick="COCREATE.goRules()">去录入 / 管理本厂工艺规则 →</button>
            </div>
            <div class="card" style="padding:16px;border-left:4px solid #7c3aed">
              <b style="font-size:14px">企业资产治理三条底线</b>
              <div style="font-size:12.5px;color:var(--text-secondary);margin-top:8px;line-height:1.8">
                <div>🔒 <b>IP 黑盒保护</b>：核心提示词与算法封装，客户只填参数调用，保护平台知识产权。</div>
                <div>🏠 <b>数据本地归属</b>：工艺规则、词条口径、复用台账保存在本机/本地私有化环境，不上传公共仓库。</div>
                <div>🛡️ <b>写路径硬联锁</b>：AI 提案须过参数联锁校验与人工签字审批，越界参数 0 项写入。</div>
              </div>
            </div>
          </div>
        </div>`;
    }

    return `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
        ${[['co', '本厂资产库（含共创与收编）'], ['mkt', '平台预置模板与沙盘货架'], ['ctx', '本厂私有规则与口径语境库']].map(([k, t]) => `<button class="btn btn-sm ${curShelf === k ? 'btn-primary' : ''}" style="font-size:12.5px;padding:7px 13px" onclick="COCREATE.switchShelf('${k}')">${t}</button>`).join('')}
      </div>
      ${bodyHtml}
    `;
  }

  /* ---------------- Tab 3：一键复用引擎 ---------------- */
  function renderReuseTab() {
    const st = getLibStats();
    const sources = st.pub;
    const scene = SCENE_PRESETS.find(s => s.key === curSceneKey) || SCENE_PRESETS[0];
    const nameVal = customSceneName || scene.name;
    const srcObj = sources.find(a => a.code === curReuseSource) || sources[0];
    const stepLabels = [
      '提取源模板参数框架与工具调用链',
      '映射目标场景业务名词与数据口径',
      '挂载硬联锁约束与人工审批边界',
      '生成本厂资产草稿并写入 Library'
    ];
    return `
      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:14px" class="cc-steps-grid">
        ${stepLabels.map((t, i) => { const stStyle = reuseStepsDone > i ? 'background:#dcfce7;color:#166534' : (reuseStepsDone === i && reuseBusy ? 'background:#dbeafe;color:#1e40af' : 'background:var(--bg-subtle)'); return `<div style="padding:10px 12px;border-radius:8px;font-size:12px;font-weight:700;${stStyle};border:1px solid var(--border)">
          ${reuseStepsDone > i ? '✓ ' : (i + 1) + '. '}${esc(t)}
        </div>`; }).join('')}
      </div>

      <div class="cc-grid-2" style="display:grid;grid-template-columns:0.95fr 1.05fr;gap:14px;align-items:start">
        <div class="card" style="padding:16px 18px">
          <b style="font-size:15px">第一步：选择复用来源与目标场景</b>
          <div style="margin-top:12px">
            <label style="font-size:12px;font-weight:700;color:var(--text-secondary)">复用源模板（来自企业标准库已发布资产）</label>
            <select id="ccSourceSelect" class="input" style="width:100%;margin-top:5px" onchange="COCREATE.changeSource(this.value)">
              ${sources.map(a => `<option value="${esc(a.code)}" ${srcObj && a.code === srcObj.code ? 'selected' : ''}>${esc(a.code)} · ${esc(a.name)}（已复用 ${a.uses} 次）</option>`).join('')}
            </select>
          </div>
          <div style="margin-top:14px">
            <label style="font-size:12px;font-weight:700;color:var(--text-secondary)">选择目标业务场景模板（映射口径与工具链）</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px" class="cc-scene-grid">
              ${SCENE_PRESETS.map(s => `<div onclick="COCREATE.selectScene('${s.key}')" style="cursor:pointer;padding:10px;border-radius:8px;border:2px solid ${s.key === scene.key ? '#1d4ed8' : 'var(--border)'};background:${s.key === scene.key ? 'rgba(37,99,235,.07)' : 'transparent'}">
                <div style="font-size:12.5px;font-weight:800;color:var(--text-primary);line-height:1.4">${esc(s.name)}</div>
                <div style="font-size:11px;color:var(--text-muted);margin-top:4px">人工 ${s.manualHours}h → 复用约 ${s.estMinutes}min</div>
              </div>`).join('')}
            </div>
          </div>
          <div style="margin-top:12px">
            <label style="font-size:12px;font-weight:700;color:var(--text-secondary)">本厂新资产名称（可自定义修改）</label>
            <input id="ccNewAssetName" class="input" style="width:100%;margin-top:5px" value="${esc(nameVal)}" oninput="COCREATE.onNameInput(this.value)">
          </div>
          <button class="btn btn-primary" style="width:100%;margin-top:16px;padding:11px;font-size:14px" ${reuseBusy ? 'disabled' : ''} onclick="COCREATE.runReusePipeline()">
            ${reuseBusy ? '正在执行复用映射流水线…' : '▶ 一键复用 · 生成新场景资产草稿'}
          </button>
          <div style="font-size:11.5px;color:var(--text-muted);margin-top:10px;line-height:1.6">说明：本操作真实调用平台 Library 入库接口创建「私有草稿」并保存至本机浏览器，不会覆盖内置模板。生成后可直接用新业务数据试跑，验证通过后再收编发布。</div>
        </div>

        <div>
          <div class="card" style="padding:16px 18px;min-height:260px">
            <b style="font-size:15px">第二步：查看映射结果、现场试跑与收编发布</b>
            ${reuseDraft ? renderReuseResultCard() : `<div style="padding:32px 14px;text-align:center;color:var(--text-muted);font-size:13px;line-height:1.8">
              <div style="font-size:30px;margin-bottom:8px">🧩</div>
              尚未生成本轮复用草稿<br>在左侧选好源模板与目标场景后，点击「▶ 一键复用」<br><span style="font-size:12px">生成后这里将展示规则/口径映射表、审批边界和可运行的真资产卡片</span>
            </div>`}
          </div>
          ${reuseTrialHtml ? `<div class="card" style="padding:16px;margin-top:12px;border-left:4px solid #16a34a">
            <div style="font-weight:800;font-size:14px;margin-bottom:8px">🧪 新场景资产试跑输出（真实工具执行结果）</div>
            ${reuseTrialHtml}
          </div>` : ''}
          <div class="card" style="padding:13px 16px;margin-top:12px;background:var(--bg-subtle)">
            <div style="font-size:12.5px;font-weight:700;margin-bottom:5px">跨模块数据一致性验证（点过去当场核对，非孤立演示页）</div>
            <div style="font-size:12px;color:var(--text-secondary);line-height:1.7">本页创建/收编的资产与「AI 智能体工坊 → Library」读写同一份数据库；试跑若调用 APS 重排或维保派单，会真实改变「APS 高级智能排产」与「设备管理」中的生产数据。</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
              <button class="btn btn-sm" onclick="COCREATE.goLibrary()">去 Library 核对资产列表 →</button>
              <button class="btn btn-sm" onclick="App.go('schedule')">去 APS 甘特核对排产 →</button>
              <button class="btn btn-sm" onclick="App.go('iot')">去设备工单核对派单 →</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderReuseResultCard() {
    const d = reuseDraft;
    const s = reuseDraftScene;
    const isDraft = d.status !== 'published';
    return `<div style="margin-top:12px;display:flex;flex-direction:column;gap:10px">
      <div style="padding:12px 14px;border-radius:8px;background:rgba(37,99,235,.08);border:1px solid rgba(37,99,235,.25)">
        <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;align-items:center">
          <span style="font-family:var(--mono);font-size:12px;font-weight:700;color:#1d4ed8">${esc(d.code)} · v1</span>
          <span style="display:flex;gap:5px">${isDraft ? '<span class="badge badge-amber">已入库 · 私有草稿</span>' : '<span class="badge badge-green">✔ 已收编发布至本厂标准库</span>'}<span class="badge" style="background:#ede9fe;color:#5b21b6">🔒 核心逻辑黑盒封装</span></span>
        </div>
        <div style="font-size:16px;font-weight:900;margin:6px 0 3px">${esc(d.name)}</div>
        <div style="font-size:12px;color:var(--text-secondary)">复用自源模板：<b>${esc(d.sourceName)}</b> · 目标行业：${esc(s.industry)} · 人工 ${s.manualHours}h → 复用约 ${s.estMinutes}min</div>
      </div>
      <div class="table-wrap"><table class="table" style="font-size:12px"><thead><tr><th style="width:32%">映射维度</th><th>目标场景继承与转换结果</th></tr></thead>
        <tbody>${s.maps.map(([k, v]) => `<tr><td style="font-weight:700">${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</tbody>
      </table></div>
      <div style="font-size:12px">
        <label style="font-weight:700;color:var(--text-secondary)">本次试跑输入业务参数</label>
        <input id="ccTrialInput" class="input" style="width:100%;margin-top:4px" value="${esc(s.defaultInput)}">
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-primary btn-sm" onclick="COCREATE.runTrial('${d.code}')">▶ 立即用业务数据试跑</button>
        ${isDraft ? `<button class="btn btn-sm" style="background:#16a34a;color:#fff;border-color:#16a34a;font-weight:700" onclick="COCREATE.publishDraft('${d.code}')">✔ 收编发布进本厂标准库</button>` : `<button class="btn btn-sm btn-primary" onclick="COCREATE.goLibrary()">去 Library 调用已发布资产 →</button>`}
      </div>
    </div>`;
  }

  /* ---------------- 交互动作 ---------------- */
  function switchTab(t) { curTab = t; App.render(); }
  function switchShelf(s) { curShelf = s; runState.code = null; App.render(); }
  function selectTeam(id) {
    curTeam = id;
    const t = TEAMS.find(x => x.id === id);
    if (t) {
      curSceneKey = t.sceneDefault || 'conv';
      customSceneName = '';
      const st = getLibStats();
      const match = st.pub.find(a => (t.keywords || []).some(k => a.kind === k)) || st.pub[0];
      if (match) curReuseSource = match.code;
    }
    App.render();
  }
  function openDoc(key) {
    const d = DOC_CONTENT[key];
    if (!d) return;
    UI.modal(d.title, d.html, `<button class="btn btn-primary" onclick="UI.closeModal()">关闭</button>`);
  }
  function openSeatMatrix(idx) {
    const s = SEAT_GROUPS[idx];
    if (!s) return;
    UI.modal(esc(s.roleName) + ' × 五阶段碳硅协同分工表', `
      <div style="font-size:12px;color:var(--text-secondary);margin-bottom:10px">结对客户角色：${esc(s.customerRole)} ｜ 硅基协同助手：${esc(s.agentRole)}</div>
      <div class="table-wrap"><table class="table" style="font-size:12px;min-width:620px">
        <thead><tr><th>阶段</th><th>工程师（碳基）职责</th><th>智能体（硅基）协同</th><th>标准交付物</th></tr></thead>
        <tbody>${s.stages.map((r, i) => `<tr><td style="font-weight:700;white-space:nowrap">${esc(STAGE_NAMES[i])}</td><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td style="font-weight:600;color:#1d4ed8">${esc(r[2])}</td></tr>`).join('')}</tbody>
      </table></div>`,
      `<button class="btn btn-primary" onclick="UI.closeModal()">关闭</button>`);
  }
  function promoteGrowth(pid) {
    const g = loadGrowth();
    const cur = Number(g[pid] || 1);
    if (cur >= 3) return;
    g[pid] = cur + 1;
    saveGrowth(g);
    App.render();
    UI.toast('考核通过，该骨干已晋级至 ' + GROWTH_LEVELS[g[pid] - 1].short, 'ok');
  }
  function resetGrowth() {
    try { localStorage.removeItem(LS_GROWTH); } catch (e) {}
    App.render();
    UI.toast('客户骨干认证台账已恢复演示初始值', 'ok');
  }

  function publishHere(code) {
    AGENT.publishAsset(code);
    App.render();
    UI.toast('资产已收编发布至企业标准库，全团队可调用', 'ok');
  }
  function toggleRunPanel(code) {
    if (runState.code === code) { runState.code = null; App.render(); return; }
    const a = AGENT.listAssets().find(x => x.code === code);
    runState = { code, input: a ? defaultAssetInput(a) : '', running: false, html: '' };
    App.render();
    setTimeout(() => { const el = document.getElementById('ccAssetRunInput'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 40);
  }
  function closeRunPanel() { runState.code = null; runState.html = ''; App.render(); }

  async function execRunHere(code) {
    if (runState.running) return;
    const el = document.getElementById('ccAssetRunInput');
    runState.input = el ? el.value : '';
    runState.running = true;
    runState.html = `<span style="color:#1d4ed8;font-size:13px">正在调用平台业务工具执行资产 ${esc(code)}，请稍候…</span>`;
    App.render();
    try {
      const r = await AGENT.runAsset(code, runState.input, () => {});
      runState.running = false;
      runState.html = `<div style="font-size:12px;margin-bottom:7px"><span class="badge ${r.res.mode === 'llm' ? 'badge-green' : 'badge-green'}">${esc(r.res.engineLabel)}</span> <span style="color:var(--text-muted)">耗时 ${(r.res.durationMs / 1000).toFixed(2)}s · 本次估算节省 ${r.savedHours}h · 复用计数已 +1</span></div>
        <div style="font-size:13px;line-height:1.7;color:var(--text-primary)">${fmt(r.res.text)}</div>`;
    } catch (err) {
      runState.running = false;
      runState.html = `<span style="color:#dc2626">运行异常：${esc(err.message || err)}</span>`;
    }
    App.render();
    setTimeout(() => { const panel = document.getElementById('ccAssetRunInput'); if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 30);
  }

  function addGloss() {
    const t = (document.getElementById('ccGlossTerm') || {}).value || '';
    const d = (document.getElementById('ccGlossDef') || {}).value || '';
    const o = (document.getElementById('ccGlossOwner') || {}).value || '';
    if (!t.trim() || !d.trim()) { UI.toast('请填写名词名称与计算口径定义', 'warn'); return; }
    const arr = loadGloss();
    arr.push({ term: t.trim(), def: d.trim(), owner: o.trim() || '业务部门', custom: true });
    saveGloss(arr);
    App.render();
    UI.toast('新词条已收录进本厂口径词典', 'ok');
  }
  function delGloss(i) {
    const arr = loadGloss();
    arr.splice(i, 1);
    saveGloss(arr.length ? arr : DEFAULT_GLOSS.slice());
    App.render();
  }

  function changeSource(code) { curReuseSource = code; App.render(); }
  function selectScene(k) { curSceneKey = k; customSceneName = ''; App.render(); }
  function onNameInput(v) { customSceneName = v; }
  function reuseAsset(code) {
    curReuseSource = code;
    curTab = 'reuse';
    App.render();
  }

  async function runReusePipeline() {
    if (reuseBusy) return;
    reuseBusy = true;
    reuseStepsDone = 0;
    reuseTrialHtml = '';
    curTab = 'reuse';
    App.render();
    const steps = [1, 2, 3, 4];
    for (const n of steps) {
      await new Promise(r => setTimeout(r, 320));
      reuseStepsDone = n;
      App.render();
    }
    const s = SCENE_PRESETS.find(x => x.key === curSceneKey) || SCENE_PRESETS[0];
    const all = AGENT.listAssets();
    const src = all.find(a => a.code === curReuseSource) || all[0];
    const inputEl = document.getElementById('ccNewAssetName');
    const name = (inputEl && inputEl.value.trim()) || customSceneName || s.name;
    customSceneName = name;
    const prompt = s.promptHint + ' 【复用源模板「' + (src ? src.name : '') + '」方法框架】请结合业务输入给出可落地的结构化结论与执行结果。';
    const item = AGENT.saveNewAsset({
      name: name,
      industry: s.industry,
      visibility: 'core_protected',
      kind: s.kind,
      manualHours: s.manualHours,
      estMinutes: s.estMinutes,
      desc: `由源模板「${src ? src.name : '平台模板'}」一键复用至「${name}」场景，继承核心工具链与参数框架，并挂载本厂硬联锁与审批边界。`,
      prompt: prompt
    });

    reuseDraft = Object.assign({}, item, { sourceName: src ? src.name : '' });
    reuseDraftScene = s;
    reuseBusy = false;
    reuseStepsDone = 4;
    App.render();
    UI.toast('已生成私有草稿 ' + item.code + '，可立即试跑或收编发布', 'ok');
  }

  async function runTrial(code) {
    const inp = document.getElementById('ccTrialInput');
    const q = (inp && inp.value.trim()) || (reuseDraftScene && reuseDraftScene.defaultInput) || '';
    reuseTrialHtml = `<div style="color:#1d4ed8;font-size:13px">正在调用平台工具执行「${esc(reuseDraft ? reuseDraft.name : code)}」…</div>`;
    App.render();
    try {
      const r = await AGENT.runAsset(code, q, () => {});
      reuseTrialHtml = `<div style="font-size:12px;margin-bottom:8px"><span class="badge badge-green">${esc(r.res.engineLabel)}</span> <span style="color:var(--text-muted)">耗时 ${(r.res.durationMs / 1000).toFixed(2)}s · 本次节省约 ${r.savedHours}h · 复用流水已写入台账</span></div>
        <div style="font-size:13px;line-height:1.75;background:var(--bg-subtle);padding:11px;border-radius:6px">${fmt(r.res.text)}</div>`;
    } catch (e) {
      reuseTrialHtml = `<div style="color:#dc2626;font-size:13px">试跑异常：${esc(e.message || e)}</div>`;
    }
    App.render();
  }

  function publishDraft(code) {
    AGENT.publishAsset(code);
    if (reuseDraft && reuseDraft.code === code) reuseDraft.status = 'published';
    App.render();
    UI.toast('资产已收编发布进入本厂标准库，可在任意模块复用', 'ok');
  }

  function goLibrary() {
    App.go('ai');
    setTimeout(() => { try { if (window.AGSTUDIO) AGSTUDIO.switchTab('library'); } catch (e) {} }, 60);
  }
  function goRules() {
    App.go('bfagent');
    setTimeout(() => { try { if (window.BFSANDBOX) BFSANDBOX.setTab('rules'); } catch (e) {} }, 60);
  }

  window.COCREATE = {
    viewCocreate, switchTab, switchShelf, selectTeam,
    openDoc, openSeatMatrix, promoteGrowth, resetGrowth,
    publishHere, toggleRunPanel, closeRunPanel, execRunHere,
    addGloss, delGloss, changeSource, selectScene, onNameInput,
    reuseAsset, runReusePipeline, runTrial, publishDraft,
    goLibrary, goRules
  };
})();
