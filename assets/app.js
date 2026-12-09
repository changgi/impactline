/*!
 * app.js — Impactline 화면. 셈은 impactline.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, VERSION, RULE_DATE } from "./impactline.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `시스템 ${NF.format(s.stats.systems)}개 · 고영향 ${NF.format(s.stats.highImpact)} · 평가 실시 ${NF.format(s.stats.assessed)} · 규칙 ${s.ruleDate}`,
    empty: "대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 시스템·영역·평가 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `신호 점수 합 ${d1(p)}`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 대장에 없는 시스템과 부서가 따로 도입한 도구를 확인하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    field: { public: "공공서비스", employment: "채용", finance: "대출", health: "의료", education: "교육", safety: "안전", other: "기타", unknown: "미상" },
    high: { yes: "예", no: "아니오", unknown: "미판단" },
    evaluated: { full: "실시", partial: "일부", none: "미실시" },
    targets: { full: "식별", partial: "일부", none: "미식별" },
    vulnerable: { yes: "반영", no: "미반영", unknown: "미확인" },
    rights: { full: "식별", partial: "일부", none: "미식별" },
    scope: { full: "서술", partial: "간략", none: "없음" },
    metrics: { yes: "있음", partial: "일부", none: "없음" },
    usage: { yes: "기록", partial: "일부", none: "미기록" },
    mitig: { yes: "완비", partial: "일부", none: "없음" },
    oversight: { full: "지정·기록", partial: "지정", none: "미지정" },
    disclose: { yes: "공개", partial: "일부", none: "미공개" },
    doc: { yes: "보관", partial: "일부", none: "미보관" },
    code: {
      name_missing: { title: () => "시스템이 없습니다", text: (d) => `행 ${d.line}에 시스템 이름이 없습니다. 이름이 없으면 어느 시스템의 결정인지 남길 수 없습니다.` },
      field_unknown: { title: () => "활용 영역을 읽지 못했습니다", text: (d) => `행 ${d.line}: “${d.sample}”. 공공서비스·채용·대출·의료·교육·안전·기타 가운데 하나로 적어 주세요. 고영향 해당 여부를 가르는 첫 갈래입니다.` },
      high_unknown: { title: () => "고영향 여부를 판단하지 않았습니다", text: (d) => `행 ${d.line}: “${d.sample}”. 예·아니오 가운데 하나로 먼저 정해야 합니다. 법 제33조는 사전 검토를 요구합니다.` },
      high_denied: { title: () => "고영향 영역인데 아니라고 적었습니다", text: (d) => `행 ${d.line}은 “${d.sample}” 영역입니다. 법 제2조 제4호가 고영향으로 드는 영역이므로, 아니라고 적었다고 의무가 면제되지 않습니다.` },
      eval_none: { title: () => "영향평가를 하지 않았습니다", text: (d) => `행 ${d.line}은 평가가 미실시입니다. 고영향 AI를 쓰면서 기본권 영향을 살피지 않았다면, 그 결정은 설명할 근거가 없습니다.` },
      eval_partial: { title: () => "영향평가가 일부만 끝났습니다", text: (d) => `행 ${d.line}: “${d.sample}”. 일부만 한 평가는 나머지 항목이 비어 있다는 뜻입니다. 빠진 항목을 목록으로 남기세요.` },
      check_stale: { title: () => "1년 넘게 점검하지 않았습니다", text: (d) => `행 ${d.line}의 최근 점검이 “${d.sample}”입니다. 모델·데이터·업무가 바뀌면 평가도 다시 맞대야 합니다.` },
      target_none: { title: () => "영향받는 사람을 세지 않았습니다", text: (d) => `행 ${d.line}에 영향 대상이 없습니다. 누구의 권리에 영향을 미치는지 모르면 나머지 평가 항목도 성립하지 않습니다(시행령 제28조 제1호).` },
      target_partial: { title: () => "영향 대상이 일부만 적혔습니다", text: (d) => `행 ${d.line}: “${d.sample}”. 직접 대상만 적고 간접적으로 영향을 받는 집단을 빠뜨리기 쉽습니다.` },
      vulnerable_missing: { title: () => "취약계층을 반영하지 않았습니다", text: (d) => `행 ${d.line}의 평가에 취약계층 특성이 반영되지 않았습니다. 시행령 제28조 제1호는 장애인·고령자 등 취약계층의 특성을 반영하도록 합니다.` },
      rights_none: { title: () => "기본권 유형을 세지 않았습니다", text: (d) => `행 ${d.line}에 영향받는 기본권이 적히지 않았습니다. 어떤 권리인지 정하지 않으면 침해 여부도 판단할 수 없습니다(시행령 제28조 제2호).` },
      rights_partial: { title: () => "기본권 유형이 일부만 적혔습니다", text: (d) => `행 ${d.line}의 기본권 식별이 일부입니다. 평등·재산·노동·사회보장처럼 걸리는 권리를 빠짐없이 적으세요.` },
      scope_none: { title: () => "영향 범위를 서술하지 않았습니다", text: (d) => `행 ${d.line}에 사회적·경제적 영향의 내용과 범위가 없습니다(시행령 제28조 제3호).` },
      metrics_missing: { title: () => "평가지표가 없습니다", text: (d) => `행 ${d.line}에 정량·정성 지표나 결과산출 방식이 없습니다. 지표가 없으면 개선됐는지도 알 수 없습니다(시행령 제28조 제5호).` },
      usage_missing: { title: () => "사용 행태를 기록하지 않았습니다", text: (d) => `행 ${d.line}에 사용 행태가 없습니다. 누가 어떤 판단에 쓰는지 모르면 위험도 범위도 달라집니다(시행령 제28조 제4호).` },
      mitig_none: { title: () => "위험 예방·완화·복구 조치가 없습니다", text: (d) => `행 ${d.line}에 위험 조치가 없습니다. 잘못된 결정을 막을 방법도, 되돌릴 방법도 정해지지 않았습니다(법 제34조 제1항, 시행령 제28조 제6호).` },
      mitig_partial: { title: () => "위험 조치가 일부만 있습니다", text: (d) => `행 ${d.line}: “${d.sample}”. 예방만 있고 완화·손실 복구가 비어 있으면 사고 뒤에 할 일이 없습니다.` },
      oversight_none: { title: () => "사람의 관리·감독이 없습니다", text: (d) => `행 ${d.line}에 감독자가 지정되지 않았습니다. 결정이 잘못됐을 때 멈출 사람이 없습니다(법 제34조 제1항 제4호).` },
      oversight_partial: { title: () => "감독자가 지정됐지만 기록이 없습니다", text: (d) => `행 ${d.line}은 감독자가 지정되었으나 누가 언제 검토했는지 남지 않습니다. 감독은 이름이 아니라 기록으로 남습니다.` },
      doc_missing: { title: () => "조치 내용을 문서로 남기지 않았습니다", text: (d) => `행 ${d.line}에 문서 보관이 없습니다. 법 제34조 제1항 제5호는 안전성·신뢰성 확보 조치를 확인할 수 있는 문서의 작성과 보관을 요구합니다.` },
      disclose_missing: { title: () => "조치 내용을 공개하지 않았습니다", text: (d) => `행 ${d.line}의 조치 내용이 게시되지 않았습니다. 시행령 제27조는 위험관리·설명·이용자 보호·감독 조치를 사업장이나 홈페이지에 게시하도록 합니다.` },
    },
    penaltyNote: (d) => `감점 −${d1(d.penalty)}점 · 높은 지적이 붙은 시스템 ${NF.format(d.highSystems)}/${NF.format(d.systems)}개`,
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 대장에 없는 시스템과 부서가 따로 도입한 도구를 찾는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      classify: "고영향 영역에 있으면서 ‘아니오’로 적힌 시스템부터 다시 판단하세요. 영역이 정하는 것이지, 적은 값이 정하는 것이 아닙니다.",
      eval: "평가 없이 돌아가는 시스템의 운영을 멈추거나, 최소 항목부터라도 이번 달에 평가를 붙이세요.",
      targets: "영향받는 사람과 취약계층을 먼저 적으세요. 그 목록이 없으면 나머지 평가는 추측이 됩니다.",
      rights: "어떤 기본권이 걸리는지, 영향이 사회·경제적으로 어디까지 가는지 문장으로 남기세요.",
      metrics: "정량·정성 지표와 산출방식을 정하고, 누가 어떤 판단에 쓰는지 사용 행태를 기록하세요.",
      mitig: "예방·완화·손실 복구를 한 세트로 만드세요. 막는 방법만 있고 되돌릴 방법이 없으면 반쪽입니다.",
      oversight: "감독자와 검토 시점을 지정하고, 누가 언제 멈췄는지 기록으로 남기세요.",
      records: "조치 내용을 문서로 보관하고 게시하세요. 문서와 공개가 없으면 평가는 발표자료로 끝납니다.",
    },
    mapNote: (n) => `${NF.format(n)}개`,
    chainNote: (n) => `${NF.format(n)}건`,
    chainHint: (n) => (n ? `${NF.format(n)}개 시스템 행을 보여 줍니다. ‘고침’은 그 행에 높은 지적이 있다는 뜻입니다.` : "—"),
    verdict: { ok: "정상", high: "고침", med: "확인", low: "참고" },
    band: {
      ready: "AI가 기본권을 살폈다고 말할 수 있는 대장 — 남은 것은 대장에 없는 시스템 확인",
      partial: "손볼 자리가 있는 대장 — 평가 밖 시스템과 영향 대상부터",
      poor: "평가가 비어 있는 대장 — 고영향 판단과 미실시 시스템부터",
    },
    report: (r) => {
      const lost = AXES.map((s) => ({ k: s.key, lost: s.max - r.axes[s.key] })).filter((x) => x.lost > 0.05).sort((a, b) => b.lost - a.lost);
      const top = r.systems[0];
      return [
        `시스템 ${NF.format(r.stats.systems)}건을 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
        `고영향 영역에 있는 시스템은 ${NF.format(r.stats.highImpact)}건, 영향평가를 실시한 시스템은 ${NF.format(r.stats.assessed)}건이고, 미실시가 ${NF.format(r.stats.none)}건입니다. 지적이 가장 많은 시스템은 ${top ? `${top.name}(${NF.format(top.findings)}건)` : "없음"}입니다.`,
        `지적은 모두 ${NF.format(r.findings.length)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})입니다. 신호 점수 합 ${d1(r.stats.rawScore)}점에서 높은 지적이 붙은 시스템 ${NF.format(r.stats.highSystems)}건의 비율만큼 ${d1(r.stats.penalty)}점을 빼 최종 ${r.score.toFixed(1)} ${r.grade}입니다.`,
        lost.length ? `가장 많이 잃은 신호는 ${lost.slice(0, 3).map((x) => `${AXES.find((s) => s.key === x.k).ko} ${d1(x.lost)}점`).join(" · ")}입니다.` : "잃은 신호가 없습니다.",
        "이 도구는 대장에 적힌 값만 봅니다. 모델의 성능·편향 수치, 학습데이터의 적법성, 실제 결정의 공정성은 확인하지 못합니다. 기준은 「인공지능 발전과 신뢰 기반 조성 등에 관한 기본법」 제2조 제4호(고영향 인공지능)·제33조(사전 검토)·제34조(사업자 책무)·제35조(영향평가)와 시행령 제27조(게시)·제28조(영향평가에 포함할 사항)입니다.",
      ].filter(Boolean);
    },
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
  },
  en: {
    ready: (s) => `${NF.format(s.stats.systems)} systems · ${NF.format(s.stats.highImpact)} high-impact · ${NF.format(s.stats.assessed)} assessed · rules ${s.ruleDate}`,
    empty: "Waiting for a register.",
    noDoc: "No register to judge.",
    badHeader: "No system, field and assessment column was found in the header. Put the column names on the first line.",
    emptyTable: "The register has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `signal total ${d1(p)}`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is checking whether the estate holds systems and tools introduced by departments on their own.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    field: { public: "Public service", employment: "Employment", finance: "Credit", health: "Health", education: "Education", safety: "Safety", other: "Other", unknown: "Unknown" },
    high: { yes: "Yes", no: "No", unknown: "Undecided" },
    evaluated: { full: "Done", partial: "Partial", none: "Not done" },
    targets: { full: "Identified", partial: "Partial", none: "None" },
    vulnerable: { yes: "Included", no: "Excluded", unknown: "Unknown" },
    rights: { full: "Identified", partial: "Partial", none: "None" },
    scope: { full: "Described", partial: "Brief", none: "None" },
    metrics: { yes: "Yes", partial: "Partial", none: "No" },
    usage: { yes: "Recorded", partial: "Partial", none: "Not recorded" },
    mitig: { yes: "Complete", partial: "Partial", none: "None" },
    oversight: { full: "Named and recorded", partial: "Named", none: "None" },
    disclose: { yes: "Published", partial: "Partial", none: "Not published" },
    doc: { yes: "Kept", partial: "Partial", none: "Not kept" },
    code: {
      name_missing: { title: () => "No system", text: (d) => `Line ${d.line} has no system name. Without a name there is no way to record whose decision it is.` },
      field_unknown: { title: () => "The field cannot be read", text: (d) => `Line ${d.line}: “${d.sample}”. Write public service, employment, credit, health, education, safety or other. It is the first branch that decides high impact.` },
      high_unknown: { title: () => "High impact was never decided", text: (d) => `Line ${d.line}: “${d.sample}”. Decide yes or no first. Article 33 requires a prior review.` },
      high_denied: { title: () => "A high-impact field marked as not high-impact", text: (d) => `Line ${d.line} sits in “${d.sample}”, which Article 2(4) lists as high impact. Writing no does not remove the duty.` },
      eval_none: { title: () => "No impact assessment", text: (d) => `Line ${d.line} has no assessment. Using high-impact AI without examining the effect on rights leaves the decision without grounds.` },
      eval_partial: { title: () => "The assessment is only partial", text: (d) => `Line ${d.line}: “${d.sample}”. A partial assessment means the other items are blank. Record what is missing.` },
      check_stale: { title: () => "Not reviewed in over a year", text: (d) => `The last review on line ${d.line} was “${d.sample}”. When the model, data or work changes, the assessment must be reconciled again.` },
      target_none: { title: () => "Affected people were not counted", text: (d) => `Line ${d.line} has no affected group. Without knowing whose rights are touched, the rest of the assessment does not stand (Article 28(1)).` },
      target_partial: { title: () => "Only some affected groups are listed", text: (d) => `Line ${d.line}: “${d.sample}”. Direct subjects are easy; the groups indirectly affected are usually left out.` },
      vulnerable_missing: { title: () => "Vulnerable groups were not reflected", text: (d) => `Line ${d.line} does not reflect the characteristics of vulnerable groups. Article 28(1) requires them to be included.` },
      rights_none: { title: () => "No type of right was identified", text: (d) => `Line ${d.line} names no right at stake. Without naming the right, whether it is infringed cannot be judged (Article 28(2)).` },
      rights_partial: { title: () => "Only some rights are identified", text: (d) => `Line ${d.line} identifies rights only in part. List equality, property, labour and social security rights as they apply.` },
      scope_none: { title: () => "The extent of impact is not described", text: (d) => `Line ${d.line} has no social or economic extent of impact (Article 28(3)).` },
      metrics_missing: { title: () => "No assessment metrics", text: (d) => `Line ${d.line} has no quantitative or qualitative indicator or calculation method. Without one, improvement cannot be shown (Article 28(5)).` },
      usage_missing: { title: () => "Usage is not recorded", text: (d) => `Line ${d.line} has no usage pattern. Who uses it for which decision changes both the risk and its scope (Article 28(4)).` },
      mitig_none: { title: () => "No prevention, mitigation or recovery", text: (d) => `Line ${d.line} has no risk measure. Neither a way to stop a wrong decision nor a way to undo it is set (Article 34(1), Article 28(6)).` },
      mitig_partial: { title: () => "The risk measures are partial", text: (d) => `Line ${d.line}: “${d.sample}”. With prevention but no mitigation or recovery, there is nothing to do after an incident.` },
      oversight_none: { title: () => "No human oversight", text: (d) => `Line ${d.line} names no overseer. When a decision goes wrong, nobody is there to stop it (Article 34(1)(4)).` },
      oversight_partial: { title: () => "An overseer is named but not recorded", text: (d) => `Line ${d.line} names an overseer but keeps no record of who reviewed what and when. Oversight is a record, not a name.` },
      doc_missing: { title: () => "The measures are not documented", text: (d) => `Line ${d.line} keeps no document. Article 34(1)(5) requires the safety and reliability measures to be documented and kept.` },
      disclose_missing: { title: () => "The measures are not published", text: (d) => `Line ${d.line} does not publish its measures. Article 27 requires risk management, explanation, user protection and oversight measures to be posted.` },
    },
    penaltyNote: (d) => `−${d1(d.penalty)} pts · ${NF.format(d.highSystems)} of ${NF.format(d.systems)} systems carry a high finding`,
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is finding the systems and departmental tools missing from the register.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      classify: "Re-decide the systems in high-impact fields marked no. The field decides, not the value written.",
      eval: "Stop running unassessed systems, or attach an assessment this month, starting with the minimum items.",
      targets: "List the people affected and the vulnerable groups first. Without that list the rest is guesswork.",
      rights: "Write which rights are at stake and how far the social and economic impact reaches.",
      metrics: "Set quantitative and qualitative indicators and a calculation method, and record who uses it for which decision.",
      mitig: "Build prevention, mitigation and recovery as one set. Stopping without undoing is half a measure.",
      oversight: "Name the overseer and the review point, and record who stopped what and when.",
      records: "Keep the measures as a document and publish them. Without both, the assessment ends as a slide deck.",
    },
    mapNote: (n) => `${NF.format(n)} systems`,
    chainNote: (n) => `${NF.format(n)} rows`,
    chainHint: (n) => (n ? `${NF.format(n)} system rows shown. “Fix” means that row carries a high finding.` : "—"),
    verdict: { ok: "ok", high: "fix", med: "check", low: "note" },
    band: {
      ready: "A register that can say AI examined rights — what remains is finding systems not on it",
      partial: "A register with places to fix — unassessed systems and affected groups first",
      poor: "A register with no assessment — high-impact decisions and unassessed systems first",
    },
    report: (r) => {
      const lost = AXES.map((s) => ({ k: s.key, lost: s.max - r.axes[s.key] })).filter((x) => x.lost > 0.05).sort((a, b) => b.lost - a.lost);
      const top = r.systems[0];
      return [
        `${NF.format(r.stats.systems)} systems were judged on eight signals, rules ${r.ruleDate}.`,
        `Of these, ${NF.format(r.stats.highImpact)} sit in high-impact fields, ${NF.format(r.stats.assessed)} have a completed impact assessment, and ${NF.format(r.stats.none)} have none. The system with most findings is ${top ? `${top.name} (${NF.format(top.findings)})` : "none"}.`,
        `${NF.format(r.findings.length)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low). From a signal total of ${d1(r.stats.rawScore)}, ${d1(r.stats.penalty)} points were deducted for the share of systems with a high finding, leaving ${r.score.toFixed(1)} ${r.grade}.`,
        lost.length ? `The signals that lost the most are ${lost.slice(0, 3).map((x) => `${AXES.find((s) => s.key === x.k).en} ${d1(x.lost)} pts`).join(" · ")}.` : "No signal lost points.",
        "This tool sees only the values written in the register. It cannot judge model performance or bias, the lawfulness of training data, or the fairness of actual decisions. The rules follow Articles 2(4), 33, 34 and 35 of the AI Development and Trust Framework Act and Articles 27 and 28 of its Enforcement Decree.",
      ].filter(Boolean);
    },
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-accounts", "#k-office", "#k-captured", "#k-missing"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#fix-cards", "#fix-list", "#report-body", "#record-chart"]) $(id).innerHTML = "";
  $("#chain-table tbody").innerHTML = "";
  for (const id of ["#map-note", "#chain-note", "#chain-hint"]) $(id).textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value, {});
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  $("#axes-note").textContent = t.axesNote(r.stats.rawScore);
  $("#penalty-note").textContent = t.penaltyNote(r.stats);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderAccounts(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  return { title: c.title(f.data || {}), text: c.text(f.data || {}) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "findings__empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.records && f.records.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      const list2 = f.records.slice(0, 3).join(", ");
      where.textContent = `${list2}${f.records.length > 3 ? ` +${f.records.length - 3}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

const fmtCount = (n) => (n == null ? "—" : NF.format(n));

function renderAccounts(r) {
  const box = $("#record-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.systems.length);
  const max = Math.max(10, ...r.systems.map((p) => p.users || 0));
  for (const p of r.systems) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = p.sev === "high" ? "tight" : p.sev === "med" ? "watch" : "ok";
    el.title = `${p.name} · ${fmtCount(p.users)}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = p.name;
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    const ratio = p.users ? Math.log10(p.users) / Math.log10(max) : 0.04;
    fill.style.width = `${Math.max(2, Math.min(100, ratio * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = `${p.sev ? t.verdict[p.sev] : t.verdict.ok} · ${p.findings}`;
    el.append(name, track, val);
    box.appendChild(el);
  }

  $("#k-accounts").textContent = NF.format(r.stats.systems);
  $("#k-office").textContent = NF.format(r.stats.highImpact);
  $("#k-captured").textContent = NF.format(r.stats.assessed);
  $("#k-missing").textContent = NF.format(r.stats.none);

  const tb = $("#chain-table tbody");
  tb.innerHTML = "";
  $("#chain-note").textContent = t.chainNote(r.rows.length);
  $("#chain-hint").textContent = t.chainHint(r.rows.length);
  for (const d of r.rows) {
    const cells = [
      [d.name, "name"],
      [t.field[d.field] || "—", d.field === "unknown" ? "bad" : ""],
      [t.high[d.high] || "—", d.high === "unknown" || d.high === "no" ? "bad" : ""],
      [t.evaluated[d.evaluated] || "—", d.evaluated === "none" ? "bad" : ""],
      [t.oversight[d.oversight] || "—", d.oversight === "none" ? "bad" : ""],
      [t.doc[d.doc] || "—", d.doc === "none" ? "bad" : ""],
      [d.sev ? t.verdict[d.sev] : t.verdict.ok, d.sev === "high" ? "bad" : d.sev ? "" : "ok"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = text;
      if (cls === "name") td.className = "name";
      else if (cls === "bad") td.dataset.k = "bad";
      else if (cls === "ok") td.dataset.k = "ok";
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = EN ? "Copied." : "복사했습니다.";
  } catch (e) {
    statusEl.textContent = EN ? "Could not copy. Select the text and copy it yourself." : "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.";
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "AI impact assessment check — Impactline" : "AI 영향평가 판정 — Impactline"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("impactline-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("impactline-register.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
