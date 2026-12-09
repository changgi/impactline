/*!
 * samples.js — Impactline 표본 대장 두 벌(KO/EN). 한빛복지공단과 시스템은 모두 가상이다.
 * 실제 기관·개인·모델 이름은 담지 않는다.
 */

const KO_HEAD = [
  "시스템", "영역", "고영향", "평가", "대상", "취약계층", "기본권", "영향범위",
  "지표", "사용행태", "조치", "감독", "공개", "문서", "점검일", "사용인원",
].join(",");

const KO_BAD = [
  KO_HEAD,
  "복지급여 자격 판정 AI,공공서비스,예,실시,식별,반영,식별,서술,있음,기록,완비,지정·기록,공개,보관,2026-10-14,184000",
  "채용 서류 스크리닝,채용,예,일부,일부,미반영,식별,간략,있음,미기록,일부,지정,공개,보관,2025-06-02,9400",
  "민원 답변 챗봇,공공서비스,미판단,미실시,미식별,미확인,미식별,없음,없음,미기록,없음,미지정,미공개,미보관,—,320000",
  "대출 심사 보조,대출,예,실시,식별,반영,식별,서술,있음,기록,완비,지정·기록,공개,보관,2026-09-30,26000",
  "교육 성취도 분석,교육,예,일부,식별,미반영,일부,간략,없음,미기록,일부,지정,미공개,보관,2025-11-11,48000",
  "교통 흐름 제어,교통,예,실시,식별,반영,식별,서술,있음,기록,일부,지정·기록,공개,미보관,2026-08-21,120000",
  "에너지 수요 예측,에너지,아니오,미실시,미식별,미확인,미식별,없음,없음,미기록,없음,미지정,미공개,미보관,2026-01-05,5000",
  "상담 녹취 요약,기타,미판단,일부,일부,미확인,미식별,없음,없음,미기록,없음,미지정,미공개,미보관,—,21000",
  "수급자 이상징후 탐지,공공서비스,예,실시,식별,반영,식별,서술,있음,기록,일부,지정,공개,보관,2026-11-02,73000",
  "문서 분류 보조,기타,아니오,실시,식별,반영,식별,서술,있음,기록,완비,지정·기록,공개,보관,2026-07-19,15000",
  "장애인 이동 지원 경로,공공서비스,예,실시,식별,반영,식별,서술,있음,기록,완비,지정·기록,공개,보관,2026-06-30,28000",
].join("\n");

const KO_CLEAN = [
  KO_HEAD,
  "복지급여 자격 판정 AI,공공서비스,예,실시,식별,반영,식별,서술,있음,기록,완비,지정·기록,공개,보관,2026-10-14,184000",
  "채용 서류 스크리닝,채용,예,실시,식별,반영,식별,서술,있음,기록,완비,지정·기록,공개,보관,2026-09-02,9400",
  "대출 심사 보조,대출,예,실시,식별,반영,식별,서술,있음,기록,완비,지정·기록,공개,보관,2026-09-30,26000",
  "교육 성취도 분석,교육,예,실시,식별,반영,식별,서술,있음,기록,완비,지정·기록,공개,보관,2026-11-11,48000",
  "교통 흐름 제어,교통,예,실시,식별,반영,식별,서술,있음,기록,완비,지정·기록,공개,보관,2026-08-21,120000",
  "수급자 이상징후 탐지,공공서비스,예,실시,식별,반영,식별,서술,있음,기록,완비,지정·기록,공개,보관,2026-11-02,73000",
].join("\n");

const EN_HEAD = [
  "system", "field", "high impact", "assessment", "targets", "vulnerable", "rights", "scope",
  "metrics", "usage", "mitigation", "oversight", "disclosure", "documentation", "checked", "users",
].join(",");

const EN_BAD = [
  EN_HEAD,
  "Benefit eligibility AI,public service,yes,done,identified,included,identified,described,yes,yes,yes,named and recorded,published,yes,2026-10-14,184000",
  "Hiring screening,employment,yes,partial,partial,excluded,identified,brief,yes,no,partial,named,published,yes,2025-06-02,9400",
  "Civil complaint chatbot,public service,undecided,none,none,unknown,none,none,no,no,no,none,not published,no,—,320000",
  "Loan assessment support,credit,yes,done,identified,included,identified,described,yes,yes,yes,named and recorded,published,yes,2026-09-30,26000",
  "Learning outcome analysis,education,yes,partial,identified,excluded,partial,brief,no,no,partial,named,not published,yes,2025-11-11,48000",
  "Traffic flow control,safety,yes,done,identified,included,identified,described,yes,yes,partial,named and recorded,published,no,2026-08-21,120000",
  "Energy demand forecast,energy,no,none,none,unknown,none,none,no,no,no,none,not published,no,2026-01-05,5000",
  "Call transcript summary,other,undecided,partial,partial,unknown,none,none,no,no,no,none,not published,no,—,21000",
  "Benefit anomaly detection,public service,yes,done,identified,included,identified,described,yes,yes,partial,named,published,yes,2026-11-02,73000",
  "Document classification support,other,no,done,identified,included,identified,described,yes,yes,yes,named and recorded,published,yes,2026-07-19,15000",
  "Accessible route planning,public service,yes,done,identified,included,identified,described,yes,yes,yes,named and recorded,published,yes,2026-06-30,28000",
].join("\n");

const EN_CLEAN = [
  EN_HEAD,
  "Benefit eligibility AI,public service,yes,done,identified,included,identified,described,yes,yes,yes,named and recorded,published,yes,2026-10-14,184000",
  "Hiring screening,employment,yes,done,identified,included,identified,described,yes,yes,yes,named and recorded,published,yes,2026-09-02,9400",
  "Loan assessment support,credit,yes,done,identified,included,identified,described,yes,yes,yes,named and recorded,published,yes,2026-09-30,26000",
  "Learning outcome analysis,education,yes,done,identified,included,identified,described,yes,yes,yes,named and recorded,published,yes,2026-11-11,48000",
  "Traffic flow control,safety,yes,done,identified,included,identified,described,yes,yes,yes,named and recorded,published,yes,2026-08-21,120000",
  "Benefit anomaly detection,public service,yes,done,identified,included,identified,described,yes,yes,yes,named and recorded,published,yes,2026-11-02,73000",
].join("\n");

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? EN_CLEAN : KO_CLEAN;
  return en ? EN_BAD : KO_BAD;
}
