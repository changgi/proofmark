import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { analyze, gradeOf, bandOf, toCSV, escapeHtml } from "../assets/proofmark.js";

const read = (f) => fs.readFileSync(path.join(process.cwd(), "data", f), "utf8");
const heavyKo = read("sample-heavy-ko.md");
const cleanKo = read("sample-clean-ko.md");
const heavyEn = read("sample-heavy-en.md");
const cleanEn = read("sample-clean-en.md");

const codes = (r) => r.findings.map((f) => f.code);
const has = (r, code) => codes(r).includes(code);

describe("표 합계 검산", () => {
  it("합계 행과 열을 더해 불일치를 찾는다", () => {
    const r = analyze(`| 항목 | 수 |
| --- | --- |
| 가 | 10 |
| 나 | 20 |
| 합계 | 25 |
`);
    expect(has(r, "totals_mismatch")).toBe(true);
    const f = r.findings.find((x) => x.code === "totals_mismatch");
    expect(f.data.sum).toBe(30);
    expect(f.data.stated).toBe(25);
  });

  it("맞는 합계는 문제로 세지 않는다", () => {
    const r = analyze(`| 항목 | 수 |
| --- | --- |
| 가 | 10 |
| 나 | 20 |
| 합계 | 30 |
`);
    expect(has(r, "totals_mismatch")).toBe(false);
    expect(r.signals.totals.checks).toBe(1);
    expect(r.signals.totals.count).toBe(0);
  });

  it("합계 행이 없는 표는 검산하지 않는다", () => {
    const r = analyze(`| 항목 | 수 |
| --- | --- |
| 가 | 10 |
`);
    expect(r.signals.totals.score).toBe(18);
    expect(r.signals.totals.checks).toBe(0);
  });
});

describe("같은 항목 다른 값", () => {
  it("본문의 두 값을 짝지어 찾는다", () => {
    const r = analyze("전체 키워드는 370개다. 다시 세니 전체 키워드는 345개다.");
    const f = r.findings.find((x) => x.code === "figure_conflict");
    expect(f.data.noun).toBe("키워드");
    expect([f.data.a, f.data.b]).toEqual([370, 345]);
  });

  it("한 번만 적힌 수치는 문제가 아니다", () => {
    const r = analyze("표본은 1,234건이고 오류는 38건이다.");
    expect(has(r, "figure_conflict")).toBe(false);
  });
});

describe("용어 표기 변이", () => {
  it("자모 순서가 뒤바뀐 표기를 찾는다", () => {
    const r = analyze("첫째는 분리와 공유의 원칙이다. 셋째는 자동 학습의 우너칙이다.");
    const f = r.findings.find((x) => x.code === "term_variant");
    expect(f).toBeTruthy();
    expect([f.data.a, f.data.b].sort()).toEqual(["우너칙", "원칙"].sort());
  });

  it("조사가 붙은 같은 단어를 변이로 세지 않는다", () => {
    const r = analyze("원칙은 중요하다. 원칙을 지키면 기록이 남는다. 원칙에 따라 처리한다.");
    expect(has(r, "term_variant")).toBe(false);
  });
});

describe("상호참조", () => {
  it("정의 없는 참조를 찾는다", () => {
    const r = analyze("자세한 내용은 표 5를 참고한다.");
    const f = r.findings.find((x) => x.code === "ref_missing");
    expect(f.data.kind).toBe("표");
    expect(f.data.n).toBe("5");
  });

  it("정의가 있으면 문제가 아니다", () => {
    const r = analyze("〈표 1〉 그룹별 수치\n\n표 1에서 보듯 55개다.");
    expect(has(r, "ref_missing")).toBe(false);
  });

  it("영문 참조도 같은 규칙으로 센다", () => {
    const r = analyze("See Table 5 for details.", { lang: "en" });
    expect(r.findings.some((f) => f.code === "ref_missing" && f.data.kind === "table")).toBe(true);
  });
});

describe("장 번호·되풀이·표기·부호", () => {
  it("건너뛴 장 번호를 찾는다", () => {
    const r = analyze("1. 하나\n\n2. 둘\n\n4. 넷");
    const f = r.findings.find((x) => x.code === "numbering_gap");
    expect(f.data.expect).toBe(3);
    expect(f.data.found).toBe(4);
  });

  it("같은 문장을 두 번 쓰면 찾는다", () => {
    const s = "기록은 맥락과 함께 읽어야 하며, 그 맥락이 사라지면 기록은 증거가 되지 못한다.";
    const r = analyze(`${s}\n\n${s}`);
    expect(has(r, "sentence_repeat")).toBe(true);
  });

  it("천 단위 쉼표가 빠진 숫자를 찾는다", () => {
    const r = analyze("표본은 1234건이다.");
    expect(has(r, "comma_missing")).toBe(true);
  });

  it("연도는 쉼표 문제로 세지 않는다", () => {
    const r = analyze("2026년에 조사했다.");
    expect(has(r, "comma_missing")).toBe(false);
  });

  it("이중 공백과 부호 앞 공백을 찾는다", () => {
    const r = analyze("기록은  중요하다 , 그리고 오래 남는다.");
    expect(has(r, "punct_doubleSpace")).toBe(true);
    expect(has(r, "punct_spaceBefore")).toBe(true);
  });
});

describe("점수와 등급", () => {
  it("표본 원고 점수", () => {
    expect(analyze(heavyKo).score).toBe(42);
    expect(analyze(heavyKo).grade).toBe("F");
    expect(analyze(cleanKo).score).toBe(100);
    expect(analyze(cleanKo).grade).toBe("A+");
    expect(analyze(heavyEn, { lang: "en" }).score).toBe(58);
    expect(analyze(cleanEn, { lang: "en" }).score).toBe(100);
  });

  it("신호 가중치 합이 100이다", () => {
    const r = analyze(cleanKo);
    const sum = Object.values(r.signals).reduce((a, s) => a + s.max, 0);
    expect(sum).toBe(100);
  });

  it("등급 경계", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(90)).toBe("A+");
    expect(gradeOf(89.9)).toBe("A");
    expect(gradeOf(70)).toBe("B");
    expect(gradeOf(45)).toBe("D");
    expect(gradeOf(44.9)).toBe("F");
    expect(bandOf(90)).toBe("ready");
    expect(bandOf(70)).toBe("partial");
    expect(bandOf(69.9)).toBe("poor");
  });

  it("빈 원고는 짧은 문서로 알린다", () => {
    const r = analyze("짧다");
    expect(has(r, "thin_text")).toBe(true);
  });
});

describe("내보내기", () => {
  it("CSV는 BOM으로 시작하고 발견을 담는다", () => {
    const csv = toCSV(analyze(heavyKo));
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain("totals_mismatch");
    expect(csv.split("\r\n").length).toBeGreaterThan(5);
  });

  it("HTML 이스케이프", () => {
    expect(escapeHtml("<a & b>")).toBe("&lt;a &amp; b&gt;");
  });
});

describe("표본 파일", () => {
  it("고칠 곳이 많은 표본은 높은 심각도가 3건 이상", () => {
    const r = analyze(heavyKo);
    expect(r.findings.filter((f) => f.severity === "high").length).toBeGreaterThanOrEqual(3);
    expect(r.stats.tables).toBe(2);
  });

  it("정합성이 맞은 표본은 발견이 없다", () => {
    expect(analyze(cleanKo).findings.length).toBe(0);
    expect(analyze(cleanEn, { lang: "en" }).findings.length).toBe(0);
  });
});
