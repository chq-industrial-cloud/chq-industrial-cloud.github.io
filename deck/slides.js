/* CHQ 工业数智云 · 企业平台能力与场景演示汇报（23 页） */
window.DECK_SLIDES = [
  /* ---------- 01 ---------- */
{
    title: "数智赋能 · 智造未来",
    render: function (skin) {
      const isDark = skin === "dark";
      return `<div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding-bottom:10px">
        <div style="display:inline-flex;align-items:center;gap:10px;align-self:flex-start;padding:7px 18px;border-radius:999px;font-size:14px;font-weight:700;letter-spacing:2px;margin-bottom:32px;${isDark ? 'background:rgba(56,189,248,.12);border:1px solid rgba(56,189,248,.45);color:#38bdf8' : 'background:#eff6ff;border:1px solid #bfdbfe;color:#1d4ed8'}">
          CHQ 工业数智云 · CHQ INDUSTRIAL CLOUD ｜ 企业级数智平台与解决方案能力汇报
        </div>
        <h1 style="font-size:88px;font-weight:900;line-height:1.12;letter-spacing:2px;margin:0 0 22px;${isDark ? 'color:#ffffff;text-shadow:0 8px 40px rgba(56,189,248,.22)' : 'color:#0f172a'}">数智赋能 · 智造未来</h1>
        <div style="font-size:30px;font-weight:500;letter-spacing:1px;margin-bottom:50px;${isDark ? 'color:#c7d2fe' : 'color:#334155'}">面向制造业的生产运营 SaaS、三维数字孪生与工业 AI 平台</div>
        <div class="grid g3" style="gap:24px;margin-bottom:44px">
          ${[["1 + 3 + N", "开放解耦的平台总体架构", "1 个数字底座 · 3 大核心平台引擎 · N 个行业场景"], ["全栈自研", "核心业务与孪生智能闭环", "覆盖订单、排产、生产、质量、仓储、设备全链路"], ["云边端一体", "灵活部署 · 国产信创适配", "支持公有云 / 本地私有化 / 软硬一体数智一体机"]].map(([n, t, d]) => `
          <div class="card card-blue" style="padding:26px 30px">
            <div style="font-size:40px;font-weight:800;letter-spacing:-.5px;margin-bottom:8px;font-family:var(--mono)">${n}</div>
            <div style="font-size:19px;font-weight:700;margin-bottom:4px">${t}</div>
            <div style="font-size:13.5px;opacity:.84">${d}</div>
          </div>`).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:22px;font-size:16px;${isDark ? 'border-top:1px solid rgba(148,163,184,.25);color:#94a3b8' : 'border-top:1px solid #cbd5e1;color:#475569'}">
          <span>CHQ 工业数智云（CHQ INDUSTRIAL CLOUD） ｜ 制造业数字化平台与解决方案</span>
          <span>生产运营 SaaS · 三维数字孪生 · 工业 AI · 数字化自评</span>
        </div>
      </div>`;
    }
  },

  /* ---------- 02 ---------- */
{
    title: "一页看懂 CHQ 工业数智云：三大引擎驱动产业数智化",
    render: function (skin) {
      const dark = skin === "dark";
      const cols = [
        ["引擎一 · 业务数字化云平台", "让业务跑在线上，让数据自然沉淀", ["订单与 BOM、APS 排产、MES 工单", "QMS 质量追溯与 SPC 统计", "WMS 仓储与设备全生命周期管理"], "解决痛点：部门各记各的账、生产黑箱、订单延期难追责", "#1d4ed8"],
        ["引擎二 · 三维数字孪生平台", "把物理车间 1:1 搬进数字空间", ["园区—车间—产线—设备四级穿透", "IoT 实时数据驱动设备状态映射", "干预世界 vs 平行世界推演对照"], "解决痛点：现场异常发现慢、调度靠经验、改造方案难预演", "#0f766e"],
        ["引擎三 · 工业 AI 智能体矩阵", "让大模型懂工艺、会调工具、守边界", ["1 个工业大脑统一语义与任务调度", "排产寻优 / 质检 / 预测维护智能体", "绿黄红三级人机权责安全护栏"], "解决痛点：AI 只会聊天不落业务、出错无人负责不敢用", "#7c3aed"]
      ];
      return `<div class="s-head"><div class="kicker">02 · 02 · 平台总览 PLATFORM OVERVIEW</div><h2>“业务 SaaS + 数字孪生 + 工业 AI”三位一体的平台能力架构</h2><p>一套架构同时服务政府产业治理端、企业生产运营端与生态协同伙伴，数据同源、多端互通</p></div>
      <div class="s-body">
        <div class="grid g3" style="flex:1;gap:20px">
          ${cols.map(([t, sub, lis, pain, c], i) => `<div class="card ${['card-blue', 'card-teal', 'card-deep'][i]} p-card" style="padding:26px 24px;display:flex;flex-direction:column;justify-content:space-between;border-top:5px solid ${dark ? '#38bdf8' : c}">
            <div>
              <div style="font-size:23px;font-weight:800;line-height:1.3;margin-bottom:10px">${t}</div>
              <div style="font-size:16px;font-weight:700;opacity:.88;margin-bottom:18px">${sub}</div>
              ${lis.map(l => `<div style="padding:10px 12px;border-radius:6px;margin-bottom:9px;background:${dark ? 'rgba(255,255,255,.08)' : 'rgba(37,99,235,.07)'};font-size:15.5px;font-weight:700">✓ ${l}</div>`).join('')}
            </div>
            <div style="margin-top:14px;padding-top:12px;border-top:1px dashed ${dark ? 'rgba(148,163,184,.4)' : '#94a3b8'};font-size:14px;line-height:1.5;${dark ? 'color:#fde68a' : 'color:#1e40af'};font-weight:700">${pain}</div>
          </div>`).join('')}
        </div>
        <div class="base-bar" style="margin-top:18px">底层共性支撑：统一身份权限与多租户隔离 · 数据中台与主数据治理 · 开放 API 接口 · 国产化软硬件兼容 · 手机电脑同源适配</div>
      </div>`;
    }
  },

  /* ---------- 03 ---------- */
{
    title: "平台实操演示动线：五大业务场景现场联机验证",
    render: function (skin) {
      const dark = skin === "dark";
      const scenes = [
        ["01", "产业治理与分级培育", "产业大脑 · 企业画像 · 成熟度自评", "现场查看园区企业 L0–L4 分布、打开一企一档，并完成一次在线自评分级"],
        ["02", "紧急插单与 APS 重排", "订单管理 · APS 甘特 · 策略对比", "现场注入紧交期大单急单，一键调用排产算法重算，观察甘特图与准交率变化"],
        ["03", "生产报工与质量追溯", "MES 报工 · QMS 正反向追溯", "现场提交一笔车间报工回写进度，一键穿透超差批次与合格批次的完整谱系"],
        ["04", "设备维保与孪生推演", "IoT 派单 · 三维孪生 · 平行推演", "现场生成维保工单，进入三维车间运行干预与对照两组世界的推演曲线"],
        ["05", "AI 问数与决策下钻", "智能问数 · 图表生成 · 模块跳转", "现场用自然语言追问订单延期、停机风险与不良原因，直达处理模块"]
      ];
      return `<div class="s-head"><div class="kicker">03 · 实操导览 LIVE DEMO AGENDA</div><h2>汇报之后直接看系统：五大业务场景现场联机验证</h2><p>平台设有「业务场景联机演示」专区，以下每个场景均可由演示人员现场点击按钮，驱动真实业务引擎运行并查看实时计算结果</p></div>
      <div class="s-body">
        <div style="display:flex;flex-direction:column;gap:10px;flex:1;justify-content:center">
          ${scenes.map(([n, t, m, d]) => `<div class="card card-blue" style="padding:12px 20px;display:flex;align-items:center;gap:20px">
            <div style="font-size:26px;font-weight:900;color:#fde047;font-family:var(--mono);min-width:42px">${n}</div>
            <div style="min-width:260px"><div style="font-size:18px;font-weight:800;color:#ffffff">${t}</div><div style="font-size:12.5px;color:#fde047;font-weight:700;margin-top:2px">${m}</div></div>
            <div style="flex:1;font-size:14.5px;line-height:1.5;color:#ffffff;font-weight:500">${d}</div>
          </div>`).join('')}
        </div>
        <div class="base-bar" style="margin-top:12px;font-size:15px">演示入口：左侧菜单「业务场景联机演示」（移动端底部栏「场景演示」） → 点击「▶ 启动此场景演示」</div>
      </div>`;
    }
  },

  /* ---------- 04 ---------- */
{
    title: "国家战略与部委专项行动窗口",
    render: function (skin) {
      const dark = skin === "dark";
      const items = [
        ["国办发〔2026〕29 号", "国务院办公厅：适应人工智能技术发展助力构建就业友好型发展方式的意见",
         "推动人工智能赋能实体经济与就业结构升级协同并进，重视劳动者技能转型与新岗位创造。",
         "对辽阳意义：数标标注、数据治理、智能运维等新岗位可在本地批量吸纳就业，实现“产业升级 + 人才升级”双落地。", "#1d4ed8"],
        ["工信厅科函〔2026〕414 号", "工信部办公厅：开展人工智能应用服务商培育专项行动的通知",
         "明确“鼓励服务商搭建前线部署工程师（FDE）团队，扎根用户现场，保障场景落地”，补齐 AI 落地最后一百米。",
         "对辽阳意义：政策导向从“买软件许可”转向“现场工程化交付与长期运营”，属地交付团队价值凸显。", "#0f766e"],
        ["2026 年 12 月权威联合发布", "信通院无线电研究中心、工信部教育与考试中心培训处、中国劳科院联合发布《人工智能前线部署工程师发展研究报告（2026年）》",
         "首次系统界定 FDE 职业定位、能力模型与产教融合培养路径，OpenAI、Palantir、阿里云、腾讯等全球厂商均已布局 FDE 模式。",
         "对辽阳意义：高新区 OPC 数标基地可升级为辽西 FDE 人才实训与孵化节点，承接全国服务商落地需求。", "#7c3aed"],
        ["新型工业化与制造业数字化转型战略", "国家持续推进“智改数转网联”、工业互联网创新发展与中小企业数字化赋能",
         "引导制造业从单点设备自动化走向全流程数据贯通与智能化决策，推动产业链供应链协同升级。",
         "对辽阳意义：以国家级战略方向为指引，建设普惠可及的产业数智底座，分层分类推进规上企业与中小集群数字化转型。", "#b45309"]
      ];
      return `<div class="s-head"><div class="kicker">04 · 03 · 国家战略与政策导向</div><h2>AI 扎根工业现场，已成为国家与部委联合推进的战略方向</h2><p>政策关键词高度一致：“服务商培育”“前线部署工程师（FDE）”“扎根用户现场”“保障场景落地”。</p></div>
      <div class="s-body">
        <div class="grid g2" style="flex:1;gap:16px;align-items:stretch">
          ${items.map(([tag, t, core, local, c]) => `<div class="card ${dark ? 'card-glass' : 'card'}" style="padding:19px 24px;border-top:5px solid ${c};display:flex;flex-direction:column;justify-content:space-between">
            <div>
              <span class="tag-pill" style="background:${c};color:#fff;margin-bottom:12px">${tag}</span>
              <div style="font-size:20px;font-weight:800;line-height:1.38;margin:10px 0 12px">${t}</div>
              <div style="font-size:15.5px;line-height:1.58;opacity:.88">${core}</div>
            </div>
            <div style="margin-top:14px;padding-top:12px;border-top:1px dashed ${dark ? 'rgba(148,163,184,.3)' : '#cbd5e1'};font-size:15px;font-weight:700;line-height:1.5;color:${dark ? '#7dd3fc' : '#1d4ed8'}">${local}</div>
          </div>`).join("")}
        </div>
        <div class="base-bar" style="margin-top:20px">政策来源：国办、工信部公开文件及三部门 2026 年 12 月联合研究报告公开文本核验 · 平台「方案白皮书与备查」附官方原文链接可查</div>
      </div>`;
    }
  },

  /* ---------- 05 ---------- */
{
    title: "辽阳主导产业链基本盘与数字化共性诉求",
    render: function () {
      const cards = [
        ["芳烯烃精细化工", "乙烯—丙烯—芳烃链条延伸", "高端聚烯烃、特种材料与医药中间体方向；连续化工艺对安全生产与批次稳定要求极高。", "重点诉求：安全巡检闭环、批次工艺记录与质量合规追溯"],
        ["金属材料精深加工（铝加工）", "基础铝材向高端部件延伸", "向汽车轻量化、航空航天板带及精密铝结构件高附加值环节迈进，深加工增值空间大。", "重点诉求：精密切削工艺寻优、尺寸 SPC 控制与炉号批次管理"],
        ["智能装备与汽车零部件", "东北关键零部件制造高地", "减速传动、轴承、液压控制、专用装备与精密数控加工，多品种小批量特征突出。", "重点诉求：APS 约束排产、图纸工艺数字化与设备预测维护"],
        ["小北河袜业集群", "全国知名针织袜业基地", "区域织袜企业约 188 家，产业集聚度高，中小微企业量大面广，是普惠数字化典型场景。", "重点诉求：“小快轻准”云工单、计件计薪与订单协同 SaaS"]
      ];
      return `<div class="s-head"><div class="kicker">05 · 04 · 产业洞察 INDUSTRY LANDSCAPE</div><h2>四大主导产业底盘坚实，数字化需“一链一策”精准施策</h2><p>辽阳产业基础雄厚，但规上企业中 L0/L1 起步级主体仍占相当比例，普惠改造与重点突破必须同步推进</p></div>
      <div class="s-body">
        <div class="grid g4" style="gap:20px;margin-bottom:20px;flex:1;min-height:0">
          ${cards.map(([t, sub, d, need], i) => `<div class="card ${['card-blue', 'card-sky', 'card-deep', 'card-teal'][i]} p-card" style="flex:1;padding:26px 24px;display:flex;flex-direction:column">
            <div style="font-size:13px;font-weight:700;opacity:.8;margin-bottom:8px">0${i + 1} 主导产业方向</div>
            <div style="font-size:23px;font-weight:800;line-height:1.28;margin-bottom:8px">${t}</div>
            <div style="font-size:14.5px;font-weight:700;color:#bae6fd;margin-bottom:14px">${sub}</div>
            <div class="p-text" style="font-size:16px;line-height:1.68">${d}</div><div style="display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 8px">${[["连续化工艺监控", "防爆安全巡检", "医药级合规追溯"], ["炉号批次追踪", "切削参数寻优", "三坐标质检"], ["多品种小批量", "设备台账物联", "精密装配追溯"], ["移动计件报工", "小单快返排产", "订单进度透明"]][i].map(k => `<span class="tag-pill" style="font-size:12.5px;padding:5px 11px;margin:0">${k}</span>`).join('')}</div><div style="flex:1"></div>
            <div style="margin-top:12px;padding-top:12px;border-top:1px solid rgba(255,255,255,.22);font-size:13.5px;font-weight:700;line-height:1.5">${need}</div>
          </div>`).join('')}
        </div>
        <div class="strat-bar" style="font-size:18px;padding:15px 24px;text-align:left;display:flex;justify-content:space-between">
          <span>共性结论：企业缺的不是“再买一套软件”，而是从订单—排产—报工—质检—设备全链路跑得通的本地陪跑体系</span>
          <span style="font-family:var(--mono);font-size:16px;opacity:.9">因地制宜 · 稳步进阶</span>
        </div>
        <div class="base-bar" style="margin-top:16px;font-size:16.5px;padding:13px 24px"><span>实施路径：四链运行数据归集 → 高新区产业大脑一屏统管 → 规上企业核心业务系统贯通 → 中小微企业普惠 SaaS 覆盖</span></div>
      </div>`;
    }
  },

  /* ---------- 06 ---------- */
{
    title: "总体蓝图：1 个底座 · 3 类客群 · N 个场景",
    render: function (skin) {
      const dark = skin === "dark";
      return `<div class="s-head"><div class="kicker">06 · 总体蓝图 OVERALL ARCHITECTURE</div><h2>“1 + 3 + N”总体架构：一擎驱动三端协同，底座能力全域共享</h2><p>对标国内一流政企方案架构范式：上层三端各司其职，中层场景解耦复用，底层统一数智引擎支撑</p></div>
      <div class="s-body">
        <!-- 屋顶 SVG 原创绘制 -->
        <div style="position:relative;height:82px;margin-bottom:14px">
          <svg viewBox="0 0 1456 88" style="width:100%;height:88px;display:block" preserveAspectRatio="none">
            <defs>
              <linearGradient id="roofG" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stop-color="#1e3a8a"/><stop offset="50%" stop-color="#6d28d9"/><stop offset="100%" stop-color="#9d174d"/>
              </linearGradient>
            </defs>
            <polygon points="728,0 1450,70 1418,86 728,22 38,86 6,70" fill="url(#roofG)"/>
            <polyline points="6,70 728,0 1450,70" fill="none" stroke="#38bdf8" stroke-width="2" opacity="0.65"/>
          </svg>
          <div style="position:absolute;left:50%;bottom:-8px;transform:translateX(-50%);background:linear-gradient(90deg,#172554,#1d4ed8 50%,#172554);border:1.5px solid rgba(56,189,248,.75);box-shadow:0 8px 26px rgba(29,78,216,.45);color:#fff;font-size:21px;font-weight:800;letter-spacing:1.5px;padding:10px 44px;border-radius:4px;white-space:nowrap">辽阳产业数智协同平台 · 总目标：产业提质、企业增效、生态共赢</div>
        </div>

        <div class="grid g3" style="gap:22px;flex:1">
          ${[
            ["政府与园区治理端", "面向辽阳工信 · 辽阳高新区", ["产业大脑：四大产业链运行监测", "梯度培育：L0/L1→L2 一企一档画像", "政策服务：公开政策导览与自评", "招商强链：链上薄弱环节精准识别"], "card-blue"],
            ["规上工业企业端（L2 重点改造）", "面向装备制造 · 铝加工 · 精细化工", ["订单—APS 排产—MES 执行闭环", "QMS 质量正反批次谱系追溯", "WMS 仓储与采购生产联动", "设备 APM 预测维护与数字孪生沙盘"], "card-sky"],
            ["中小微集群普惠端", "面向小北河袜业 · 轻工配套企业", ["“小快轻准”云工单与移动报工", "进销存、质检与简易排产 SaaS", "云上共享算力 · 按需订阅免重资产", "集群订单协同与本地供需撮合"], "card-teal"]
          ].map(([t, sub, list, c]) => `<div class="card ${c}" style="padding:20px 24px;display:flex;flex-direction:column">
            <div style="text-align:center;font-size:23px;font-weight:800;line-height:1.3">${t}</div>
            <div style="text-align:center;font-size:14px;opacity:.88;margin:6px 0 16px;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,.24)">${sub}</div>
            <div style="display:flex;flex-direction:column;gap:12px;flex:1;justify-content:space-between">
              ${list.map(x => `<div style="flex:1;display:flex;align-items:center;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.2);border-radius:6px;padding:12px 16px;font-size:16.5px;font-weight:600;line-height:1.4">${x}</div>`).join('')}
            </div>
          </div>`).join('')}
        </div>

        <div class="base-bar" style="margin-top:16px;font-size:18px;padding:14px 26px">
          <span>统一工业数智底座（数智引擎）：统一物模型与数据字典 · AI 智能体编排引擎 · 五级数字孪生仿真内核 · 本地化私有部署与国产信创适配</span>
        </div>
      </div>`;
    }
  },

  /* ---------- 07 ---------- */
{
    title: "全栈技术架构：五层解耦，安全与标准体系贯穿始终",
    render: function (skin) {
      const dark = skin === "dark";
      const layers = [
        ["多端交互", ["领导驾驶舱（PC 大屏）", "移动 H5 / 小程序", "车间触控终端与 PDA", "三维可视化沙盘"], "#1d4ed8"],
        ["场景应用", ["ERP 订单与 BOM", "CRM 客户关系", "APS 高级排产", "MES 生产执行", "QMS 质检追溯", "进销存与 SCM", "OA 审批与低代码", "设备巡检与一体机"], "#2563eb"],
        ["智能引擎", ["工业 AI 智能体编排引擎", "大模型语义理解与 RAG 知识库", "三维孪生渲染与物理仿真", "平行方案推演引擎", "规则与预警中心"], "#0f766e"],
        ["数据集成", ["工业互联网数据中台", "主数据管理（MDM）与数据标准", "标准 REST API 与消息总线", "IoT 设备协议网关（Modbus/OPC UA）"], "#0284c7"],
        ["云边信创", ["国产服务器与云计算资源", "分布式数据库与对象存储", "边缘计算节点与本地一体机", "数据加密、备份容灾与等保安全"], "#334155"]
      ];
      return `<div class="s-head"><div class="kicker">07 · 技术架构 TECHNICAL ARCHITECTURE</div><h2>企业级五层开放技术架构：分层解耦、标准接口、安全体系内建的平台架构</h2><p>分层解耦设计让每一层可独立升级替换，保护企业既有 IT 投资，平滑支撑未来十年业务扩展</p></div>
      <div class="s-body">
        <div style="display:flex;gap:14px;flex:1;min-height:0">
          <div style="flex:1;display:flex;flex-direction:column;gap:11px">
            ${layers.map(([lname, items, col]) => `<div style="display:flex;gap:12px;align-items:stretch;flex:1">
              <div class="v-label" style="width:50px;font-size:15px;background:${col};letter-spacing:3px">${lname}</div>
              <div class="dashed-box" style="flex:1;padding:11px 14px;display:flex;flex-direction:column;justify-content:center">
                <div style="font-size:13.5px;font-weight:800;${dark ? 'color:#7dd3fc' : 'color:#1d4ed8'};margin-bottom:7px">${lname}</div>
                <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">
                  ${items.map(it => `<div class="p-matrix-box" style="font-size:13px;padding:8px 8px">${it}</div>`).join('')}
                </div>
              </div>
            </div>`).join('')}
          </div>
          <div style="width:96px;display:flex;flex-direction:column;gap:12px">
            <div class="card card-blue" style="flex:1;padding:14px 10px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px">
              <div style="font-size:20px;font-weight:900;writing-mode:vertical-rl;letter-spacing:4px">标准规范体系</div>
              <div style="font-size:11.5px;opacity:.85;writing-mode:vertical-rl;letter-spacing:2px">接口·数据·编码</div>
            </div>
            <div class="card card-teal" style="flex:1;padding:14px 10px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px">
              <div style="font-size:20px;font-weight:900;writing-mode:vertical-rl;letter-spacing:4px">安全保障体系</div>
              <div style="font-size:11.5px;opacity:.88;writing-mode:vertical-rl;letter-spacing:2px">权限·加密·容灾</div>
            </div>
          </div>
        </div>
      </div>`;
    }
  },

  /* ---------- 08 ---------- */
{
    title: "平台功能矩阵 Portfolio：全栈能力模块化拼装",
    render: function () {
      const groups = [
        ["产业治理与门户", "grid", [
          ["产业运行监测", "园区企业地图"], ["梯度培育库", "L0–L4 一企一档"], ["成熟度自评", "L0–L4 在线诊断"], ["产业链图谱", "强链补链分析"]
        ]],
        ["智能制造核心", "grid", [
          ["订单与 BOM", "三级物料展开"], ["APS 智能排产", "三种策略甘特"], ["MES 生产执行", "泳道看板报工"], ["QMS 质量追溯", "正反谱系 + SPC"], ["WMS 智能仓储", "安全库存联动"], ["APM 设备运维", "健康度与安灯闭环"]
        ]],
        ["智能与孪生", "layers", [
          ["五级三维沙盘", "园区到单机穿透"], ["平行方案推演", "基准 vs 干预对照"], ["16 个 AI 用例", "即点即试用集市"], ["自然语言问数", "离线引擎 + BYOK"], ["汇报演示中心", "HTML 交互式 PPT"]
        ]]
      ];
      return `<div class="s-head"><div class="kicker">08 · 产品矩阵 PLATFORM PORTFOLIO</div><h2>平台能力全景：13 大功能模块像积木一样按需组合</h2><p>模块化按需组合：基础包夯实核心业务流程，进阶包支撑智能工厂与 AI 持续演进</p></div>
      <div class="s-body">
        <div style="display:flex;flex-direction:column;gap:15px;flex:1">
          ${groups.map(([label, _, items]) => `<div style="display:flex;gap:14px;align-items:stretch;flex:1">
            <div class="v-label" style="width:56px">${label}</div>
            <div class="dashed-box" style="flex:1;padding:14px 16px;display:flex;flex-direction:column">
              <div style="display:grid;grid-template-columns:repeat(${items.length},1fr);gap:12px;flex:1">
                ${items.map(([t, s]) => `<div class="p-matrix-box" style="flex-direction:column;gap:5px;padding:12px 10px"><span style="font-size:16px">${t}</span><span style="font-size:12px;font-weight:400;opacity:.78">${s}</span></div>`).join('')}
              </div>
            </div>
          </div>`).join('')}
          <div class="base-bar" style="margin-top:2px;padding:13px 22px;font-size:17px">
            <span>统一平台底座：权限分级与审计 · 多租户隔离 · 国产数据库与操作系统兼容 · 浏览器/手机/平板多端同源适配</span>
          </div>
        </div>
      </div>`;
    }
  },

  /* ---------- 09 ---------- */
{
    title: "企业端核心应用：L2 级全链路生产业务闭环",
    render: function () {
      const steps = [
        ["订单与 BOM", ["三级物料清单展开", "客户交期与优先级", "一键转入智能排产"]],
        ["APS 排产", ["交期优先/换型最少", "故障机自动顺延窗口", "甘特图实时拖拽看板"]],
        ["MES 执行", ["四态泳道工单看板", "PDA 扫码一键报工", "良品不良品同步入账"]],
        ["QMS 追溯", ["炉批号到客户全链路", "不良品冻结与返工评审", "SPC 超差自动预警"]],
        ["WMS 仓储", ["报工自动回写成品库", "安全库存低于线预警", "立体库与 AGV 协同"]]
      ];
      return `<div class="s-head"><div class="kicker">09 · 制造数字化 MANUFACTURING CORE</div><h2>真业务闭环：从一张销售订单到交付回款的全链路数字化</h2><p>每一个模块都不是孤立表单，前序操作实时驱动后序库存、质量、设备与三维沙盘状态变化</p></div>
      <div class="s-body">
        <div style="display:flex;align-items:stretch;gap:0;margin-bottom:22px;flex:1;min-height:0">
          ${steps.map(([t, list], i) => `<div style="flex:1;display:flex;align-items:center">
            <div class="card ${i % 2 === 0 ? 'card-blue' : 'card-sky'} p-card" style="flex:1;padding:24px 20px;display:flex;flex-direction:column">
              <div style="font-family:var(--mono);font-size:14px;font-weight:700;opacity:.8">STEP 0${i + 1}</div>
              <div style="font-size:22px;font-weight:800;margin:8px 0 16px">${t}</div>
              <div style="display:flex;flex-direction:column;gap:12px;flex:1;justify-content:space-between">${list.map(x => `<div style="flex:1;display:flex;align-items:center;font-size:15.5px;font-weight:600;background:rgba(255,255,255,.14);padding:12px 13px;border-radius:5px;line-height:1.4">${x}</div>`).join('')}</div>
            </div>
            ${i < 4 ? `<div style="width:30px;text-align:center;font-size:24px;font-weight:900;color:#38bdf8;flex-shrink:0">→</div>` : ''}
          </div>`).join('')}
        </div>
        <div class="grid g4" style="gap:18px;margin-bottom:16px">
          ${[["18%", "排产优化后订单准交率提升", "交期优先算法自动重算设备时间槽"], ["10 秒", "客诉批次反向追溯耗时", "由传统人工翻单据 2 天压缩至秒级"], ["45%", "非计划停机时间压降目标", "预测性维护替代事后被动抢修"], ["100%", "报工与库存过账同步率", "消除车间账与仓库账“两张皮”"]].map(([n, t, d]) => `<div class="card card-glass" style="padding:22px 22px;display:flex;align-items:center;gap:18px">
            <div style="font-family:var(--mono);font-size:40px;font-weight:800;color:#38bdf8;min-width:104px">${n}</div>
            <div><div style="font-size:16.5px;font-weight:700;margin-bottom:4px">${t}</div><div style="font-size:13px;color:#94a3b8;line-height:1.4">${d}</div></div>
          </div>`).join('')}
        </div>
        <div class="base-bar" style="font-size:16px;padding:12px 22px"><span>数据一体贯通：条码批次全程扫码流转 · 可与企业现有 ERP / 财务软件接口对接 · 管理层手机端实时查看准交率与异常</span></div>
      </div>`;
    }
  },

  /* ---------- 10 ---------- */
{
    title: "重点行业解决方案：围绕工艺特性做深场景闭环",
    render: function (skin) {
      const dark = skin === "dark";
      const sols = [
        ["装备制造与精密机械方案", "多品种 · 小批量 · 插单频繁", ["BOM 多级物料清单与工艺路线数字化", "APS 有限产能约束排产，插单模拟影响分析", "MES 工序级派工报工与图纸无纸化下发", "QMS 首检/巡检与关键尺寸 SPC 过程控制"], ["订单准交率显著提升", "在制品积压有效压缩", "急单插单响应从小时级缩短至分钟级"], "card-blue"],
        ["精细化工与新材料方案", "连续生产 · 安全红线 · 批次稳定", ["DCS/PLC/IoT 实时数据采集与三维罐区映射", "特殊作业票证与双重预防安全巡检闭环", "批次生产工艺参数自动归档与正向反向追溯", "重点设备振动温度监测与预测性维护预警"], ["安全风险提前预警闭环", "批次质量波动可追溯根因", "非计划停机时间有效降低"], "card-teal"]
      ];
      return `<div class="s-head"><div class="kicker">10 · 行业方案 INDUSTRY SOLUTIONS</div><h2>面向重点行业的场景化解决方案组合</h2><p>围绕企业核心生产流程选配 SaaS + 数字孪生 + 工业 AI 模块，支持分阶段实施</p></div>
      <div class="s-body">
        <div class="grid g2" style="flex:1;gap:22px">
          ${sols.map(([t, tag, mods, vals, c]) => `<div class="card ${c} p-card" style="padding:24px 26px;display:flex;flex-direction:column;justify-content:space-between">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
                <div style="font-size:23px;font-weight:800">${t}</div>
                <span class="tag-pill" style="font-size:12.5px">${tag}</span>
              </div>
              <div style="font-size:13px;font-weight:700;letter-spacing:1px;opacity:.85;margin-bottom:8px">核心模块组合</div>
              ${mods.map(m => `<div style="padding:9px 12px;border-radius:6px;background:rgba(255,255,255,.13);margin-bottom:7px;font-size:15px;font-weight:600">▸ ${m}</div>`).join('')}
            </div>
            <div style="margin:12px 0;padding:13px 14px;border-radius:8px;background:rgba(255,255,255,.1);border:1px dashed rgba(255,255,255,.25)">
              <div style="font-size:12px;font-weight:700;opacity:.85;margin-bottom:9px">现场典型业务闭环链路（平台标准业务数据流）</div>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:13px;font-weight:700">
                ${(t.includes('装备') ? ['订单/BOM', 'APS 排产', 'MES 工单', 'QMS 检验', 'WMS 入库'] : ['工艺配方', 'IoT 采集', '安全巡检', '批次追溯', '孪生预警']).map((st, si, arr) => `<span style="background:rgba(15,23,42,.28);padding:5px 10px;border-radius:5px">${st}</span>${si < arr.length-1 ? '<span style="opacity:.75">→</span>' : ''}`).join('')}
              </div>
            </div>
            <div style="background:rgba(15,23,42,.28);border-radius:8px;padding:12px 14px;margin-top:10px">
              <div style="font-size:12.5px;font-weight:700;color:#bae6fd;margin-bottom:6px">预期业务改善方向（以现场诊断基线为准）</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">${vals.map(v => `<span style="font-size:12.5px;background:rgba(255,255,255,.16);padding:4px 9px;border-radius:5px;font-weight:700">${v}</span>`).join('')}</div>
            </div>
          </div>`).join('')}
        </div>
      </div>`;
    }
  },

  /* ---------- 11 ---------- */
{
    title: "数字孪生：从“好看的三维模型”到“辅助决策的平行推演”",
    render: function () {
      return `<div class="s-head"><div class="kicker">11 · 数字孪生 DIGITAL TWIN</div><h2>五级三维孪生空间 + 平行方案推演，让改造投入先算赢再落地</h2><p>底层基于统一物理机理与物模型约束（将前沿建模方法论降维封装为厂长和领导听得懂的语言）</p></div>
      <div class="s-body">
        <div style="display:grid;grid-template-columns:39% 59%;gap:2%;flex:1;min-height:0">
          <div class="dashed-box" style="padding:16px 20px;display:flex;flex-direction:column;justify-content:space-between">
            <div style="font-size:16px;font-weight:800;color:#38bdf8">五级空间逐级穿透 · 物理与数字实时映射</div>
            <div style="display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;flex:1">
              ${[["园区级", "高新区标准厂房 · 研发载体 · 产业空间分布", 94, "#1e3a8a"], ["工厂级", "加工车间 / 检测中心 / 智能立体库全局", 86, "#1d4ed8"], ["车间级", "机台布局 · 三色灯塔 · AGV 物流动态运行", 78, "#0284c7"], ["产线级", "L1 铣削线 / L2 车磨线节拍与瓶颈识别", 70, "#0d9488"], ["单机级", "主轴转速 · 温度 · 负载 · 健康度物模型", 62, "#2563eb"]].map(([t, d, w, c]) => `<div style="width:${w}%;flex:1;display:flex;flex-direction:column;justify-content:center;background:${c};border:1px solid rgba(125,211,252,.45);border-radius:6px;padding:10px 12px;text-align:center">
                <div style="font-size:17px;font-weight:800">${t}</div><div style="font-size:12.5px;opacity:.9;margin-top:4px">${d}</div>
              </div>`).join('')}
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:14px">
            <div style="display:grid;grid-template-columns:1fr 64px 1fr;align-items:stretch;flex:1">
              <div class="card card-blue p-card" style="padding:18px 20px">
                <div style="font-size:13px;font-weight:700;color:#bae6fd">平行世界 A（基准方案）</div>
                <div style="font-size:20px;font-weight:800;margin:6px 0 10px">维持现有产能与排产规则</div>
                <div class="p-text" style="font-size:13.5px">按当前设备状态（含 1 台停机、1 台预警）与现有排产策略，推演未来 24 小时各订单完工时刻与预计延期单数。</div>
              </div>
              <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#38bdf8;text-align:center">
                <div style="width:38px;height:38px;border-radius:50%;border:2px solid #38bdf8;display:flex;align-items:center;justify-content:center;margin-bottom:6px;font-size:16px">同</div>
                同源模型<br>同步时钟
              </div>
              <div class="card card-teal p-card" style="padding:18px 20px">
                <div style="font-size:13px;font-weight:700;color:#99f6e4">平行世界 B（干预方案）</div>
                <div style="font-size:20px;font-weight:800;margin:6px 0 10px">调整排产规则或增投设备</div>
                <div class="p-text" style="font-size:13.5px">人为施加干预变量：例如切换为「交期优先 EDD」、或增投 4 台柔性加工中心，立即重算产出结果。</div>
              </div>
            </div>
            <div class="card card-deep p-card" style="padding:16px 20px">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <div style="font-size:16px;font-weight:800">平行世界产出对照示意：B 方案提前爬坡，拉开交付差距</div>
                <span style="font-size:12.5px;color:#38bdf8">平台「数字孪生车间」内在线实时推演 ↗</span>
              </div>
              <svg viewBox="0 0 780 128" style="width:100%;height:118px;display:block;margin-top:8px">
                <line x1="46" y1="12" x2="46" y2="104" stroke="#64748b" stroke-width="1.2"/><line x1="46" y1="104" x2="762" y2="104" stroke="#64748b" stroke-width="1.2"/>
                ${[30, 58, 86].map(y => `<line x1="46" x2="762" y1="${y}" y2="${y}" stroke="rgba(148,163,184,.14)" stroke-dasharray="4 4"/>`).join('')}
                <path d="M46,102 C160,88 260,74 380,58 C500,44 640,30 752,22 L752,52 C640,58 500,68 380,80 C260,90 160,98 46,102 Z" fill="rgba(56,189,248,.14)"/>
                <path d="M46,102 C180,96 320,88 470,78 C580,70 680,62 752,56" fill="none" stroke="#94a3b8" stroke-width="3" stroke-dasharray="7 5"/>
                <path d="M46,102 C160,82 260,60 380,46 C500,32 640,24 752,18" fill="none" stroke="#38bdf8" stroke-width="4"/>
                <circle cx="380" cy="46" r="5" fill="#38bdf8"/><circle cx="470" cy="78" r="5" fill="#94a3b8"/>
                <text x="750" y="13" text-anchor="end" fill="#38bdf8" font-size="13" font-weight="800">平行世界 B（干预后提前达产）</text>
                <text x="750" y="74" text-anchor="end" fill="#cbd5e1" font-size="12.5" font-weight="700">平行世界 A（维持现状）</text>
                <text x="14" y="56" fill="#94a3b8" font-size="11" transform="rotate(-90 14 56)" text-anchor="middle">累计产出</text>
                <text x="400" y="122" fill="#94a3b8" font-size="11" text-anchor="middle">推演时间轴（未来 24–72 小时）　｜　青色阴影区 = 扩产/换策略带来的净增产出收益</text>
              </svg>
              <div style="display:flex;gap:12px;margin-top:10px">
                ${["预计提前完工小时数", "减少延期风险订单数", "不同扩产方案投入产出比"].map(x => `<div class="p-matrix-box" style="flex:1;font-size:13.5px;padding:9px">${x}</div>`).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>`;
    }
  },

  /* ---------- 12 ---------- */
{
    title: "工业 AI 能力：1 个产业大脑 + N 个领域智能体应用集市",
    render: function () {
      const cols = [
        ["研发设计", ["图纸工艺解析与 BOM 草拟", "材料切削参数智能寻优"], "图纸解析效率提升约 70%"],
        ["生产制造", ["多约束 APS 智能排产", "瓶颈工位与节拍诊断"], "排产方案分钟级生成"],
        ["质量管控", ["视觉表面缺陷检测", "SPC 过程能力劣化预警"], "缺陷漏检风险显著下降"],
        ["设备运维", ["主轴健康度与寿命评估", "自动生成预防维保工单"], "非计划停机时间压降"],
        ["供应链仓储", ["原料安全库存预测", "本地供需智能撮合"], "库存资金占用更合理"],
        ["治理与安全", ["惠企政策语义检索", "园区特殊作业安全巡检"], "政策条款智能解读"]
      ];
      return `<div class="s-head"><div class="kicker">12 · 12 · 人工智能 INDUSTRIAL AI</div><h2>工业智能体矩阵：直接调用业务工具完成数据查询与任务闭环</h2><p>基于工业数据与领域知识库的智能体应用：业务查询、归因分析与执行建议</p></div>
      <div class="s-body">
        <div class="card card-blue" style="padding:18px 26px;margin-bottom:18px;display:flex;justify-content:space-between;align-items:center">
          <div><div style="font-size:22px;font-weight:800">1 个产业数智大脑（统一调度与语义理解中枢）</div><div style="font-size:13.5px;opacity:.88;margin-top:4px">自然语言理解提问意图 → 自动调用排产、追溯、设备或政策 API → 输出带数据图表的结论与可执行跳转</div></div>
          <div style="display:flex;gap:12px">
            <div style="padding:10px 14px;background:rgba(255,255,255,.14);border-radius:6px;font-size:13px;text-align:center">企业知识库<br><b>记忆</b></div>
            <div style="padding:10px 14px;background:rgba(255,255,255,.14);border-radius:6px;font-size:13px;text-align:center">业务 API 库<br><b>手脚</b></div>
            <div style="padding:10px 14px;background:rgba(255,255,255,.14);border-radius:6px;font-size:13px;text-align:center">私有化大模型<br><b>大脑</b></div>
          </div>
        </div>
        <div class="grid g6" style="gap:14px;flex:1">
          ${cols.map(([t, items, kpi], i) => `<div class="dashed-box" style="display:flex;flex-direction:column;overflow:hidden">
            <div class="card ${i % 2 ? 'card-sky' : 'card-blue'}" style="border-radius:0;text-align:center;padding:15px 6px;font-size:19px;font-weight:800">${t}</div>
            <div style="padding:14px 10px;display:flex;flex-direction:column;gap:12px;flex:1;justify-content:space-between">
              <div style="display:flex;flex-direction:column;gap:12px;flex:1;justify-content:space-evenly">
                ${items.map(x => `<div class="p-matrix-box" style="padding:18px 10px;font-size:15px;line-height:1.5;min-height:96px;flex:1">${x}</div>`).join('')}
              </div>
              <div style="background:rgba(56,189,248,.12);border:1px solid rgba(56,189,248,.3);border-radius:5px;padding:10px 8px;text-align:center;font-size:13px;color:#7dd3fc;font-weight:700;line-height:1.4">${kpi}</div>
            </div>
          </div>`).join('')}
        </div>
      </div>`;
    }
  },

  /* ---------- 13 ---------- */
{
    title: "可信 AI 边界：绿黄红三级人机权责",
    render: function (skin) {
      const dark = skin === "dark";
      const cols = [
        ["GREEN · 系统自动", "80%+", "确定性规则直接跑", "#10b981", ["库存齐套与单据完整性校验", "标准价格 / 账期 / 合同效期核对", "合格供应商固定规则分配", "流程流转、状态同步与日志留痕"], "执行方式：系统规则硬约束，结果可复算、零幻觉"],
        ["AMBER · AI 建议 + 人确认", "15% 左右", "AI 算力与认知辅助人", "#f59e0b", ["非标订单工艺路线推荐", "多约束排产调优方案比选", "设备异常与质量波动根因初判", "无编码物料语义归一建议"], "执行方式：AI 给出方案与依据链，人点确认才执行"],
        ["RED · 必须人工签字", "兜底红线", "重大权责永留于人", "#ef4444", ["大额资金支付与付款放行", "重大商务合同签署与变更", "关键工艺参数直接下发设备", "质量让步接收与不合规放行"], "执行方式：强制多级审批 + 电子签名 + 审计留痕"]
      ];
      return `<div class="s-head"><div class="kicker">13 · 13 · AI 治理与风险边界</div><h2>先划清「谁拍板」再上 AI：机器干确定的，人拍关键的</h2><p>政企与制造企业敢不敢用 AI，取决于边界是否写死在系统里，而不是写在承诺里。</p></div>
      <div class="s-body">
        <div style="display:flex;height:58px;border-radius:10px;overflow:hidden;margin-bottom:22px;color:#fff;font-weight:700;font-size:16px;box-shadow:0 6px 20px rgba(15,23,42,.18)">
          <div style="width:82%;background:linear-gradient(90deg,#1d4ed8,#2563eb);display:flex;align-items:center;padding:0 24px">确定性规则系统承担（示意约 80%+）：校验 · 算账 · 流转 · 留痕</div>
          <div style="width:18%;background:linear-gradient(90deg,#d97706,#ea580c);display:flex;align-items:center;justify-content:center;text-align:center;font-size:14px;padding:0 10px">认知研判 AI 辅助</div>
        </div>
        <div class="grid g3" style="flex:1;gap:24px">
          ${cols.map(([t, pct, sub, c, lis, foot]) => `<div class="card ${dark ? 'card-glass' : 'card'}" style="padding:0;overflow:hidden;border-top:8px solid ${c};display:flex;flex-direction:column">
            <div style="padding:20px 24px 16px;border-bottom:1px solid ${dark ? 'rgba(148,163,184,.2)' : '#e2e8f0'}">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                <span style="font-size:20px;font-weight:900;color:${c}">${t}</span>
                <span style="font-size:22px;font-weight:800;color:${c}">${pct}</span>
              </div>
              <div style="font-size:14px;opacity:.75">${sub}</div>
            </div>
            <div style="padding:18px 24px;flex:1;display:flex;flex-direction:column;justify-content:space-between">
              <ul style="margin:0;padding:0;list-style:none;flex:1;display:flex;flex-direction:column;justify-content:space-evenly;font-size:15.5px;line-height:1.55">${lis.map(x => `<li style="display:flex;align-items:flex-start;gap:10px"><span style="color:${c};font-size:18px;line-height:1.3">●</span><span>${x}</span></li>`).join("")}</ul>
              <div style="background:${c}18;color:${dark ? '#e2e8f0' : '#0f172a'};border-left:4px solid ${c};padding:11px 14px;border-radius:6px;font-size:13.5px;font-weight:700">${foot}</div>
            </div>
          </div>`).join("")}
        </div>
        <div class="base-bar" style="margin-top:20px">配套四级 HITL 分级审批（L1 自动+日志 / L2 复核执行 / L3 人机共决 / L4 强制签批） · 占比示意基于典型工业流程拆解方法，落地逐条流程标定</div>
      </div>`;
    }
  },

  /* ---------- 14 ---------- */
{
    title: "不推翻原有系统：四层受控协作架构",
    render: function (skin) {
      const dark = skin === "dark";
      const layers = [
        ["业务角色视图层", "工信产业监测大屏 · 厂长经营驾驶舱 · 车间移动端报工 · 领导手机随手查（同源事实，千人千面）", "#38bdf8"],
        ["场景智能体协同层", "排产优化 / 质量归因 / 设备维保 / 政策匹配智能体 —— 理解意图、调用规则算账、生成多方案与依据", "#2563eb"],
        ["统一语义与规则底座（CHQ 数智引擎）", "统一物料 / 订单 / 设备 / 供应商主数据编码 · 计算规则库 · 流程审批引擎 · 权限与全链路审计", "#1e40af"],
        ["既有事务系统层（不替换 · 权责不动）", "企业原有 ERP · 进销存 · 财务软件 · 电子台账继续承担正式记账与审批，通过标准接口受控连接", "#0f172a"]
      ];
      const safes = [
        ["沙箱试算隔离", "排产、库存与政策推演全在隔离沙箱试算，正式业务账只读不动，批准后再提交。"],
        ["写前确认卡", "任何写回既有系统的关键单据，须经业务负责人确认卡签核后才触发接口执行。"],
        ["全链路可溯源", "每一个指标、每一张单据都能回溯到来源凭证、计算规则版本与操作人。"],
        ["本地化与国产化", "支持本地服务器与数智一体机离线运行，核心生产与经营数据不出厂、不出域。"]
      ];
      return `<div class="s-head"><div class="kicker">14 · 14 · 系统架构与既有资产兼容</div><h2>给企业家与 IT 负责人的定心丸：不推翻原系统，权责不动、接口受控</h2><p>很多企业担心“上平台又要推翻重做、换账套、改流程”——CHQ 工业数智云是叠加在既有系统之上的数智增强层。</p></div>
      <div class="s-body">
        <div style="flex:1;display:flex;gap:26px;min-height:0">
          <div style="width:61%;display:flex;flex-direction:column;gap:16px">
            ${layers.map(([t, d, bg], i) => `<div style="flex:1;background:${bg};color:#fff;border-radius:12px;padding:20px 26px;display:flex;flex-direction:column;justify-content:center;box-shadow:0 8px 20px rgba(30,64,175,.2);${i === 3 ? 'border:2px solid #64748b' : ''}">
              <div style="font-size:21px;font-weight:800;margin-bottom:8px">${t}</div>
              <div style="font-size:15.5px;line-height:1.5;opacity:.92">${d}</div>
            </div>`).join("")}
          </div>
          <div style="flex:1;display:flex;flex-direction:column;gap:14px">
            ${safes.map(([t, d], i) => `<div class="card ${dark ? 'card-glass' : 'card'}" style="flex:1;padding:18px 22px;border-left:5px solid #2563eb">
              <div style="font-size:18px;font-weight:800;margin-bottom:6px;color:${dark ? '#7dd3fc' : '#1d4ed8'}">0${i + 1} · ${t}</div>
              <div style="font-size:14.5px;line-height:1.52;opacity:.88">${d}</div>
            </div>`).join("")}
          </div>
        </div>
      </div>`;
    }
  },

  /* ---------- 15 ---------- */
{
    title: "本地化部署与数智一体机：把数据安全刻在架构底层",
    render: function (skin) {
      const dark = skin === "dark";
      const scenes = [
        ["精细化工配方保密", "核心配方与工艺参数留在厂区内网，物理隔离互联网"],
        ["精密加工图纸保护", "CAD 图纸与三维模型不外传，防商业泄密风险"],
        ["弱网/断网稳定运行", "车间断外网不影响本地 MES、报工与质量追溯"],
        ["信创国产化适配", "兼容国产服务器芯片、操作系统与关系数据库"],
        ["模型自主选配（BYOK）", "支持本地开源大模型或企业自有 API，免被单一厂商绑定"],
        ["本地数据标注协同", "依托高新区已运营的数标场地，就近完成数据治理与标注"]
      ];
      return `<div class="s-head"><div class="kicker">15 · 15 · 安全与算力 LOCAL DEPLOYMENT</div><h2>产业数智一体机：开箱即用，核心数据“不出厂、不出门”</h2><p>政策明确鼓励核心数据、生产工艺与客户信息优先本地化部署——本方案提供软硬一体私有化交付形态</p></div>
      <div class="s-body">
        <div style="display:grid;grid-template-columns:33% 65%;gap:2%;margin-bottom:20px;flex:1;min-height:0">
          <!-- 原创 SVG 机架式服务器/数智一体机精致插画 -->
          <div class="card card-deep" style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:10px">
            <svg viewBox="0 0 360 260" style="width:90%;height:auto">
              <defs>
                <linearGradient id="srvBody" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0%" stop-color="#334155"/><stop offset="50%" stop-color="#1e293b"/><stop offset="100%" stop-color="#0f172a"/>
                </linearGradient>
                <linearGradient id="srvFace" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stop-color="#1e293b"/><stop offset="100%" stop-color="#020617"/>
                </linearGradient>
              </defs>
              <!-- 顶面与侧面透视 -->
              <polygon points="48,66 104,34 344,34 288,66" fill="#475569"/>
              <polygon points="288,66 344,34 344,174 288,206" fill="#0f172a"/>
              <!-- 正面主面板 -->
              <rect x="48" y="66" width="240" height="140" rx="6" fill="url(#srvBody)" stroke="#64748b" stroke-width="1.5"/>
              <rect x="58" y="76" width="220" height="36" rx="3" fill="url(#srvFace)"/>
              <!-- 8 个硬盘托架 -->
              ${[0,1,2,3,4,5,6,7].map(i => `<rect x="${62 + i * 27}" y="80" width="22" height="28" rx="2" fill="#0f172a" stroke="#475569" stroke-width="1"/><circle cx="${80 + i * 27}" cy="85" r="2" fill="#22d3ee"/>`).join('')}
              <!-- 中部通风网孔带 -->
              ${[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17].map(i => `<line x1="${62 + i * 12}" x2="${62 + i * 12}" y1="124" y2="176" stroke="#334155" stroke-width="5" stroke-linecap="round"/>`).join('')}
              <!-- 底部品牌灯带与电源指示灯 -->
              <rect x="58" y="188" width="220" height="8" rx="4" fill="#1d4ed8"/>
              <rect x="58" y="188" width="180" height="8" rx="4" fill="#38bdf8"/>
              <circle cx="272" cy="192" r="3" fill="#4ade80"/>
              <text x="180" y="246" text-anchor="middle" fill="#38bdf8" font-size="15" font-weight="700" letter-spacing="2">LIAOYANG INDUSTRY AI APPLIANCE</text>
            </svg>
            <div style="font-size:15px;font-weight:700;margin-top:2px">软硬一体 · 本地智算与模型推理节点</div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:1fr 1fr;gap:13px">
            ${scenes.map(([t, d]) => `<div class="card card-blue" style="padding:18px 20px;display:flex;flex-direction:column;justify-content:center">
              <div style="font-size:19px;font-weight:800;margin-bottom:10px">${t}</div>
              <div style="font-size:15px;line-height:1.55;opacity:.94">${d}</div>
            </div>`).join('')}
          </div>
        </div>

        <!-- 底部三栏白线圆图标卖点（联想 P15 风格语言） -->
        <div class="grid g3" style="gap:22px">
          ${[
            ["数据不出门 · 安全有保障", "全量数据本地存储与分级权限隔离", "操作日志全留痕，满足政企合规审计"],
            ["软硬一体 · 开箱即用", "预装平台底座、业务模块与边缘采集", "到场即部署，缩短实施周期 50% 以上"],
            ["深度集成 · 持续进化", "内置排产/追溯/设备模型与大模型接口", "离线规则兜底，联网模型自由插拔"]
          ].map(([t, l1, l2], i) => `<div class="card ${dark ? 'card-glass' : 'card-deep'}" style="padding:22px 24px;display:flex;align-items:center;gap:20px">
            <svg width="50" height="50" viewBox="0 0 50 50" style="flex-shrink:0"><circle cx="25" cy="25" r="23" fill="none" stroke="${dark ? '#ffffff' : '#1d4ed8'}" stroke-width="2"/>${
              i === 0 ? `<path d="M15 24h20v13H15z M19 24v-5a6 6 0 0112 0v5" fill="none" stroke="${dark ? '#ffffff' : '#1d4ed8'}" stroke-width="2.2"/>` :
              i === 1 ? `<rect x="13" y="17" width="24" height="16" rx="2" fill="none" stroke="${dark ? '#ffffff' : '#1d4ed8'}" stroke-width="2.2"/><path d="M20 38h10" stroke="${dark ? '#ffffff' : '#1d4ed8'}" stroke-width="2.2"/>` :
              `<circle cx="25" cy="25" r="7" fill="none" stroke="${dark ? '#ffffff' : '#1d4ed8'}" stroke-width="2.2"/><path d="M25 11v6M25 33v6M11 25h6M33 25h6" stroke="${dark ? '#ffffff' : '#1d4ed8'}" stroke-width="2.2"/>`
            }</svg>
            <div>
              <div style="font-size:21px;font-weight:800;margin-bottom:8px">${t}</div>
              <div style="font-size:15px;line-height:1.65;color:${dark ? '#cbd5e1' : '#475569'}">• ${l1}<br>• ${l2}</div>
            </div>
          </div>`).join('')}
        </div>
      </div>`;
    }
  },

  /* ---------- 16 ---------- */
{
    title: "政府端核心应用：产业大脑与企业梯度培育",
    render: function () {
      return `<div class="s-head"><div class="kicker">16 · 16 · 治理数字化 GOVERNANCE</div><h2>从“报表汇总”走向“产业链实时画像 + 一企一策培育”</h2><p>解决工信与园区日常工作中底数不清、进度难追、政策匹配慢三大痛点</p></div>
      <div class="s-body">
        <div style="display:grid;grid-template-columns:1fr 1.15fr;gap:24px;flex:1">
          <div class="card card-deep p-card" style="display:flex;flex-direction:column">
            <div class="p-title" style="margin-bottom:4px">企业数字化转型四级进阶阶梯</div>
            <div style="font-size:13.5px;color:#94a3b8;margin-bottom:14px">与官方 L0 / L1 / L2 评级口径无缝衔接（阶梯高度示意进阶幅度）</div>
            <div style="flex:1;display:flex;align-items:flex-end;gap:14px;padding:10px 6px 6px">
              ${[["L0 未开展", "进销存破零", "手工台账 → 基础进销存、移动巡检与轻量工单", 220, "card-glass"], ["L1 起步级", "关键工序上线", "局部业务系统化，打通订单、库存与基础质检", 290, "card-blue"], ["L2 重点改造", "核心业务闭环", "APS 排产、MES 执行、质量追溯与设备物联闭环", 360, "card-sky"], ["先进级工厂", "智能化跃升", "数字孪生车间、AI 视觉质检与预测性维护规模应用", 430, "card-teal"]].map(([t, s, d, h, c]) => `<div class="card ${c}" style="flex:1;height:${h}px;padding:14px 14px;display:flex;flex-direction:column;justify-content:space-between">
                <div><div style="font-size:17px;font-weight:800">${t}</div><div style="font-size:12.5px;opacity:.85;margin-top:2px">${s}</div></div>
                <div style="font-size:12.5px;line-height:1.45;opacity:.94">${d}</div>
              </div>`).join('')}
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:16px">
            <div class="grid g3" style="gap:14px">
              ${[["一企一档", "企业画像数字档案", "诊断评级、营收规模、已上模块与转型意向统一入库管理"], ["升级导航", "分级路线推荐", "按企业 L0–L4 自评等级自动推荐适配的数字化模块与实施优先级"], ["链群监测", "强链补链辅助", "梳理本地配套缺口，指导精准招商与服务商本地补位"]].map(([a, b, c]) => `<div class="card card-blue p-card" style="padding:16px">
                <div style="font-size:22px;font-weight:800;margin-bottom:4px">${a}</div>
                <div style="font-size:13px;font-weight:700;color:#bae6fd;margin-bottom:8px">${b}</div>
                <div style="font-size:13px;line-height:1.55;opacity:.92">${c}</div>
              </div>`).join('')}
            </div>
            <div class="card card-glass p-card" style="flex:1;display:flex;flex-direction:column">
              <div class="p-title" style="font-size:18px">领导手机端随时可看 · 办公桌面随时能管</div>
              <div class="p-text" style="font-size:15px;margin-bottom:16px">平台原生支持手机端 H5 自适应：管委会与工信业务人员在外调研企业时，用手机即可打开企业画像、查看数字化等级与在建项目进度、在线调阅公开产业政策文件，不用回办公室翻 Excel。</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:14px;margin-top:14px;flex:1">
                ${[["企业画像掌上查", "走访现场一键调阅评级、在建模块与升级目标"], ["项目里程碑预警", "实施关键节点进度自动红黄绿状态提示"], ["自评工具随身用", "企业现场即可做 L0–L4 成熟度快速测评"], ["一企一档随手记", "调研走访记录实时归集，形成动态更新台账"]].map(([t, d]) => `<div class="p-matrix-box" style="text-align:left;padding:12px 16px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start"><div style="font-size:14.5px;font-weight:800;margin-bottom:4px">${t}</div><div style="font-size:12px;font-weight:500;opacity:.85;line-height:1.45">${d}</div></div>`).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>`;
    }
  },

  /* ---------- 17 ---------- */
{
    title: "平台实景实证：所有能力均已在真实系统中运行",
    render: function () {
      return `<div class="s-head"><div class="kicker">17 · 17 · 17 · 实景实证 LIVE PLATFORM</div><h2>眼见为实：不是概念蓝图，而是已经能点开操作的真平台</h2><p>以下均为本平台真实运行画面（桌面 Web 与手机移动端同源自适应），汇报现场可直接切换真实系统实操演示</p></div>
      <div class="s-body">
        <div style="display:grid;grid-template-columns:56% 43%;gap:1%;flex:1;min-height:0">
          <div class="card card-deep" style="padding:12px;display:flex;flex-direction:column;min-height:0;overflow:hidden">
            <div style="position:relative;flex:1;min-height:0;border-radius:6px;overflow:hidden;background:#0b1324">
              <img src="assets/shot_twin_clean.png" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;display:block" alt="三维数字孪生车间真实截图">
              <div style="position:absolute;left:14px;top:14px;background:rgba(15,23,42,.85);border:1px solid rgba(56,189,248,.45);border-radius:6px;padding:8px 14px;font-size:13px;font-weight:700;color:#e0f2fe;backdrop-filter:blur(6px)">车间级实时孪生 · 立体库 / AGV 环线 / 桥式行车 / 机台三色灯</div>
            </div>
            <div style="display:flex;justify-content:space-between;margin-top:10px;font-size:13.5px;padding:0 4px;flex-shrink:0">
              <span style="font-weight:700">实景 ①：五级三维数字孪生车间（点击机台可看物模型实时参数）</span>
              <span style="color:#38bdf8;font-family:var(--mono)">在线可交互</span>
            </div>
          </div>
          <div style="display:grid;grid-template-rows:1fr 1fr;gap:12px;min-height:0">
            <div class="card card-deep" style="padding:10px;display:flex;flex-direction:column;min-height:0;overflow:hidden">
              <div style="position:relative;flex:1;min-height:0;border-radius:5px;overflow:hidden;background:#f8fafc"><img src="assets/shot_workbench.png" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top left;display:block" alt="工作台截图"></div>
              <div style="font-size:13.5px;font-weight:700;margin-top:8px;flex-shrink:0">实景 ②：企业统一运营工作台（KPI · 安灯异常 · 订单进度 · APM 健康榜）</div>
            </div>
            <div class="card card-deep" style="padding:10px;display:flex;flex-direction:column;min-height:0;overflow:hidden">
              <div style="position:relative;flex:1;min-height:0;border-radius:5px;overflow:hidden;background:#f8fafc"><img src="assets/shot_schedule.png" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top left;display:block" alt="排产截图"></div>
              <div style="font-size:13.5px;font-weight:700;margin-top:8px;flex-shrink:0">实景 ③：APS 高级计划排产系统（策略切换实时重算机台甘特图）</div>
            </div>
          </div>
        </div>
      </div>`;
    }
  },

  /* ---------- 18 ---------- */
{
    title: "工程交付方法论：五步标准化实施与里程碑质量门",
    render: function (skin) {
      const dark = skin === "dark";
      const steps = [
        ["阶段 1 · 1–2 周", "现场诊断与蓝图设计", ["车间与职能部门深度调研", "工艺流程与痛点差距分析", "明确建设范围与优先级", "确认接口与集成边界"], "交付：调研诊断报告 + 蓝图"],
        ["阶段 2 · 3–4 周", "环境部署与基础建模", ["私有云/一体机环境搭建", "组织架构与角色权限配置", "BOM/物料/设备主数据清洗", "基础进销存与台账上线"], "交付：运行环境 + 主数据库"],
        ["阶段 3 · 5–10 周", "核心闭环与接口集成", ["APS 排产与 MES 工单上线", "质量追溯与仓储模块联调", "与既有 ERP/财务接口对接", "IoT 设备数据接入孪生场景"], "交付：核心业务闭环系统"],
        ["阶段 4 · 11–12 周", "试运行培训与验收", ["全业务链并行试运行", "分层分岗实操培训考核", "问题清单闭环整改", "功能/性能/安全验收评审"], "交付：验收报告 + 运维手册"],
        ["阶段 5 · 长期运营", "属地陪跑与持续优化", ["本地团队快速响应支持", "月度系统健康巡检", "业务指标改善跟踪复盘", "按扩产节奏迭代 AI 场景"], "交付：季度运营优化报告"]
      ];
      return `<div class="s-head"><div class="kicker">18 · 18 · 工程交付 DELIVERY METHODOLOGY</div><h2>五步标准化工程实施：里程碑质量门管控，交付物清晰可验</h2><p>拒绝“交钥匙即走”或“无限期烂尾”，以标准化实施路径确保系统上线后真用、用好、持续迭代</p></div>
      <div class="s-body">
        <div style="display:flex;gap:14px;flex:1;min-height:0;align-items:stretch">
          ${steps.map(([tag, t, lis, deliv], i) => `<div class="card ${i === 2 ? 'card-blue' : (dark ? 'card-glass' : 'card-deep')}" style="flex:1;padding:20px 16px;display:flex;flex-direction:column;justify-content:space-between;border-top:4px solid ${i === 2 ? '#fbbf24' : '#38bdf8'}">
            <div>
              <div style="font-size:12.5px;font-weight:800;color:${i === 2 ? '#fde68a' : (dark ? '#7dd3fc' : '#1d4ed8')};margin-bottom:8px">${tag}</div>
              <div style="font-size:20px;font-weight:800;line-height:1.3;margin-bottom:14px">${t}</div>
              ${lis.map(l => `<div style="font-size:14px;line-height:1.45;padding:7px 0;border-bottom:1px dashed ${dark ? 'rgba(148,163,184,.22)' : '#e2e8f0'}">• ${l}</div>`).join('')}
            </div>
            <div style="margin-top:12px;padding:9px 10px;border-radius:6px;background:${dark ? 'rgba(56,189,248,.14)' : '#eff6ff'};font-size:13px;font-weight:800;line-height:1.4;${dark ? 'color:#bae6fd' : 'color:#1e40af'}">${deliv}</div>
          </div>`).join('')}
        </div>
        <div class="base-bar" style="margin-top:16px;font-size:16px">全程配套保障：双方联合项目组机制 · 周例会进度同步 · 需求变更规范评审 · 上线前数据备份与回滚预案</div>
      </div>`;
    }
  },

  /* ---------- 19 ---------- */
{
    title: "属地化运营中心：扎根高新区，长期服务本地企业",
    render: function () {
      return `<div class="s-head"><div class="kicker">19 · 19 · 19 · 本地支撑 LOCAL OPERATION</div><h2>以高新区 OPC 数智基地为支点，补齐“最后一公里”交付</h2><p>辽阳高新区 OPC 场地已租赁、数据标注业务已开展运营，具备即刻承接属地服务的实体条件</p></div>
      <div class="s-body">
        <div style="display:grid;grid-template-columns:48% 50%;gap:2%;flex:1">
          <div class="card card-blue p-card" style="display:flex;flex-direction:column;justify-content:space-between">
            <div>
              <div style="font-size:14px;font-weight:700;color:#bae6fd;letter-spacing:1px">实体载体 · 已在本地运行</div>
              <div style="font-size:25px;font-weight:800;margin:6px 0 14px">高新区 OPC 数智运营与交付中心</div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:14px;flex:1;margin:6px 0 14px">
              ${[["属地实施交付", "驻场调研、流程梳理、系统部署与一线工人培训，随叫随到"], ["数据标注与模型辅助", "依托已运营的数标业务，为视觉质检与工艺模型提供数据加工"], ["持续运维保障", "解决外地厂商远程支持慢问题，持续跟踪使用活跃度与迭代"], ["数字人才孵化", "面向本地毕业生与产业工人开展数字化技能实训，留下带不走的能力"]].map(([t, d]) => `<div style="background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.2);border-radius:6px;padding:20px 18px;display:flex;flex-direction:column;justify-content:center">
                <div style="font-size:19px;font-weight:800;margin-bottom:10px">${t}</div><div style="font-size:14.5px;line-height:1.65;opacity:.94">${d}</div>
              </div>`).join('')}
            </div>
            <div style="margin-top:12px;font-size:12px;opacity:.85">定位：立足辽阳高新区，面向全市制造业提供就近实施、数据加工与持续运营服务。</div>
          </div>

          <div class="dashed-box" style="padding:18px 20px;display:flex;flex-direction:column">
            <div style="font-size:16px;font-weight:800;color:#38bdf8;margin-bottom:10px">开放合作定位：兼容主流生态，做企业身边的数字化长期伙伴</div>
            <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:12px;padding:6px 0">
              ${[
                ["与三大运营商协同", "运营商擅长 5G 专网、云网资源与整体集成总包；本地中心提供垂直 SaaS 应用深度实施与车间驻场运营，形成“总包 + 属地应用”联合方案。"],
                ["与浪潮云洲等平台协同", "头部工业互联网平台提供标识解析与底层平台能力；本地团队负责将其能力下沉到辽阳中小工厂的具体工单、报工与质检场景。"],
                ["与行业软件伙伴协同", "为行业软件伙伴提供本地实施交付、客户成功与售后运维支持，降低其在辽阳设立分支机构的成本。"]
              ].map(([t, d]) => `<div class="card card-glass" style="padding:18px 20px;flex:1;display:flex;flex-direction:column;justify-content:center">
                <div style="font-size:18px;font-weight:800;margin-bottom:8px;color:#7dd3fc">${t}</div><div style="font-size:14.5px;line-height:1.6" class="t2">${d}</div>
              </div>`).join('')}
            </div>
            <div style="font-size:13px;padding:10px 12px;background:rgba(56,189,248,.12);border-left:3px solid #38bdf8;border-radius:4px;line-height:1.5;margin-top:10px"><b>服务理念</b>：坚持以客户业务价值为中心，开放标准接口兼容主流软硬件生态，企业可按自身节奏自主选择模块与部署方式，无强制捆绑。</div>
          </div>
        </div>
      </div>`;
    }
  },

  /* ---------- 20 ---------- */
{
    title: "FDE 四阶段生长：把数智能力留在辽阳",
    render: function (skin) {
      const dark = skin === "dark";
      const stages = [
        ["01 项目期", "0–3 个月", "联合打样 · 混编共战",
         ["骨干与辽阳本地学员混编入驻高新区 OPC", "梳理试点企业核心业务流程与审批权责", "采集单据量、耗时与差错率人工基线", "完成业务模板本地化配置与系统部署", "按周复盘问题清单并闭环销号"],
         "产出：场景基线表 · 上线系统 v1 · 标准作业手册"],
        ["02 复制期", "3–6 个月", "模板复用 · 以老带新",
         ["本地骨干任项目经理主导第 2–3 家部署", "复用已验证行业模板与标准接口连接器", "形成需求调研、切换上线标准作业包", "外部专家转为远程评审与重大难点攻关", "建立企业应用效果回访与培训机制"],
         "产出：行业场景模板库 · 快速部署工具包"],
        ["03 移交期", "6–9 个月", "认证上岗 · 权责交接",
         ["本地团队独立承担日常运维与需求变更", "建立工程师能力矩阵与实操认证考核", "明确故障响应 SLA 与服务升级通道", "沉淀常见问题知识库与远程运维看板", "完成首批本地工程师持证上岗交接"],
         "产出：本地认证工程师名单 · SLA 运维手册"],
        ["04 自运营期", "9–12 个月+", "自主造血 · 持续经营",
         ["属地运营主体独立承接新企业与新行业", "基于底座持续孵化新的业务智能体应用", "联动生态伙伴协同交付行业方案", "建立季度经营核算与投入产出复盘机制", "形成可向周边城市复制的辽阳服务品牌"],
         "产出：辽阳属地数智运营中心 · 持续经营机制"]
      ];
      return `<div class="s-head"><div class="kicker">20 · 20 · 20 · 属地人才与长期运营机制</div><h2>交付的不是一套静态软件，而是一支留在辽阳、能自己迭代的队伍</h2><p>响应工信部 414 号文「FDE 团队扎根现场」导向，依托高新区 OPC 场地与数标实训基础，分四阶段完成能力转移。</p></div>
      <div class="s-body">
        <div class="grid g4" style="flex:1;gap:20px;align-items:stretch">
          ${stages.map(([st, tm, sub, lis, out], i) => `<div class="card ${i === 0 ? 'card-blue' : (dark ? 'card-glass' : 'card-glass')}" style="padding:22px 20px;display:flex;flex-direction:column;${i === 0 ? 'background:linear-gradient(160deg,#1d4ed8,#1e3a8a);color:#fff' : ''}">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                <span style="font-size:20px;font-weight:900">${st}</span>
                <span style="font-size:12.5px;font-family:var(--mono);opacity:.85">${tm}</span>
              </div>
              <div style="font-size:17px;font-weight:800;${i === 0 ? 'color:#bae6fd' : 'color:' + (dark ? '#38bdf8' : '#1d4ed8')};margin-bottom:14px">${sub}</div>
            </div>
            <ul style="margin:0;padding:0;list-style:none;flex:1;display:flex;flex-direction:column;justify-content:space-evenly;font-size:14px;line-height:1.5">${lis.map(x => `<li style="display:flex;align-items:flex-start;gap:7px"><span style="opacity:.65">▪</span><span>${x}</span></li>`).join("")}</ul>
            <div style="margin-top:14px;padding:11px 12px;border-radius:8px;background:${i === 0 ? 'rgba(255,255,255,.18)' : (dark ? 'rgba(37,99,235,.25)' : '#eff6ff')};font-size:12.5px;font-weight:700;line-height:1.45;${i === 0 ? 'color:#fff' : 'color:' + (dark ? '#e0f2fe' : '#1e3a8a')}">${out}</div>
          </div>`).join("")}
        </div>
        <div style="margin-top:20px;display:grid;grid-template-columns:repeat(3,1fr);gap:20px">
          ${[["企业治理落制度", "岗位职责、审批矩阵与选商规则写入日常运营，不止落在一纸方案上"], ["平台资产落系统", "业务模板、计算规则与接口连接器沉淀为平台资产，可迁移可复用"], ["人的能力落岗位", "本地工程师经实训认证上岗，摆脱对个别外部专家的依赖"]].map(([t, d]) => `<div class="card ${dark ? 'card-deep' : 'card-glass'}" style="padding:16px 20px"><div style="font-size:16px;font-weight:800;color:${dark ? '#38bdf8' : '#1d4ed8'};margin-bottom:6px">${t}</div><div style="font-size:13.5px;line-height:1.5;${dark ? 'color:#cbd5e1' : 'color:#475569'}">${d}</div></div>`).join("")}
        </div>
      </div>`;
    }
  },

  /* ---------- 21 ---------- */
{
    title: "预期价值：可量化、可考核的政企双赢收益",
    render: function () {
      return `<div class="s-head"><div class="kicker">21 · 21 · 21 · 预期成效 EXPECTED VALUE</div><h2>让政府看得见产业治理成效，让企业算得过经济账</h2><p>以运营价值、战略价值与区域社会价值三维评估体系衡量每一笔数字化投入</p></div>
      <div class="s-body">
        <div class="grid g3" style="gap:20px;margin-bottom:20px;flex:1;min-height:0">
          ${[
            ["政府治理价值", "产业家底更透明 · 培育更精准", ["L0–L4 企业数字化等级全景可视，告别电话催表", "重点项目实施进度在线跟踪与里程碑预警", "重点产业链上下游图谱与薄弱环节一屏呈现"], "card-blue"],
            ["企业经营价值", "降本增效提质 · 数据资产自主", ["模块化按需部署避免一次性重投入与试错浪费", "排产准交率、批次追溯效率与设备 OEE 实质改善", "核心工艺与图纸数据本地化留存，商业机密不外泄"], "card-sky"],
            ["区域示范价值", "形成辽阳样板 · 沉淀本地数字人才", ["打造“高新区属地运营 + 人才共育”可复制模式", "依托 OPC 基地培育本地实施工程师与数据标注人才", "推动本地企业从单纯制造向数智服务型制造延伸"], "card-teal"]
          ].map(([t, sub, list, c]) => `<div class="card ${c} p-card" style="padding:26px 26px;display:flex;flex-direction:column">
            <div style="font-size:25px;font-weight:800">${t}</div>
            <div style="font-size:15px;font-weight:700;color:#e0f2fe;opacity:.92;margin:8px 0 20px">${sub}</div>
            <div style="display:flex;flex-direction:column;gap:14px;flex:1">${list.map(x => `<div style="flex:1;display:flex;align-items:center;font-size:16.5px;line-height:1.55;background:rgba(255,255,255,.14);padding:16px 16px;border-radius:6px">${x}</div>`).join('')}</div>
          </div>`).join('')}
        </div>
        <div class="base-bar" style="padding:14px 24px;font-size:16px"><span>评价原则：所有指标以系统真实运行日志与业务单据为依据，用数据说话，不做拍脑袋的数字承诺</span><span>真建 · 真用 · 真见效</span></div>
      </div>`;
    }
  },

  /* ---------- 22 ---------- */
{
    title: "安全与合规保障：做经得起检验的企业级工程",
    render: function () {
      const items = [
        ["01 · 数据安全与自主可控", ["核心工艺、客户与经营数据优先本地化部署", "细粒度角色权限管控与全量操作审计日志", "支持数据加密存储、定期备份与灾难恢复演练"], "card-blue"],
        ["02 · 数据安全与商业秘密保护", ["核心数据分级分类管理，企业间租户逻辑与物理隔离", "支持全本地化私有部署与离线运行，关键数据不外流", "细粒度角色权限 + 全量操作审计日志 + 定期数据备份"], "card-deep"],
        ["03 · 项目质量与交付可控", ["里程碑质量门逐阶段评审，不达标不进入下一阶段", "MVP 核心流程优先上线，预留充足并行试运行期", "完整归档需求、接口、测试与培训验收文档"], "card-sky"],
        ["04 · 持续运营与技术连续性", ["避免“重建设轻运维”：内置手机端易用交互降低使用门槛", "提供长期驻场回访与版本升级机制，保障系统持续活跃", "兼容信创与主流硬件，避免绑定单一闭源技术栈"], "card-teal"]
      ];
      return `<div class="s-head"><div class="kicker">22 · 22 · 22 · 风险合规 RISK & COMPLIANCE</div><h2>守住四条底线：做经得起安全检验和时间考验的工程</h2><p>政企数字化项目的生命力在于合规与长效运营，而非一次性交付</p></div>
      <div class="s-body">
        <div class="grid g2" style="gap:20px;flex:1">
          ${items.map(([t, list, c]) => `<div class="card ${c} p-card" style="display:flex;flex-direction:column;justify-content:center;padding:22px 26px">
            <div style="font-size:22px;font-weight:800;margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,.2)">${t}</div>
            ${list.map(x => `<div style="font-size:15.5px;line-height:1.5;margin-bottom:9px;display:flex;gap:8px"><span style="opacity:.8;font-weight:800">▸</span><span>${x}</span></div>`).join('')}
          </div>`).join('')}
        </div>
      </div>`;
    }
  },

  /* ---------- 23 ---------- */
{
    title: "下一步行动建议",
    render: function (skin) {
      const dark = skin === "dark";
      return `<div style="flex:1;display:flex;flex-direction:column;justify-content:center">
        <div style="font-size:15px;font-weight:700;letter-spacing:3px;color:${dark ? '#38bdf8' : '#1d4ed8'};margin-bottom:14px">NEXT STEPS · 下一步行动建议</div>
        <h1 style="font-size:64px;font-weight:900;letter-spacing:1px;margin-bottom:14px;color:${dark ? '#ffffff' : '#0f172a'}">抢抓窗口期 · 共筑辽阳智造新高地</h1>
        <p style="font-size:23px;color:${dark ? '#a5b4fc' : '#475569'};margin-bottom:44px">立足辽阳重点产业方向，以标杆场景为牵引分步推进，让数字化能力真正扎根生产一线</p>
        <div class="grid g3" style="gap:24px;margin-bottom:26px">
          ${[["本周即可启动", "首批企业摸底与选点", "在装备制造、铝精深加工及袜业集群中遴选首批 L0/L1 意向企业，开展免费数字化成熟度诊断"], ["现场联合评审", "平台真实联机演示验证", "邀请工信与园区业务骨干现场体验排产、追溯、数字孪生与 AI 智能体模块，按业务意见快速迭代"], ["机制快速落地", "组建属地联合推进小组", "明确园区对接机制与本地运营团队分工，按企业成熟度成熟一家、示范一家、带动一片"]].map(([tag, t, d], i) => `<div class="card ${i === 1 ? 'card-blue' : 'card-deep'} p-card" style="padding:32px 28px">
            <span class="tag-pill" style="font-size:13px">${tag}</span>
            <div style="font-size:23px;font-weight:800;margin:14px 0 10px">${t}</div>
            <div class="p-text" style="font-size:15px">${d}</div>
          </div>`).join('')}
        </div>
        <div style="display:flex;gap:16px;margin-bottom:38px">
          ${["90 天标杆场景上线目标", "本地化私有部署 · 数据不出域", "开放生态 · 信创国产化适配", "手机与电脑多端同源可用"].map(x => `<div class="p-matrix-box" style="flex:1;padding:13px;font-size:14.5px">${x}</div>`).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div style="font-size:28px;font-weight:800;color:${dark ? '#e2e8f0' : '#0f172a'};letter-spacing:2px">CHQ 工业数智云 · 感谢聆听</div>
          <a href="../index.html" target="_top" style="text-decoration:none;background:${dark ? '#2563eb' : '#1d4ed8'};color:#fff;padding:13px 28px;border-radius:8px;font-size:17px;font-weight:700;box-shadow:0 8px 24px rgba(37,99,235,.3)">进入真实平台在线体验 →</a>
        </div>
      </div>`;
    }
  }
];
