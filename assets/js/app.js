/* 平台主控制器：路由、分组侧栏、角色与主题切换、全局搜索、通知中心、三维生命周期管理 */
(function () {
  const NAV = [
    { label: '汇报演示与平台总览', items: [
      { key: 'deck', title: '企业级汇报 PPT', icon: 'presentation', badge: '18P', render: () => IOTAI.viewDeck() },
      { key: 'tour', title: '业务场景联机演示', icon: 'factory', render: () => window.DEMO_TOUR.viewTour() },
      { key: 'workbench', title: '统一运营工作台', icon: 'dashboard', render: () => GOV.viewWorkbench() },
      { key: 'twin', title: '三维数字孪生车间', icon: 'twin', render: () => TWINV.viewTwin() }
    ] },
    { label: '工业智能体实证沙盘（机理复现）', items: [
      { key: 'bfagent', title: '高炉寻优与硬联锁', icon: 'factory', render: () => window.BFSANDBOX.viewSandbox() },
      { key: 'portagent', title: '港口智能调度', icon: 'schedule', render: () => window.PCSANDBOX.viewPort() },
      { key: 'mineralagent', title: '煤矿视觉与选煤', icon: 'machine', render: () => window.PCSANDBOX.viewMine() }
    ] },
    { label: '数据底座 · 智能体 · 本地化', items: [
      { key: 'cocreate', title: '共创团队与资产中心', icon: 'users', badge: '共创', render: () => window.COCREATE.viewCocreate() },
      { key: 'lowcode', title: '数据建模与低代码平台', icon: 'layers', render: () => EXTVIEWS.viewLowcode() },
      { key: 'ai', title: 'AI 智能体工坊与资产库', icon: 'ai', render: () => AGSTUDIO.viewStudio() },
      { key: 'deploy', title: '本地化部署与云服务', icon: 'cpu', render: () => EXTVIEWS.viewDeploy() }
    ] },
    { label: '企业价值链 SaaS 应用', items: [
      { key: 'crm', title: 'CRM 客户关系管理', icon: 'users', render: () => EXTVIEWS.viewCRM() },
      { key: 'orders', title: 'ERP 订单与 BOM', icon: 'order', render: () => BIZ.viewOrders() },
      { key: 'warehouse', title: '进销存与供应链 SCM', icon: 'warehouse', render: () => EXTVIEWS.viewSCM() },
      { key: 'schedule', title: 'APS 高级智能排产', icon: 'schedule', render: () => BIZ.viewSchedule() },
      { key: 'mes', title: 'MES 生产执行', icon: 'factory', render: () => BIZ.viewMES() },
      { key: 'quality', title: 'QMS 质检与追溯', icon: 'quality', render: () => BIZ.viewQuality() },
      { key: 'iot', title: '设备管理与巡检系统', icon: 'machine', badgeFn: () => { const n = ENGINE.state.maintOrders.filter(w => w.status !== '已完成').length; return n ? String(n) : ''; } },
      { key: 'oa', title: 'OA 协同审批', icon: 'policyDoc', render: () => EXTVIEWS.viewOA() }
    ] },
    { label: '产业治理与梯度培育', items: [
      { key: 'industry', title: '产业大脑与梯度培育', icon: 'network', render: () => GOV.viewIndustry() },
      { key: 'policy', title: '数字化成熟度自评', icon: 'policy', render: () => GOV.viewPolicy() }
    ] },
    { label: '政策对照与技术白皮书', items: [
      { key: 'appendix', title: '政策产品对照与技术架构', icon: 'book', render: () => viewAppendixInline() }
    ] }
  ];

  const flatItems = [];
  NAV.forEach(g => g.items.forEach(i => { i.group = g.label; if (!i.render) i.render = () => IOT.viewIOT(); flatItems.push(i); }));

  const ROLES = {
    leader: { label: '园区 / 工信领导', home: 'industry' },
    operator: { label: '企业决策层 / 厂长', home: 'workbench' },
    shop: { label: '车间主任 / 一线现场', home: 'mes' }
  };

  const App = {
    currentView: 'deck',
    role: 'operator',
    theme: 'light',

    init() {
      // URL 参数支持（?view=twin&theme=dark）
      const params = new URLSearchParams(location.search);
      const savedTheme = localStorage.getItem('ly_theme') || params.get('theme') || 'light';
      this.theme = savedTheme;
      this.setTheme(savedTheme, true);
      this.role = params.get('role') || localStorage.getItem('ly_role') || 'operator';
      if (!ROLES[this.role]) this.role = 'operator';

      const hashView = location.hash.replace(/^#\/?/, '').split('?')[0];
      const startView = hashView || params.get('view') || 'deck';
      const onRouteChange = () => {
        const v = location.hash.replace(/^#\/?/, '').split('?')[0];
        if (v && v !== this.currentView && flatItems.some(x => x.key === v)) this.go(v, true);
      };
      if (!window.__deckMsgBridgeInstalled) {
        window.__deckMsgBridgeInstalled = true;
        window.addEventListener('message', (e) => {
          if (!e.data) return;
          if (e.data.type === 'ly_deck_page' && typeof e.data.idx === 'number') {
            window.__chqDeckLastIdx = e.data.idx;
          } else if (e.data.type === 'ly_deck_query_idx') {
            try { e.source.postMessage({ type: 'ly_deck_restore_idx', idx: window.__chqDeckLastIdx || 0 }, '*'); } catch (err) {}
          }
        });
      }
      window.addEventListener('hashchange', onRouteChange);
      window.addEventListener('popstate', onRouteChange);

      this.renderShell();
      this.go(flatItems.some(x => x.key === startView) ? startView : 'deck', true);
      try { history.replaceState(null, '', location.pathname + location.search + '#/' + this.currentView); } catch (e) {}
      setTimeout(() => {
        try { if (!localStorage.getItem('chq_ic_legal_accepted_v1') && window.LEGAL) window.LEGAL.showGate(); } catch (e) {}
      }, 1100);

      // Ctrl+K 快捷键唤起全局搜索
      document.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          const s = document.getElementById('globalSearchInput');
          if (s) s.focus();
        }
        if (e.key === 'Escape') { UI.closeModal(); UI.closeDrawer(); this.closeMobileMenu(); }
      });
    },

    roleLabel() { return (ROLES[this.role] || ROLES.operator).label; },

    setRole(r) {
      if (!ROLES[r]) return;
      this.role = r;
      localStorage.setItem('ly_role', r);
      UI.toast(`已切换至「${ROLES[r].label}」视角`, 'ok');
      this.go(ROLES[r].home);
    },

    setTheme(t, silent) {
      this.theme = t === 'dark' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', this.theme);
      localStorage.setItem('ly_theme', this.theme);
      if (!silent && document.getElementById('appShell')) {
        this.renderTopbarRight();
        if (this.currentView === 'workbench') this.render();
      }
    },

    renderShell() {
      const root = document.getElementById('appShell');
      root.innerHTML = `
        <aside class="sidebar" id="mainSidebar"></aside>
        <div class="mobile-scrim" onclick="App.closeMobileMenu()"></div>
        <div class="main-area">
          <header class="topbar">
            <button class="icon-btn mobile-only" onclick="App.toggleMobileMenu()" aria-label="打开菜单">${Icon('menu')}</button>
            <button class="icon-btn desktop-only" onclick="App.toggleCollapse()" title="折叠/展开侧边栏">${Icon('panelLeft')}</button>
            <div class="crumb" id="crumbBox"><strong>统一工作台</strong></div>
            <div class="topbar-right" id="topbarRight"></div>
          </header>
          <main class="page" id="pageContent"></main>
          <footer style="padding:14px 22px 24px;font-size:11.5px;color:var(--text-muted);border-top:1px solid var(--border);background:var(--bg-panel)">
            <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;max-width:1680px;margin:0 auto;align-items:center">
              <span>© 2027 CHQ国际 · 陈宏强（CHENHONGQIANG）版权所有 · All Rights Reserved</span>
              <span style="display:flex;gap:14px;flex-wrap:wrap">
                <a href="javascript:void(0)" onclick="window.LEGAL && LEGAL.show('ip')" style="color:var(--primary,#1d4ed8);font-weight:700;text-decoration:none">知识产权与专利声明</a>
                <a href="javascript:void(0)" onclick="window.LEGAL && LEGAL.show('terms')" style="color:var(--primary,#1d4ed8);font-weight:700;text-decoration:none">平台使用协议</a>
                <a href="javascript:void(0)" onclick="window.LEGAL && LEGAL.show('ai')" style="color:var(--primary,#1d4ed8);font-weight:700;text-decoration:none">仿真数据与AI说明</a>
              </span>
            </div>
            <div style="max-width:1680px;margin:6px auto 0;color:var(--text-muted);font-size:11px">平台业务数据为可交互仿真数据，产业方向引自国家公开政策；本代码托管公开不等于开源授权，严禁未经授权复制、Fork 复用或商用。</div>
          </footer>
        </div>
        <nav class="mobile-bottom-nav" id="mobileBottomNav">
          <button class="m-tab" data-mkey="deck" onclick="App.go('deck')">${Icon('presentation')}<span>汇报</span></button>
          <button class="m-tab" data-mkey="twin" onclick="App.go('twin')">${Icon('twin')}<span>数字孪生</span></button>
          <button class="m-tab" data-mkey="tour" onclick="App.go('tour')">${Icon('factory')}<span>场景演示</span></button>
          <button class="m-tab" data-mkey="ai" onclick="App.go('ai')">${Icon('ai')}<span>AI 问数</span></button>
          <button class="m-tab" data-mkey="more" onclick="App.toggleMobileMenu()">${Icon('menu')}<span>全部模块</span></button>
        </nav>`;
      this.renderSidebar();
      this.renderTopbarRight();
    },

    renderSidebar() {
      const side = document.getElementById('mainSidebar');
      side.innerHTML = `
        <div class="brand-block" onclick="App.go('deck')" style="cursor:pointer">
          <div class="brand-mark" style="font-size:13px;font-weight:900;letter-spacing:.4px;color:#fff;font-family:Consolas,monospace">CHQ</div>
          <div class="brand-title-wrap">
            <div class="brand-title">CHQ 工业数智云</div>
            <div class="brand-sub">CHQ INDUSTRIAL CLOUD</div>
          </div>
        </div>
        <nav class="side-nav">
          ${NAV.map(g => `<div class="nav-group-label">${g.label}</div>${g.items.map(i => {
            const b = i.badgeFn ? i.badgeFn() : (i.badge || '');
            return `<button class="nav-item ${i.key === this.currentView ? 'active' : ''}" data-navkey="${i.key}" onclick="App.go('${i.key}')" title="${i.title}">
              ${Icon(i.icon)}<span>${i.title}</span>${b ? `<span class="nav-badge" style="${i.badge === '3D' ? 'background:rgba(37,99,235,.35);color:#93c5fd' : ''}">${b}</span>` : ''}
            </button>`;
          }).join('')}`).join('')}
        </nav>
        <div class="side-foot">
          <div style="color:#e2e8f0;font-weight:600;margin-bottom:2px">1 个数智底座 · 3 类客群 · N 个场景</div>
          <div>支持公有云 / 本地化私有化 / 软硬一体数智一体机部署</div>
            <div style="margin-top:7px;padding-top:6px;border-top:1px solid rgba(148,163,184,.2);font-size:11px;line-height:1.5">
              <a href="javascript:void(0)" onclick="window.LEGAL && LEGAL.show('ip')" style="color:#93c5fd;text-decoration:none;font-weight:700">© 2027 CHQ国际 · 版权与许可声明 →</a>
            </div>
        </div>`;
    },

    renderTopbarRight() {
      const el = document.getElementById('topbarRight');
      if (!el) return;
      el.innerHTML = `
        <div class="global-search">
          ${Icon('search')}
          <input id="globalSearchInput" placeholder="搜索订单、机台、模块…" onkeydown="if(event.key==='Enter')App.globalSearch(this.value)">
          <span class="search-kbd">⌘K</span>
        </div>
        <span class="env-tag desktop-only"><i class="dot ok"></i>仿真运行正常</span>
        <div class="role-switch"><span class="desktop-only">视角</span><select onchange="App.setRole(this.value)">
          ${Object.entries(ROLES).map(([k, v]) => `<option value="${k}" ${this.role === k ? 'selected' : ''}>${v.label}</option>`).join('')}
        </select></div>
        <button class="icon-btn" onclick="App.openNotices()" title="告警与消息通知" style="position:relative">${Icon('bell')}<span style="position:absolute;top:5px;right:6px;width:7px;height:7px;background:#ef4444;border-radius:50%"></span></button>
        <button class="icon-btn" onclick="App.setTheme('${this.theme === 'dark' ? 'light' : 'dark'}')" title="切换深浅主题">${Icon(this.theme === 'dark' ? 'sun' : 'moon')}</button>`;
    },

    go(key, fromHash) {
      const item = flatItems.find(x => x.key === key) || flatItems[0];
      try { const tw = document.querySelector('.toast-wrap'); if (tw) tw.innerHTML = ''; } catch (e) {}
      if (item.key !== 'twin' && typeof TWIN !== 'undefined') {
        try { TWINV.stopSimulation(); TWIN.dispose(); } catch (e) {}
      }
      if (item.key !== 'bfagent' && window.BFSANDBOX) { try { BFSANDBOX.dispose(); } catch (e) {} }
      if (item.key !== 'portagent' && window.PCSANDBOX) { try { PCSANDBOX.disposePort(); } catch (e) {} }
      this.currentView = item.key;
      if (!fromHash) {
        const targetHash = '#/' + item.key;
        if (location.hash !== targetHash) {
          try { history.pushState(null, '', location.pathname + location.search + targetHash); } catch (e) { try { location.hash = targetHash; } catch (e2) {} }
        }
      }
      document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.getAttribute('data-navkey') === item.key));
      document.querySelectorAll('.m-tab').forEach(b => b.classList.toggle('active', b.getAttribute('data-mkey') === item.key));
      const crumb = document.getElementById('crumbBox');
      if (crumb) crumb.innerHTML = `<span class="desktop-only">${UI.esc(item.group)}</span><span class="desktop-only" style="opacity:.5">/</span><strong>${UI.esc(item.title)}</strong>`;
      this.closeMobileMenu();
      this.render();
    },

    render() {
      const item = flatItems.find(x => x.key === this.currentView) || flatItems[0];

      document.body.classList.toggle('immersive-deck', this.currentView === 'deck');
      const box = document.getElementById('pageContent');
      // 防止重复请求：先调用视图渲染函数
      box.innerHTML = item.render();
      // 自评视图首次渲染后立即执行成熟度诊断
      if (item.key === 'policy' && window.POLICY) {
        POLICY.calc();
      }
      if (item.key !== 'bfagent' && window.BFSANDBOX) { try { BFSANDBOX.dispose(); } catch (e) {} }
      if (item.key !== 'portagent' && window.PCSANDBOX) { try { PCSANDBOX.disposePort(); } catch (e) {} }
      if (item.key === 'bfagent' && window.BFSANDBOX) {
        try { BFSANDBOX.mount(); } catch (e) { console.error('bf mount err', e); }
      }
      if (item.key === 'portagent' && window.PCSANDBOX) {
        try { PCSANDBOX.mountPort(); } catch (e) { console.error('port mount err', e); }
      }
      if (item.key === 'mineralagent' && window.PCSANDBOX) {
        try { PCSANDBOX.afterRenderMine(); } catch (e) { console.error('mine mount err', e); }
      }
      if (item.key === 'iot' && window.EXTVIEWS) {
        const head = box.querySelector('.page-head');
        if (head) head.insertAdjacentHTML('afterend', window.EXTVIEWS.patrolPanelHTML());
      }
      if (item.key === 'twin') {
        const host = document.getElementById('twinCanvasHost');
        if (host && window.THREE) {
          try {
            TWIN.mount(host, mid => { IOT.openMachine(mid); TWIN.highlight(mid); });
            const pf = IOTAI.getPendingFocus && IOTAI.getPendingFocus();
            if (pf) { IOTAI.clearPendingFocus(); setTimeout(() => TWIN.flyTo('machine', pf), 200); }
          } catch (e) {
            host.innerHTML = `<div style="padding:40px;color:#cbd5e1;text-align:center">三维渲染初始化失败（当前环境可能不支持 WebGL）：${UI.esc(e.message)}</div>`;
          }
        } else if (host) {
          host.innerHTML = `<div style="padding:40px;color:#cbd5e1;text-align:center">未加载 Three.js 本地库，请确认 assets/lib/three.min.js 存在。</div>`;
        }
      }
      // 侧栏红点数字刷新
      document.querySelectorAll('[data-navkey="iot"] .nav-badge').forEach(el => el.remove());
      const iotBtn = document.querySelector('[data-navkey="iot"]');
      const openWO = ENGINE.state.maintOrders.filter(w => w.status !== '已完成').length;
      if (iotBtn && openWO > 0) iotBtn.insertAdjacentHTML('beforeend', `<span class="nav-badge">${openWO}</span>`);
    },

    toggleCollapse() { document.body.classList.toggle('sidebar-collapsed'); },
    toggleMobileMenu() { document.body.classList.toggle('mobile-menu-open'); },
    closeMobileMenu() { document.body.classList.remove('mobile-menu-open'); },

    globalSearch(q) {
      q = (q || '').trim();
      if (!q) return UI.toast('请输入要检索的关键词（如 CNC-04、减速器、排产）', 'warn');
      const ql = q.toLowerCase();
      const modHits = flatItems.filter(i => i.title.toLowerCase().includes(ql)).map(i => ({ type: '功能模块', title: i.title, sub: i.group, act: `UI.closeModal();App.go('${i.key}')` }));
      const ordHits = ENGINE.state.orders.filter(o => (o.id + o.prod + o.customer).toLowerCase().includes(ql)).slice(0, 5).map(o => ({ type: '生产订单', title: `${o.id} · ${o.prod}`, sub: o.customer, act: `UI.closeModal();BIZ.openOrder('${o.id}')` }));
      const macHits = ENGINE.state.machines.filter(m => (m.id + m.model + m.name).toLowerCase().includes(ql)).map(m => ({ type: '设备物模型', title: `${m.id} · ${m.model}`, sub: `${m.name} · 健康分 ${m.health}%`, act: `UI.closeModal();IOT.openMachine('${m.id}')` }));
      const vendHits = [];
      // 公开版不在本地内置服务商名单库
      const all = [...modHits, ...ordHits, ...macHits, ...vendHits];
      UI.modal(`全局检索「${UI.esc(q)}」 · 找到 ${all.length} 条匹配`, all.length ? `<div style="display:flex;flex-direction:column;gap:8px">${all.map(h => `<div onclick="${h.act}" style="display:flex;justify-content:space-between;align-items:center;padding:11px 13px;border:1px solid var(--border);border-radius:6px;cursor:pointer;background:var(--bg-subtle)"><div><div class="text-strong" style="font-size:13px">${UI.esc(h.title)}</div><div class="text-muted" style="font-size:11.5px;margin-top:2px">${UI.esc(h.sub)}</div></div><span class="status info">${h.type}</span></div>`).join('')}</div>` : '<div class="text-muted" style="text-align:center;padding:20px">未检索到相关结果</div>');
    },

    openNotices() {
      const items = [
        { lv: 'danger', title: '【停机安灯】GRD-02 数控外圆磨床主轴振动突波触发停机保护', time: '09:15:02', target: 'iot' },
        { lv: 'warn', title: '【高温预警】CNC-04 卧式车床主轴温度 68.4℃，健康度降至 71%', time: '08:48:10', target: 'iot' },
        { lv: 'warn', title: '【质量冻结】HY-45 阀块批次 C019 三坐标孔径超差，待质量工程师评审', time: '08:42:33', target: 'quality' },
        { lv: 'info', title: '【自评服务】企业数字化成熟度 L0–L4 在线自评工具已上线，欢迎现场体验分级培育方案', time: '08:30:00', target: 'policy' }
      ];
      UI.drawer('平台实时消息与告警中心', `<div style="display:flex;flex-direction:column;gap:10px">${items.map(n => `<div class="andon-card ${n.lv}" style="cursor:pointer" onclick="UI.closeDrawer();App.go('${n.target}')"><span class="dot ${n.lv}"></span><div><div class="text-strong" style="font-size:12.5px;line-height:1.5">${n.title}</div><div class="text-muted" style="font-size:11px;margin-top:4px">今日 ${n.time} · 点击前往处理</div></div></div>`).join('')}</div>`);
    }
  };

  function viewAppendixInline() {
    return `
      <div class="page-head">
        <div><h1 class="page-title">政策产品范围对照与平台总体架构</h1><p class="page-desc">政策支持的 13 类产品与鼓励方向逐项对应本平台真实模块，点击表内按钮即可直达现场演示</p></div>
        <div class="page-actions"><button class="btn" onclick="window.open('appendix/whitepaper.html', '_blank')">${Icon('external')} 新窗口阅读完整白皮书</button></div>
      </div>
      ${window.EXTVIEWS ? window.EXTVIEWS.policyMatrixHTML() : ''}
      <div class="panel" style="margin-bottom:14px">
        <div class="panel-head"><div class="panel-title">「1 个底座 + 3 层客群 + N 个智能场景」分层技术架构</div></div>
        <div class="panel-body" style="display:flex;flex-direction:column;gap:10px">
          ${[
            ['L4 价值呈现层 · 多端触达', '政府产业驾驶舱大屏 / PC 管理后台 Web / 领导手机端 H5 自适应 / 车间工位平板与 PDA', '#0f172a'],
            ['L3 场景应用层 · SaaS 与智能体集市', '产业治理：产业链图谱、企业梯度培育库、数字化成熟度自评 ｜ 制造核心：CRM/订单、APS、MES、QMS、WMS、APM ｜ AI 智能体：工艺寻优、视觉质检、预测维护、智能问数', '#1d4ed8'],
            ['L2 工业数字孪生与本体语义层', '统一企业对象模型（订单-工单-设备-物料-质量谱系关联）· 园区/工厂/车间/产线/设备五级空间三维映射 · 平行方案仿真推演时钟', '#0284c7'],
            ['L1 算力与物联接入层（自主可控）', 'IoT 边缘网关（OPC-UA / Modbus / MQTT 多协议采集）· 国产信创数据库与操作系统兼容 · 本地私有化一体机或专有云弹性部署', '#1e40af']
          ].map(([t, d, c]) => `<div style="border:1px solid var(--border);border-radius:6px;overflow:hidden;display:flex;flex-wrap:wrap">
            <div style="background:${c};color:#fff;font-weight:600;font-size:13px;padding:14px 16px;min-width:230px;display:flex;align-items:center">${t}</div>
            <div style="flex:1;padding:13px 16px;font-size:12.5px;color:var(--text-secondary);line-height:1.6;background:var(--bg-subtle);min-width:240px">${d}</div>
          </div>`).join('')}
        </div>
      </div>
      <div class="grid grid-2">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">数据与合规口径声明</div></div>
          <div class="panel-body" style="font-size:12.5px;line-height:1.8;color:var(--text-secondary)">
            <p style="margin:0 0 8px">1. <b class="text-strong">产业政策方向（公开口径）</b>：新型工业化、制造业数字化转型与智能工厂梯度培育等宏观方向引自国务院及工业和信息化部公开政策文件。</p>
            <p style="margin:0 0 8px">2. <b class="text-strong">园区产业方向（公开口径）</b>：芳烯烃精细化工、金属材料精深加工、智能装备及汽车零部件、小北河袜业（织袜企业约 188 家）等均来自辽阳市、高新区公开产业介绍。</p>
            <p style="margin:0 0 8px">3. <b class="text-strong">业务仿真数据</b>：本系统内的订单、客户化名、机台编号、温度与质量批次用于真实演示系统的排产、报工、追溯与推演闭环，不代表特定真实企业涉密经营数据。</p>
            <p style="margin:0">4. <b class="text-strong">政府侧表述边界</b>：全平台与汇报 PPT 仅使用「辽阳工信」「辽阳高新区」等机构层级称谓，不出现具体政府人员姓名。</p>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">信创与本地化部署安全设计</div></div>
          <div class="panel-body" style="font-size:12.5px;line-height:1.8;color:var(--text-secondary)">
            <p style="margin:0 0 8px">· <b class="text-strong">数据不出厂</b>：针对精密加工与精细化工对配方、图纸、客户信息的保密要求，支持全栈本地化部署在企业机房或高新区本地智算节点，与公网物理隔离也可完整运行。</p>
            <p style="margin:0 0 8px">· <b class="text-strong">权限分级隔离</b>：按角色（管委会领导、工信业务口、企业负责人、车间主任、操作工）划分菜单、字段与操作权限，日志全程留痕可审计。</p>
            <p style="margin:0">· <b class="text-strong">模型自主可控</b>：支持国产开源大模型本地私有化推理（一体机交付），平台默认内置不依赖外网的本地推理规则引擎，离线演示环境亦可 100% 跑通全流程。</p>
          </div>
        </div>
      </div>`;
  }

  window.App = App;
  window.addEventListener('DOMContentLoaded', () => App.init());
})();
