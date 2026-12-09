/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 대장": "01 — Register",
"02 — 판정": "02 — Verdict",
"03 — 시스템": "03 — Systems",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 기준": "06 — Rules",
"11개 시스템 · 지적 55건": "11 systems · 55 findings",
"AI 영향평가 대장을 그대로 넣으세요": "Paste the AI impact assessment register as it is",
"AI 영향평가 점수": "AI impact assessment score",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"Impactline 홈": "Impactline home",
"MIT 라이선스": "MIT License",
"Markdown 저장": "Save Markdown",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Changgi Song · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"「인공지능 발전과 신뢰 기반 조성 등에 관한 기본법」 제2조 제4호는 고영향 인공지능을 에너지 공급, 먹는물 생산, 보건의료, 의료기기, 원자력시설, 생체인식 수사, 채용·대출 심사, 교통 운영, 국가기관등의 공공서비스 의사결정, 학생 평가 등에서 사람의 생명·신체·기본권에 중대한 영향을 미치는 시스템으로 정의합니다. 제33조는 사업자가 고영향 해당 여부를 사전에 검토하도록 합니다. 그래서 이 도구는 고영향 영역에 있으면서 ‘아니오’로 적힌 시스템을 높은 지적으로 봅니다 — 아니라고 적었다고 면제되지 않습니다.": "Article 2(4) of the AI Development and Trust Framework Act defines high-impact AI as a system used in energy supply, drinking-water production, health care, medical devices, nuclear facilities, biometric criminal investigation, hiring and credit assessment, transport operation, public-service decisions by state institutions, or student assessment, where it materially affects life, safety or fundamental rights. Article 33 requires the provider to review whether it is high-impact beforehand. This tool therefore treats a system in a high-impact field marked no as a high finding — writing no does not exempt it.",
"감독": "Oversight",
"감독과 문서가 없으면 평가는 종이뿐": "Without oversight and records an assessment is paper",
"고영향": "High impact",
"고영향 AI 대장을 고영향 판단·영향평가·영향 대상·기본권과 범위·지표와 사용행태·위험 조치·인간 감독·문서와 공개의 여덟 신호로 판정하고, 평가 밖에 있는 시스템을 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a high-impact AI register on eight signals — classification, assessment, affected people, rights and scope, metrics and usage, mitigation, human oversight, and records with disclosure — and points out the system outside the assessment, by row. The register is neither stored nor sent anywhere.",
"고영향 AI 대장을 그대로 넣으면 시스템마다 여덟 신호 — 고영향 판단, 영향평가, 영향 대상, 기본권과 범위, 지표와 사용행태, 위험 조치, 인간 감독, 문서와 공개 — 를 견주어 평가 없이 배포된 시스템, 취약계층을 세지 않은 평가, 감독자 없는 결정, 문서로 남지 않은 조치를 행 번호로 짚습니다. 고영향인지는 활용 영역이 정하고, 영향평가는 대상과 기본권을 먼저 적어야 나머지가 성립합니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste a high-impact AI register as it is: for each system eight signals — classification, assessment, affected people, rights and scope, metrics and usage, mitigation, human oversight, and records with disclosure — are compared, and systems shipped without an assessment, assessments that never counted vulnerable groups, decisions without an overseer and measures that never became a document are pointed out by row. The field decides whether AI is high-impact, and an assessment stands only once the affected people and rights are written first. The register is neither stored nor sent.",
"고영향 AI 영향평가 대장": "High-impact AI impact assessment register",
"고영향 AI 영향평가 판정": "High-impact AI assessment check",
"고영향 아님": "marked not high-impact",
"고영향 영역": "high-impact fields",
"고영향인지 먼저 정한다": "Decide high impact first",
"기본권·범위": "Rights and scope",
"기준": "Rules",
"낮음": "Low",
"내 대장 넣기": "Try my own register",
"높은 지적": "high findings",
"높음": "High",
"대장": "Register",
"대장 넣기로 바로 가기": "Skip to the register",
"대장 열": "register columns",
"대장 파일 고르기": "Choose a register file",
"막대 하나가 시스템 한 건이고, 길이는 그 시스템이 영향을 미치는 인원입니다(로그 눈금). 지적이 많은 시스템일수록 위에 섭니다. 표는 시스템마다 영역·고영향·평가·감독과 그 행의 판정을 보여 줍니다 — ‘고침’이 붙은 시스템은 지금 설명할 수 없는 결정을 하고 있다는 뜻입니다.": "Each bar is one system and its length is the number of people it affects (log scale). A system with more findings rises higher. The table shows, for every system, its field, high-impact status, assessment and oversight with that row's verdict — “fix” means the system is making a decision it cannot explain.",
"만든 사람": "Made by",
"머리글 예 — 시스템, 영역, 고영향, 평가, 대상, 취약계층, 기본권, 영향범위, 지표, 사용행태, 조치, 감독, 공개, 문서, 점검일, 사용인원. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다. 고영향은 예·아니오·미판단, 평가는 실시·일부·미실시, 대상·기본권은 식별·일부·미식별, 조치는 완비·일부·없음, 감독은 지정·기록·지정·미지정 가운데 하나로 적으면 됩니다.": "Header example — system, field, high impact, assessment, targets, vulnerable, rights, scope, metrics, usage, mitigation, oversight, disclosure, documentation, checked, users. Column names may differ slightly; absent columns are skipped. Write high impact as yes, no or undecided; assessment as done, partial or none; targets and rights as identified, partial or none; mitigation as complete, partial or none; oversight as named and recorded, named or none.",
"머리글 한 줄과 시스템 한 건마다 한 줄이면 됩니다. 쉼표·탭·엑셀에서 복사한 표를 모두 받습니다. 모델 파일이나 학습데이터, 개인정보는 넣을 필요가 없고, 넣지 않는 것이 맞습니다 — 이 도구는 평가와 관리의 상태만 봅니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per system is enough. Commas, tabs and a table copied from a spreadsheet all work. Model files, training data and personal data need not be entered, and should not be — this tool sees only how assessment and oversight are managed. The register is read in the browser only.",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문서": "Document",
"문서 없음": "no document",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(시스템 수, 고영향 영역 시스템 수, 적용한 기준과 그 근거)을 함께 적습니다. 이 보고서는 대장을 대신 고치지 않고, AI 도입 심의·감사·정보화 사업 평가에 올릴 근거만 남깁니다.": "Every sentence carries the conditions behind its number — how many systems, how many in high-impact fields, which rules and on what basis. This report does not fix the register; it leaves only the grounds for an AI adoption review, an audit or an IT project appraisal.",
"미실시": "not assessed",
"민원 답변 챗봇": "Civil complaint chatbot",
"바닥글 링크": "Footer links",
"바로 판정하기": "Judge the sample",
"발견한 것": "What was found",
"버전": "version",
"법 제34조는 고영향 인공지능 사업자에게 위험관리방안, 결과와 기준·학습데이터 개요의 설명방안, 이용자 보호방안, 사람의 관리·감독, 조치 내용을 확인할 수 있는 문서의 작성·보관을 요구하고, 시행령 제27조는 그 내용을 사업장·홈페이지에 게시하도록 합니다. 감독자도 문서도 없으면 평가는 발표자료로 끝나고, 결정이 잘못됐을 때 멈출 사람도 근거도 남지 않습니다.": "Article 34 requires a high-impact AI provider to establish risk management, an explanation of results and the main criteria and training data, user protection, human management and oversight, and to document and keep the measures so they can be verified; Article 27 of the Enforcement Decree requires those measures to be posted at the workplace or on the website. Without an overseer and a document, the assessment ends as a slide deck, leaving neither a person to stop a wrong decision nor grounds to explain it.",
"법 제35조의 영향평가는 시행령 제28조에서 일곱 항목을 정합니다 — 영향받을 개인·집단의 식별(취약계층의 특성 반영), 기본권 유형의 식별, 사회적·경제적 영향의 내용과 범위, 사용 행태, 정량·정성 평가지표와 결과산출 방식, 위험의 예방·완화·손실 복구, 개선 이행계획. 대상과 기본권이 비면 나머지 항목은 문장이 아니라 추측이 됩니다. 이 도구는 대상·기본권·범위·지표·조치를 각각의 신호로 셉니다.": "The impact assessment under Article 35 is set out in Article 28 of the Enforcement Decree as seven items — identifying the individuals and groups affected (reflecting the characteristics of vulnerable groups), identifying the types of fundamental rights, the content and extent of social and economic impact, usage patterns, quantitative and qualitative indicators and how results are produced, prevention, mitigation and recovery from risk, and an improvement plan. With affected people and rights left blank, the rest is guesswork rather than a statement. This tool counts people, rights, extent, metrics and mitigation as separate signals.",
"보고서": "Report",
"보통": "Medium",
"보통 지적": "medium findings",
"비우기": "Clear",
"사용 안내": "How to use",
"숫자에 조건을 붙여": "Numbers with their conditions",
"시스템": "Systems",
"시스템별 대장": "Register by system",
"시스템별 영향 인원과 지적": "People affected and findings by system",
"신호별 점수는 시스템과 항목마다의 충족 비율을 합한 값입니다. 여기에 높은 지적이 붙은 시스템의 비율만큼 감점을 적용합니다 — 한 시스템이라도 평가 밖에 있다면 나머지가 좋아도 그 대장을 근거로 삼을 수 없기 때문입니다. 영향평가는 문서 한 장이 아니라 대상·기본권·영향 범위·지표·조치·감독이 이어지는 사슬이고, 한 칸이 비면 결정을 설명할 수 없습니다.": "Each signal score sums the pass rate across systems and items. A deduction is then applied for the share of systems carrying a high finding — a register with even one system outside the assessment cannot be relied on just because the rest look good. An impact assessment is not a document but a chain of affected people, rights, extent, metrics, mitigation and oversight, and one empty link leaves the decision unexplained.",
"심각도 필터": "Severity filter",
"어느 시스템이 평가 밖에 있나": "Which system sits outside the assessment",
"에너지 수요 예측": "Energy demand forecast",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"영역": "Field",
"영향 대상": "Affected people",
"영향평가를 통과했는가": "passed its impact assessment",
"위험 조치": "Mitigation",
"이 AI는": "Has this AI",
"이 대장은 AI가 기본권을 살폈다고 말할 수 있는가": "Can this register say AI examined fundamental rights",
"이 도구는 대장에 적힌 값만 봅니다. 모델의 성능·편향 수치, 학습데이터의 적법성, 실제 결정이 공정한지는 확인하지 못합니다. 고영향 해당 여부의 최종 확인은 과학기술정보통신부에 요청할 수 있고(법 제33조), 영향평가의 구체적 방법은 고시와 기관 기준을 먼저 따르세요. 이 도구는 판정 보조이며 법률 자문이 아닙니다.": "This tool sees only the values written in the register. It cannot judge model performance or bias, the lawfulness of training data, or whether actual decisions are fair. Final confirmation of high-impact status can be requested from the Ministry of Science and ICT (Article 33), and for the detailed method of assessment follow the notice and your institution's rules first. This tool assists a judgement; it is not legal advice.",
"이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the register in your browser. Turn JavaScript on.",
"이번에 바꿀 세 가지": "Three things to change now",
"인간 감독": "Human oversight",
"인쇄 · PDF": "Print · PDF",
"일부·미반영": "partial · excluded",
"전송": "sent",
"전체": "All",
"점수를 가장 많이 잃은 신호부터 정합니다. 새 모델을 사는 일보다 먼저, 고영향 영역에 있으면서 ‘아니오’로 적힌 시스템과 평가 없이 돌아가는 시스템을 목록에 올리는 것이 순서입니다 — 그 목록이 없으면 예산도 일정도 잡히지 않습니다. 고친 뒤 같은 대장을 다시 넣어 점수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most. Before buying a new model, put on the list the systems in high-impact fields marked no and the systems running without an assessment — without that list, neither budget nor schedule follows. After fixing, put the same register back in and record how the score moved.",
"주요 섹션": "Main sections",
"지적 55건": "55 findings",
"지적 없음 또는 낮음": "no finding or low",
"채용 서류 스크리닝": "Hiring screening",
"판정": "Verdict",
"판정 기준": "Verdict rules",
"판정 신호": "decision signals",
"판정하기": "Judge",
"평가": "Assessment",
"평가 실시": "assessed",
"평가는 일곱 항목을 묻는다": "An assessment asks seven things",
"표본 AI 영향평가 대장의 판정 요약": "Verdict summary of the sample AI impact assessment register",
"표본 · 한빛복지공단 2026년 AI 영향평가 대장": "Sample · Hanbit Welfare Agency, 2026 AI impact assessment register",
"표본 — 갖춘 대장": "Sample — a complete register",
"표본 — 평가 밖의 시스템": "Sample — systems outside the assessment",
"표본 시스템": "sample systems",
"할 일": "To do",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Impactline — did this AI pass its impact assessment";
  var META_EN = {"og:locale": "en_US", "og:title": "Did this AI pass its impact assessment", "og:description": "Paste a high-impact AI register and Impactline judges classification, assessment, affected people, rights, metrics, mitigation, oversight and records — with unassessed systems and unowned decisions pointed out by row. The register is never sent.", "twitter:title": "Impactline — did this AI pass its impact assessment", "twitter:description": "A high-impact field marked no, rights left uncounted, decisions without an overseer, measures without a document — by system.", "description": "Judge a high-impact AI register on classification, assessment, affected people, rights and scope, metrics and usage, mitigation, human oversight and records, and see which system sits outside the assessment, by row. The register never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
