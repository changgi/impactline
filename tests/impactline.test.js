import test from "node:test";
import assert from "node:assert/strict";
import {
  analyze, parseTable, parseDate, parseCount, parseField, parseHigh, parseEvaluated,
  parseTargets, parseVulnerable, parseRights, parseScope, parseFlag, parseOversight,
  toCsv, AXES, HIGH_FIELDS,
} from "../assets/impactline.js";
import { sample } from "../data/samples.js";

const TODAY = { today: "2026-12-09T23:59:59+09:00" };

test("표본 — 평가 밖의 시스템: 50.1 F, 시스템 11, 미실시 2", () => {
  const r = analyze(sample("bad", "ko"), TODAY);
  assert.equal(r.ok, true);
  assert.equal(r.stats.systems, 11);
  assert.equal(r.stats.highImpact, 9);
  assert.equal(r.stats.assessed, 6);
  assert.equal(r.stats.none, 2);
  assert.equal(r.score, 50.1);
  assert.equal(r.grade, "F");
  assert.equal(r.band, "poor");
  assert.equal(r.findings.length, 55);
  assert.equal(r.stats.highCount, 12);
});

test("표본 — 갖춘 대장: 100.0 A+, 지적 0", () => {
  const r = analyze(sample("clean", "ko"), TODAY);
  assert.equal(r.score, 100);
  assert.equal(r.grade, "A");
  assert.equal(r.band, "ready");
  assert.equal(r.findings.length, 0);
});

test("KO·EN 표본이 같은 점수·축·지적을 낸다", () => {
  for (const kind of ["bad", "clean"]) {
    const ko = analyze(sample(kind, "ko"), TODAY);
    const en = analyze(sample(kind, "en"), TODAY);
    assert.equal(en.score, ko.score);
    assert.deepEqual(en.axes, ko.axes);
    assert.deepEqual(en.findings.map((f) => f.code), ko.findings.map((f) => f.code));
    assert.deepEqual(en.findings.map((f) => f.severity), ko.findings.map((f) => f.severity));
  }
});

test("여덟 축의 배점 합이 100", () => {
  assert.equal(AXES.length, 8);
  assert.equal(AXES.reduce((a, b) => a + b.max, 0), 100);
});

test("고영향 영역에 '아니오'라고 적으면 high_denied", () => {
  const rows = [
    "시스템,영역,고영향,평가",
    "a,에너지,아니오,실시",
    "b,기타,아니오,실시",
  ].join("\n");
  const r = analyze(rows, TODAY);
  const codes = r.findings.filter((f) => f.code === "high_denied").map((f) => f.records[0]);
  assert.deepEqual(codes, ["a"]);
});

test("미실시·대상 없음·감독 없음·문서 없음은 높은 지적", () => {
  const rows = [
    "시스템,영역,고영향,평가,대상,감독,문서",
    "a,공공서비스,예,미실시,미식별,미지정,미보관",
  ].join("\n");
  const r = analyze(rows, TODAY);
  const codes = r.findings.map((f) => f.code);
  for (const c of ["eval_none", "target_none", "oversight_none", "doc_missing"]) {
    const f = r.findings.find((x) => x.code === c);
    assert.ok(f, c);
    assert.equal(f.severity, "high", c);
  }
  assert.ok(codes.includes("vulnerable_missing"));
});

test("취약계층 미반영은 보통 지적, 대상이 일부면 낮은 지적", () => {
  const rows = [
    "시스템,영역,고영향,평가,대상,취약계층",
    "a,채용,예,실시,일부,미반영",
  ].join("\n");
  const r = analyze(rows, TODAY);
  assert.equal(r.findings.find((f) => f.code === "target_partial").severity, "low");
  assert.equal(r.findings.find((f) => f.code === "vulnerable_missing").severity, "med");
});

test("값 해석 — 영역·고영향·평가·대상·감독", () => {
  assert.equal(parseField("공공서비스"), "public");
  assert.equal(parseField("채용"), "employment");
  assert.equal(parseField("교통"), "safety");
  assert.equal(parseField("기타"), "other");
  assert.equal(parseHigh("미판단"), "unknown");
  assert.equal(parseHigh("예"), "yes");
  assert.equal(parseEvaluated("일부"), "partial");
  assert.equal(parseTargets("미식별"), "none");
  assert.equal(parseVulnerable("반영"), "yes");
  assert.equal(parseRights("식별"), "full");
  assert.equal(parseScope("간략"), "partial");
  assert.equal(parseFlag("완비"), "yes");
  assert.equal(parseOversight("지정·기록"), "full");
  assert.equal(parseOversight("지정"), "partial");
});

test("고영향 영역 목록에 공공서비스·채용·대출·의료·교육·안전이 있다", () => {
  assert.deepEqual(HIGH_FIELDS.sort(), ["education", "employment", "finance", "health", "public", "safety"]);
});

test("날짜·수량 해석", () => {
  assert.equal(parseDate("2026-10-14"), Date.UTC(2026, 9, 14));
  assert.equal(parseDate("2026.2.30"), null);
  assert.equal(parseCount("184,000"), 184000);
  assert.equal(parseCount("32만"), 320000);
});

test("머리글에 시스템·영역·평가가 없으면 header 오류", () => {
  const r = parseTable("이름,설명\na,b");
  assert.equal(r.ok, false);
  assert.equal(r.error, "header");
});

test("탭 구분자도 읽는다", () => {
  const t = parseTable("시스템\t영역\t평가\na\t공공서비스\t실시");
  assert.equal(t.ok, true);
  assert.equal(t.rows.length, 1);
  assert.equal(t.rows[0].fieldRaw, "공공서비스");
});

test("빈 대장은 empty", () => {
  const r = analyze("시스템,영역,평가", TODAY);
  assert.equal(r.ok, false);
  assert.equal(r.error, "empty");
});

test("CSV 내보내기 — KO/EN 머리글과 행 수", () => {
  const r = analyze(sample("bad", "ko"), TODAY);
  const ko = toCsv(r, "ko").trim().split("\n");
  const en = toCsv(r, "en").trim().split("\n");
  assert.equal(ko.length, 12);
  assert.equal(en.length, 12);
  assert.ok(ko[0].startsWith("시스템,"));
  assert.ok(en[0].startsWith("system,"));
});

test("지적은 모두 문장 코드·심각도·행을 가진다", () => {
  const r = analyze(sample("bad", "ko"), TODAY);
  for (const f of r.findings) {
    assert.equal(typeof f.code, "string");
    assert.ok(["high", "med", "low"].includes(f.severity));
    assert.ok(Array.isArray(f.records) && f.records.length >= 1);
  }
});
