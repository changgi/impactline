#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Impactline 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Impactline — did this AI pass its impact assessment",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Did this AI pass its impact assessment",
        "og:description": "Paste a high-impact AI register and Impactline judges classification, assessment, affected people, rights, metrics, mitigation, oversight and records — with unassessed systems and unowned decisions pointed out by row. The register is never sent.",
        "twitter:title": "Impactline — did this AI pass its impact assessment",
        "twitter:description": "A high-impact field marked no, rights left uncounted, decisions without an overseer, measures without a document — by system.",
        "description": "Judge a high-impact AI register on classification, assessment, affected people, rights and scope, metrics and usage, mitigation, human oversight and records, and see which system sits outside the assessment, by row. The register never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Impactline 홈": "Impactline home",
    "고영향 AI 영향평가 판정": "High-impact AI assessment check",
    "주요 섹션": "Main sections",
    "대장": "Register",
    "판정": "Verdict",
    "시스템": "Systems",
    "할 일": "To do",
    "보고서": "Report",
    "기준": "Rules",
    "대장 넣기로 바로 가기": "Skip to the register",
    # ── 히어로 ───────────────────────────────────────────────────
    "이 AI는": "Has this AI",
    "영향평가를 통과했는가": "passed its impact assessment",
    "고영향 AI 대장을 그대로 넣으면 시스템마다 여덟 신호 — 고영향 판단, 영향평가, 영향 대상, 기본권과 범위, 지표와 사용행태, 위험 조치, 인간 감독, 문서와 공개 — 를 견주어 평가 없이 배포된 시스템, 취약계층을 세지 않은 평가, 감독자 없는 결정, 문서로 남지 않은 조치를 행 번호로 짚습니다. 고영향인지는 활용 영역이 정하고, 영향평가는 대상과 기본권을 먼저 적어야 나머지가 성립합니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste a high-impact AI register as it is: for each system eight signals — classification, assessment, affected people, rights and scope, metrics and usage, mitigation, human oversight, and records with disclosure — are compared, and systems shipped without an assessment, assessments that never counted vulnerable groups, decisions without an overseer and measures that never became a document are pointed out by row. The field decides whether AI is high-impact, and an assessment stands only once the affected people and rights are written first. The register is neither stored nor sent.",
    "바로 판정하기": "Judge the sample",
    "내 대장 넣기": "Try my own register",
    "판정 기준": "Verdict rules",
    "판정 신호": "decision signals",
    "대장 열": "register columns",
    "표본 시스템": "sample systems",
    "전송": "sent",
    "표본 · 한빛복지공단 2026년 AI 영향평가 대장": "Sample · Hanbit Welfare Agency, 2026 AI impact assessment register",
    "11개 시스템 · 지적 55건": "11 systems · 55 findings",
    "지적 55건": "55 findings",
    "영향 대상": "Affected people",
    "기본권·범위": "Rights and scope",
    "위험 조치": "Mitigation",
    "인간 감독": "Human oversight",
    "민원 답변 챗봇": "Civil complaint chatbot",
    "미실시": "not assessed",
    "채용 서류 스크리닝": "Hiring screening",
    "일부·미반영": "partial · excluded",
    "에너지 수요 예측": "Energy demand forecast",
    "고영향 아님": "marked not high-impact",
    "높은 지적": "high findings",
    "문서 없음": "no document",
    # ── 01 대장 ──────────────────────────────────────────────────
    "01 — 대장": "01 — Register",
    "AI 영향평가 대장을 그대로 넣으세요": "Paste the AI impact assessment register as it is",
    "머리글 한 줄과 시스템 한 건마다 한 줄이면 됩니다. 쉼표·탭·엑셀에서 복사한 표를 모두 받습니다. 모델 파일이나 학습데이터, 개인정보는 넣을 필요가 없고, 넣지 않는 것이 맞습니다 — 이 도구는 평가와 관리의 상태만 봅니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per system is enough. Commas, tabs and a table copied from a spreadsheet all work. Model files, training data and personal data need not be entered, and should not be — this tool sees only how assessment and oversight are managed. The register is read in the browser only.",
    "고영향 AI 영향평가 대장": "High-impact AI impact assessment register",
    "대장 파일 고르기": "Choose a register file",
    "표본 — 평가 밖의 시스템": "Sample — systems outside the assessment",
    "표본 — 갖춘 대장": "Sample — a complete register",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글 예 — 시스템, 영역, 고영향, 평가, 대상, 취약계층, 기본권, 영향범위, 지표, 사용행태, 조치, 감독, 공개, 문서, 점검일, 사용인원. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다. 고영향은 예·아니오·미판단, 평가는 실시·일부·미실시, 대상·기본권은 식별·일부·미식별, 조치는 완비·일부·없음, 감독은 지정·기록·지정·미지정 가운데 하나로 적으면 됩니다.": "Header example — system, field, high impact, assessment, targets, vulnerable, rights, scope, metrics, usage, mitigation, oversight, disclosure, documentation, checked, users. Column names may differ slightly; absent columns are skipped. Write high impact as yes, no or undecided; assessment as done, partial or none; targets and rights as identified, partial or none; mitigation as complete, partial or none; oversight as named and recorded, named or none.",
    # ── 02 판정 ──────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "이 대장은 AI가 기본권을 살폈다고 말할 수 있는가": "Can this register say AI examined fundamental rights",
    "신호별 점수는 시스템과 항목마다의 충족 비율을 합한 값입니다. 여기에 높은 지적이 붙은 시스템의 비율만큼 감점을 적용합니다 — 한 시스템이라도 평가 밖에 있다면 나머지가 좋아도 그 대장을 근거로 삼을 수 없기 때문입니다. 영향평가는 문서 한 장이 아니라 대상·기본권·영향 범위·지표·조치·감독이 이어지는 사슬이고, 한 칸이 비면 결정을 설명할 수 없습니다.": "Each signal score sums the pass rate across systems and items. A deduction is then applied for the share of systems carrying a high finding — a register with even one system outside the assessment cannot be relied on just because the rest look good. An impact assessment is not a document but a chain of affected people, rights, extent, metrics, mitigation and oversight, and one empty link leaves the decision unexplained.",
    "AI 영향평가 점수": "AI impact assessment score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    # ── 03 시스템 ────────────────────────────────────────────────
    "03 — 시스템": "03 — Systems",
    "어느 시스템이 평가 밖에 있나": "Which system sits outside the assessment",
    "막대 하나가 시스템 한 건이고, 길이는 그 시스템이 영향을 미치는 인원입니다(로그 눈금). 지적이 많은 시스템일수록 위에 섭니다. 표는 시스템마다 영역·고영향·평가·감독과 그 행의 판정을 보여 줍니다 — ‘고침’이 붙은 시스템은 지금 설명할 수 없는 결정을 하고 있다는 뜻입니다.": "Each bar is one system and its length is the number of people it affects (log scale). A system with more findings rises higher. The table shows, for every system, its field, high-impact status, assessment and oversight with that row's verdict — “fix” means the system is making a decision it cannot explain.",
    "고영향 영역": "high-impact fields",
    "평가 실시": "assessed",
    "미실시": "not assessed",
    "시스템별 영향 인원과 지적": "People affected and findings by system",
    "지적 없음 또는 낮음": "no finding or low",
    "보통 지적": "medium findings",
    "시스템별 대장": "Register by system",
    "영역": "Field",
    "고영향": "High impact",
    "평가": "Assessment",
    "감독": "Oversight",
    "문서": "Document",
    # ── 04 할 일 ─────────────────────────────────────────────────
    "04 — 할 일": "04 — To do",
    "이번에 바꿀 세 가지": "Three things to change now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 새 모델을 사는 일보다 먼저, 고영향 영역에 있으면서 ‘아니오’로 적힌 시스템과 평가 없이 돌아가는 시스템을 목록에 올리는 것이 순서입니다 — 그 목록이 없으면 예산도 일정도 잡히지 않습니다. 고친 뒤 같은 대장을 다시 넣어 점수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most. Before buying a new model, put on the list the systems in high-impact fields marked no and the systems running without an assessment — without that list, neither budget nor schedule follows. After fixing, put the same register back in and record how the score moved.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ────────────────────────────────────────────────
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Numbers with their conditions",
    "문장마다 그 숫자가 나온 조건(시스템 수, 고영향 영역 시스템 수, 적용한 기준과 그 근거)을 함께 적습니다. 이 보고서는 대장을 대신 고치지 않고, AI 도입 심의·감사·정보화 사업 평가에 올릴 근거만 남깁니다.": "Every sentence carries the conditions behind its number — how many systems, how many in high-impact fields, which rules and on what basis. This report does not fix the register; it leaves only the grounds for an AI adoption review, an audit or an IT project appraisal.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 기준 ──────────────────────────────────────────────────
    "06 — 기준": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "고영향인지 먼저 정한다": "Decide high impact first",
    "「인공지능 발전과 신뢰 기반 조성 등에 관한 기본법」 제2조 제4호는 고영향 인공지능을 에너지 공급, 먹는물 생산, 보건의료, 의료기기, 원자력시설, 생체인식 수사, 채용·대출 심사, 교통 운영, 국가기관등의 공공서비스 의사결정, 학생 평가 등에서 사람의 생명·신체·기본권에 중대한 영향을 미치는 시스템으로 정의합니다. 제33조는 사업자가 고영향 해당 여부를 사전에 검토하도록 합니다. 그래서 이 도구는 고영향 영역에 있으면서 ‘아니오’로 적힌 시스템을 높은 지적으로 봅니다 — 아니라고 적었다고 면제되지 않습니다.": "Article 2(4) of the AI Development and Trust Framework Act defines high-impact AI as a system used in energy supply, drinking-water production, health care, medical devices, nuclear facilities, biometric criminal investigation, hiring and credit assessment, transport operation, public-service decisions by state institutions, or student assessment, where it materially affects life, safety or fundamental rights. Article 33 requires the provider to review whether it is high-impact beforehand. This tool therefore treats a system in a high-impact field marked no as a high finding — writing no does not exempt it.",
    "평가는 일곱 항목을 묻는다": "An assessment asks seven things",
    "법 제35조의 영향평가는 시행령 제28조에서 일곱 항목을 정합니다 — 영향받을 개인·집단의 식별(취약계층의 특성 반영), 기본권 유형의 식별, 사회적·경제적 영향의 내용과 범위, 사용 행태, 정량·정성 평가지표와 결과산출 방식, 위험의 예방·완화·손실 복구, 개선 이행계획. 대상과 기본권이 비면 나머지 항목은 문장이 아니라 추측이 됩니다. 이 도구는 대상·기본권·범위·지표·조치를 각각의 신호로 셉니다.": "The impact assessment under Article 35 is set out in Article 28 of the Enforcement Decree as seven items — identifying the individuals and groups affected (reflecting the characteristics of vulnerable groups), identifying the types of fundamental rights, the content and extent of social and economic impact, usage patterns, quantitative and qualitative indicators and how results are produced, prevention, mitigation and recovery from risk, and an improvement plan. With affected people and rights left blank, the rest is guesswork rather than a statement. This tool counts people, rights, extent, metrics and mitigation as separate signals.",
    "감독과 문서가 없으면 평가는 종이뿐": "Without oversight and records an assessment is paper",
    "법 제34조는 고영향 인공지능 사업자에게 위험관리방안, 결과와 기준·학습데이터 개요의 설명방안, 이용자 보호방안, 사람의 관리·감독, 조치 내용을 확인할 수 있는 문서의 작성·보관을 요구하고, 시행령 제27조는 그 내용을 사업장·홈페이지에 게시하도록 합니다. 감독자도 문서도 없으면 평가는 발표자료로 끝나고, 결정이 잘못됐을 때 멈출 사람도 근거도 남지 않습니다.": "Article 34 requires a high-impact AI provider to establish risk management, an explanation of results and the main criteria and training data, user protection, human management and oversight, and to document and keep the measures so they can be verified; Article 27 of the Enforcement Decree requires those measures to be posted at the workplace or on the website. Without an overseer and a document, the assessment ends as a slide deck, leaving neither a person to stop a wrong decision nor grounds to explain it.",
    "이 도구는 대장에 적힌 값만 봅니다. 모델의 성능·편향 수치, 학습데이터의 적법성, 실제 결정이 공정한지는 확인하지 못합니다. 고영향 해당 여부의 최종 확인은 과학기술정보통신부에 요청할 수 있고(법 제33조), 영향평가의 구체적 방법은 고시와 기관 기준을 먼저 따르세요. 이 도구는 판정 보조이며 법률 자문이 아닙니다.": "This tool sees only the values written in the register. It cannot judge model performance or bias, the lawfulness of training data, or whether actual decisions are fair. Final confirmation of high-impact status can be requested from the Ministry of Science and ICT (Article 33), and for the detailed method of assessment follow the notice and your institution's rules first. This tool assists a judgement; it is not legal advice.",
    # ── 바닥글 ───────────────────────────────────────────────────
    "고영향 AI 대장을 고영향 판단·영향평가·영향 대상·기본권과 범위·지표와 사용행태·위험 조치·인간 감독·문서와 공개의 여덟 신호로 판정하고, 평가 밖에 있는 시스템을 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a high-impact AI register on eight signals — classification, assessment, affected people, rights and scope, metrics and usage, mitigation, human oversight, and records with disclosure — and points out the system outside the assessment, by row. The register is neither stored nor sent anywhere.",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "How to use",
    "MIT 라이선스": "MIT License",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Changgi Song · MIT License · no personal data (no server)",
    "버전": "version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the register in your browser. Turn JavaScript on.",
    "표본 AI 영향평가 대장의 판정 요약": "Verdict summary of the sample AI impact assessment register",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "심각도 필터": "Severity filter",
    "바닥글 링크": "Footer links",
}


def main() -> None:
    out = ROOT / "data" / "i18n-ko-en.json"
    out.write_text(json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(DICT) - 3} keys → {out}")


if __name__ == "__main__":
    main()
