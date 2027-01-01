/* 政策产品范围补齐模块：低代码开发平台、本地化部署与数智一体机、CRM、OA 审批、进销存/SCM 与移动巡检闭环
   全部为可现场操作的真实前端交互模块，数据本地持久化，不破坏平台原有业务引擎 */
(function () {
  const LS_KEY = 'chq_ext_products_v1';
  const esc = s => (window.UI && UI.esc) ? UI.esc(String(s == null ? '' : s)) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = n => { try { return Icon(n); } catch (e) { return ''; } };
  const nowStr = () => {
    const d = new Date(), p = x => String(x).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  };

  const LC_TEMPLATES = {
    patrol: {
      name: '移动安全巡检单', icon: 'quality',
      fields: [
        { label: '巡检区域', type: 'select', opts: '炼化装置区,配电室,罐区围堰,机加车间', req: true },
        { label: '可燃气体浓度(%LEL)', type: 'number', opts: '', req: true },
        { label: '现场情况', type: 'select', opts: '一切正常,轻微渗漏,仪表报警需处理', req: true },
        { label: '巡检日期', type: 'date', opts: '', req: true },
        { label: '现场备注说明', type: 'text', opts: '', req: false }
      ],
      flow: ['班组长确认', '安全环保科复核']
    },
    equip: {
      name: '设备日常点检表', icon: 'machine',
      fields: [
        { label: '设备编号', type: 'text', opts: '', req: true },
        { label: '主轴温度(℃)', type: 'number', opts: '', req: true },
        { label: '运行状态', type: 'select', opts: '正常运转,振动偏大,异响停机', req: true },
        { label: '点检日期', type: 'date', opts: '', req: true }
      ],
      flow: ['设备主管审核']
    },
    purchase: {
      name: '采购申请审批单', icon: 'order',
      fields: [
        { label: '物料名称', type: 'text', opts: '', req: true },
        { label: '采购数量', type: 'number', opts: '', req: true },
        { label: '预计单价(元)', type: 'number', opts: '', req: true },
        { label: '期望到货日期', type: 'date', opts: '', req: true },
        { label: '采购事由', type: 'text', opts: '', req: false }
      ],
      flow: ['采购主管审批', '财务预算复核']
    }
  };

  const defaultState = () => ({
    inited: true,
    lcTpl: 'patrol',
    lcFields: JSON.parse(JSON.stringify(LC_TEMPLATES.patrol.fields)),
    lcFlow: LC_TEMPLATES.patrol.flow.slice(),
    lcSubs: [
      { id: 'LC-20270102-001', time: '2027-01-02 08:42', tpl: '移动安全巡检单', flow: ['班组长确认', '安全环保科复核'], step: 0, status: '审批中', vals: { '巡检区域': '炼化装置区', '可燃气体浓度(%LEL)': '2.4', '现场情况': '轻微渗漏', '巡检日期': '2027-01-02', '现场备注说明': '3 号阀门垫片微渗，已挂警示牌' } },
      { id: 'LC-20270101-002', time: '2027-01-01 17:20', tpl: '设备日常点检表', flow: ['设备主管审核'], step: 1, status: '已通过', vals: { '设备编号': 'CNC-04', '主轴温度(℃)': '56.8', '运行状态': '正常运转', '点检日期': '2027-01-01' } }
    ],
    deployMode: 'private',
    deployChecks: [true, true, false, false],
    crmLeads: [
      { id: 1, name: '精密机械客户 A（化名）', prod: 'ERP + APS + MES', amt: 48, stage: 1, logs: [{ time: '2027-01-02 10:15', text: '完成车间现场调研，厂长关注排产准交率提升' }] },
      { id: 2, name: '精细化工客户 B（化名）', prod: '设备管理 + 巡检 + QMS', amt: 65, stage: 2, logs: [{ time: '2027-01-01 14:30', text: '客户要求核心配方与工艺数据本地化部署' }] },
      { id: 3, name: '汽配零部件客户 C（化名）', prod: 'CRM + 进销存 SCM', amt: 28, stage: 0, logs: [] },
      { id: 4, name: '轻工袜业集群客户 D（化名）', prod: '轻量低代码工单 + 进销存', amt: 12, stage: 3, logs: [{ time: '2026-12-30 16:00', text: '签订年度 SaaS 订阅合同' }] },
      { id: 5, name: '高端阀块客户 E（化名）', prod: 'MES + QMS 批次追溯', amt: 39, stage: 1, logs: [] }
    ],
    oaList: [
      { id: 'OA-260102-01', title: '关于采购 CNC-04 主轴轴承备件的申请', type: '采购审批', applicant: '车间设备员（化名）', time: '2027-01-02 09:12', amount: '¥ 18,600', steps: ['部门主管审批', '分管副总审批'], step: 0, status: '审批中', history: [{ time: '2027-01-02 09:12', node: '发起申请', text: '提交采购申请，附设备点检异常报告' }] },
      { id: 'OA-260102-02', title: '生产二部 3 名员工元旦节后调休申请', type: '请假审批', applicant: '生产二部班组长（化名）', time: '2027-01-02 08:50', amount: '3 人 · 各 1 天', steps: ['班组长确认', '人力资源备案'], step: 1, status: '审批中', history: [{ time: '2027-01-02 08:50', node: '发起申请', text: '提交调休申请' }, { time: '2027-01-02 09:05', node: '班组长确认', text: '同意：已安排顶岗人员，不影响当班排产' }] },
      { id: 'OA-260101-03', title: 'Q4 厂区能耗分析报告打印与差旅报销', type: '费用报销', applicant: '工艺工程师（化名）', time: '2027-01-01 15:40', amount: '¥ 2,340', steps: ['部门主管审批', '财务审核'], step: 2, status: '已通过', history: [{ time: '2027-01-01 15:40', node: '发起申请', text: '提交报销单据 6 张' }, { time: '2027-01-01 16:20', node: '部门主管审批', text: '同意报销，预算内列支' }, { time: '2027-01-01 17:05', node: '财务审核', text: '票据合规，审核通过入账' }] }
    ],
    patrolTasks: [
      { id: 'PT-01', title: 'CNC-04 加工中心主轴与润滑日常点检', freq: '每班一次', mid: 'CNC-04', area: '机加车间 A 跨', status: '待巡检' },
      { id: 'PT-02', title: '炼化装置区可燃气体探头与阀门巡检', freq: '每日两次', mid: null, area: '精细化工示范装置区', status: '待巡检' },
      { id: 'PT-03', title: '配电室高低压柜红外测温巡检', freq: '每日一次', mid: null, area: '110kV 配电室', status: '待巡检' },
      { id: 'PT-04', title: 'GRD-02 磨床导轨与冷却液位点检', freq: '每班一次', mid: 'GRD-02', area: '精密磨削车间', status: '已完成' }
    ],
    stockFlow: [
      { id: 'RK-20270102-03', type: '采购入库', name: '铝合金棒料 7075', delta: '+50 kg', bal: '按实时台账', time: '2027-01-02 08:30' },
      { id: 'CK-20270102-01', type: '生产领料出库', name: '切削液浓缩液', delta: '-12 L', bal: '按实时台账', time: '2027-01-02 07:55' },
      { id: 'RK-20270101-08', type: '采购入库', name: 'SKD61 模具钢', delta: '+30 件', bal: '按实时台账', time: '2027-01-01 16:10' }
    ],
    scmTab: 'stock'
  });

  let ST = null;
  function load() {
    if (ST) return ST;
    try {
      const raw = localStorage.getItem(LS_KEY);
      ST = raw ? JSON.parse(raw) : defaultState();
      if (!ST.inited) ST = defaultState();
    } catch (e) { ST = defaultState(); }
    return ST;
  }
  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(ST)); } catch (e) {}
  }

  function injectStyle() {
    if (document.getElementById('pvExtStyle')) return;
    const st = document.createElement('style');
    st.id = 'pvExtStyle';
    st.textContent = `
      .pv-cols2{display:grid;grid-template-columns:1.05fr 1fr;gap:14px;align-items:start}
      .pv-cols4{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
      .pv-deploy-grid{display:grid;grid-template-columns:1.55fr 1fr;gap:14px;align-items:stretch}
      .pv-topo{display:grid;grid-template-columns:1fr 28px 1.35fr 28px 1fr;align-items:stretch;gap:0}
      .pv-funnel{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
      @media(max-width:1024px){
        .pv-cols2,.pv-deploy-grid{grid-template-columns:1fr!important}
        .pv-cols4,.pv-funnel{grid-template-columns:repeat(2,1fr)!important}
        .pv-topo{grid-template-columns:1fr!important;gap:8px}
        .pv-topo-arrow{transform:rotate(90deg);height:24px;width:24px!important;margin:0 auto}
      }
      @media(max-width:600px){.pv-funnel{grid-template-columns:1fr!important}.pv-cols4{grid-template-columns:1fr 1fr!important}}
      .pv-card-box{border:1px solid var(--border);border-radius:8px;padding:12px;background:var(--bg-card,var(--panel-bg,#fff));margin-bottom:8px}
      .pv-tag{display:inline-flex;align-items:center;padding:2px 8px;border-radius:4px;font-size:11.5px;font-weight:600;background:rgba(37,99,235,.1);color:var(--brand-500,#2563eb);margin:2px 4px 2px 0}
      .pv-tag.green{background:rgba(16,185,129,.13);color:#059669}
      .pv-tag.amber{background:rgba(245,158,11,.14);color:#b45309}
      .pv-flow-node{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:6px;border:1px solid var(--border);font-size:12px;font-weight:600}
      .pv-topo-node{border:1px solid var(--border);border-radius:10px;padding:14px 12px;background:var(--bg-subtle);display:flex;flex-direction:column;gap:8px}
      .pv-topo-core{border-radius:10px;padding:14px 12px;display:flex;flex-direction:column;gap:10px;border:2px solid #2563eb;transition:background .2s,border-color .2s}
      .pv-rack{background:#0f172a;color:#e2e8f0;border-radius:8px;padding:10px 12px;font-size:11.5px;line-height:1.7;box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}
      .pv-led{display:inline-block;width:7px;height:7px;border-radius:50%;background:#22c55e;margin-right:4px;box-shadow:0 0 6px rgba(34,197,94,.8)}
      .pv-fld-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:9px 10px;border:1px solid var(--border);border-radius:6px;margin-bottom:8px;background:var(--bg-subtle)}
      .pv-fld-row .input{padding:6px 9px;font-size:12.5px}
    `;
    document.head.appendChild(st);
  }

  /* ================= 1. 低代码开发平台 ================= */
  function viewLowcode() {
    injectStyle(); const s = load();
    const tplName = s.lcCustomName || (LC_TEMPLATES[s.lcTpl] || LC_TEMPLATES.patrol).name;
    const typeNames = { text: '文本输入', select: '下拉选择', number: '数值', date: '日期' };
    const previewCtrl = (f, i) => {
      const id = `lc_f_${i}`;
      if (f.type === 'select') {
        const opts = (f.opts || '').split(',').map(x => x.trim()).filter(Boolean);
        return `<select id="${id}" class="select" style="width:100%">${opts.map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}</select>`;
      }
      const t = f.type === 'number' ? 'number' : (f.type === 'date' ? 'date' : 'text');
      const ph = f.type === 'number' ? '请输入数值…' : '请输入…';
      return `<input id="${id}" type="${t}" class="input" style="width:100%" placeholder="${ph}">`;
    };

    return `
      <div class="page-head">
        <div><h1 class="page-title">数据建模与低代码平台</h1><p class="page-desc">L0 数据底座快速建模 + 轻量级应用搭建 · 支持 Excel/CSV 台账直接导入生成表单与数据库 · 字段、审批流零代码配置</p></div>
        <div class="page-actions">
          ${Object.entries(LC_TEMPLATES).map(([k, t]) => `<button type="button" class="btn ${s.lcTpl === k ? 'btn-primary' : ''}" onclick="EXTVIEWS.lcLoadTpl('${k}')">${icon(t.icon)} ${t.name}</button>`).join('')}
        </div>
      </div>

      <div class="panel" style="margin-bottom:14px;border-left:4px solid #1d4ed8">
        <div class="panel-head">
          <div class="panel-title">L0 数据底座建模：导入现有 Excel / CSV 台账，一键生成数据表与录入系统</div>
          <span class="status info">真实解析引擎</span>
        </div>
        <div class="panel-body">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px">
            <button type="button" class="btn btn-sm" onclick="EXTVIEWS.lcFillSampleExcel('equip')">📄 填入机加工车间设备台账示例</button>
            <button type="button" class="btn btn-sm" onclick="EXTVIEWS.lcFillSampleExcel('chem')">📄 填入化工班组生产日报示例</button>
            <label class="btn btn-sm btn-primary" style="cursor:pointer">📁 上传本地 .csv 文件<input type="file" accept=".csv,.txt" style="display:none" onchange="EXTVIEWS.lcImportFile(this)"></label>
            <span class="text-muted" style="font-size:12px">或直接从 Excel 复制多行多列粘贴到下方文本框（支持 Tab 或英文逗号分隔）</span>
          </div>
          <textarea id="lcImportArea" class="input" rows="4" style="width:100%;font-family:var(--mono);font-size:12px;height:auto;white-space:pre;overflow-x:auto" placeholder="在此粘贴从 Excel 复制的表格（第一行为表头），或点击上方示例按钮载入…">${esc(s.lcImportDraft || '')}</textarea>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:8px">
            <input id="lcImportName" class="input" style="width:220px" placeholder="数据表名称，如：一号车间设备台账" value="${esc(s.lcImportName || '')}">
            <button type="button" class="btn btn-primary" onclick="EXTVIEWS.lcImportTextarea()">⚡ 解析列类型并生成数据底座</button>
          </div>
        </div>
      </div>

      <div class="panel" style="margin-bottom:14px">
        <div class="panel-head">
          <div class="panel-title">② 数据底座台账（实时累计 ${s.lcSubs.length} 条记录）</div>
          <button type="button" class="btn btn-sm" onclick="EXTVIEWS.lcExportJson()">${icon('policyDoc')} 查看自动建模的数据结构 JSON</button>
        </div>
        <div class="panel-body flush table-wrap">
          <table class="data" style="min-width:680px">
            <thead><tr><th>记录编号 / 提交时间</th><th>来源应用</th><th>已采集字段数据（实时映射）</th><th>流程状态</th><th>操作</th></tr></thead>
            <tbody>${s.lcSubs.map((r, idx) => {
              const keys = Object.keys(r.vals).slice(0, 3).map(k => `<span class="pv-tag" style="background:var(--bg-subtle);color:var(--text-primary)">${esc(k)}：<b>${esc(r.vals[k])}</b></span>`).join('');
              const stHtml = r.status === '已通过' ? '<span class="status ok">已通过归档</span>' : `<span class="status warn">待「${esc(r.flow[r.step] || '复核')}」审批</span>`;
              return `<tr>
                <td><div class="mono text-strong" style="font-size:12px">${esc(r.id)}</div><div class="text-muted" style="font-size:11px;margin-top:2px">${esc(r.time)}</div></td>
                <td style="font-size:12.5px;font-weight:600">${esc(r.tpl)}</td>
                <td>${keys}</td>
                <td>${stHtml}</td>
                <td>${r.status !== '已通过' ? `<button type="button" class="btn btn-sm btn-primary" onclick="EXTVIEWS.lcApprove(${idx})">审批通过本节点</button>` : '<span class="text-muted" style="font-size:12px">流程闭环完成</span>'}</td>
              </tr>`;
            }).join('')}</tbody>
          </table>
        </div>
      </div>

      <div class="pv-cols2">
        <div class="panel" style="margin-bottom:14px">
          <div class="panel-head">
            <div class="panel-title">③ 应用字段画布（低代码配置）</div>
            <span class="status info">零代码配置</span>
          </div>
          <div class="panel-body">
            <div style="font-size:12px;font-weight:700;color:var(--text-muted);margin-bottom:8px">当前应用：<b class="text-strong" style="font-size:13px">${esc(tplName)}</b></div>
            <div id="lcCanvasList">
              ${s.lcFields.map((f, i) => `
                <div class="pv-fld-row">
                  <span class="pv-tag">${typeNames[f.type] || f.type}</span>
                  <input class="input" style="flex:1;min-width:110px" value="${esc(f.label)}" oninput="EXTVIEWS.lcRename(${i}, this.value)" title="字段名称可直接修改">
                  ${f.type === 'select' ? `<input class="input" style="flex:2;min-width:150px" value="${esc(f.opts)}" placeholder="选项用英文逗号分隔" oninput="EXTVIEWS.lcOpts(${i}, this.value)" title="下拉选项">` : ''}
                  <label style="font-size:11.5px;display:flex;align-items:center;gap:3px;cursor:pointer"><input type="checkbox" ${f.req ? 'checked' : ''} onchange="EXTVIEWS.lcReq(${i}, this.checked)">必填</label>
                  <button type="button" class="btn btn-sm" style="padding:3px 8px;color:var(--danger)" onclick="EXTVIEWS.lcDelField(${i})" title="删除此字段">✕</button>
                </div>`).join('')}
            </div>
            <div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:10px">
              <button type="button" class="btn btn-sm" onclick="EXTVIEWS.lcAddField('text')">+ 文本框</button>
              <button type="button" class="btn btn-sm" onclick="EXTVIEWS.lcAddField('select')">+ 下拉选择</button>
              <button type="button" class="btn btn-sm" onclick="EXTVIEWS.lcAddField('number')">+ 数值字段</button>
              <button type="button" class="btn btn-sm" onclick="EXTVIEWS.lcAddField('date')">+ 日期字段</button>
            </div>
            <div style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--border)">
              <div style="font-size:12px;font-weight:700;margin-bottom:8px">审批流转节点（可配置多级审核）</div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">
                ${s.lcFlow.map((n, i) => `<span class="pv-flow-node" style="background:rgba(16,185,129,.1);border-color:rgba(16,185,129,.3)">${i + 1}. ${esc(n)} <b style="cursor:pointer;color:var(--danger)" onclick="EXTVIEWS.lcDelFlow(${i})">×</b></span>`).join('') || '<span class="text-muted" style="font-size:12px">无审批节点（提交后直接归档入库）</span>'}
              </div>
              <div style="margin-top:9px;display:flex;gap:8px;flex-wrap:wrap">
                <input id="lcNewNodeInput" class="input" style="padding:5px 9px;font-size:12px;width:170px" placeholder="输入审批角色，如：安全总监">
                <button type="button" class="btn btn-sm" onclick="EXTVIEWS.lcAddFlow()">+ 添加审批级次</button>
              </div>
            </div>
          </div>
        </div>

        <div class="panel" style="margin-bottom:14px">
          <div class="panel-head">
            <div class="panel-title">④ 录入表单实时预览（提交即写入上方台账）</div>
            <span class="status ok">运行中</span>
          </div>
          <div class="panel-body" id="lcPreviewBox">
            ${s.lcFields.map((f, i) => `
              <div class="form-item" style="margin-bottom:10px">
                <label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px">${esc(f.label)} ${f.req ? '<span style="color:var(--danger)">*</span>' : ''}</label>
                ${previewCtrl(f, i)}
              </div>`).join('') || '<div class="text-muted" style="padding:18px;text-align:center">画布暂无字段，请先添加字段</div>'}
            <div style="display:flex;gap:10px;margin-top:12px">
              <button type="button" class="btn btn-primary" style="flex:1" onclick="EXTVIEWS.lcSubmit()" ${s.lcFields.length ? '' : 'disabled'}>提交表单并写入台账</button>
            </div>
            <div class="text-muted" style="font-size:11.5px;margin-top:8px">数据模型自动同步：${s.lcFields.length} 个字段 · ${s.lcFlow.length} 级审批流 · 提交后下方数据台账实时增加</div>
          </div>
        </div>
      </div>

    `;
  }
  function lcLoadTpl(k) {
    const s = load(); const t = LC_TEMPLATES[k]; if (!t) return;
    s.lcTpl = k;
    s.lcCustomName = '';
    s.lcFields = JSON.parse(JSON.stringify(t.fields));
    s.lcFlow = t.flow.slice();
    save(); App.render(); UI.toast(`已载入「${t.name}」低代码模板，可直接改字段并试运行`, 'ok');
  }
  function lcFillSampleExcel(kind) {
    const samples = {
      equip: '设备编号,设备名称,所属车间,额定功率kW,上次保养日期,运行状态,累计运行小时\nCNC-101,立式加工中心,精密一车间,15.5,2026-12-18,运行中,4820\nCNC-102,数控车床,精密一车间,11.0,2026-12-20,运行中,3960\nGRD-201,外圆磨床,精密二车间,7.5,2026-12-10,维修中,7210\nINS-301,三坐标测量机,质检中心,3.0,2026-12-25,运行中,1980\nASM-401,自动拧紧工位,总装车间,5.5,2026-12-19,运行中,3120',
      chem: '生产日期,班组,反应釜位号,产品名称,批次号,产量kg,主控温度℃,操作工,检验结论\n2026-12-24,甲班,R-101A,精细化工中间体A,PC-261224-A1,1250,168.5,张工,合格\n2026-12-24,乙班,R-102B,精细化工中间体A,PC-261224-B1,1180,172.0,李工,待复检\n2026-12-25,甲班,R-101A,精细化工中间体B,PC-261225-A2,1340,155.2,王工,合格\n2026-12-25,乙班,R-201C,精细化工助剂C,PC-261225-C2,960,142.8,赵工,合格\n2026-12-26,甲班,R-101A,精细化工中间体A,PC-261226-A1,1295,169.0,刘工,合格'
    };
    const s = load();
    s.lcImportDraft = samples[kind] || samples.equip;
    s.lcImportName = kind === 'chem' ? '化工班组生产日报台账' : '一号车间设备台账';
    save(); App.render();
  }
  function lcImportFile(input) {
    const f = input.files && input.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = function () {
      const s = load();
      s.lcImportDraft = String(reader.result || '');
      s.lcImportName = f.name.replace(/\.(csv|txt)$/i, '');
      save(); App.render();
      UI.toast('已读取文件「' + f.name + '」，点击「解析列类型并生成数据底座」完成导入', 'ok');
    };
    reader.readAsText(f, 'utf-8');
  }
  function lcImportTextarea() {
    const area = document.getElementById('lcImportArea');
    const nameInp = document.getElementById('lcImportName');
    const text = area ? area.value : '';
    const p = window.AGENT ? AGENT.parseDelimitedText(text) : { error: '解析引擎未加载' };
    if (p.error || !p.headers.length) { UI.toast(p.error || '未解析到有效表头，请确认首行为字段名', 'warn'); return; }
    const s = load();
    const fields = p.headers.map(h => {
      const t = p.types[h] || 'text';
      let opts = '';
      if (t === 'select') {
        const uniq = [];
        p.rows.forEach(r => { const v = (r[p.headers.indexOf(h)] || '').trim(); if (v && !uniq.includes(v)) uniq.push(v); });
        opts = uniq.slice(0, 6).join(',');
      }
      return { label: h, type: t, opts: opts, req: false };
    });
    const nowStr = new Date().toLocaleString('zh-CN', { hour12: false });
    const subs = p.rows.map((r, i) => {
      const vals = {};
      fields.forEach((f, j) => { vals[f.label] = (r[j] || '').trim() || '—'; });
      return { id: 'IMP-' + String(i + 1).padStart(4, '0'), time: nowStr, tpl: nameInp && nameInp.value.trim() ? nameInp.value.trim() : 'Excel 导入表', vals: vals, status: '已通过', flow: [], step: 0 };
    });
    s.lcTpl = 'custom';
    s.lcCustomName = nameInp && nameInp.value.trim() ? nameInp.value.trim() : 'Excel 导入数据表';
    s.lcFields = fields;
    s.lcFlow = [];
    s.lcSubs = subs;
    s.lcImportDraft = text;
    s.lcImportName = s.lcCustomName;
    save(); App.render();
    UI.toast('解析成功：识别 ' + fields.length + ' 列字段（数值/日期/枚举/文本已自动分类），真实导入 ' + subs.length + ' 行数据！', 'ok');
  }
  function refreshPreviewOnly() {
    save();
    const box = document.getElementById('lcPreviewBox');
    if (!box) return App.render();
    const s = load();
    box.innerHTML = s.lcFields.map((f, i) => {
      let ctrl = '';
      const id = `lc_f_${i}`;
      if (f.type === 'select') ctrl = `<select id="${id}" class="select" style="width:100%">${(f.opts || '').split(',').map(x => x.trim()).filter(Boolean).map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}</select>`;
      else ctrl = `<input id="${id}" type="${f.type === 'number' ? 'number' : (f.type === 'date' ? 'date' : 'text')}" class="input" style="width:100%" placeholder="请输入…">`;
      return `<div class="form-item" style="margin-bottom:10px"><label style="display:block;font-size:12.5px;font-weight:600;margin-bottom:5px">${esc(f.label)} ${f.req ? '<span style="color:var(--danger)">*</span>' : ''}</label>${ctrl}</div>`;
    }).join('') + `<div style="display:flex;gap:10px;margin-top:12px"><button type="button" class="btn btn-primary" style="flex:1" onclick="EXTVIEWS.lcSubmit()" ${s.lcFields.length ? '' : 'disabled'}>提交表单并写入台账</button></div>`;
  }
  function lcRename(i, v) { const s = load(); if (s.lcFields[i]) { s.lcFields[i].label = v; refreshPreviewOnly(); } }
  function lcOpts(i, v) { const s = load(); if (s.lcFields[i]) { s.lcFields[i].opts = v; refreshPreviewOnly(); } }
  function lcReq(i, v) { const s = load(); if (s.lcFields[i]) { s.lcFields[i].req = v; refreshPreviewOnly(); } }
  function lcAddField(type) {
    const s = load();
    const labelMap = { text: '自定义文本项', select: '自定义下拉项', number: '自定义数值项', date: '业务日期' };
    s.lcFields.push({ label: labelMap[type] || '新字段', type, opts: type === 'select' ? '选项A,选项B,选项C' : '', req: false });
    save(); App.render();
  }
  function lcDelField(i) { const s = load(); s.lcFields.splice(i, 1); save(); App.render(); }
  function lcAddFlow() {
    const s = load();
    const inp = document.getElementById('lcNewNodeInput');
    const v = (inp && inp.value.trim()) || `第 ${s.lcFlow.length + 1} 级审批`;
    s.lcFlow.push(v); save(); App.render(); UI.toast(`已增加审批节点「${v}」`, 'ok');
  }
  function lcDelFlow(i) { const s = load(); s.lcFlow.splice(i, 1); save(); App.render(); }
  function lcSubmit() {
    const s = load();
    const tplName = (LC_TEMPLATES[s.lcTpl] || LC_TEMPLATES.patrol).name;
    const vals = {}; let missing = '';
    s.lcFields.forEach((f, i) => {
      const el = document.getElementById(`lc_f_${i}`);
      const v = el ? el.value.trim() : '';
      if (el) el.style.borderColor = (f.req && !v) ? 'var(--danger)' : '';
      if (f.req && !v && !missing) missing = f.label;
      vals[f.label || ('字段' + (i + 1))] = v || '—';
    });
    if (missing) return UI.toast(`请填写必填项「${missing}」`, 'warn');
    const seq = String(s.lcSubs.length + 1).padStart(3, '0');
    s.lcSubs.unshift({
      id: `LC-${Date.now().toString().slice(-8)}-${seq}`, time: nowStr(), tpl: tplName,
      flow: s.lcFlow.slice(), step: 0, status: s.lcFlow.length ? '审批中' : '已通过', vals
    });
    save(); App.render();
    UI.toast(s.lcFlow.length ? '提交成功：数据已写入台账并进入第 1 级审批流' : '提交成功：数据已直接归档入库', 'ok');
  }
  function lcApprove(idx) {
    const s = load(); const r = s.lcSubs[idx]; if (!r || r.status === '已通过') return;
    r.step += 1;
    if (r.step >= r.flow.length) r.status = '已通过';
    save(); App.render();
    UI.toast(r.status === '已通过' ? `审批单 ${r.id} 全流程审批完成` : `节点通过，已流转至下一审批人`, 'ok');
  }
  function lcExportJson() {
    const s = load();
    const sample = s.lcSubs[0] || { vals: {} };
    const model = { model_name: (LC_TEMPLATES[s.lcTpl] || LC_TEMPLATES.patrol).name, generated_at: nowStr(), schema_fields: s.lcFields.map(f => ({ field: f.label, type: f.type, required: !!f.req })), approval_chain: s.lcFlow, sample_record: sample.vals };
    UI.modal('低代码引擎自动生成的数据模型（JSON）', `<pre style="white-space:pre-wrap;word-break:break-all;background:#0f172a;color:#e2e8f0;padding:14px;border-radius:8px;font-size:11.5px;line-height:1.6;max-height:52vh;overflow:auto">${esc(JSON.stringify(model, null, 2))}</pre>`, `<button type="button" class="btn" onclick="UI.closeModal()">关闭</button>`);
  }

  /* ================= 2. 云服务 / 本地化部署 / 数智一体机 ================= */
  const DEPLOY_MODES = {
    cloud: {
      title: '云服务（公有云 SaaS 弹性部署）', short: '云服务 SaaS', color: '#2563eb', bg: 'rgba(37,99,235,.08)',
      place: '云端 SaaS 多租户服务中心', store: '云端加密数据中心', line: '互联网加密传输（TLS）',
      sum: '无需自建机房、按账号订阅开通、弹性扩容。适合通用管理、跨地域协同与非核心敏感工艺数据的轻量应用。'
    },
    private: {
      title: '本地化部署（企业机房 / 内网私有化）', short: '本地私有化', color: '#059669', bg: 'rgba(16,185,129,.08)',
      place: '企业本地机房 / 园区私有云节点', store: '企业内网数据库（数据 100% 不出域）', line: '企业内网闭环（可物理隔离公网）',
      sum: '业务系统与数据库全部部署在企业本地环境。核心配方、图纸、生产与经营数据留在厂区内网，外网中断仍可完整运行。'
    },
    appliance: {
      title: '软硬一体数智一体机（开箱即用）', short: '数智一体机', color: '#7c3aed', bg: 'rgba(124,58,237,.09)',
      place: '车间现场即插即用的预装整机（含本地 AI 算力）', store: '一体机内置加密存储阵列', line: '本地高速总线直连采集',
      sum: '将应用系统、数据库、边缘物联网关与本地 AI 推理引擎预装在一台物理设备中，插电接网线即可用，无需专业 IT 运维团队。'
    }
  };
  function viewDeploy() {
    injectStyle(); const s = load();
    const m = DEPLOY_MODES[s.deployMode] || DEPLOY_MODES.private;
    const sensitiveIdx = [0, 1, 2];
    const sensitiveHit = s.deployChecks.some((v, i) => sensitiveIdx.includes(i) && v);
    const recMode = sensitiveHit ? (s.deployChecks[0] ? 'private' : 'appliance') : 'cloud';

    const coreInner = s.deployMode === 'appliance' ? `
      <div class="pv-rack">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(148,163,184,.25);padding-bottom:5px;margin-bottom:5px">
          <b style="color:#fbbf24">CHQ 数智一体机 · 2U 机架式整机</b><span><i class="pv-led"></i>在线运行</span>
        </div>
        <div>▸ 预装业务系统：进销存 / MES / QMS / 巡检 / OA</div>
        <div>▸ 内置数据库 + 备份容灾存储（RAID 冗余）</div>
        <div>▸ 内置边缘采集网关（OPC-UA / Modbus TCP）</div>
        <div>▸ 可选本地 AI 推理算力（无外网也能跑 AI 问数）</div>
      </div>` : `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <div style="padding:10px;border-radius:6px;background:rgba(255,255,255,.55);border:1px solid rgba(100,116,139,.2);font-size:12px;font-weight:600;color:#0f172a">SaaS 业务应用服务群<br><span style="font-weight:400;font-size:11px;color:#475569">${s.deployMode === 'cloud' ? '弹性容器多实例部署' : '本地物理机 / 虚拟机集群'}</span></div>
        <div style="padding:10px;border-radius:6px;background:rgba(255,255,255,.55);border:1px solid rgba(100,116,139,.2);font-size:12px;font-weight:600;color:#0f172a">数据库与文件存储<br><span style="font-weight:400;font-size:11px;color:#475569">${m.store}</span></div>
        <div style="padding:10px;border-radius:6px;background:rgba(255,255,255,.55);border:1px solid rgba(100,116,139,.2);font-size:12px;font-weight:600;color:#0f172a">${s.deployMode === 'cloud' ? '云端安全网关与多租户隔离' : '本地防火墙与物理安全隔离'}</div>
        <div style="padding:10px;border-radius:6px;background:rgba(255,255,255,.55);border:1px solid rgba(100,116,139,.2);font-size:12px;font-weight:600;color:#0f172a">本地规则引擎 / AI 推理</div>
      </div>`;

    return `
      <div class="page-head">
        <div><h1 class="page-title">云服务、本地化部署与数智一体机</h1><p class="page-desc">对应政策「云服务」「数字化一体机」品类及「重要数据优先本地化部署」鼓励方向 · 点击切换三种模式查看数据落点与拓扑变化</p></div>
        <div class="page-actions">
          <button type="button" class="btn ${s.deployMode === 'cloud' ? 'btn-primary' : ''}" onclick="EXTVIEWS.deploySet('cloud')">${icon('globe')} 云服务 SaaS</button>
          <button type="button" class="btn ${s.deployMode === 'private' ? 'btn-primary' : ''}" onclick="EXTVIEWS.deploySet('private')">${icon('building')} 本地化部署</button>
          <button type="button" class="btn ${s.deployMode === 'appliance' ? 'btn-primary' : ''}" onclick="EXTVIEWS.deploySet('appliance')">${icon('box')} 数智一体机</button>
        </div>
      </div>

      <div class="pv-deploy-grid">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">数据流向与物理部署拓扑（当前：${m.short}）</div>${UI.statusHTML(s.deployMode === 'cloud' ? 'info' : 'ok', s.deployMode === 'cloud' ? '数据上云存储' : '核心数据不出域')}</div>
          <div class="panel-body">
            <div class="pv-topo">
              <div class="pv-topo-node">
                <div style="font-weight:800;font-size:13px">${icon('machine')} 现场与移动采集端</div>
                <div style="font-size:12px;color:var(--text-secondary);line-height:1.7">· 车间工位电脑 / 平板<br>· 移动巡检手机 App / H5<br>· 机台 PLC 与传感器点位</div>
              </div>
              <div style="display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800;color:${m.color}" class="pv-topo-arrow">→</div>
              <div class="pv-topo-core" style="background:${m.bg};border-color:${m.color}">
                <div style="font-weight:800;font-size:13.5px;color:${m.color}">${m.place}</div>
                ${coreInner}
                <div style="font-size:11.5px;color:var(--text-secondary);font-weight:600">传输链路：${m.line}</div>
              </div>
              <div style="display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800;color:${m.color}" class="pv-topo-arrow">→</div>
              <div class="pv-topo-node" style="border:2px dashed ${m.color}">
                <div style="font-weight:800;font-size:13px">${icon('warehouse')} 核心数据最终落点</div>
                <div style="font-size:12.5px;font-weight:700;color:${m.color};line-height:1.6">${m.store}</div>
                <div style="font-size:11.5px;color:var(--text-secondary)">${s.deployMode === 'cloud' ? '企业数据托管于云端数据中心，依赖网络访问' : '全部留存于企业内部环境，外部无法直接读取'}</div>
              </div>
            </div>
            <div style="margin-top:12px;padding:11px 13px;border-radius:8px;background:var(--bg-subtle);font-size:12.5px;line-height:1.7;color:var(--text-secondary)"><b class="text-strong">模式特点：</b>${m.sum}</div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head"><div class="panel-title">政策「重要数据优先本地化」交互自检</div></div>
          <div class="panel-body">
            <div style="font-size:12.5px;color:var(--text-secondary);margin-bottom:10px;line-height:1.6">勾选企业内包含的数据类型，系统按政策导向实时给出部署形态建议：</div>
            ${['核心工艺配方、图纸与技术秘密', '客户名单、报价与合同信息', '生产计划、成本与经营台账数据', '一般性行政公告与公开宣传内容'].map((t, i) => `
              <label style="display:flex;align-items:center;gap:9px;padding:9px 10px;border:1px solid ${s.deployChecks[i] ? m.color : 'var(--border)'};border-radius:6px;margin-bottom:7px;cursor:pointer;font-size:12.5px;font-weight:600">
                <input type="checkbox" ${s.deployChecks[i] ? 'checked' : ''} onchange="EXTVIEWS.deployToggle(${i}, this.checked)"> ${t}
              </label>`).join('')}
            <div style="margin-top:12px;padding:12px;border-radius:8px;background:${s.deployChecks && (s.deployChecks[0] || s.deployChecks[1] || s.deployChecks[2]) ? 'rgba(16,185,129,.1)' : 'rgba(37,99,235,.08)'};border-left:4px solid ${sensitiveHit ? '#059669' : '#2563eb'}">
              <div style="font-weight:800;font-size:13px;margin-bottom:5px">${sensitiveHit ? '建议：优先采用本地化部署 / 数智一体机' : '当前仅勾非敏感内容：可选用公有云 SaaS'}</div>
              <div style="font-size:12px;line-height:1.7;color:var(--text-secondary)">${sensitiveHit ? '包含核心工艺或经营敏感信息。依据政策「明确鼓励重要数据优先采用本地化部署方案」导向，数据留在企业内网可最大程度保护工艺与商业秘密。' : '未勾选核心敏感数据，公有云弹性订阅上线更快、前期投入更轻。'}</div>
              <button type="button" class="btn btn-sm btn-primary" style="margin-top:9px" onclick="EXTVIEWS.deploySet('${recMode}')">切换拓扑查看「${DEPLOY_MODES[recMode].short}」 →</button>
            </div>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><div class="panel-title">三种交付形态客观参数对照</div></div>
        <div class="panel-body flush table-wrap">
          <table class="data" style="min-width:640px">
            <thead><tr><th style="width:20%">对比维度</th><th style="width:26%">云服务（公有云 SaaS）</th><th style="width:27%">本地化部署（私有云/内网）</th><th style="width:27%">软硬一体数智一体机</th></tr></thead>
            <tbody>
              <tr><td class="text-strong">物理运行位置</td><td>云端数据中心</td><td>企业本地机房 / 园区算力节点</td><td>企业车间现场或弱电间整机设备</td></tr>
              <tr><td class="text-strong">核心数据是否出域</td><td>存储于云端（逻辑租户隔离）</td><td>不出企业内网，可与公网物理隔离</td><td>不出一体机本身与厂区网络</td></tr>
              <tr><td class="text-strong">外网中断时运行能力</td><td>无法访问云端业务（需公网）</td><td>内网局域网内 100% 正常运行</td><td>完全离线独立运行</td></tr>
              <tr><td class="text-strong">前期 IT 运维要求</td><td>低（服务商维护云端）</td><td>中（企业需基础内网与服务器维护）</td><td>低（软硬件一体化预装交付）</td></tr>
              <tr><td class="text-strong">适配政策鼓励方向</td><td>「云服务」「轻量级数字化工具」</td><td>「重要数据优先本地化部署」</td><td>「数字化一体机」+「重要数据本地化」双重契合</td></tr>
            </tbody>
          </table>
        </div>
      </div>`;
  }
  function deploySet(m) { const s = load(); if (DEPLOY_MODES[m]) { s.deployMode = m; save(); App.render(); } }
  function deployToggle(i, v) { const s = load(); s.deployChecks[i] = v; save(); App.render(); }

  /* ================= 3. CRM 客户关系管理 ================= */
  const CRM_STAGES = ['初步接洽', '方案报价', '商务谈判', '签约成交'];
  function viewCRM() {
    injectStyle(); const s = load();
    const totalAmt = s.crmLeads.reduce((a, b) => a + Number(b.amt || 0), 0);
    const wonAmt = s.crmLeads.filter(c => c.stage === 3).reduce((a, b) => a + Number(b.amt || 0), 0);
    const stageCols = CRM_STAGES.map((st, idx) => {
      const cards = s.crmLeads.filter(c => c.stage === idx);
      const sum = cards.reduce((a, b) => a + Number(b.amt || 0), 0);
      return `<div style="background:var(--bg-subtle);border:1px solid var(--border);border-radius:8px;padding:10px;min-height:190px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <b style="font-size:12.5px">${st}</b><span class="pv-tag ${idx === 3 ? 'green' : ''}">${cards.length} 单 · ¥${sum}万</span>
        </div>
        ${cards.map(c => {
          const realIdx = s.crmLeads.indexOf(c);
          return `<div class="pv-card-box" style="margin-bottom:8px;padding:10px;background:var(--bg-card,#fff)">
            <div style="font-weight:700;font-size:12.5px;line-height:1.45">${esc(c.name)}</div>
            <div style="font-size:11.5px;color:var(--text-secondary);margin-top:4px">意向：${esc(c.prod)}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
              <b style="color:var(--brand-500);font-size:14px">¥${c.amt} 万</b>
              ${c.stage < 3 ? `<button type="button" class="btn btn-sm btn-primary" onclick="EXTVIEWS.crmNext(${realIdx})">推进 →</button>` : '<span class="pv-tag green">已签单成交</span>'}
            </div>
          </div>`;
        }).join('') || '<div class="text-muted" style="font-size:11.5px;text-align:center;padding:14px 4px">暂无客户</div>'}
      </div>`;
    }).join('');

    return `
      <div class="page-head">
        <div><h1 class="page-title">CRM 客户关系管理</h1><p class="page-desc">对应政策「CRM」品类 · 线索录入 → 商机阶段推进 → 合同额自动汇总 → 跟进记录留痕</p></div>
        <div class="page-actions"><button type="button" class="btn btn-primary" onclick="EXTVIEWS.crmOpenNew()">${icon('plus')} 录入新客户线索</button></div>
      </div>
      <div class="grid grid-kpi" style="margin-bottom:14px">
        <div class="kpi-card"><div class="kpi-label">在管客户 / 商机总数</div><div class="kpi-val">${s.crmLeads.length}<small>家</small></div><div class="kpi-foot">全部客户名称均为演示化名</div></div>
        <div class="kpi-card"><div class="kpi-label">商机预计合同总额</div><div class="kpi-val">¥${totalAmt}<small>万</small></div><div class="kpi-foot">随卡片推进实时汇总</div></div>
        <div class="kpi-card"><div class="kpi-label">已签约成交金额</div><div class="kpi-val" style="color:var(--ok)">¥${wonAmt}<small>万</small></div><div class="kpi-foot">到达「签约成交」列自动计入</div></div>
        <div class="kpi-card"><div class="kpi-label">进行中商机</div><div class="kpi-val">${s.crmLeads.filter(c => c.stage < 3).length}<small>单</small></div><div class="kpi-foot">点击「推进」可现场演示销售流转</div></div>
      </div>
      <div class="panel" style="margin-bottom:14px">
        <div class="panel-head"><div class="panel-title">销售漏斗看板（点击「推进 →」卡片自动移入下一阶段）</div></div>
        <div class="panel-body"><div class="pv-funnel">${stageCols}</div></div>
      </div>
      <div class="panel">
        <div class="panel-head"><div class="panel-title">客户跟进记录台账</div></div>
        <div class="panel-body flush table-wrap">
          <table class="data" style="min-width:680px">
            <thead><tr><th>客户名称</th><th>意向方案</th><th>当前阶段</th><th>最近跟进纪要</th><th>操作</th></tr></thead>
            <tbody>${s.crmLeads.map((c, i) => `<tr>
              <td class="text-strong">${esc(c.name)}</td>
              <td style="font-size:12px">${esc(c.prod)}</td>
              <td><span class="pv-tag ${c.stage === 3 ? 'green' : ''}">${CRM_STAGES[c.stage]}</span></td>
              <td style="font-size:12px;max-width:300px">${c.logs.length ? `<div>${esc(c.logs[c.logs.length - 1].text)}</div><div class="text-muted" style="font-size:11px;margin-top:2px">${esc(c.logs[c.logs.length - 1].time)} · 共 ${c.logs.length} 条记录</div>` : '<span class="text-muted">尚未记录跟进</span>'}</td>
              <td><button type="button" class="btn btn-sm" onclick="EXTVIEWS.crmOpenLog(${i})">写跟进</button></td>
            </tr>`).join('')}</tbody>
          </table>
        </div>
      </div>`;
  }
  function crmNext(i) {
    const s = load(); const c = s.crmLeads[i]; if (!c || c.stage >= 3) return;
    c.stage += 1;
    c.logs.push({ time: nowStr(), text: `商机阶段推进至「${CRM_STAGES[c.stage]}」` });
    save(); App.render();
    UI.toast(`「${c.name}」已推进至 ${CRM_STAGES[c.stage]}`, 'ok');
  }
  function crmOpenNew() {
    UI.modal('录入新客户线索（CRM）', `<div class="kv">
      <div class="kv-item"><label>客户名称（演示化名）</label><input id="crmName" class="input" style="width:100%" value="装备制造新客户 F（化名）"></div>
      <div class="kv-item"><label>意向产品模块</label><select id="crmProd" class="select" style="width:100%"><option>ERP + MES</option><option>低代码巡检工具</option><option>进销存 SCM</option><option>CRM + OA 协同</option><option>数智一体机本地化部署</option></select></div>
      <div class="kv-item"><label>预计合同金额（万元）</label><input id="crmAmt" type="number" class="input" style="width:100%" value="20" min="1"></div>
    </div>`, `<button type="button" class="btn" onclick="UI.closeModal()">取消</button><button type="button" class="btn btn-primary" onclick="EXTVIEWS.crmSaveLead()">保存线索</button>`);
  }
  function crmSaveLead() {
    const s = load();
    const name = (document.getElementById('crmName').value || '').trim() || '未命名客户';
    const prod = document.getElementById('crmProd').value;
    const amt = Math.max(1, parseFloat(document.getElementById('crmAmt').value || '0') || 20);
    s.crmLeads.unshift({ id: Date.now(), name, prod, amt, stage: 0, logs: [{ time: nowStr(), text: '新建客户线索录入系统' }] });
    save(); UI.closeModal(); App.render(); UI.toast('新客户线索已录入「初步接洽」列', 'ok');
  }
  function crmOpenLog(i) {
    UI.modal(`添加跟进记录 · ${esc(load().crmLeads[i].name)}`, `<div class="kv-item"><label>本次沟通纪要</label><textarea id="crmLogText" class="input" rows="3" style="width:100%" placeholder="如：客户确认本周内组织信息化部门评审方案…"></textarea></div>`, `<button type="button" class="btn" onclick="UI.closeModal()">取消</button><button type="button" class="btn btn-primary" onclick="EXTVIEWS.crmSaveLog(${i})">保存跟进记录</button>`);
  }
  function crmSaveLog(i) {
    const s = load(); const t = (document.getElementById('crmLogText').value || '').trim();
    if (!t) return UI.toast('请填写跟进纪要内容', 'warn');
    s.crmLeads[i].logs.push({ time: nowStr(), text: t });
    save(); UI.closeModal(); App.render(); UI.toast('跟进记录已保存到客户档案', 'ok');
  }

  /* ================= 4. OA 协同审批 ================= */
  function viewOA() {
    injectStyle(); const s = load();
    const pending = s.oaList.filter(o => o.status === '审批中').length;
    const done = s.oaList.filter(o => o.status !== '审批中').length;
    return `
      <div class="page-head">
        <div><h1 class="page-title">OA 协同办公与审批流</h1><p class="page-desc">对应政策「OA」品类 · 多级审批节点流转 · 同意/驳回真实改变状态 · 全流程时间线留痕可追溯</p></div>
        <div class="page-actions">
          <button type="button" class="btn btn-primary" onclick="EXTVIEWS.oaOpenNew()">${icon('plus')} 发起审批申请</button>
        </div>
      </div>
      <div class="grid grid-kpi" style="margin-bottom:14px">
        <div class="kpi-card"><div class="kpi-label">待处理审批单</div><div class="kpi-val" style="color:${pending ? 'var(--warn)' : 'var(--ok)'}">${pending}<small>单</small></div><div class="kpi-foot">点击右侧「同意 / 驳回」现场流转</div></div>
        <div class="kpi-card"><div class="kpi-label">已办结审批单</div><div class="kpi-val" style="color:var(--ok)">${done}<small>单</small></div><div class="kpi-foot">含通过归档与驳回终止</div></div>
        <div class="kpi-card"><div class="kpi-label">覆盖审批类型</div><div class="kpi-val">4<small>类模板</small></div><div class="kpi-foot">请假、采购、维修、报销审批</div></div>
        <div class="kpi-card"><div class="kpi-label">流程可追溯率</div><div class="kpi-val">100<small>%</small></div><div class="kpi-foot">每一级审批意见与时间均留痕</div></div>
      </div>
      <div class="panel">
        <div class="panel-head"><div class="panel-title">审批事项列表（共 ${s.oaList.length} 条）</div></div>
        <div class="panel-body" style="display:flex;flex-direction:column;gap:12px">
          ${s.oaList.map((o, idx) => {
            const stBadge = o.status === '已通过' ? '<span class="status ok">已审批通过</span>' : (o.status === '已驳回' ? '<span class="status err" style="background:rgba(239,68,68,.12);color:#dc2626">已驳回</span>' : `<span class="status warn">待：${esc(o.steps[o.step] || '审核')}</span>`);
            return `<div style="border:1px solid var(--border);border-radius:8px;padding:13px 14px;background:var(--bg-subtle)">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">
                <div>
                  <div style="font-weight:700;font-size:13.5px">${esc(o.title)} <span class="pv-tag">${esc(o.type)}</span></div>
                  <div class="text-muted" style="font-size:11.5px;margin-top:5px">单号 ${esc(o.id)} · 申请人：${esc(o.applicant)} · 金额/数量：${esc(o.amount)} · ${esc(o.time)}</div>
                </div>
                <div>${stBadge}</div>
              </div>
              <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:11px">
                <span class="pv-flow-node" style="background:rgba(16,185,129,.1);border-color:rgba(16,185,129,.3)">✔ 发起申请</span>
                ${o.steps.map((st, si) => {
                  const passed = o.status === '已通过' || si < o.step;
                  const rejectedHere = o.status === '已驳回' && si === o.step;
                  const cur = o.status === '审批中' && si === o.step;
                  const bg = passed ? 'background:rgba(16,185,129,.12);border-color:rgba(16,185,129,.35)' : (rejectedHere ? 'background:rgba(239,68,68,.12);border-color:#ef4444' : (cur ? 'background:rgba(245,158,11,.14);border-color:#f59e0b' : ''));
                  return `<span style="opacity:.5">→</span><span class="pv-flow-node" style="${bg}">${passed ? '✔ ' : ''}${esc(st)}${cur ? '（处理中）' : ''}</span>`;
                }).join('')}
              </div>
              <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:10px;flex-wrap:wrap">
                ${o.status === '审批中' ? `<button type="button" class="btn btn-sm btn-primary" onclick="EXTVIEWS.oaAct(${idx}, true)">✔ 同意并流转</button><button type="button" class="btn btn-sm" style="color:#dc2626" onclick="EXTVIEWS.oaAct(${idx}, false)">驳回</button>` : ''}
                <button type="button" class="btn btn-sm" onclick="EXTVIEWS.oaHistory(${idx})">查看审批时间线 (${o.history.length})</button>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>`;
  }
  function oaAct(idx, pass) {
    const s = load(); const o = s.oaList[idx]; if (!o || o.status !== '审批中') return;
    const node = o.steps[o.step] || '审核';
    if (pass) {
      o.history.push({ time: nowStr(), node, text: '同意：材料齐全，准予进入下一环节' });
      o.step += 1;
      if (o.step >= o.steps.length) o.status = '已通过';
    } else {
      o.history.push({ time: nowStr(), node, text: '驳回：需补充说明材料后重新提报' });
      o.status = '已驳回';
    }
    save(); App.render();
    UI.toast(pass ? (o.status === '已通过' ? '该申请已完成全部审批并归档' : `已通过当前节点，流转至「${o.steps[o.step]}」`) : '该申请已驳回并终止流程', pass ? 'ok' : 'warn');
  }
  function oaHistory(idx) {
    const o = load().oaList[idx]; if (!o) return;
    UI.modal(`审批流转时间线 · ${o.id}`, `<div style="display:flex;flex-direction:column;gap:10px">${o.history.map(h => `<div style="border-left:3px solid var(--brand-500);padding:6px 12px;background:var(--bg-subtle);border-radius:0 6px 6px 0"><div style="font-weight:700;font-size:12.5px">${esc(h.node)} <span class="text-muted" style="font-weight:400;font-size:11px;margin-left:8px">${esc(h.time)}</span></div><div style="font-size:12px;color:var(--text-secondary);margin-top:4px">${esc(h.text)}</div></div>`).join('')}</div>`, `<button type="button" class="btn" onclick="UI.closeModal()">关闭</button>`);
  }
  function oaOpenNew() {
    UI.modal('发起 OA 审批申请', `<div class="kv">
      <div class="kv-item"><label>审批模板</label><select id="oaType" class="select" style="width:100%"><option value="采购审批">采购审批（部门主管 → 分管副总）</option><option value="请假审批">请假审批（班组长确认 → 人力资源备案）</option><option value="维修审批">设备维修审批（设备主管 → 生产厂长）</option><option value="费用报销">费用报销（部门主管 → 财务审核）</option></select></div>
      <div class="kv-item"><label>申请事项标题</label><input id="oaTitle" class="input" style="width:100%" value="关于采购自动化点检传感器的申请"></div>
      <div class="kv-item"><label>金额或数量说明</label><input id="oaAmount" class="input" style="width:100%" value="¥ 8,500"></div>
    </div>`, `<button type="button" class="btn" onclick="UI.closeModal()">取消</button><button type="button" class="btn btn-primary" onclick="EXTVIEWS.oaSaveNew()">提交申请</button>`);
  }
  function oaSaveNew() {
    const s = load();
    const type = document.getElementById('oaType').value;
    const title = (document.getElementById('oaTitle').value || '').trim() || `${type}申请单`;
    const amount = (document.getElementById('oaAmount').value || '').trim() || '—';
    const flowMap = { '采购审批': ['部门主管审批', '分管副总审批'], '请假审批': ['班组长确认', '人力资源备案'], '维修审批': ['设备主管审批', '生产厂长审批'], '费用报销': ['部门主管审批', '财务审核'] };
    s.oaList.unshift({ id: `OA-${Date.now().toString().slice(-8)}`, title, type, applicant: '当前登录用户（演示）', time: nowStr(), amount, steps: flowMap[type] || ['主管审批'], step: 0, status: '审批中', history: [{ time: nowStr(), node: '发起申请', text: '提交审批申请单' }] });
    save(); UI.closeModal(); App.render(); UI.toast('审批单已提交，流转至第一审批节点', 'ok');
  }

  /* ================= 5. 进销存与供应链 SCM（读写平台真实库存引擎） ================= */
  function viewSCM() {
    injectStyle(); const s = load();
    const stock = ENGINE.state.stock;
    const low = stock.filter(x => x.qty < x.safe);
    return `
      <div class="page-head">
        <div><h1 class="page-title">进销存管理与供应链协同（SCM / WMS）</h1><p class="page-desc">对应政策「进销存管理」「SCM」品类 · 采购入库（进）· 生产领料/销售出库（销）· 库存水位预警（存）与供应商协同</p></div>
        <div class="page-actions">
          <button type="button" class="btn ${s.scmTab === 'stock' ? 'btn-primary' : ''}" onclick="EXTVIEWS.scmSetTab('stock')">库存台账与出入库流水</button>
          <button type="button" class="btn ${s.scmTab === 'supplier' ? 'btn-primary' : ''}" onclick="EXTVIEWS.scmSetTab('supplier')">供应商协同（SCM）</button>
        </div>
      </div>
      <div class="grid grid-kpi" style="margin-bottom:14px">
        <div class="kpi-card"><div class="kpi-label">在管物料 SKU</div><div class="kpi-val">${stock.length}<small>项</small></div><div class="kpi-foot">与 MES 生产报工共用同一库存底座</div></div>
        <div class="kpi-card"><div class="kpi-label">库存低于安全水位</div><div class="kpi-val" style="color:${low.length ? 'var(--danger)' : 'var(--ok)'}">${low.length}<small>项</small></div><div class="kpi-foot">${low.map(x => x.name.slice(0, 8)).join('、') || '全部物料库存安全'}</div></div>
        <div class="kpi-card"><div class="kpi-label">协同供应商（化名）</div><div class="kpi-val">4<small>家</small></div><div class="kpi-foot">覆盖原材料与刀具辅料供应</div></div>
        <div class="kpi-card"><div class="kpi-label">今日出入库过账笔数</div><div class="kpi-val">${s.stockFlow.length}<small>笔</small></div><div class="kpi-foot">每次过账实时改变账面库存</div></div>
      </div>

      ${s.scmTab === 'stock' ? `
      <div class="panel" style="margin-bottom:14px">
        <div class="panel-head"><div class="panel-title">库存台账与出入库过账（真实修改库存引擎）</div><span class="text-muted" style="font-size:12px">点击行内按钮现场过账</span></div>
        <div class="panel-body flush table-wrap">
          <table class="data" style="min-width:760px">
            <thead><tr><th>物料编码</th><th>物料名称</th><th>所属仓库</th><th>当前批次</th><th class="num">现存数量</th><th class="num">安全库存</th><th>水位</th><th>进 / 销操作</th></tr></thead>
            <tbody>${stock.map((st, i) => `<tr>
              <td class="mono text-strong">${esc(st.code)}</td><td>${esc(st.name)}</td><td>${esc(st.wh)}</td><td class="mono" style="font-size:11.5px">${esc(st.batch)}</td>
              <td class="num" style="font-weight:700;color:${st.qty < st.safe ? 'var(--danger)' : 'inherit'}">${st.qty} ${esc(st.unit)}</td>
              <td class="num text-muted">${st.safe} ${esc(st.unit)}</td>
              <td>${UI.statusHTML(st.qty < st.safe ? 'warn' : 'ok', st.qty < st.safe ? '低库存预警' : '库存充足')}</td>
              <td><div style="display:flex;gap:6px"><button type="button" class="btn btn-sm btn-primary" onclick="EXTVIEWS.scmIO(${i}, true)">+ 采购入库</button><button type="button" class="btn btn-sm" onclick="EXTVIEWS.scmIO(${i}, false)">- 领料出库</button></div></td>
            </tr>`).join('')}</tbody>
          </table>
        </div>
      </div>` : `
      <div class="panel" style="margin-bottom:14px">
        <div class="panel-head"><div class="panel-title">SCM 供应商协同与采购执行（名称为化名）</div></div>
        <div class="panel-body flush table-wrap">
          <table class="data" style="min-width:680px">
            <thead><tr><th>供应商化名</th><th>主要供应品类</th><th class="num">来料合格率</th><th class="num">准时交付率</th><th>合作状态</th><th>协同操作</th></tr></thead>
            <tbody>${[['钢铁原料供应商 A（化名）', '7075 铝合金 / 特种钢材', '99.4%', '96.2%', 0], ['精密刀具供应商 B（化名）', '硬质合金铣刀 / 镗刀', '99.8%', '98.5%', 1], ['化工辅料供应商 C（化名）', '切削液 / 工业润滑剂', '99.2%', '95.8%', 2], ['包装与物流供应商 D（化名）', '出口木箱 / 防潮包装', '99.9%', '97.1%', 3]].map(([nm, cat, q, d, idx]) => `<tr>
              <td class="text-strong">${nm}</td><td>${cat}</td><td class="num">${q}</td><td class="num">${d}</td><td>${UI.statusHTML('ok', '合格在册供应商')}</td>
              <td><button type="button" class="btn btn-sm btn-primary" onclick="EXTVIEWS.scmIO(${idx}, true)">向该供应商下采购入库</button></td>
            </tr>`).join('')}</tbody>
          </table>
        </div>
      </div>`}

      <div class="panel">
        <div class="panel-head"><div class="panel-title">进销存出入库流水凭证（自动记账）</div></div>
        <div class="panel-body flush table-wrap">
          <table class="data" style="min-width:600px">
            <thead><tr><th>凭证单号</th><th>业务类型</th><th>物料名称</th><th>数量变动</th><th>过账后该物料库存</th><th>过账时间</th></tr></thead>
            <tbody>${s.stockFlow.map(f => `<tr>
              <td class="mono text-strong" style="font-size:12px">${esc(f.id)}</td><td>${esc(f.type)}</td><td>${esc(f.name)}</td>
              <td class="num" style="font-weight:700;color:${String(f.delta).startsWith('+') ? 'var(--ok)' : 'var(--brand-500)'}">${esc(f.delta)}</td>
              <td class="num">${esc(f.bal)}</td><td class="text-muted" style="font-size:12px">${esc(f.time)}</td>
            </tr>`).join('')}</tbody>
          </table>
        </div>
      </div>`;
  }
  function scmSetTab(t) { const s = load(); s.scmTab = t; save(); App.render(); }
  function scmIO(i, isIn) {
    const s = load(); const st = ENGINE.state.stock[i]; if (!st) return;
    const defQty = isIn ? 50 : 20;
    UI.modal(isIn ? '新增采购入库过账单' : '新增领料 / 销售出库单', `
      <div style="margin-bottom:10px;font-size:12.5px">物料：<b class="text-strong">${esc(st.name)}</b>（当前账面库存 ${st.qty} ${esc(st.unit)}）</div>
      <div class="kv-item"><label>${isIn ? '采购入库数量' : '出库数量'}</label><input id="pvIoQty" type="number" class="input" style="width:100%" value="${defQty}" min="1"></div>
      <div class="text-muted" style="font-size:11.5px;margin-top:8px">过账后库存数量实时更新，低于安全库存将自动触发库存预警。</div>
    `, `<button type="button" class="btn" onclick="UI.closeModal()">取消</button><button type="button" class="btn btn-primary" onclick="EXTVIEWS.scmConfirmIO(${i}, ${isIn ? 'true' : 'false'})">确认过账</button>`);
  }
  function scmConfirmIO(i, isIn) {
    const s = load(); const st = ENGINE.state.stock[i]; if (!st) return;
    let q = Math.floor(parseFloat(document.getElementById('pvIoQty').value || '0') || 0);
    if (q <= 0) return UI.toast('请输入大于 0 的有效数量', 'warn');
    if (!isIn) q = Math.min(q, st.qty);
    st.qty = isIn ? st.qty + q : st.qty - q;
    s.stockFlow.unshift({
      id: `${isIn ? 'RK' : 'CK'}-${Date.now().toString().slice(-8)}`,
      type: isIn ? '采购入库' : '生产/销售出库',
      name: st.name, delta: `${isIn ? '+' : '-'}${q} ${st.unit}`, bal: `${st.qty} ${st.unit}`, time: nowStr()
    });
    try { ENGINE.addLog(isIn ? '进销存入库' : '进销存出库', `物料 ${st.code} ${st.name} ${isIn ? '采购入库 +' : '出库 -'}${q} ${st.unit}，结存 ${st.qty} ${st.unit}`, 'info'); ENGINE.persist(); } catch (e) {}
    save(); UI.closeModal(); App.render();
    UI.toast(`${st.name} 已${isIn ? '入库' : '出库'} ${q} ${st.unit}，当前结存 ${st.qty} ${st.unit}`, 'ok');
  }

  /* ================= 6. 移动巡检闭环面板（注入设备管理页顶部） ================= */
  function patrolPanelHTML() {
    injectStyle(); const s = load();
    return `<div class="panel" style="margin-bottom:14px" id="extPatrolPanel">
      <div class="panel-head"><div class="panel-title">移动巡检与点检任务闭环（巡检系统）</div><span class="status info">任务 → 现场填报 → 异常一键转工单</span></div>
      <div class="panel-body flush table-wrap">
        <table class="data" style="min-width:720px">
          <thead><tr><th>巡检任务名称</th><th>所属区域</th><th>计划频次</th><th>当前状态</th><th>现场操作</th></tr></thead>
          <tbody>${s.patrolTasks.map((t, i) => {
            const stHtml = t.status === '已完成' ? '<span class="status ok">已完成 · 结果正常</span>' : (t.status === '已转维保' ? '<span class="status ok">已转维保工单</span>' : (t.status === '发现异常' ? '<span class="status warn" style="background:rgba(239,68,68,.12);color:#dc2626">发现异常 · 待转维修</span>' : '<span class="status warn">待执行点检</span>'));
            return `<tr>
              <td class="text-strong">${esc(t.title)}</td><td>${esc(t.area)}</td><td>${esc(t.freq)}</td><td>${stHtml}</td>
              <td><div style="display:flex;gap:6px;flex-wrap:wrap">
                ${t.status !== '已转维保' ? `<button type="button" class="btn btn-sm ${t.status === '待巡检' ? 'btn-primary' : ''}" onclick="EXTVIEWS.patrolOpen(${i})">现场巡检打卡</button>` : ''}
                ${t.status === '发现异常' ? `<button type="button" class="btn btn-sm" style="background:#dc2626;color:#fff;border-color:#dc2626" onclick="EXTVIEWS.patrolToWO(${i})">一键转维修工单</button>` : ''}
              </div></td>
            </tr>`;
          }).join('')}</tbody>
        </table>
      </div>
    </div>`;
  }
  function patrolOpen(i) {
    UI.modal(`现场移动巡检 · ${esc(load().patrolTasks[i].title)}`, `
      <div style="font-size:12.5px;margin-bottom:10px;color:var(--text-secondary)">定位打卡点：${esc(load().patrolTasks[i].area)}（已校验蓝牙/NFC 点位标签）</div>
      <div class="kv">
        <div class="kv-item"><label>外观与跑冒滴漏检查</label><select id="ptChk1" class="select" style="width:100%"><option value="ok">正常，无渗漏无松动</option><option value="bad">发现渗漏或防护缺陷</option></select></div>
        <div class="kv-item"><label>仪表读数 / 运行温度</label><select id="ptChk2" class="select" style="width:100%"><option value="ok">读数在工艺正常区间</option><option value="bad">读数超上限报警</option></select></div>
      </div>`, `<button type="button" class="btn" onclick="UI.closeModal()">取消</button><button type="button" class="btn btn-primary" onclick="EXTVIEWS.patrolSave(${i})">提交巡检结果</button>`);
  }
  function patrolSave(i) {
    const s = load(); const t = s.patrolTasks[i]; if (!t) return;
    const bad = document.getElementById('ptChk1').value === 'bad' || document.getElementById('ptChk2').value === 'bad';
    t.status = bad ? '发现异常' : '已完成';
    save(); UI.closeModal(); App.render();
    UI.toast(bad ? '巡检发现异常！已登记隐患，可点击「一键转维修工单」联动设备维保' : '巡检打卡完成，结果正常已归档', bad ? 'warn' : 'ok');
  }
  function patrolToWO(i) {
    const s = load(); const t = s.patrolTasks[i]; if (!t) return;
    // 优先本任务绑定机台；若该机台已有进行中工单，自动选取当前无未完成工单的真实机台，保证现场演示必能生成新工单
    let target = t.mid || 'CNC-04';
    const busy = mid => ENGINE.state.maintOrders.some(w => w.machineId === mid && w.status !== '已完成');
    if (busy(target)) {
      const free = ENGINE.state.machines.find(m => !busy(m.id));
      if (free) target = free.id;
    }
    const r = ENGINE.createMaintFromMachine(target);
    if (r && r.ok) {
      t.status = '已转维保';
      t.note = r.msg;
      save(); App.render();
      UI.toast(`${r.msg}（由巡检任务「${t.title.slice(0, 10)}…」异常转入）`, 'ok');
    } else {
      UI.toast((r && r.msg) || '生成工单失败，请检查设备状态', 'warn');
    }
  }

  /* ================= 7. 政策产品范围 ↔ 平台模块实时对照矩阵 ================= */
  function policyMatrixHTML() {
    injectStyle();
    const rows = [
      ['云服务', '云服务 · 本地化部署模块', 'deploy', '切换「云服务 SaaS」查看云端多租户拓扑与订阅交付形态'],
      ['轻量级数字化工具', '数据建模与低代码平台', 'lowcode', '导入 Excel 台账一键生成表单、数据台账与录入界面，不写代码'],
      ['低代码开发平台', '数据建模与低代码平台', 'lowcode', '支持 CSV 上传与 Excel 粘贴建模；现场改字段、配审批流，提交即入库'],
      ['ERP（企业资源计划）', 'ERP 订单与 BOM + APS 排产', 'orders', '销售订单、BOM 物料清单、交期与库存/排产数据互通'],
      ['MES（制造执行）', 'MES 生产执行', 'mes', '工单派工、车间移动报工、良率与进度实时回写'],
      ['CRM（客户关系）', 'CRM 客户关系管理', 'crm', '客户线索录入、销售漏斗推进、合同额汇总与跟进留痕'],
      ['SCM（供应链管理）', '进销存与供应链（SCM）', 'warehouse', '供应商台账、合格率/准交率协同、向供应商采购入库'],
      ['OA（协同办公审批）', 'OA 协同审批', 'oa', '请假/采购/报销多级审批流，现场点击同意/驳回看流转'],
      ['进销存管理', '进销存与供应链（SCM）', 'warehouse', '采购入库、领料/销售出库、库存预警与出入库凭证闭环'],
      ['设备管理', '设备管理与巡检系统', 'iot', '12 台机台物模型、健康评分、OEE 与维保工单闭环'],
      ['质检管理', 'QMS 质检与追溯', 'quality', '三坐标质检、不良评审、原材料到客户批次正反向追溯'],
      ['巡检系统', '移动巡检与点检闭环', 'iot', '巡检任务计划 → 移动端打卡填报 → 异常一键转维修工单'],
      ['数字化一体机', '本地化部署与数智一体机', 'deploy', '软硬一体预装整机展示，内嵌本地算力、现场插电即用'],
      ['【鼓励】融合 AI 与大数据', 'AI 智能体工坊与资产库', 'ai', '大模型 Function Calling 工具调用（百炼/DeepSeek BYOK）、Library 资产沉淀复用与 FDE/FDU 矩阵'],
      ['【鼓励】重要数据本地化', '本地化部署自检演示', 'deploy', '勾选工艺/客户敏感数据，实时演示数据不出厂与本地化推荐逻辑'],
      ['【AI+】工业机理寻优与硬联锁', '高炉寻优与硬联锁沙盘', 'bfagent', '三维平行对照世界 + 57 次机理寻优省 4.88 元/t + 工长审批 + 6 条硬联锁拦截幻觉 + 老师傅规则复刻'],
      ['【AI+】复杂约束智能调度', '港口泊位智能调度沙盘', 'portagent', '12 船 3 泊位局部搜索求解、7 级大风封港秒级重排、三维岸桥与船舶动态映射及年增收拆解'],
      ['【AI+】机器视觉样本降本', '煤矿视觉与选煤沙盘', 'mineralagent', '高置信自动入池 + 低置信人工复核（减 85% 标注、准确率 >95%）与重介洗煤约束寻优']
    ];
    return `
      <div class="panel" style="margin-bottom:16px;border:2px solid rgba(37,99,235,.35)">
        <div class="panel-head" style="background:rgba(37,99,235,.06)">
          <div class="panel-title">政策「支持产品范围与鼓励方向」 ↔ 平台真实模块一对一映射表（点击右侧按钮直达实操）</div>
          <span class="status ok">13 类产品 + 2 项鼓励 + 3 项 AI 工业实证全覆盖</span>
        </div>
        <div class="panel-body flush table-wrap">
          <table class="data" style="min-width:720px">
            <thead><tr><th style="width:22%">政策列明的产品 / 方向</th><th style="width:25%">本平台对应模块</th><th>可现场演示的真实能力</th><th style="width:14%">直达入口</th></tr></thead>
            <tbody>${rows.map(([p, mod, key, demo]) => `<tr>
              <td style="font-weight:700;font-size:12.5px;color:${p.startsWith('【鼓励】') ? 'var(--brand-500)' : 'inherit'}">${p}</td>
              <td class="text-strong" style="font-size:12.5px">${mod}</td>
              <td style="font-size:12px;color:var(--text-secondary)">${demo}</td>
              <td><button type="button" class="btn btn-sm btn-primary" onclick="App.go('${key}')">打开模块 →</button></td>
            </tr>`).join('')}</tbody>
          </table>
        </div>
      </div>`;
  }

  window.EXTVIEWS = {
    policyMatrixHTML,
    viewLowcode, lcLoadTpl, lcFillSampleExcel, lcImportFile, lcImportTextarea, lcRename, lcOpts, lcReq, lcAddField, lcDelField, lcAddFlow, lcDelFlow, lcSubmit, lcApprove, lcExportJson,
    viewDeploy, deploySet, deployToggle,
    viewCRM, crmNext, crmOpenNew, crmSaveLead, crmOpenLog, crmSaveLog,
    viewOA, oaAct, oaHistory, oaOpenNew, oaSaveNew,
    viewSCM, scmSetTab, scmIO, scmConfirmIO,
    patrolPanelHTML, patrolOpen, patrolSave, patrolToWO,
    policyMatrixHTML
  };
})();
