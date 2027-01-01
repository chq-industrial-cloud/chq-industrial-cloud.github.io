/* ==========================================================================
   统一企业对象模型与仿真主数据 (Enterprise Object Model)
   底座借鉴工业本体建模思想：企业-车间-产线-设备-工序-物料批次-工单-质检单统一对象关联
   界面仅呈现自然业务语言；业务数据为演示仿真数据。
   ========================================================================== */
(function () {
  const BOM = {
    'RV-110': {
      code: 'RV-110', name: 'RV-110 精密减速器总成', unit: '台', price: 8600, category: '精密传动部件',
      spec: '速比 1:121 / 额定扭矩 412 N·m / 背隙 ≤1 arcmin',
      children: [
        { code: 'M-40CR-30', name: '40Cr 合金结构钢锻坯 Φ120×85', spec: '炉批可控 / 硬度 HB220-250', qty: 3, unit: '件', proc: '数控车削 + 滚齿 + 渗碳热处理 + 精磨' },
        { code: 'M-20CRMNTI', name: '20CrMnTi 齿轮钢锻件', spec: '晶粒度 ≥6 级', qty: 2, unit: '件', proc: '精锻 + 正火 + 滚齿 + 渗碳淬火' },
        { code: 'B-6208-2Z', name: '精密角接触轴承组 P4 级', spec: '成对 DB 配置', qty: 2, unit: '套', proc: '恒温恒湿洁净装配' },
        { code: 'H-QT500', name: 'QT500-7 球墨铸铁壳体', spec: '铸造毛坯时效处理', qty: 1, unit: '件', proc: '五轴加工中心铣削轴承孔系' },
        { code: 'S-OIL-46', name: '长效抗磨润滑脂及密封包', spec: '氟橡胶骨架油封', qty: 1, unit: '套', proc: '定量注脂封口' }
      ]
    },
    'HY-45': {
      code: 'HY-45', name: 'HY-45 高压集成液压阀块', unit: '件', price: 3250, category: '液压控制元件',
      spec: '最高工作压力 35 MPa / 流道粗糙度 Ra0.8',
      children: [
        { code: 'M-AL7075', name: '7075-T6 航空级铝合金坯料', spec: '抗拉强度 ≥510 MPa / 炉批追溯', qty: 1, unit: '块', proc: '六面铣基准 + CNC 深孔钻削流道' },
        { code: 'P-DEEP', name: '深孔加工刀具包 φ6-φ14', spec: '枪钻/整体硬质合金', qty: 0.08, unit: '套', proc: 'CNC 柔性加工中心深孔镗铰' },
        { code: 'S-SEAL', name: '高压组合密封垫圈包', spec: '耐压 40MPa / 氟橡胶', qty: 1, unit: '包', proc: '装配封口' }
      ]
    },
    'AL-320': {
      code: 'AL-320', name: 'AL-320 新能源轻量化铝结构件', unit: '件', price: 1180, category: '铝精深加工结构件',
      spec: '6061-T651 / 尺寸公差 ±0.03mm / 阳极氧化哑光黑',
      children: [
        { code: 'M-AL6061', name: '6061-T651 预拉伸铝板', spec: '厚度 42mm / 去应力处理', qty: 1, unit: '张', proc: '龙门加工中心开粗 + 去应力时效 + 精铣' },
        { code: 'T-INS', name: '不锈钢镶嵌螺纹套 M8', spec: '钢丝螺套加强型', qty: 12, unit: '只', proc: '自动攻丝压装' }
      ]
    }
  };

  const machines = [
    { id: 'CNC-01', name: '立式加工中心', model: 'VMC-850', ws: '精密加工一车间', line: 'L1 精密铣削线', x: -18, z: -12, kind: 'vmc', baseCycle: 42, status: 'run', spindle: 7800, temp: 41.2, load: 74, hours: 4820, health: 96, planMaintain: 5000, oee: 86.4 },
    { id: 'CNC-02', name: '立式加工中心', model: 'VMC-1160', ws: '精密加工一车间', line: 'L1 精密铣削线', x: -18, z: -4, kind: 'vmc', baseCycle: 48, status: 'run', spindle: 6500, temp: 43.8, load: 81, hours: 3960, health: 93, planMaintain: 4500, oee: 88.1 },
    { id: 'CNC-03', name: '五轴联动加工中心', model: 'DMU-500', ws: '精密加工一车间', line: 'L1 精密铣削线', x: -18, z: 4, kind: 'five', baseCycle: 65, status: 'run', spindle: 12000, temp: 44.5, load: 88, hours: 3210, health: 89, planMaintain: 3600, oee: 84.7 },
    { id: 'CNC-04', name: '数控卧式车床', model: 'CK-6150', ws: '精密加工二车间', line: 'L2 车磨复合线', x: -4, z: -12, kind: 'lathe', baseCycle: 36, status: 'warn', spindle: 2100, temp: 68.4, load: 92, hours: 6840, health: 71, planMaintain: 6800, oee: 71.2 },
    { id: 'CNC-05', name: '数控精密车床', model: 'CK-6136', ws: '精密加工二车间', line: 'L2 车磨复合线', x: -4, z: -4, kind: 'lathe', baseCycle: 30, status: 'run', spindle: 1850, temp: 39.6, load: 65, hours: 2890, health: 98, planMaintain: 3500, oee: 89.5 },
    { id: 'CNC-06', name: '龙门加工中心', model: 'GMC-2018', ws: '精密加工二车间', line: 'L2 车磨复合线', x: -4, z: 4, kind: 'gantry', baseCycle: 78, status: 'run', spindle: 4200, temp: 42.1, load: 70, hours: 5120, health: 91, planMaintain: 5600, oee: 83.2 },
    { id: 'GRD-01', name: '数控精密平面磨床', model: 'M7132-CNC', ws: '精密加工二车间', line: 'L2 车磨复合线', x: -4, z: 12, kind: 'grind', baseCycle: 34, status: 'run', spindle: 1440, temp: 38.3, load: 62, hours: 2450, health: 95, planMaintain: 3200, oee: 85.0 },
    { id: 'GRD-02', name: '数控外圆磨床', model: 'M1432B', ws: '精密加工二车间', line: 'L2 车磨复合线', x: -4, z: 20, kind: 'grind', baseCycle: 40, status: 'down', spindle: 0, temp: 22.0, load: 0, hours: 7210, health: 42, planMaintain: 7000, oee: 48.6 },
    { id: 'INS-01', name: '三坐标测量机', model: 'CMM-7107', ws: '质量检测中心', line: 'L3 检测装配线', x: 12, z: -12, kind: 'cmm', baseCycle: 22, status: 'run', spindle: 0, temp: 20.1, load: 58, hours: 1980, health: 99, planMaintain: 2500, oee: 92.3, climate: '恒温 20.0±0.5℃' },
    { id: 'INS-02', name: '直读光谱分析仪', model: 'OES-800', ws: '质量检测中心', line: 'L3 检测装配线', x: 12, z: -4, kind: 'spec', baseCycle: 8, status: 'run', spindle: 0, temp: 23.4, load: 44, hours: 1540, health: 97, planMaintain: 2400, oee: 91.0 },
    { id: 'ASM-01', name: '精密装配工位 01', model: 'ASM-FLEX-A', ws: '装配测试车间', line: 'L3 检测装配线', x: 12, z: 4, kind: 'asm', baseCycle: 28, status: 'run', spindle: 0, temp: 24.8, load: 66, hours: 3120, health: 94, planMaintain: 4000, oee: 87.9 },
    { id: 'ASM-02', name: '精密装配工位 02', model: 'ASM-FLEX-A', ws: '装配测试车间', line: 'L3 检测装配线', x: 12, z: 12, kind: 'asm', baseCycle: 28, status: 'run', spindle: 0, temp: 25.1, load: 61, hours: 2980, health: 95, planMaintain: 4000, oee: 88.4 }
  ];

  // 工序能力映射（APS 排产按工艺路线选择具备能力的设备组）
  const opCapability = [
    { op: '车削加工', machines: ['CNC-04', 'CNC-05'], stdMin: 28 },
    { op: '铣削加工', machines: ['CNC-01', 'CNC-02', 'CNC-06'], stdMin: 38 },
    { op: '五轴精铣', machines: ['CNC-03'], stdMin: 52 },
    { op: '精密磨削', machines: ['GRD-01', 'GRD-02'], stdMin: 24 },
    { op: '三坐标检测', machines: ['INS-01'], stdMin: 16 },
    { op: '总成装配', machines: ['ASM-01', 'ASM-02'], stdMin: 26 }
  ];

  const productsRoute = {
    'RV-110': ['车削加工', '铣削加工', '五轴精铣', '精密磨削', '三坐标检测', '总成装配'],
    'HY-45': ['铣削加工', '五轴精铣', '精密磨削', '三坐标检测'],
    'AL-320': ['铣削加工', '精密磨削', '三坐标检测', '总成装配']
  };

  const orderSeed = [
    { id: 'SO-20261226-018', prod: 'RV-110', qty: 60, done: 42, customer: '东成机器人（演示化名）', industry: '机器人', dueDays: 3, prio: 3, state: 'run' },
    { id: 'SO-20261227-021', prod: 'HY-45', qty: 120, done: 120, customer: '中原液压科技（演示化名）', industry: '液压系统', dueDays: 1, prio: 2, state: 'qc' },
    { id: 'SO-20261228-024', prod: 'AL-320', qty: 300, done: 165, customer: '绿源新能源部件（演示化名）', industry: '新能源', dueDays: 5, prio: 2, state: 'run' },
    { id: 'SO-20261229-027', prod: 'RV-110', qty: 45, done: 12, customer: '精工数控机床（演示化名）', industry: '机床', dueDays: 7, prio: 2, state: 'run' },
    { id: 'SO-20261230-029', prod: 'HY-45', qty: 80, done: 0, customer: '北方工程机械（演示化名）', industry: '工程机械', dueDays: 6, prio: 1, state: 'plan' },
    { id: 'SO-20261230-031', prod: 'RV-110', qty: 90, done: 0, customer: '智控自动化股份（演示化名）', industry: '工业自动化', dueDays: 9, prio: 1, state: 'plan' },
    { id: 'SO-20261231-034', prod: 'AL-320', qty: 500, done: 0, customer: '辽北铝业深加工（演示化名）', industry: '铝深加工', dueDays: 4, prio: 3, state: 'plan' },
    { id: 'SO-20261231-036', prod: 'HY-45', qty: 60, done: 0, customer: '海工装备配套厂（演示化名）', industry: '海工装备', dueDays: 10, prio: 1, state: 'plan' },
    { id: 'SO-20260101-002', prod: 'RV-110', qty: 30, done: 0, customer: '精密减速传动科技（演示化名）', industry: '精密传动', dueDays: 2, prio: 3, state: 'plan' },
    { id: 'SO-20260101-005', prod: 'AL-320', qty: 260, done: 80, customer: '智联汽车电子（演示化名）', industry: '汽车零部件', dueDays: 8, prio: 2, state: 'run' },
    { id: 'SO-20251220-011', prod: 'RV-110', qty: 50, done: 50, customer: '机器人关节模组厂（演示化名）', industry: '机器人', dueDays: -1, prio: 2, state: 'done' },
    { id: 'SO-20251222-014', prod: 'HY-45', qty: 100, done: 100, customer: '重工液压泵阀厂（演示化名）', industry: '液压系统', dueDays: -2, prio: 2, state: 'done' }
  ];

  const stateLabel = { plan: '待排产', run: '生产中', qc: '质检中', done: '已交付', risk: '延期预警' };

  // 历史质量批次与原材料炉批谱系（真实关联，可正向/反向追溯）
  const traceLots = [
    { serial: 'RV110-261218-A018', orderId: 'SO-20251220-011', prod: 'RV-110', meltNo: 'LC-HT251209-07', steelGrade: '20CrMnTi', supplier: '本钢特殊钢事业部（演示化名）', machine: 'GRD-02', operator: '班组 B · 王*（工号 W0182）', qcTime: '2026-12-19 10:42', result: 'PASS', backlash: '0.82 arcmin', hard: '59.4 HRC', rough: 'Ra0.36', customer: '机器人关节模组厂' },
    { serial: 'RV110-261219-A033', orderId: 'SO-20251220-011', prod: 'RV-110', meltNo: 'LC-HT251209-07', steelGrade: '20CrMnTi', supplier: '本钢特殊钢事业部（演示化名）', machine: 'GRD-02', operator: '班组 B · 王*（工号 W0182）', qcTime: '2026-12-19 14:15', result: 'PASS', backlash: '0.91 arcmin', hard: '60.1 HRC', rough: 'Ra0.41', customer: '机器人关节模组厂' },
    { serial: 'HY45-261226-C012', orderId: 'SO-20261227-021', prod: 'HY-45', meltNo: 'AL-7075-251224-B3', steelGrade: '7075-T6', supplier: '辽阳高新铝材深加工基地（演示化名）', machine: 'CNC-02', operator: '班组 A · 赵*（工号 W0094）', qcTime: '2026-12-31 16:20', result: 'PASS', backlash: '—', hard: 'HB150', rough: 'Ra0.62', customer: '中原液压科技' },
    { serial: 'HY45-261226-C019', orderId: 'SO-20261227-021', prod: 'HY-45', meltNo: 'AL-7075-251224-B3', steelGrade: '7075-T6', supplier: '辽阳高新铝材深加工基地（演示化名）', machine: 'CNC-02', operator: '班组 A · 赵*（工号 W0094）', qcTime: '2026-12-31 16:48', result: 'NG', ngReason: '深孔流道孔径 φ12.08mm 超上差（上限 φ12.03）', backlogState: '待评审', backlash: '—', hard: 'HB149', rough: 'Ra1.85', customer: '中原液压科技' },
    { serial: 'RV110-261227-A105', orderId: 'SO-20261226-018', prod: 'RV-110', meltNo: 'LC-HT251223-12', steelGrade: '40Cr', supplier: '本钢特殊钢事业部（演示化名）', machine: 'CNC-05', operator: '班组 C · 刘*（工号 W0207）', qcTime: '2027-01-01 09:35', result: 'PASS', backlash: '0.76 arcmin', hard: '60.5 HRC', rough: 'Ra0.32', customer: '东成机器人' },
    { serial: 'AL320-261228-D044', orderId: 'SO-20261228-024', prod: 'AL-320', meltNo: 'AL-6061-251227-F9', steelGrade: '6061-T651', supplier: '本地铝精深加工配套库（演示化名）', machine: 'CNC-06', operator: '班组 A · 孙*（工号 W0118）', qcTime: '2027-01-01 11:10', result: 'PASS', backlash: '—', hard: 'HB95', rough: 'Ra0.74', customer: '绿源新能源部件' }
  ];

  // 库存与出入库台账（随报工、入库操作动态变化）
  const stock = [
    { code: 'M-AL6061', name: '6061-T651 预拉伸铝板', wh: 'A1 原材料库', batch: 'AL-6061-251227-F9', qty: 84, safe: 40, unit: '张' },
    { code: 'M-AL7075', name: '7075-T6 航空级铝合金坯料', wh: 'A1 原材料库', batch: 'AL-7075-251224-B3', qty: 46, safe: 35, unit: '块' },
    { code: 'M-20CRMNTI', name: '20CrMnTi 齿轮钢锻件', wh: 'A2 锻件库', batch: 'LC-HT251209-07', qty: 128, safe: 60, unit: '件' },
    { code: 'M-40CR-30', name: '40Cr 合金结构钢锻坯', wh: 'A2 锻件库', batch: 'LC-HT251223-12', qty: 210, safe: 80, unit: '件' },
    { code: 'B-6208-2Z', name: '精密角接触轴承组 P4 级', wh: 'B1 标准件恒温库', batch: 'BRG-251220-03', qty: 22, safe: 40, unit: '套' },
    { code: 'RV-110', name: 'RV-110 精密减速器总成', wh: 'C1 成品库', batch: 'FP-RV110-2612', qty: 58, safe: 20, unit: '台' },
    { code: 'HY-45', name: 'HY-45 高压集成液压阀块', wh: 'C1 成品库', batch: 'FP-HY45-2612', qty: 95, safe: 30, unit: '件' },
    { code: 'AL-320', name: 'AL-320 新能源轻量化铝结构件', wh: 'C1 成品库', batch: 'FP-AL320-2612', qty: 142, safe: 50, unit: '件' }
  ];

  // 设备点巡检与维保工单
  const maintOrders = [
    { id: 'WO-M-20261230-04', machineId: 'CNC-04', type: '预防性保养', level: 'warn', issue: '主轴轴承温度 68.4℃（阈值 62℃），振动速度有效值 4.8mm/s 偏高', assignee: '设备工程师 · 陈*（E014）', status: '处理中', due: '2027-01-01 18:00', source: 'APM 健康度模型自动触发' },
    { id: 'WO-M-20261230-02', machineId: 'GRD-02', type: '故障维修', level: 'danger', issue: '砂轮主轴异响停机，振动传感器突波峰值 12.6mm/s，触发安灯停机保护', assignee: '设备工程师 · 周*（E007）', status: '处理中', due: '2027-01-01 14:00', source: 'IoT 安灯自动派单' }
  ];

  // 园区级产业样本（基于辽阳公开产业方向的企业画像演示，不含真实未公开企业信息）
  const parkEnterprises = [
    { id: 'LY-001', name: '芳烃精细化工示范企业 A（画像演示）', chain: '芳烯烃精细化工', indSeq: 1, level: 'L1', target: 'L2', revenue: 12.6, status: '已诊断待签约', digitalModules: ['进销存', '安全巡检'], localDeploy: true, intent: '高' },
    { id: 'LY-002', name: '铝精深加工骨干企业 B（画像演示）', chain: '金属材料精深加工', indSeq: 13, level: 'L1', target: 'L2', revenue: 8.4, status: '方案比选中', digitalModules: ['MES 生产执行', '质量追溯', '设备管理'], localDeploy: false, intent: '高' },
    { id: 'LY-003', name: '高端轴承与精密部件企业 C（画像演示）', chain: '智能装备及汽车零部件', indSeq: 12, level: 'L1', target: 'L2', revenue: 4.2, status: '已签意向书', digitalModules: ['APS 排产', 'MES', '三坐标质检对接'], localDeploy: true, intent: '高' },
    { id: 'LY-004', name: '小北河织袜产业集群企业 D（画像演示）', chain: '小北河袜业集群', indSeq: 11, level: 'L0', target: 'L2', revenue: 0.6, status: '诊断动员中', digitalModules: ['云工单 MES', '订单协同'], localDeploy: false, intent: '中高' },
    { id: 'LY-005', name: '橡塑密封制品规上企业 E（画像演示）', chain: '橡塑及轻量化材料', indSeq: 5, level: 'L1', target: 'L2', revenue: 2.8, status: '方案比选中', digitalModules: ['进销存', '质检管理', '设备点检'], localDeploy: false, intent: '中' },
    { id: 'LY-006', name: '特种阀门装备制造企業 F（画像演示）', chain: '智能装备及汽车零部件', indSeq: 12, level: 'L2', target: '先进级智能工厂', revenue: 6.9, status: '标杆培育中', digitalModules: ['PLM-MES 集成', '数字孪生车间', '预测性维护'], localDeploy: true, intent: '标杆' },
    { id: 'LY-007', name: '农产品精深加工规上企业 G（画像演示）', chain: '农产品加工', indSeq: 7, level: 'L1', target: 'L2', revenue: 3.5, status: '待诊断复核', digitalModules: ['批次追溯', 'WMS 仓储'], localDeploy: false, intent: '中' },
    { id: 'LY-008', name: '菱镁及新型建材制品企业 H（画像演示）', chain: '菱镁与绿色建材', indSeq: 4, level: 'L1', target: 'L2', revenue: 5.1, status: '已诊断待签约', digitalModules: ['能耗管理', '设备运维'], localDeploy: true, intent: '中' },
    { id: 'LY-009', name: '光电电子器件配套企业 I（画像演示）', chain: '电子信息制造', indSeq: 6, level: 'L1', target: 'L2', revenue: 3.1, status: '方案比选中', digitalModules: ['SMT 工序追溯', '质量 SPC'], localDeploy: true, intent: '高' },
    { id: 'LY-010', name: '原料药中间体生产企业 J（画像演示）', chain: '生物医药及化工新材料', indSeq: 10, level: 'L1', target: 'L2', revenue: 4.8, status: '合规评估中', digitalModules: ['GMP 批记录', '设备验证台账'], localDeploy: true, intent: '高' }
  ];

  // 工业 AI 用例墙（借鉴专业 AI 用例墙的矩阵编排思想，结合本地产业场景原创设计）
  const aiUseCases = [
    { code: 'AI-RD-01', domain: '研发设计', type: '生成', title: '图纸工艺特征自动解析与 BOM 草拟', desc: '识别二维图纸尺寸与公差要求，自动推荐加工工艺路线与标准工时', benefit: '工艺编制周期缩短 50%+', demoType: 'route' },
    { code: 'AI-RD-02', domain: '研发设计', type: '预测', title: '新材料切削参数智能寻优', desc: '基于材料牌号、刀具磨损与历史表面粗糙度数据推荐转速进给组合', benefit: '试切废品率降低 35%', demoType: 'param' },
    { code: 'AI-PR-01', domain: '生产制造', type: '优化', title: '多约束 APS 智能排产优化', desc: '综合订单交期、设备产能、换型成本与在制品库存，分钟级生成最优排产甘特图', benefit: '订单准交率提升 18%', demoType: 'aps' },
    { code: 'AI-PR-02', domain: '生产制造', type: '感知', title: '生产瓶颈工位自动诊断', desc: '实时对比各工序节拍与在制品积压队列长度，定位制约整线产出的瓶颈机台', benefit: '在制品库存降低 22%', demoType: 'bottleneck' },
    { code: 'AI-PR-03', domain: '生产制造', type: '干预', title: '排产方案平行世界仿真预演', desc: '干预增加设备或切换排产规则，平行时钟同步推演不同方案的未来产出表现', benefit: '扩产决策有数据支撑', demoType: 'twinSim' },
    { code: 'AI-QC-01', domain: '质量管控', type: '感知', title: '机器视觉表面缺陷在线检测', desc: '边缘视觉识别壳体铸造砂眼、划伤与加工刀痕，实时联动剔除工位', benefit: '漏检率降至 0.2% 以下', demoType: 'vision' },
    { code: 'AI-QC-02', domain: '质量管控', type: '预测', title: 'SPC 过程能力劣化提前预警', desc: '对三坐标关键尺寸做 Cpk 趋势与 Western Electric 判异准则实时分析', benefit: '批量质量事故减少 60%', demoType: 'spc' },
    { code: 'AI-QC-03', domain: '质量管控', type: '关联', title: '批次谱系正反秒级追溯与根因定位', desc: '从客户投诉序列号反查炉批、机台、工艺参数与当班操作人，圈定风险同批产品', benefit: '客诉追溯从 2 天缩至 10 秒', demoType: 'trace' },
    { code: 'AI-EQ-01', domain: '设备运维', type: '预测', title: '主轴健康度评估与剩余寿命预测', desc: '融合振动频谱、温度与电流负载多源信号，计算健康分并预测维护窗口', benefit: '非计划停机减少 45%', demoType: 'apm' },
    { code: 'AI-EQ-02', domain: '设备运维', type: '生成', title: '自然语言生成预防性维保工单', desc: '根据设备劣化特征自动编写标准维保作业步骤与备件领用清单并派发工程师', benefit: '维保响应时长缩短 55%', demoType: 'maint' },
    { code: 'AI-SC-01', domain: '供应链仓储', type: '预测', title: '原材料安全库存动态预测', desc: '结合滚动销售订单与生产排程预测未来 14 天物料缺口，提前给出采购建议', benefit: '缺料停工减少 70%', demoType: 'stock' },
    { code: 'AI-SC-02', domain: '供应链仓储', type: '优化', title: '产业链上下游供需智能撮合', desc: '匹配本地铝精深加工企业产能与装备制造配套采购需求，缩短物流半径', benefit: '本地配套率稳步提升', demoType: 'match' },
    { code: 'AI-SF-01', domain: '安全与环保', type: '感知', title: '化工园区特殊作业智能巡检预警', desc: '识别动火、受限空间作业未佩戴防护装备、可燃气体浓度异常等风险', benefit: '隐患闭环率 100%', demoType: 'safety' },
    { code: 'AI-SF-02', domain: '安全与环保', type: '优化', title: '重点用能设备峰谷能耗优化', desc: '识别空载高耗能时段，结合分时电价优化高能耗工序排产时段', benefit: '单件综合能耗下降 8-12%', demoType: 'energy' },
    { code: 'AI-GV-01', domain: '产业治理与政策', type: '生成', title: '智改数转政策智能匹配与补贴测算', desc: '输入企业规模、诊断等级与数字化需求，自动匹配政策工具并测算减负金额', benefit: '企业政策知晓与申报效率倍增', demoType: 'policy' },
    { code: 'AI-GV-02', domain: '产业治理与政策', type: '生成', title: '园区产业链强链补链图谱分析', desc: '自动识别本地产业链薄弱环节，推荐招商方向与入围服务商本地补位建议', benefit: '辅助产业精准招商决策', demoType: 'chain' }
  ];

  window.MODEL = {
    products: BOM,
    machines,
    opCapability,
    productsRoute,
    orderSeed,
    stateLabel,
    traceLots,
    stock,
    maintOrders,
    parkEnterprises,
    aiUseCases,
    demoNotice: '本系统政策文件、入围服务商名单与产业公开指标均引自官方公开信息；企业名称、订单、设备与质量明细为平台可交互仿真演示数据，用于真实呈现产品业务闭环。'
  };
})();
