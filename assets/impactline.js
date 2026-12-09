/*!
 * impactline.js — 고영향 AI 영향평가 대장의 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 「인공지능 발전과 신뢰 기반 조성 등에 관한 기본법」(약칭 인공지능기본법,
 * 2026. 1. 22. 시행) 제2조 제4호(고영향 인공지능의 정의 — 에너지 공급, 먹는물 생산,
 * 보건의료, 의료기기, 원자력, 생체인식 수사, 채용·대출 심사, 교통 운영, 국가기관등의
 * 공공서비스 의사결정, 학생 평가 등), 제33조(고영향 인공지능 해당 여부의 사전 검토),
 * 제34조(위험관리방안·설명방안·이용자 보호·사람의 관리감독·문서 작성·보관),
 * 제35조(고영향 인공지능 영향평가)와 같은 법 시행령 제28조(영향평가에 포함할 7가지 —
 * 영향받는 개인·집단 식별(취약계층 반영), 기본권 유형, 사회적·경제적 영향의 내용과 범위,
 * 사용 행태, 평가지표와 결과산출 방식, 위험의 예방·완화·손실 복구, 개선 이행계획),
 * 제27조(고영향 인공지능 관련 조치의 게시)이다.
 *   · 고영향인지 아닌지는 영역이 정한다 — 아니라고 적었다고 면제되지 않는다.
 *   · 영향평가는 대상과 기본권을 먼저 적어야 나머지가 성립한다.
 *   · 감독자와 문서가 없으면 평가는 발표자료로 끝난다.
 * 이 파일은 대장에 적힌 값만 본다. 모델의 성능·편향 수치는 판정하지 않는다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "classify", ko: "고영향 판단", en: "Classification", max: 12 },
  { key: "eval", ko: "영향평가", en: "Impact assessment", max: 14 },
  { key: "targets", ko: "영향 대상", en: "Affected people", max: 14 },
  { key: "rights", ko: "기본권·범위", en: "Rights and scope", max: 12 },
  { key: "metrics", ko: "지표·사용행태", en: "Metrics and use", max: 12 },
  { key: "mitig", ko: "위험 조치", en: "Mitigation", max: 12 },
  { key: "oversight", ko: "인간 감독", en: "Human oversight", max: 12 },
  { key: "records", ko: "문서·공개", en: "Records and disclosure", max: 12 },
];

const COLS = {
  name: ["시스템", "서비스", "이름", "ai시스템", "시스템명", "system", "name", "service"],
  field: ["영역", "활용영역", "분야", "업무", "field", "domain", "area", "sector"],
  high: ["고영향", "고영향여부", "영향등급", "고영향인공지능", "highimpact", "high", "tier"],
  evaluated: ["평가", "영향평가", "실시여부", "평가여부", "evaluated", "assessment", "eia"],
  targets: ["대상", "영향대상", "대상식별", "영향받는자", "targets", "affected", "subjects"],
  vulnerable: ["취약계층", "취약", "취약계층반영", "vulnerable", "vulnerability"],
  rights: ["기본권", "권리유형", "기본권유형", "rights", "rightstype"],
  scope: ["영향범위", "범위", "사회경제적영향", "scope", "impact", "extent"],
  metrics: ["지표", "평가지표", "산출방식", "metrics", "indicators"],
  usage: ["사용행태", "사용방식", "운영방식", "usage", "use"],
  mitig: ["조치", "위험조치", "예방", "완화", "복구", "mitigation", "safeguards"],
  oversight: ["감독", "인간감독", "사람", "관리감독", "oversight", "human"],
  disclose: ["공개", "게시", "공개여부", "disclose", "disclosure", "publish", "published"],
  doc: ["문서", "문서보관", "기록", "기록보관", "doc", "documentation", "record"],
  checked: ["점검일", "확인일", "최근점검", "평가일", "checked", "review", "date"],
  users: ["사용인원", "대상인원", "영향인원", "규모", "users", "people", "volume"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\uFEFF/g, "").replace(/\s+/g, " ").trim();
const cut = (v, max) => Math.max(0, Math.min(max, Math.round(v * 10) / 10));
const pct = (bad, total, max) => cut(max * (1 - bad / Math.max(total, 1)), max);
const d1 = (v) => Math.round(v * 10) / 10;

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  const pipes = (line.match(/\|/g) || []).length;
  if (pipes > tabs && pipes > commas) return "|";
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim().replace(/^\|/, "").replace(/\|$/, "").trim());
}

function mapHeader(header) {
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = header.findIndex((h, i) => !used.has(i) && aliases.includes(norm(h).toLowerCase().replace(/[\s_\-.]/g, "")));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  const missing = ["name", "field", "evaluated"].filter((k) => map[k] === undefined);
  if (missing.length) return { ok: false, error: "header", missing };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    /* 이름이 모자라도 행을 버리지 않는다 — 판정에서 지적한다. */
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      name: pick("name"),
      fieldRaw: pick("field"),
      highRaw: pick("high"),
      evaluatedRaw: pick("evaluated"),
      targetsRaw: pick("targets"),
      vulnerableRaw: pick("vulnerable"),
      rightsRaw: pick("rights"),
      scopeRaw: pick("scope"),
      metricsRaw: pick("metrics"),
      usageRaw: pick("usage"),
      mitigRaw: pick("mitig"),
      oversightRaw: pick("oversight"),
      discloseRaw: pick("disclose"),
      docRaw: pick("doc"),
      checkedRaw: pick("checked"),
      usersRaw: pick("users"),
    });
  }
  return { ok: true, rows, header, map };
}

/* ── 값 해석 ────────────────────────────────────────────────── */
export function parseDate(s) {
  const m = String(s || "").match(/(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]?\s*(\d{1,2})\s*일?/);
  if (!m) return null;
  const [y, mo, da] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (mo < 1 || mo > 12 || da < 1 || da > 31) return null;
  const d = new Date(Date.UTC(y, mo - 1, da));
  if (d.getUTCFullYear() !== y || d.getUTCMonth() !== mo - 1 || d.getUTCDate() !== da) return null;
  return d.getTime();
}

const pad2 = (n) => String(n).padStart(2, "0");
const dayLabel = (ms) => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
};

export function parseCount(s) {
  const t = norm(s).replace(/,/g, "").toLowerCase();
  if (!t) return null;
  const UNIT = { 억: 100000000, 만: 10000, 천: 1000, 백: 100 };
  const parts = [...t.matchAll(/(\d+(?:\.\d+)?)\s*(억|만|천|백)?/g)];
  if (!parts.length) return null;
  const hasUnit = parts.some((m) => m[2]);
  if (!hasUnit) {
    const v = Number(parts[0][1]);
    return Number.isFinite(v) ? Math.round(v) : null;
  }
  let total = 0;
  for (const m of parts) {
    const n = Number(m[1]);
    if (!Number.isFinite(n)) continue;
    total += n * (m[2] ? UNIT[m[2]] : 1);
  }
  return Math.round(total);
}

/* 법 제2조 제4호의 고영향 영역 — 기타만 해당하지 않는다 */
const FIELD = {
  public: /^(공공서비스|공공|민원|급여|자격|징수|행정|복지|public|publicservice|welfare|benefits|eligibility)$/i,
  employment: /^(채용|인사|고용|채용심사|employment|hiring|recruiting|hr)$/i,
  finance: /^(대출|금융|신용|심사|보험|finance|loan|credit|insurance)$/i,
  health: /^(의료|보건|건강|의료기기|health|medical|healthcare)$/i,
  education: /^(교육|학생평가|학교|입시|education|school|assessment)$/i,
  safety: /^(교통|에너지|원자력|먹는물|안전|교통안전|safety|transport|traffic|energy|nuclear|water)$/i,
  other: /^(기타|그밖|내부|업무지원|other|etc|internal|backoffice)$/i,
};
export const HIGH_FIELDS = ["public", "employment", "finance", "health", "education", "safety"];

export function parseField(s) {
  const t = norm(s).toLowerCase().replace(/\s+/g, "");
  if (!t) return "unknown";
  for (const [k, re] of Object.entries(FIELD)) if (re.test(t)) return k;
  if (/공공|민원|복지/.test(t)) return "public";
  if (/채용|인사/.test(t)) return "employment";
  if (/대출|금융/.test(t)) return "finance";
  if (/의료|보건/.test(t)) return "health";
  if (/교육|학생/.test(t)) return "education";
  if (/교통|에너지|원자력/.test(t)) return "safety";
  return "unknown";
}

const HIGH = {
  yes: /^(예|해당|고영향|y|yes|high|true|1)$/i,
  no: /^(아니오|아니요|비해당|해당없음|일반|n|no|none|false|0)$/i,
  unknown: /^(미판단|미확인|검토중|모름|unknown|undecided|\?|—)$/i,
};
export function parseHigh(s) {
  const t = norm(s).replace(/\s+/g, "");
  if (!t) return "unknown";
  for (const [k, re] of Object.entries(HIGH)) if (re.test(t)) return k;
  return "unknown";
}

const EVAL = {
  full: /^(실시|완료|있음|수행|full|done|yes|complete)$/i,
  partial: /^(일부|부분|진행중|착수|partial|ongoing|some)$/i,
  none: /^(미실시|없음|안함|계획없음|none|no|notdone)$/i,
};
export function parseEvaluated(s) {
  const t = norm(s).replace(/\s+/g, "");
  if (!t) return "none";
  for (const [k, re] of Object.entries(EVAL)) if (re.test(t)) return k;
  if (/일부|진행/.test(t)) return "partial";
  return "none";
}

const TARGETS = {
  full: /^(식별|완료|전체|있음|full|identified|yes)$/i,
  partial: /^(일부|부분|주요|partial|some)$/i,
  none: /^(미식별|없음|안함|none|no|notidentified)$/i,
};
export function parseTargets(s) {
  const t = norm(s).replace(/\s+/g, "");
  if (!t) return "none";
  for (const [k, re] of Object.entries(TARGETS)) if (re.test(t)) return k;
  return "none";
}

const VULN = {
  yes: /^(반영|포함|고려|예|yes|included|considered)$/i,
  no: /^(미반영|미포함|고려안함|아니오|no|excluded|notconsidered)$/i,
  unknown: /^(미확인|모름|unknown|\?|—)$/i,
};
export function parseVulnerable(s) {
  const t = norm(s).replace(/\s+/g, "");
  if (!t) return "unknown";
  for (const [k, re] of Object.entries(VULN)) if (re.test(t)) return k;
  return "unknown";
}

const RIGHTS = {
  full: /^(식별|완료|전체|있음|full|identified|yes)$/i,
  partial: /^(일부|부분|주요|partial|some)$/i,
  none: /^(미식별|없음|안함|none|no|notidentified)$/i,
};
export function parseRights(s) {
  const t = norm(s).replace(/\s+/g, "");
  if (!t) return "none";
  for (const [k, re] of Object.entries(RIGHTS)) if (re.test(t)) return k;
  return "none";
}

const SCOPE = {
  full: /^(서술|완비|구체|상세|full|described|detailed)$/i,
  partial: /^(간략|요약|일부|부분|partial|brief|summary)$/i,
  none: /^(없음|미작성|안함|none|no|notdescribed)$/i,
};
export function parseScope(s) {
  const t = norm(s).replace(/\s+/g, "");
  if (!t) return "none";
  for (const [k, re] of Object.entries(SCOPE)) if (re.test(t)) return k;
  return "none";
}

const YESNO = {
  yes: /^(있음|예|기록|완비|수립|지정|공개|보관|yes|y|done|full|published|recorded|public)$/i,
  partial: /^(일부|부분|간략|지정|partial|some)$/i,
  no: /^(없음|아니오|미기록|미수립|미지정|미공개|미보관|no|n|none|missing)$/i,
};
export function parseFlag(s) {
  const t = norm(s).replace(/\s+/g, "");
  if (!t) return "none";
  for (const [k, re] of Object.entries(YESNO)) if (re.test(t)) return k;
  return "none";
}

const OVERSIGHT = {
  full: /^(지정·기록|지정기록|기록|완비|full|designated|documented|namedandrecorded|yes)$/i,
  partial: /^(지정|일부|partial|named)$/i,
  none: /^(미지정|없음|no|none|missing)$/i,
};
export function parseOversight(s) {
  const t = norm(s).replace(/\s+/g, "");
  if (!t) return "none";
  for (const [k, re] of Object.entries(OVERSIGHT)) if (re.test(t)) return k;
  return "none";
}

/* ── 판정 ───────────────────────────────────────────────────── */
export function analyze(text, opts = {}) {
  const parsed = parseTable(text);
  if (parsed.ok === false) return parsed;
  const rows = parsed.rows;
  if (!rows.length) return { ok: false, error: "empty" };

  const todayMs = parseDate(opts.today || RULE_DATE) ?? parseDate(RULE_DATE);
  const findings = [];
  const add = (code, severity, records, data = {}) => findings.push({ code, severity, records, data });

  const checks = { classify: 0, eval: 0, targets: 0, rights: 0, metrics: 0, mitig: 0, oversight: 0, records: 0 };
  const bad = { classify: 0, eval: 0, targets: 0, rights: 0, metrics: 0, mitig: 0, oversight: 0, records: 0 };

  const systems = [];

  for (const r of rows) {
    if (!r.name) {
      checks.classify += 1;
      bad.classify += 1;
      add("name_missing", "med", ["?"], { line: r.line });
      continue;
    }

    const field = parseField(r.fieldRaw);
    const high = parseHigh(r.highRaw);
    const evaluated = parseEvaluated(r.evaluatedRaw);
    const targets = parseTargets(r.targetsRaw);
    const vulnerable = parseVulnerable(r.vulnerableRaw);
    const rights = parseRights(r.rightsRaw);
    const scope = parseScope(r.scopeRaw);
    const metrics = parseFlag(r.metricsRaw);
    const usage = parseFlag(r.usageRaw);
    const mitig = parseFlag(r.mitigRaw);
    const oversight = parseOversight(r.oversightRaw);
    const disclose = parseFlag(r.discloseRaw);
    const doc = parseFlag(r.docRaw);
    const checkedMs = parseDate(r.checkedRaw);
    const users = parseCount(r.usersRaw);
    const stale = checkedMs == null || (todayMs - checkedMs) > 366 * 24 * 3600 * 1000;
    const highField = HIGH_FIELDS.includes(field);

    /* 고영향 판단 — 영역이 정한다 */
    checks.classify += 1;
    if (field === "unknown") {
      bad.classify += 1;
      add("field_unknown", "low", [r.name], { line: r.line, sample: r.fieldRaw || "—" });
    }
    checks.classify += 1;
    if (high === "unknown") {
      bad.classify += 1;
      add("high_unknown", "med", [r.name], { line: r.line, sample: r.highRaw || "—" });
    }
    if (highField && high === "no") {
      add("high_denied", "high", [r.name], { line: r.line, sample: r.fieldRaw || "—" });
    }

    /* 영향평가 */
    checks.eval += 1;
    if (evaluated !== "full") {
      bad.eval += 1;
      if (evaluated === "none") add("eval_none", "high", [r.name], { line: r.line, sample: r.evaluatedRaw || "—" });
      else add("eval_partial", "med", [r.name], { line: r.line, sample: r.evaluatedRaw || "—" });
    }
    checks.eval += 1;
    if (stale) {
      bad.eval += 1;
      add("check_stale", "med", [r.name], { line: r.line, sample: r.checkedRaw || "—" });
    }

    /* 영향 대상 */
    checks.targets += 1;
    if (targets !== "full") {
      bad.targets += 1;
      if (targets === "none") add("target_none", "high", [r.name], { line: r.line, sample: r.targetsRaw || "—" });
      else add("target_partial", "low", [r.name], { line: r.line });
    }
    checks.targets += 1;
    if (vulnerable !== "yes") {
      bad.targets += 1;
      add("vulnerable_missing", "med", [r.name], { line: r.line, sample: r.vulnerableRaw || "—" });
    }

    /* 기본권·범위 */
    checks.rights += 1;
    if (rights !== "full") {
      bad.rights += 1;
      if (rights === "none") add("rights_none", "med", [r.name], { line: r.line });
      else add("rights_partial", "low", [r.name], { line: r.line });
    }
    checks.rights += 1;
    if (scope !== "full") {
      bad.rights += 1;
      if (scope === "none") add("scope_none", "med", [r.name], { line: r.line });
    }

    /* 지표·사용행태 */
    checks.metrics += 1;
    if (metrics !== "yes") {
      bad.metrics += 1;
      add("metrics_missing", "low", [r.name], { line: r.line });
    }
    checks.metrics += 1;
    if (usage !== "yes") {
      bad.metrics += 1;
      add("usage_missing", "low", [r.name], { line: r.line });
    }

    /* 위험 조치 */
    checks.mitig += 1;
    if (mitig === "none") {
      bad.mitig += 1;
      add("mitig_none", "high", [r.name], { line: r.line });
    }
    checks.mitig += 1;
    if (mitig !== "yes") {
      bad.mitig += 1;
      if (mitig === "partial") add("mitig_partial", "med", [r.name], { line: r.line });
    }

    /* 인간 감독 */
    checks.oversight += 1;
    if (oversight === "none") {
      bad.oversight += 1;
      add("oversight_none", "high", [r.name], { line: r.line });
    }
    checks.oversight += 1;
    if (oversight !== "full") {
      bad.oversight += 1;
      if (oversight === "partial") add("oversight_partial", "low", [r.name], { line: r.line });
    }

    /* 문서·공개 */
    checks.records += 1;
    if (doc !== "yes") {
      bad.records += 1;
      add("doc_missing", "high", [r.name], { line: r.line });
    }
    checks.records += 1;
    if (disclose !== "yes") {
      bad.records += 1;
      add("disclose_missing", "low", [r.name], { line: r.line });
    }

    systems.push({
      name: r.name,
      line: r.line,
      field,
      fieldRaw: r.fieldRaw,
      high,
      highRaw: r.highRaw,
      evaluated,
      evaluatedRaw: r.evaluatedRaw,
      targets,
      targetsRaw: r.targetsRaw,
      vulnerable,
      vulnerableRaw: r.vulnerableRaw,
      rights,
      rightsRaw: r.rightsRaw,
      scope,
      scopeRaw: r.scopeRaw,
      metrics,
      usage,
      mitig,
      oversight,
      disclose,
      doc,
      checked: checkedMs != null ? dayLabel(checkedMs) : "",
      checkedRaw: r.checkedRaw,
      users,
    });
  }

  if (!systems.length) return { ok: false, error: "empty" };

  const axes = {};
  for (const a of AXES) axes[a.key] = pct(bad[a.key], checks[a.key], a.max);

  const rawScore = cut(Object.values(axes).reduce((a, b) => a + b, 0), 100);
  const highNames = new Set(findings.filter((f) => f.severity === "high").flatMap((f) => f.records));
  const highSystems = new Set(systems.filter((a) => highNames.has(a.name)).map((a) => a.name));
  const penalty = cut(40 * (highSystems.size / Math.max(systems.length, 1)), 40);
  const score = cut(Math.max(0, rawScore - penalty), 100);
  const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F";
  const band = score >= 90 && findings.every((f) => f.severity !== "high") ? "ready" : score >= 75 ? "partial" : "poor";

  const tableRows = systems.map((a) => {
    const local = findings.filter((f) => f.records.includes(a.name));
    const sev = local.some((f) => f.severity === "high") ? "high" : local.some((f) => f.severity === "med") ? "med" : local.length ? "low" : "";
    return { ...a, sev, findings: local.length };
  });

  const bars = [...tableRows].sort((a, b) => b.findings - a.findings || (b.users || 0) - (a.users || 0) || a.name.localeCompare(b.name));

  const stats = {
    systems: systems.length,
    highImpact: systems.filter((a) => a.high === "yes" || HIGH_FIELDS.includes(a.field)).length,
    assessed: systems.filter((a) => a.evaluated === "full").length,
    none: systems.filter((a) => a.evaluated === "none").length,
    documented: systems.filter((a) => a.doc === "yes").length,
    disclosed: systems.filter((a) => a.disclose === "yes").length,
    highCount: findings.filter((f) => f.severity === "high").length,
    medCount: findings.filter((f) => f.severity === "med").length,
    lowCount: findings.filter((f) => f.severity === "low").length,
    highSystems: highSystems.size,
    rawScore,
    penalty,
    maxUsers: systems.reduce((m, a) => Math.max(m, a.users || 0), 0),
  };

  return {
    ok: true, score, grade, band, axes, findings, ruleDate: RULE_DATE, version: VERSION,
    stats, systems: bars, rows: tableRows,
  };
}

/* ── 내보내기 ───────────────────────────────────────────────── */
export function toCsv(r, lang = "en") {
  const head = lang === "en"
    ? ["system", "field", "high_impact", "assessment", "targets", "vulnerable", "rights", "scope", "metrics", "usage", "mitigation", "oversight", "disclosure", "documentation", "checked", "users", "verdict"]
    : ["시스템", "영역", "고영향", "평가", "대상", "취약계층", "기본권", "영향범위", "지표", "사용행태", "조치", "감독", "공개", "문서", "점검일", "사용인원", "판정"];
  const fieldL = (k, l) => ({ public: l === "en" ? "public service" : "공공서비스", employment: l === "en" ? "employment" : "채용", finance: l === "en" ? "credit" : "대출", health: l === "en" ? "health" : "의료", education: l === "en" ? "education" : "교육", safety: l === "en" ? "safety" : "안전", other: l === "en" ? "other" : "기타", unknown: l === "en" ? "unknown" : "미상" }[k]);
  const highL = (k, l) => ({ yes: l === "en" ? "yes" : "예", no: l === "en" ? "no" : "아니오", unknown: l === "en" ? "undecided" : "미판단" }[k]);
  const evalL = (k, l) => ({ full: l === "en" ? "done" : "실시", partial: l === "en" ? "partial" : "일부", none: l === "en" ? "none" : "미실시" }[k]);
  const triL = (k, l) => ({ full: l === "en" ? "identified" : "식별", partial: l === "en" ? "partial" : "일부", none: l === "en" ? "none" : "미식별" }[k]);
  const vulL = (k, l) => ({ yes: l === "en" ? "included" : "반영", no: l === "en" ? "excluded" : "미반영", unknown: l === "en" ? "unknown" : "미확인" }[k]);
  const scopeL = (k, l) => ({ full: l === "en" ? "described" : "서술", partial: l === "en" ? "brief" : "간략", none: l === "en" ? "none" : "없음" }[k]);
  const flagL = (k, l) => ({ yes: l === "en" ? "yes" : "있음", partial: l === "en" ? "partial" : "일부", none: l === "en" ? "no" : "없음" }[k]);
  const overL = (k, l) => ({ full: l === "en" ? "named and recorded" : "지정·기록", partial: l === "en" ? "named" : "지정", none: l === "en" ? "none" : "미지정" }[k]);
  const verdict = (sev, l) => (sev ? { high: l === "en" ? "fix" : "고침", med: l === "en" ? "check" : "확인", low: l === "en" ? "note" : "참고" }[sev] : (l === "en" ? "ok" : "정상"));
  const esc = (v) => {
    const s = String(v == null ? "" : v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = r.rows.map((x) => [
    x.name, fieldL(x.field, lang), highL(x.high, lang), evalL(x.evaluated, lang), triL(x.targets, lang),
    vulL(x.vulnerable, lang), triL(x.rights, lang), scopeL(x.scope, lang), flagL(x.metrics, lang),
    flagL(x.usage, lang), flagL(x.mitig, lang), overL(x.oversight, lang), flagL(x.disclose, lang),
    flagL(x.doc, lang), x.checked || "", x.users == null ? "" : x.users, verdict(x.sev, lang),
  ]);
  return [head, ...rows].map((row) => row.map(esc).join(",")).join("\n") + "\n";
}
