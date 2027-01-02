/* ==========================================================================
   AGENT 运行时：OpenAI 兼容大模型 Function Calling 引擎 + 真实系统工具 + Library 资产库
   - Key 仅存使用者本机 localStorage，绝不硬编码进源码或上传仓库
   - 未配置 Key 时使用本地确定性工作流，界面明确标注运行引擎类型，绝不冒称大模型输出
   - 所有工具真实读写 ENGINE.state，修改排产策略与生成维保工单立即反映到系统全局
   ========================================================================== */
(function () {
  const LLM_KEY = 'chq_agent_llm_v1';
  const ASSETS_KEY = 'chq_agent_custom_assets_v1';
  const USES_KEY = 'chq_agent_asset_uses_v1';
  const FLOW_LOG_KEY = 'chq_agent_reuse_logs_v1';
  const EVAL_KEY = 'chq_fdu_eval_v1';

  const PRESETS = {
    bailian: { label: '阿里云百炼（千问 Qwen）', url: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', model: 'qwen-plus' },
    bailian_turbo: { label: '阿里云百炼（Qwen Turbo 快速）', url: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', model: 'qwen-turbo' },
    deepseek: { label: 'DeepSeek 深度求索', url: 'https://api.deepseek.com/chat/completions', model: 'deepseek-chat' },
    custom: { label: '自定义 OpenAI 兼容接口', url: '', model: '' }
  };

  function getLLM() {
    try {
      const c = JSON.parse(localStorage.getItem(LLM_KEY) || 'null');
      if (c && typeof c === 'object') return { preset: c.preset || 'bailian', url: c.url || '', model: c.model || '', key: c.key || '' };
    } catch (e) {}
    return { preset: 'bailian', url: PRESETS.bailian.url, model: PRESETS.bailian.model, key: '' };
  }
  function saveLLM(cfg) {
    localStorage.setItem(LLM_KEY, JSON.stringify({ preset: cfg.preset || 'custom', url: cfg.url || '', model: cfg.model || '', key: cfg.key || '' }));
  }
  function clearLLM() {
    localStorage.setItem(LLM_KEY, JSON.stringify({ preset: 'bailian', url: PRESETS.bailian.url, model: PRESETS.bailian.model, key: '' }));
  }
  function maskKey(k) {
    if (!k) return '';
    if (k.length < 12) return '••••••';
    return k.slice(0, 4) + '••••••••' + k.slice(-4);
  }

  /* ---------------- 真实业务工具函数（Function Calling Tools） ---------------- */
  function snapshotData() {
    const S = ENGINE.state;
    const ms = S.machines.map(m => ({ id: m.id, name: m.name, status: m.status, temp: +m.temp.toFixed(1), load: m.load, health: m.health, oee: m.oee }));
    const orders = (S.orders || []).slice(0, 8).map(o => ({ id: o.id, product: o.prod, qty: o.qty, dueDays: o.dueDays, priority: o.prio, customer: o.customer }));
    const avgOee = +(S.machines.reduce((a, b) => a + b.oee, 0) / S.machines.length).toFixed(1);
    const openWO = S.maintOrders.filter(w => w.status !== '已完成');
    return {
      strategy: S.scheduleStrategy,
      onTimeRate: S.scheduleMeta ? S.scheduleMeta.onTimeRate : null,
      avgOee,
      machineCount: ms.length,
      abnormalMachines: ms.filter(m => m.status !== 'run' || m.health < 80),
      machinesBrief: ms.slice(0, 6),
      pendingOrdersCount: orders.length,
      ordersSample: orders,
      openMaintOrders: openWO.map(w => ({ id: w.id, machineId: w.machineId, status: w.status }))
    };
  }

  const TOOLS_META = [
    {
      type: 'function',
      function: {
        name: 'query_factory_snapshot',
        description: '读取当前车间实时生产快照：机台运行/温度/负载/健康度、异常机台清单、在产订单交期、当前排产策略与准交率、未完结维保工单。',
        parameters: { type: 'object', properties: {}, required: [] }
      }
    },
    {
      type: 'function',
      function: {
        name: 'run_aps_schedule',
        description: '调用平台 APS 排产引擎按指定策略真实重排机台甘特计划，返回重排前后的准交率与排产策略变更。',
        parameters: {
          type: 'object',
          properties: { strategy: { type: 'string', enum: ['edd', 'changeover', 'balance'], description: 'edd=交期优先，changeover=换型最小化，balance=负载均衡' } },
          required: ['strategy']
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'query_quality_trace',
        description: '按批次号或产品型号关键字检索质量正反向追溯台账，返回炉批号、加工机台、关键尺寸实测值与判定结果。',
        parameters: {
          type: 'object',
          properties: { keyword: { type: 'string', description: '批次号或产品/型号关键字，如 261226 或 壳体' } },
          required: ['keyword']
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'create_maintenance_workorder',
        description: '在设备维保系统中真实创建维保工单（若该机台已有未完成工单，引擎会拒绝重复建单并返回原工单号）。',
        parameters: {
          type: 'object',
          properties: {
            machine_id: { type: 'string', description: '设备编号，如 CNC-04、GRD-02' },
            fault_desc: { type: 'string', description: '故障或预警现象说明' }
          },
          required: ['machine_id', 'fault_desc']
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'search_safety_kb',
        description: '检索平台内置的工业安全与工艺规程参考知识库，返回匹配的安全操作规程条目（用于引用规程依据）。',
        parameters: {
          type: 'object',
          properties: { query: { type: 'string', description: '检索关键词，如 动火、受限空间、三坐标、主轴温度' } },
          required: ['query']
        }
      }
    }
  ];

  const SAFETY_KB = [
    { id: 'KB-01', title: '特殊作业动火作业安全要求（GB 30871 通用口径）', text: '动火作业前须办理动火安全作业票，作业前 30 分钟内进行可燃气体分析，合格标准通常为可燃气体爆炸下限小于 4% 时浓度不超过 0.5%，下限大于 4% 时不超过 0.5%（按从严口径核对作业票），现场配备灭火器材并设专职监护人，作业中断超 30 分钟需重新分析。' },
    { id: 'KB-02', title: '受限空间作业氧含量与有毒气体控制', text: '进入受限空间前必须“先通风、再检测、后作业”，氧含量合格范围一般为 19.5%–23.5%，有毒有害气体浓度不超过职业接触限值；作业过程实行连续监测或定时复测，外部设专职监护，严禁在未办理审批和未检测情况下盲目施救。' },
    { id: 'KB-03', title: '机床主轴温升与振动预警处置参考', text: '数控加工中心主轴温度持续高于 65℃ 或超出同批正常机台均值 15℃ 以上、且伴随负载超过 90% 时，应安排降负荷试运行与轴承/润滑状态检查；精密外圆磨床等关键设备健康度低于 60 分（或状态 down）应优先开具维保工单并在排产中切换至备用机台。' },
    { id: 'KB-04', title: '三坐标测量与批次追溯异常判定', text: '三坐标（CMM）关键孔径公差如 Φ45±0.015mm 范围即 44.985–45.015mm，若实测均值连续接近上限（如 45.011mm）虽未超差但偏移趋势明显，应触发刀具磨损补偿复核与上一道加工设备（如 CNC-04）工艺参数点检；追溯单需核对炉批号、供应商与机台绑定关系。' },
    { id: 'KB-05', title: '化工生产数据采集（DCS/PLC 接入）通用规范', text: '存量 DCS/SCADA 系统对接优先采用 OPC UA / Modbus TCP 只读采集网关，不直接写入控制回路；关键测点（温度、压力、液位）建议 1s–5s 采集周期并保留原始时间戳，重要生产数据优先在企业本地机房或一体机内完成存储与模型推理。' },
    { id: 'KB-06', title: '模具与机加工换型时间压缩（SMED）参考', text: '换型最小化排产策略将同材质、同刀具族订单集中编组，减少换刀与首件三坐标复检次数；首件检验不合格未闭环前不得批量报工，批量合格率统计以首件合格后批次为准。' }
  ];

  function execTool(name, args) {
    const t0 = performance.now();
    let result;
    try {
      if (name === 'query_factory_snapshot') {
        result = { ok: true, data: snapshotData() };
      } else if (name === 'run_aps_schedule') {
        const S = ENGINE.state;
        const before = S.scheduleMeta ? S.scheduleMeta.onTimeRate : null;
        const oldStrategy = S.scheduleStrategy;
        const r = ENGINE.runSchedule(args.strategy || 'edd');
        const after = S.scheduleMeta ? S.scheduleMeta.onTimeRate : null;
        result = { ok: true, beforeStrategy: oldStrategy, strategy: S.scheduleStrategy, beforeOnTimeRate: before, afterOnTimeRate: after, taskCount: r && r.tasks ? r.tasks.length : (S.tasks ? S.tasks.length : undefined) };
      } else if (name === 'query_quality_trace') {
        const kw = String(args.keyword || '').toLowerCase();
        const lots = (ENGINE.state.traceLots || []).filter(l => JSON.stringify(l).toLowerCase().includes(kw)).slice(0, 5);
        result = lots.length
          ? { ok: true, count: lots.length, lots: lots.map(l => ({ batchNo: l.serial, serial: l.serial, meltNo: l.meltNo, product: l.prod, steelGrade: l.steelGrade, result: l.result, ngReason: l.ngReason || '', hard: l.hard, rough: l.rough, customer: l.customer, orderId: l.orderId, machine: l.machine, supplier: l.supplier, qcTime: l.qcTime })) }
          : { ok: true, count: 0, msg: '未找到匹配批次，建议换用关键字（如序列号片段 261226 或炉批号 LC-HT）', allBatchNos: (ENGINE.state.traceLots || []).map(l => l.serial).slice(0, 6) };
      } else if (name === 'create_maintenance_workorder') {
        const r = ENGINE.createMaintFromMachine(String(args.machine_id || '').trim());
        result = { ok: !!r.ok, msg: r.msg, order: r.order || undefined, openMaintCount: ENGINE.state.maintOrders.filter(w => w.status !== '已完成').length };
      } else if (name === 'search_safety_kb') {
        const kw = String(args.query || '').toLowerCase();
        const hits = SAFETY_KB.filter(k => (k.title + k.text).toLowerCase().includes(kw) || kw.split(/\s+/).some(w => w && (k.title + k.text).toLowerCase().includes(w))).slice(0, 3);
        result = { ok: true, count: hits.length, articles: (hits.length ? hits : SAFETY_KB.slice(0, 2)).map(a => ({ id: a.id, title: a.title, text: a.text })) };
      } else {
        result = { ok: false, msg: '未知工具：' + name };
      }
    } catch (e) {
      result = { ok: false, error: String(e && e.message || e) };
    }
    return { result: result, durationMs: Math.round(performance.now() - t0) };
  }

  /* ---------------- 智能体角色预设 ---------------- */
  const AGENTS = [
    {
      id: 'aps', name: 'APS 调度优化智能体', tag: '生产计划', color: '#1d4ed8',
      desc: '读取车间负载与机台异常，调用 APS 引擎重排计划并评估准交率变化',
      systemPrompt: '你是 CHQ 工业数智云的 APS 生产调度智能体。你必须先调用 query_factory_snapshot 获取当前真实机台和订单状态，再根据用户要求决定是否调用 run_aps_schedule 执行重排（不要在未查询状态前直接排产）。回答用简洁中文，给出真实数据对比（准交率、策略名、异常机台编号），不要编造未从工具返回的数据。',
      presets: ['检查当前异常机台和准交率，如果换型或负载不合理，请执行一次合适的 APS 重排并对比准交率变化', '按换型最小化策略重排产线，并告诉我准交率有什么变化']
    },
    {
      id: 'maint', name: '设备维保派单智能体', tag: '设备运维', color: '#b45309',
      desc: '诊断异常机台，检索规程依据，在系统真实创建维保工单',
      systemPrompt: '你是设备维保智能体。流程要求：1) 调用 query_factory_snapshot 找出 status 非 run 或 health<80 的机台；2) 如需规程依据可调用 search_safety_kb；3) 对用户明确要求派单的异常机台调用 create_maintenance_workorder 真实建单。若工具返回“已有进行中工单”，如实告知原工单号，不得谎称新建成功。最后汇总工单编号和设备号。',
      presets: ['排查当前车间异常或健康度偏低的设备，为需要处理的机台真实创建维保工单并告诉我工单号']
    },
    {
      id: 'quality', name: '质量追溯分析智能体', tag: '质量管控', color: '#0f766e',
      desc: '检索炉批追溯台账，核对三坐标公差与机台绑定关系',
      systemPrompt: '你是质量追溯智能体。收到批次或产品查询请求时，调用 query_quality_trace 获取真实追溯记录；如需判断尺寸公差或机床异常关联，可调用 search_safety_kb。输出须列出真实炉批号、实测值与判定，不要编造不存在的批次。',
      presets: ['查询批次关键字 261226 的炉批追溯记录和三坐标实测数据，分析是否有公差偏移风险']
    },
    {
      id: 'safety', name: '化工安全规程智能体', tag: '安全合规', color: '#b91c1c',
      desc: '基于内置规程参考库检索动火、受限空间等作业安全要求',
      systemPrompt: '你是化工与机加工安全规程助手。必须先调用 search_safety_kb 检索平台内置规程参考库，严格依据返回条目回答并注明引用的知识条目编号（如 KB-01）。若知识库无相关内容，明确说明并给出通用安全提示，不做绝对化合规承诺。',
      presets: ['特殊作业动火前可燃气体检测的时间窗口和合格要求是什么？受限空间氧含量标准是多少？']
    }
  ];

  /* ---------------- 真 LLM Function Calling 多轮循环 ---------------- */
  async function chatCompletionsRaw(cfg, messages, useTools, signal) {
    const t0 = performance.now();
    const body = {
      model: cfg.model,
      messages: messages,
      temperature: 0.2,
      stream: false
    };
    if (useTools !== false) {
      body.tools = TOOLS_META;
      body.tool_choice = 'auto';
    }
    const resp = await fetch(cfg.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.key },
      body: JSON.stringify(body),
      signal: signal || undefined
    });
    const ms = Math.round(performance.now() - t0);
    const txt = await resp.text();
    let data = null;
    try { data = JSON.parse(txt); } catch (e) {}
    if (!resp.ok) {
      const errMsg = (data && data.error && (data.error.message || data.error.code)) ? (data.error.message || data.error.code) : txt.slice(0, 240);
      const err = new Error('HTTP ' + resp.status + '：' + errMsg);
      err.httpStatus = resp.status;
      throw err;
    }
    if (!data || !data.choices || !data.choices.length) {
      throw new Error('接口返回缺少 choices 字段（非标准 Chat Completions 响应）');
    }
    return { data: data, ms: ms, requestId: data.id || '' };
  }

  async function pingLLM(cfg) {
    const r = await chatCompletionsRaw(cfg, [{ role: 'user', content: '请仅回复两个字：正常' }], false);
    return { model: r.data.model || cfg.model, reply: r.data.choices[0].message.content, ms: r.ms, usage: r.data.usage || null, requestId: r.requestId };
  }

  // runAgentTask: onEvent(type, payload) 回调用于实时渲染思考/工具调用/完成步骤
  async function runAgentTask(opts, onEvent) {
    const cfg = getLLM();
    const emit = (type, payload) => { if (onEvent) onEvent(type, payload); };
    if (cfg.key && cfg.url && cfg.model) {
      const messages = [
        { role: 'system', content: (opts.systemPrompt || AGENTS[0].systemPrompt) + '\n注意：你只能依据工具真实返回的数据陈述业务数字；今日日期按系统当前时间描述即可。' },
        { role: 'user', content: opts.prompt }
      ];
      let totalUsage = { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };
      let lastModel = cfg.model, lastReqId = '';
      let totalMs = 0, rounds = 0;
      try {
        while (rounds < 5) {
          rounds++;
          emit('thinking', { round: rounds, text: '正在向大模型 ' + cfg.model + ' 发起推理请求（第 ' + rounds + ' 轮）…' });
          const r = await chatCompletionsRaw(cfg, messages, true);
          totalMs += r.ms;
          lastModel = r.data.model || cfg.model;
          lastReqId = r.requestId || lastReqId;
          if (r.data.usage) {
            totalUsage.prompt_tokens += r.data.usage.prompt_tokens || 0;
            totalUsage.completion_tokens += r.data.usage.completion_tokens || 0;
            totalUsage.total_tokens += r.data.usage.total_tokens || 0;
          }
          const msg = r.data.choices[0].message;
          const tcs = msg.tool_calls || [];
          emit('raw', { response: r.data });
          if (!tcs.length) {
            return { mode: 'llm', engineLabel: '真实大模型推理（Function Calling）', model: lastModel, requestId: lastReqId, usage: totalUsage, durationMs: totalMs, rounds: rounds, text: msg.content || '（模型未返回文本内容）' };
          }
          messages.push({ role: 'assistant', content: msg.content || '', tool_calls: tcs });
          for (const tc of tcs) {
            const fname = tc.function && tc.function.name;
            let fargs = {};
            try { fargs = JSON.parse((tc.function && tc.function.arguments) || '{}'); } catch (e) { fargs = {}; }
            emit('tool_start', { name: fname, args: fargs });
            const ex = execTool(fname, fargs);
            emit('tool_end', { name: fname, args: fargs, result: ex.result, durationMs: ex.durationMs });
            messages.push({ role: 'tool', tool_call_id: tc.id, content: JSON.stringify(ex.result).slice(0, 12000) });
          }
        }
        return { mode: 'llm', engineLabel: '真实大模型推理（达到最大工具轮次）', model: lastModel, requestId: lastReqId, usage: totalUsage, durationMs: totalMs, rounds: rounds, text: '已完成多轮工具查询，详见上方工具调用返回的真实系统数据。' };
      } catch (err) {
        emit('error', { message: err.message || String(err), httpStatus: err.httpStatus || null });
        return { error: true, mode: 'llm_error', engineLabel: '大模型接口调用失败', message: err.message || String(err), httpStatus: err.httpStatus || null, text: '大模型接口调用失败：' + (err.message || err) + '\n\n已停止，未使用本地编造内容冒充模型回答。请检查 API Key 是否有效、模型名称是否正确或额度是否充足。' };
      }
    }

    // 未配置 Key：诚实走本地确定性工作流，并明确标注非 LLM
    emit('notice', { text: '当前未配置大模型 API Key，以下由【本地确定性工作流引擎】按固定步骤执行工具并汇总数据（非大模型自主推理）。填入百炼或 DeepSeek Key 即可切换为真实 LLM 推理。' });
    const tStart = performance.now();
    const steps = [];
    emit('tool_start', { name: 'query_factory_snapshot', args: {} });
    const s1 = execTool('query_factory_snapshot', {});
    emit('tool_end', { name: 'query_factory_snapshot', args: {}, result: s1.result, durationMs: s1.durationMs });
    const snap = s1.result.data;

    // 根据用户问题关键词选择执行策略（本地规则路由）
    const q = opts.prompt || '';
    if (/安全|动火|受限空间|氧含量|可燃|规程/.test(q)) {
      const query = (q.match(/动火|受限空间|氧含量|主轴|三坐标|换型/) || ['动火'])[0];
      emit('tool_start', { name: 'search_safety_kb', args: { query: query } });
      const kb = execTool('search_safety_kb', { query: query });
      emit('tool_end', { name: 'search_safety_kb', args: { query: query }, result: kb.result, durationMs: kb.durationMs });
      const arts = kb.result.articles || [];
      steps.push('已检索内置规程参考库，命中 ' + kb.result.count + ' 条相关条目。');
      return {
        mode: 'local', engineLabel: '本地确定性工作流（非 LLM 推理）', model: 'local-workflow', requestId: 'LOCAL-' + Date.now().toString(36).toUpperCase(),
        usage: null, durationMs: Math.round(performance.now() - tStart), rounds: 0,
        text: steps.join('\n') + '\n\n依据平台内置规程参考库（引用来源如下）：\n' + arts.map(a => '【' + a.id + ' ' + a.title + '】\n' + a.text).join('\n\n') + '\n\n注：以上为内置规程参考原文摘要，正式作业请以企业现行安全管理制度及审批票证为准。'
      };
    }
    if (/追溯|炉批|批次|公差|质量/.test(q)) {
      const kw = (q.match(/2612\d{2}|壳体|RV\d+|HY\d+/i) || ['261226'])[0];
      emit('tool_start', { name: 'query_quality_trace', args: { keyword: kw } });
      const tr = execTool('query_quality_trace', { keyword: kw });
      emit('tool_end', { name: 'query_quality_trace', args: { keyword: kw }, result: tr.result, durationMs: tr.durationMs });
      return {
        mode: 'local', engineLabel: '本地确定性工作流（非 LLM 推理）', model: 'local-workflow', requestId: 'LOCAL-' + Date.now().toString(36).toUpperCase(),
        usage: null, durationMs: Math.round(performance.now() - tStart), rounds: 0,
        text: '本地追溯检索完成（关键字：' + kw + '，命中 ' + tr.result.count + ' 条）：\n' + (tr.result.lots || []).map(l => '· 批次/序列 ' + l.batchNo + '｜产品 ' + (l.product || '-') + '（' + (l.steelGrade || '') + '）｜炉批 ' + l.meltNo + '｜机台 ' + l.machine + '｜质检 ' + l.result + '｜硬度 ' + (l.hard || '-') + '｜粗糙度 ' + (l.rough || '-') + (l.result === 'NG' && l.ngReason ? '\n  ⚠️ 超差异常：' + l.ngReason + '（已挂待评审）' : '')).join('\n') + '\n\n注：以上来自平台质量追溯台账实时检索；在智能体工坊配置模型 Key 后，大模型可进一步做批次归因解读。'
      };
    }

    const wantMaint = /维保|工单|维修|派单|异常设备|异常机台/.test(q);
    const wantAps = /排产|重排|准交|插单|APS|负载|策略/.test(q) || (!wantMaint);
    const lines = [];
    lines.push('【本地工作流快照】平均 OEE ' + snap.avgOee + '%，当前排产策略 ' + snap.strategy + '，准交率 ' + snap.onTimeRate + '%，未完结维保工单 ' + snap.openMaintOrders.length + ' 张。');
    if (snap.abnormalMachines.length) {
      lines.push('识别到异常/健康偏低机台：' + snap.abnormalMachines.map(m => m.id + '（健康度 ' + m.health + '，温度 ' + m.temp + '℃）').join('、') + '。');
    }
    if (wantMaint) {
      const existIds = new Set(snap.openMaintOrders.map(w => w.machineId));
      let targets = snap.abnormalMachines.filter(m => !existIds.has(m.id)).slice(0, 2);
      if (!targets.length) {
        // 异常机台均已有进行中工单（防重复建单保护），顺延为高负载/健康度偏低的运行机台做预防性维保派单
        const S = ENGINE.state;
        const candidates = S.machines
          .filter(m => !existIds.has(m.id))
          .map(m => ({ id: m.id, health: m.health, temp: +m.temp.toFixed(1), load: m.load, status: m.status }))
          .sort((a, b) => a.health - b.health || b.load - a.load).slice(0, 1);
        if (candidates.length) {
          const cm = candidates[0];
          lines.push('异常机台 ' + snap.abnormalMachines.map(m => m.id).join('、') + ' 均已有进行中工单（系统防重复建单保护生效）；顺延为高负载/健康度关注机台 ' + cm.id + '（健康度 ' + cm.health + '，负载 ' + cm.load + '%）执行预防性维保派单。');
          targets = candidates;
        } else {
          lines.push('当前所有机台均已存在进行中维保工单，防重复建单机制生效，本次不重复建单。');
        }
      }
      for (const m of targets) {
        emit('tool_start', { name: 'create_maintenance_workorder', args: { machine_id: m.id, fault_desc: '智能体维保派单（健康度 ' + m.health + '）' } });
        const cr = execTool('create_maintenance_workorder', { machine_id: m.id, fault_desc: '智能体维保派单（健康度 ' + m.health + '）' });
        emit('tool_end', { name: 'create_maintenance_workorder', args: { machine_id: m.id, fault_desc: '智能体维保派单（健康度 ' + m.health + '）' }, result: cr.result, durationMs: cr.durationMs });
        lines.push('机台 ' + m.id + ' 维保派单执行结果：' + cr.result.msg);
      }
    }
    if (wantAps) {
      const st = /换型|changeover/.test(q) ? 'changeover' : (/均衡|balance/.test(q) ? 'balance' : 'edd');
      emit('tool_start', { name: 'run_aps_schedule', args: { strategy: st } });
      const ap = execTool('run_aps_schedule', { strategy: st });
      emit('tool_end', { name: 'run_aps_schedule', args: { strategy: st }, result: ap.result, durationMs: ap.durationMs });
      lines.push('已调用 APS 引擎按策略「' + st + '」真实重排产线：准交率 ' + ap.result.beforeOnTimeRate + '% → ' + ap.result.afterOnTimeRate + '%。可点右侧「查看 APS 甘特」核对机台排程变化。');
    }
    return {
      mode: 'local', engineLabel: '本地确定性工作流（非 LLM 推理）', model: 'local-workflow',
      requestId: 'LOCAL-' + Date.now().toString(36).toUpperCase(), usage: null,
      durationMs: Math.round(performance.now() - tStart), rounds: 0, text: lines.join('\n')
    };
  }

  /* ---------------- Library 资产库与复用引擎 ---------------- */
  const BUILTIN_ASSETS = [
    {
      code: 'AST-APS-001', name: '紧急插单与异常机台重排评估模板', industry: '装备制造', version: 1,
      kind: 'aps', builtin: true, visibility: 'core_protected', // core_protected=核心提示词封装不可见，仅可调用
      desc: '自动采集机台健康度与订单交期，按负载均衡或换型最小化重排甘特，输出准交率前后对照。',
      manualHours: 4, estMinutes: 3,
      prompt: '你是资深生产计划员。先调用 query_factory_snapshot 获取当前机台负载、异常机台与订单交期，再调用 run_aps_schedule（优先尝试 changeover 或 balance）评估重排效果，最后输出 200 字以内的调度调整建议与准交率对比。'
    },
    {
      code: 'AST-MNT-002', name: '主轴温升异常诊断与自动派单 SOP', industry: '通用工业', version: 2,
      kind: 'maint', builtin: true, visibility: 'core_protected',
      desc: '检索高温/高负载异常机台，匹配主轴温升规程知识切片，自动创建未闭环维保工单并汇总工单号。',
      manualHours: 2.5, estMinutes: 2,
      prompt: '你是设备维保专家。调用 query_factory_snapshot 找出温度偏高或健康度低于 80 的机台，检索 search_safety_kb（关键词：主轴温度），并对无进行中工单的异常机台调用 create_maintenance_workorder 派单。汇总新建工单号与原已存在工单号。'
    },
    {
      code: 'AST-QUAL-003', name: '壳体批次追溯与三坐标偏移分析模板', industry: '精密机械', version: 1,
      kind: 'quality', builtin: true, visibility: 'team_shared',
      desc: '按批次检索炉批绑定、机台与实测明细，对照公差带判定偏移趋势并输出复核建议。',
      manualHours: 3, estMinutes: 3,
      prompt: '你是质量工程师。调用 query_quality_trace 检索用户指定的批次，再用 search_safety_kb 检索三坐标判定参考，输出该批次的炉批信息、机台绑定与公差风险结论。'
    },
    {
      code: 'AST-SAFE-004', name: '特殊作业票证合规核对知识包（动火/受限空间）', industry: '精细化工', version: 3,
      kind: 'safety', builtin: true, visibility: 'team_shared',
      desc: '内置动火作业气体分析时限、受限空间氧含量阈值等标准知识切片，用于安全员现场核对问答。',
      manualHours: 1.5, estMinutes: 1,
      prompt: '你是化工企业安全总监助理。调用 search_safety_kb 检索用户询问的作业类型，严格引用返回的知识条目编号作答，列出作业前检查项清单与数值阈值。'
    }
  ];

  function loadCustomAssets() {
    try { return JSON.parse(localStorage.getItem(ASSETS_KEY) || '[]'); } catch (e) { return []; }
  }
  function saveCustomAssets(arr) { localStorage.setItem(ASSETS_KEY, JSON.stringify(arr)); }
  function loadUses() {
    try { return JSON.parse(localStorage.getItem(USES_KEY) || '{}'); } catch (e) { return {}; }
  }
  function loadReuseLogs() {
    try { return JSON.parse(localStorage.getItem(FLOW_LOG_KEY) || '[]'); } catch (e) { return []; }
  }

  function listAssets() {
    const usesMap = loadUses();
    const customs = loadCustomAssets();
    const builtins = BUILTIN_ASSETS.map(a => ({ ...a, uses: 3 + (usesMap[a.code] || 0), status: 'published', usesOffset: 3 }));
    const customsFull = customs.map(a => ({ ...a, uses: (usesMap[a.code] || 0) + (a.baseUses || 1), builtin: false }));
    return [...customsFull.reverse(), ...builtins];
  }

  function saveNewAsset(a) {
    const arr = loadCustomAssets();
    const code = 'AST-CUS-' + String(arr.length + 1).padStart(3, '0') + '-' + Math.floor(Math.random() * 90 + 10);
    const item = {
      code: code, name: a.name || '自定义智能体资产', industry: a.industry || '通用', version: 1,
      kind: a.kind || 'custom', builtin: false,
      visibility: a.visibility || 'team_shared',
      status: 'draft', // 初始私有草稿，需点击「收编发布」才进入企业标准库
      desc: a.desc || '', manualHours: Number(a.manualHours) || 2, estMinutes: Number(a.estMinutes) || 3,
      prompt: a.prompt || '', baseUses: 1, createdAt: new Date().toLocaleString('zh-CN', { hour12: false })
    };
    arr.push(item);
    saveCustomAssets(arr);
    return item;
  }

  function publishAsset(code) {
    const arr = loadCustomAssets();
    const it = arr.find(x => x.code === code);
    if (it) { it.status = 'published'; saveCustomAssets(arr); }
  }

  // 运行已沉淀资产（真实调用绑定的工具链/提示词，uses+1，写复用流水）
  async function runAsset(code, userInput, onEvent) {
    const all = listAssets();
    const asset = all.find(a => a.code === code);
    if (!asset) throw new Error('资产不存在');
    const input = (userInput && String(userInput).trim()) || '按当前车间实时数据执行该标准模板';
    const finalPrompt = '【复用已沉淀企业标准资产：' + asset.name + '】\n补充业务输入：' + input + '\n请严格按以下标准流程执行：\n' + asset.prompt;
    const res = await runAgentTask({ prompt: finalPrompt, systemPrompt: asset.prompt }, onEvent);
    const usesMap = loadUses();
    usesMap[code] = (usesMap[code] || 0) + 1;
    localStorage.setItem(USES_KEY, JSON.stringify(usesMap));
    const logs = loadReuseLogs();
    const savedH = +(Math.max(0.2, asset.manualHours - asset.estMinutes / 60)).toFixed(2);
    logs.unshift({ code: code, name: asset.name, time: new Date().toLocaleTimeString('zh-CN', { hour12: false }), mode: res.mode, durationMs: res.durationMs, savedHours: savedH });
    localStorage.setItem(FLOW_LOG_KEY, JSON.stringify(logs.slice(0, 50)));
    return { asset: asset, res: res, savedHours: savedH };
  }

  // L0 Excel / 文本表格解析（真实解析粘贴的 TSV 或上传的 CSV）
  function parseDelimitedText(text) {
    const raw = String(text || '').replace(/^\uFEFF/, '').trim();
    if (!raw) return { headers: [], rows: [], types: {} };
    const lines = raw.split(/\r?\n/).filter(l => l.trim().length > 0);
    const delim = lines[0].includes('\t') ? '\t' : (lines[0].includes(',') ? ',' : null);
    if (!delim) return { error: '未识别到制表符（Tab）或英文逗号（,），请从 Excel 直接复制多列表格粘贴，或上传 .csv 文件' };
    const splitLine = (line) => {
      if (delim === '\t') return line.split('\t').map(s => s.trim());
      // 支持带双引号的 CSV 单元格
      const out = []; let cur = '', inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') { if (inQ && line[i + 1] === '"') { cur += '"'; i++; } else inQ = !inQ; }
        else if (ch === ',' && !inQ) { out.push(cur.trim()); cur = ''; }
        else cur += ch;
      }
      out.push(cur.trim());
      return out;
    };
    const headers = splitLine(lines[0]).map((h, i) => h || ('字段' + (i + 1)));
    const rows = lines.slice(1, 60).map(l => splitLine(l));
    const types = {};
    headers.forEach((h, col) => {
      const vals = rows.map(r => (r[col] || '').trim()).filter(v => v !== '');
      let numCount = 0, dateCount = 0;
      vals.forEach(v => {
        if (/^-?\d+(\.\d+)?$/.test(v)) numCount++;
        if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}/.test(v)) dateCount++;
      });
      const uniq = new Set(vals);
      if (vals.length && numCount >= vals.length * 0.8) types[h] = 'number';
      else if (vals.length && dateCount >= vals.length * 0.7) types[h] = 'date';
      else if (uniq.size > 0 && uniq.size <= 4 && uniq.size < vals.length && vals.length >= 4) types[h] = 'select';
      else types[h] = 'text';
    });
    return { headers, rows, types };
  }

  window.AGENT = {
    PRESETS, AGENTS, TOOLS_META, SAFETY_KB, BUILTIN_ASSETS,
    getLLM, saveLLM, clearLLM, maskKey,
    execTool, snapshotData, runAgentTask, pingLLM,
    listAssets, saveNewAsset, publishAsset, runAsset, loadReuseLogs,
    parseDelimitedText,
    loadFDUEval: () => { try { return JSON.parse(localStorage.getItem(EVAL_KEY) || '{}'); } catch (e) { return {}; } },
    saveFDUEval: (o) => localStorage.setItem(EVAL_KEY, JSON.stringify(o))
  };
})();
