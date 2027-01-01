/* CHQ 工业数智云 · 知识产权、版权与使用协议模块（CHQ国际 · 陈宏强 权属保护，全渠道一致） */
(function () {
  const LS_KEY = 'chq_ic_legal_accepted_v1';

  const STYLE = `
    #chqLegalMask { position:fixed; inset:0; background:rgba(15,23,42,.62); backdrop-filter:blur(3px); z-index:300; display:none; align-items:center; justify-content:center; padding:18px; }
    #chqLegalMask.open { display:flex; }
    #chqLegalBox { width:min(860px, 95vw); max-height:86dvh; background:#ffffff; color:#1e293b; border-radius:16px; box-shadow:0 24px 70px rgba(15,23,42,.4); display:flex; flex-direction:column; overflow:hidden; border:2px solid #eab308; font-family:"Microsoft YaHei","PingFang SC",system-ui,sans-serif; }
    .cl-head { padding:16px 22px; background:#0f172a; color:#f8fafc; display:flex; justify-content:space-between; align-items:center; gap:12px; flex-shrink:0; }
    .cl-title { font-size:17px; font-weight:800; color:#ffffff; }
    .cl-close { background:#1e293b; color:#f8fafc; border:1px solid #475569; border-radius:8px; padding:5px 12px; font-size:13px; font-weight:700; cursor:pointer; }
    .cl-body { padding:18px 24px; overflow-y:auto; line-height:1.85; font-size:13.8px; color:#1e293b; background:#f8fafc; }
    .cl-body ol { margin:0; padding-left:22px; display:grid; gap:10px; }
    .cl-body li { color:#1e293b; }
    .cl-body b { color:#0f172a; }
    .cl-banner-gold { padding:13px 16px; border-radius:10px; background:#fef9c3; border:1px solid #eab308; margin-bottom:14px; color:#422006; font-size:13.5px; }
    .cl-banner-blue { padding:13px 16px; border-radius:10px; background:#e0f2fe; border:1px solid #38bdf8; margin-bottom:14px; color:#0c4a6e; font-size:13.5px; }
    .cl-tabs { display:flex; gap:8px; flex-wrap:wrap; padding:10px 22px; background:#ffffff; border-bottom:1px solid #e2e8f0; flex-shrink:0; }
    .cl-tab { background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; border-radius:8px; padding:6px 12px; font-size:12.5px; font-weight:700; cursor:pointer; }
    .cl-tab.active { background:#1d4ed8; color:#ffffff; border-color:#1d4ed8; }
    .cl-foot { padding:14px 22px; background:#ffffff; border-top:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; flex-shrink:0; }
    .cl-foot-note { font-size:12.5px; color:#475569; line-height:1.5; }
    .cl-btn { background:linear-gradient(135deg,#eab308,#ca8a04); color:#111827; border:none; border-radius:10px; padding:11px 26px; font-size:15px; font-weight:800; cursor:pointer; box-shadow:0 4px 14px rgba(202,138,4,.3); }
    @media (max-width: 640px) {
      #chqLegalMask { padding:10px; }
      #chqLegalBox { width:96vw; max-height:88dvh; border-radius:13px; }
      .cl-title { font-size:15px; }
      .cl-body { padding:13px 15px; font-size:13px; }
      .cl-foot { padding:11px 14px; justify-content:center; text-align:center; }
      .cl-btn { width:100%; padding:12px; }
    }
  `;

  const IP_HTML = `
    <div class="cl-banner-gold">
      <b style="font-size:15px;color:#854d0e">知识产权、版权与专利保护声明</b><br>
      品牌主体：CHQ国际（CHQ International） ｜ 创始人与著作权人：陈宏强（CHENHONGQIANG · Richard Chen）<br>
      产品名称：CHQ 工业数智云（CHQ Industrial Cloud）
    </div>
    <ol>
      <li><b>著作权归属：</b>本平台「CHQ 工业数智云」（含软件系统、工程架构、生产排产与工艺质量数据模型、三维数字孪生模型与推演设计、工业智能体交互逻辑、产业分级培育体系、演示文稿、界面视觉、图标、文档，以及「CHQ国际」「CHQ」「CHQ 工业数智云」等品牌标识）的全部著作权及相关知识产权，均归 <b>陈宏强（CHENHONGQIANG）及 CHQ国际</b> 所有。Copyright © 2027 保留所有权利（All Rights Reserved）。</li>
      <li><b>专利与专有技术保护：</b>平台涉及的多约束智能排产与紧急插单扰动重排方法、数字孪生平行世界反事实干预推演协同方法、产业链企业画像与 L0–L4 成熟度分级培育模型、工业机理与数据融合分析架构等核心技术方案，相关专利与软件著作权均由权利人<b>持有</b>，并受《中华人民共和国著作权法》《中华人民共和国专利法》《中华人民共和国反不正当竞争法》等法律保护。未经许可实施、仿制或使用上述受保护技术方案，权利人有权依法追究侵权责任。</li>
      <li><b>公开代码托管特别约定（源码可见不等于开源授权）：</b>本演示平台托管于公开代码仓库并启用在线静态页面服务（GitHub Pages）。<b>本仓库源码公开可见仅用于官方在线演示托管之目的，不构成任何开源许可；本仓库不采用 MIT、Apache 等开源许可证。</b>任何单位或个人未经授权对源码进行下载后二次分发、Fork 复用、复制镜像、二次托管、改写商用、去除版权标识或用于训练第三方模型，均属侵权。</li>
      <li><b>授权范围与禁止行为：</b>浏览者获得的仅为通过官方链接在线浏览本平台及在获批商务交流演示范围内体验的有限权限。未经权利人陈宏强（CHENHONGQIANG）书面许可，任何单位或个人不得复制、修改、反编译、逆向工程、抓取或传播源代码与页面数据、仿制界面、删除或篡改版权标识，亦不得将本平台全部或部分用于商业转售、对外投标交付或 SaaS 运营。</li>
      <li><b>商业秘密保护：</b>平台的排产约束参数、业务算法逻辑、提示词模板、智能体系统指令及未公开技术方案均属商业秘密，受《反不正当竞争法》保护。任何演示交流中的接触方均负有合理保密义务，不得向本平台竞争方泄露未公开原型方案与产品细节。</li>
      <li><b>基础组件说明：</b>平台运行所依赖的通用基础软件组件遵循其各自适用的许可协议；平台在其之上形成的原创架构集成、业务逻辑、三维模型设计、界面设计与应用方案均独立受本声明保护。</li>
      <li><b>阅读确认与使用即视为同意：</b>任何个人或单位访问、浏览或以任何方式使用本平台（含公开在线站点、离线演示文件及新窗口独立页面），<b>即视为已充分阅读、理解并同意接受本声明及平台各项规则的约束</b>。平台已通过首次访问确认弹窗、页面显著版权链接、仓库根目录许可声明及使用前提示等方式履行提示说明义务，使用者不得以「未点开阅读」「未主动勾选」「离线文件或链接系他人转发」为由主张免责或否认本声明效力。</li>
      <li><b>违规责任与损害赔偿：</b>因使用者未经授权的复制、传播、Fork 复用、逆向工程、超范围商用、泄密或任何违反本声明的行为，导致陈宏强（CHENHONGQIANG）或 CHQ国际 遭受第三方索赔、行政调查、数据泄露、商誉受损或其他经济损失的，<b>违规使用者应承担全部赔偿责任</b>（包括但不限于直接经济损失、向第三方支付的费用、行政罚款，以及权利人为维权支出的律师费、公证费、保全费、差旅费和诉讼费），并使权利人免受损害。因本声明产生的争议适用中华人民共和国法律，双方同意由<b>权利人所在地有管辖权的人民法院</b>管辖裁决。</li>
    </ol>
    <div style="margin-top:14px;font-size:12.5px;color:#475569">品牌标识：CHQ · CHQ国际 · CHENHONGQIANG · Richard Chen ｜ Copyright © 2027 保留所有权利</div>`;

  const TERMS_HTML = `
    <div class="cl-banner-blue">
      <b style="font-size:15px;color:#075985">平台使用与商务演示协议</b><br>
      适用范围：通过官方 GitHub Pages 在线地址、授权分发的离线演示文件或经许可嵌入入口访问「CHQ 工业数智云」的所有用户。
    </div>
    <ol>
      <li><b>合法使用义务：</b>用户应依法合规使用本平台，不得利用本平台从事违反国家法律法规、扰乱平台正常服务或侵犯他人权益的活动；不得对本平台实施恶意并发请求、拒绝服务攻击、渗透扫描、注入攻击或绕过前端逻辑批量抓取页面与数据。</li>
      <li><b>演示版本与功能边界：</b>本平台在线公开版为产品能力与解决方案演示环境，部分功能以产品能力展示和交互流程说明呈现；正式商用部署版本的功能范围、接口对接、私有化/一体机交付与运维服务以双方另行签署的正式合同与技术协议为准。</li>
      <li><b>链接与离线文件管理：</b>官方离线演示文件（HTML）与在线链接在授权范围内可供内部学习、产业调研与商务评审使用。接收方如需向第三方转发或公开展示，应完整保留页面版权声明、确认弹窗与许可标识，不得掐头去尾、裁剪署名后传播。</li>
      <li><b>第三方页面与外链：</b>本平台的白皮书说明、外部政策公开链接仅为方便读者了解国家公开产业方向而提供参考，第三方网站的内容与政策解释权归其原发布机构所有。</li>
      <li><b>协议修订与生效：</b>权利人可根据产品版本迭代更新本协议，更新后通过本页面显著入口公布即生效。您点击「我已阅读并同意」或继续使用本平台，即视为接受当前有效版本的全部条款。</li>
      <li><b>争议解决：</b>本协议适用中华人民共和国法律。因使用本平台产生或与之相关的任何争议，双方同意由<b>权利人所在地有管辖权的人民法院</b>管辖裁决。</li>
    </ol>`;

  const AI_DATA_HTML = `
    <div class="cl-banner-blue">
      <b style="font-size:15px;color:#075985">仿真演示数据、政策引用与 AI 输出说明</b><br>
      为便于政府领导、产业园区与企业代表客观理解系统能力，特作如下透明说明。
    </div>
    <ol>
      <li><b>仿真数据声明：</b>本平台界面中出现的所有企业名称（如带「画像演示」或「仿真」字样的企业）、订单编号、客户名称、产值规模、机台运行参数、OEE 指标、产品不良率、APS 排产甘特结果、追溯炉批号及维保工单等，<b>均为用于演示系统功能与交互逻辑的可交互仿真数据</b>，不对应任何特定真实企业的商业机密，亦不作为政府官方统计数据引用。</li>
      <li><b>政策方向参考非承诺：</b>平台中引用的国家产业数字化、智能制造、数字中国与新型工业化方向均源自国家公开发布的政策文件与标准体系。演示内容仅为技术与产业方向结合的能力展示，<b>不构成任何政府部门的官方政策解读、财政补贴承诺、项目申报保证或入围资质承诺</b>。</li>
      <li><b>AI 智能体输出非官方承诺：</b>平台内「AI 问数」与智能体演示输出的分析结论、风险排序、原因归因与处置建议，均由算法模型基于当前仿真或业务数据实时生成，仅供业务辅助参考，可能存在偏差。<b>未经人工专业核验，不得直接作为安全生产指令、合同正式条款、最终报价或对政府及客户的正式结论交付</b>。相关输出不代表陈宏强（CHENHONGQIANG）或 CHQ国际 的官方质量背书。</li>
      <li><b>工业安全铁律：</b>涉及化工、装备制造等工业生产安全场景时，数字孪生推演结果与 AI 建议仅作为决策辅助工具，绝不能替代现场安全联锁保护系统、操作规程与持证专业人员的专业判断。</li>
      <li><b>责任限制：</b>在适用法律允许的最大范围内，权利人对使用者将演示仿真数据或未经人工核验的 AI 输出直接用于实际生产、投资或行政决策所导致的后果不承担赔偿责任。</li>
    </ol>`;

  function ensureDom() {
    if (!document.getElementById('chqLegalStyle')) {
      const st = document.createElement('style');
      st.id = 'chqLegalStyle';
      st.textContent = STYLE;
      document.head.appendChild(st);
    }
    let mask = document.getElementById('chqLegalMask');
    if (!mask) {
      mask = document.createElement('div');
      mask.id = 'chqLegalMask';
      mask.innerHTML = `
        <div id="chqLegalBox" role="dialog" aria-modal="true" aria-label="版权与使用协议">
          <div class="cl-head">
            <div class="cl-title" id="clTitle">CHQ国际 · 知识产权与使用协议</div>
            <button class="cl-close" id="clCloseBtn" onclick="window.LEGAL.close()">关闭</button>
          </div>
          <div class="cl-tabs" id="clTabs">
            <button class="cl-tab" data-k="ip" onclick="window.LEGAL.show('ip')">知识产权与专利声明</button>
            <button class="cl-tab" data-k="terms" onclick="window.LEGAL.show('terms')">平台使用协议</button>
            <button class="cl-tab" data-k="ai" onclick="window.LEGAL.show('ai')">仿真数据与 AI 说明</button>
          </div>
          <div class="cl-body" id="clBody"></div>
          <div class="cl-foot">
            <div class="cl-foot-note">© 2027 CHQ国际 · 陈宏强（CHENHONGQIANG）版权所有 · All Rights Reserved</div>
            <button class="cl-btn" id="clAgreeBtn" onclick="window.LEGAL.accept()">我已阅读并同意</button>
          </div>
        </div>`;
      mask.addEventListener('click', function (e) { if (e.target === mask) window.LEGAL.close(); });
      document.body.appendChild(mask);
    }
    return mask;
  }

  let curKind = 'ip';
  const TITLES = {
    ip: 'CHQ国际 · 知识产权、版权与专利保护声明',
    terms: 'CHQ国际 · 平台使用与商务演示协议',
    ai: 'CHQ国际 · 仿真演示数据、政策引用与 AI 输出说明'
  };

  window.LEGAL = {
    show(kind) {
      curKind = kind || 'ip';
      const mask = ensureDom();
      document.getElementById('clTitle').textContent = TITLES[curKind] || TITLES.ip;
      document.getElementById('clBody').innerHTML = curKind === 'terms' ? TERMS_HTML : (curKind === 'ai' ? AI_DATA_HTML : IP_HTML);
      document.getElementById('clBody').scrollTop = 0;
      Array.from(mask.querySelectorAll('.cl-tab')).forEach(b => b.classList.toggle('active', b.getAttribute('data-k') === curKind));
      document.getElementById('clCloseBtn').style.display = '';
      document.getElementById('clAgreeBtn').textContent = localStorage.getItem(LS_KEY) ? '我已阅读并同意' : '我已阅读并同意';
      mask.classList.add('open');
    },
    showGate() {
      this.show('ip');
      document.getElementById('clCloseBtn').style.display = 'none'; // 首次必须点击同意，体现提示义务
    },
    close() {
      const m = document.getElementById('chqLegalMask');
      if (m) m.classList.remove('open');
    },
    accept() {
      try { localStorage.setItem(LS_KEY, '1'); } catch (e) {}
      this.close();
    },
    injectFooterLinks() {
      document.querySelectorAll('.app-footer, footer').forEach(f => {
        if (f.getAttribute('data-legal-bound') === '1') return;
        f.setAttribute('data-legal-bound', '1');
      });
    }
  };
})();
