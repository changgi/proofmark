/*!
 * proofmark.js — 원고 정합성 검사 엔진 (의존 0, 브라우저·Node 공용)
 *
 * 표의 합계, 본문과 표의 같은 항목 다른 값, 용어 표기 변이(자모 전도), 표·그림·각주
 * 상호참조, 장 번호 체계, 되풀이 문장, 숫자 표기, 문장부호를 셉니다.
 * 문서의 사실 여부나 문장의 품질은 판정하지 않습니다 — 세는 것만 셉니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const SIGNALS = [
  { key: "totals", max: 18 },
  { key: "figures", max: 16 },
  { key: "terms", max: 14 },
  { key: "refs", max: 12 },
  { key: "numbering", max: 10 },
  { key: "repeats", max: 12 },
  { key: "notation", max: 8 },
  { key: "punctuation", max: 10 },
];

const COUNT_UNITS = ["개", "건", "명", "곳", "종", "장", "쪽", "편", "회", "가지", "권", "부", "층", "배", "톤", "명칭"];
const PCT_UNITS = ["%", "퍼센트", "percent"];
const TOTAL_RE = /^(합계|총계|계|소계|전체|합|total|sum|subtotal)$/i;
const REF_KINDS = ["표", "그림", "도표", "각주"];
const EN_REF_KINDS = { table: "표", figure: "그림", note: "각주" };

const PARTICLES = /(은|는|이|가|의|을|를|에서|으로|로|와|과|에|도|만|보다|부터|까지)$/;

function norm(s) {
  return String(s == null ? "" : s).replace(/\s+/g, " ").trim();
}

function normKey(s) {
  return norm(s).toLowerCase();
}

function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, n));
}

/* ── 숫자 ───────────────────────────────────────────────────────────────── */

function num(cell) {
  const s = String(cell == null ? "" : cell).replace(/[\s,]/g, "").replace(/원$/, "");
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return Number(s);
}

function fmtNum(n) {
  if (!isFinite(n)) return "—";
  return new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 3 }).format(n);
}

export function gradeOf(score) {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  if (score >= 45) return "D";
  return "F";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

/* ── 문서 나누기 ────────────────────────────────────────────────────────── */

function isSeparator(line) {
  const t = String(line).trim();
  if (!t.startsWith("|")) return false;
  const cells = splitRow(t);
  return cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c.trim()));
}

function splitRow(line) {
  let t = String(line).trim();
  if (t.startsWith("|")) t = t.slice(1);
  if (t.endsWith("|")) t = t.slice(0, -1);
  const cells = [];
  let cur = "";
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (ch === "\\" && t[i + 1] === "|") {
      cur += "|";
      i++;
    } else if (ch === "|") {
      cells.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

function parseBlocks(text) {
  const lines = String(text || "").replace(/\r\n?/g, "\n").split("\n");
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (String(line).trim().startsWith("|") && isSeparator(lines[i + 1] || "")) {
      const start = i;
      const rows = [];
      rows.push(splitRow(lines[i]));
      i += 2; // 머리행 + 구분행
      while (i < lines.length && String(lines[i]).trim().startsWith("|")) {
        if (!isSeparator(lines[i])) rows.push(splitRow(lines[i]));
        i++;
      }
      out.push({ kind: "table", rows, line: start + 1, text: rows.map((r) => r.join(" | ")).join("\n"), index: out.length });
      continue;
    }
    if (!String(line).trim()) {
      i++;
      continue;
    }
    const start = i;
    const buf = [];
    while (i < lines.length && String(lines[i]).trim() && !(String(lines[i]).trim().startsWith("|") && isSeparator(lines[i + 1] || ""))) {
      buf.push(lines[i]);
      i++;
    }
    const body = buf.join("\n").trim();
    out.push({
      kind: /^#{1,6}\s/.test(body) ? "heading" : "para",
      text: body,
      line: start + 1,
      index: out.length,
    });
  }
  return out;
}

function sentencesOf(text) {
  return String(text)
    .split(/(?<=[.!?。])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/* ── 한글 자모 ──────────────────────────────────────────────────────────── */

const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
const JONG = ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];

const VOWEL_PARTS = { "ㅘ": "ㅗㅏ", "ㅙ": "ㅗㅐ", "ㅚ": "ㅗㅣ", "ㅝ": "ㅜㅓ", "ㅞ": "ㅜㅔ", "ㅟ": "ㅜㅣ", "ㅢ": "ㅡㅣ", "ㅒ": "ㅑㅣ", "ㅖ": "ㅕㅣ" };

function jamo(word) {
  let out = "";
  for (const ch of String(word)) {
    const code = ch.codePointAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const idx = code - 0xac00;
      out += CHO[Math.floor(idx / 588)];
      const v = JUNG[Math.floor((idx % 588) / 28)];
      out += VOWEL_PARTS[v] || v;
      const jong = JONG[idx % 28];
      if (jong) out += jong;
    } else {
      out += ch;
    }
  }
  return out;
}

function jamoKey(word) {
  return [...jamo(word)].sort().join("");
}

const SUFFIX = /(입니다|습니다|이다|이며|이고|이라고|라는|라고|한다|된다|했다|했고|였다|으로|에서|에게|부터|까지|보다|처럼|만큼|은|는|이|가|을|를|의|에|와|과|도|만|로)$/;

function stem(word) {
  let w = String(word);
  for (let i = 0; i < 2; i++) {
    const next = w.replace(SUFFIX, "");
    if (next === w || next.length < 2) break;
    w = next;
  }
  return w;
}

/* ── 검사 ───────────────────────────────────────────────────────────────── */

export function analyze(text, opts = {}) {
  const lang = opts.lang === "en" ? "en" : "ko";
  const src = String(text || "");
  const blocks = parseBlocks(src);
  const findings = [];
  const add = (f) => findings.push(f);

  const paragraphs = blocks.filter((b) => b.kind !== "table");
  const tables = blocks.filter((b) => b.kind === "table");
  const sentences = [];
  for (const b of paragraphs) for (const s of sentencesOf(b.text)) sentences.push({ text: s, block: b.index });

  const chars = src.replace(/\s/g, "").length;
  const stats = {
    chars: src.length,
    charsNoSpace: chars,
    paragraphs: paragraphs.filter((p) => p.kind === "para").length,
    sentences: sentences.length,
    blocks: blocks.length,
    tables: tables.length,
    tablesWithTotal: 0,
    figures: 0,
    numberKeys: 0,
    terms: 0,
    refs: 0,
    defs: 0,
  };

  /* ① 표 합계 검산 */
  let totalChecks = 0;
  const totalIssues = [];
  tables.forEach((t, ti) => {
    const rows = t.rows;
    if (!rows.length) return;
    const head = rows[0];
    let totalRow = -1;
    for (let r = 1; r < rows.length; r++) {
      if (TOTAL_RE.test(norm(rows[r][0]))) {
        totalRow = r;
        break;
      }
    }
    if (totalRow < 0) return;
    stats.tablesWithTotal++;
    const cols = Math.max(...rows.map((r) => r.length));
    for (let c = 1; c < cols; c++) {
      const stated = num(rows[totalRow][c]);
      if (stated == null) continue;
      let sum = 0;
      let seen = 0;
      for (let r = 1; r < rows.length; r++) {
        if (r === totalRow) continue;
        const v = num(rows[r][c]);
        if (v == null) continue;
        sum += v;
        seen++;
      }
      if (!seen) continue;
      totalChecks++;
      if (Math.abs(sum - stated) > 1e-9) {
        const label = norm(head[c] || `열 ${c}`);
        totalIssues.push({ table: ti + 1, col: c, label, stated, sum });
        stats.figures++;
      }
    }
  });
  if (totalIssues.length) {
    for (const it of totalIssues) {
      add({
        code: "totals_mismatch",
        severity: "high",
        block: tables[it.table - 1].index,
        data: it,
        excerpt: `합계 ${fmtNum(it.stated)} / 열 합 ${fmtNum(it.sum)}`,
      });
    }
  }

  /* ② 같은 항목, 다른 값 */
  const numberHits = [];
  const pushHit = (noun, value, unit, sentence, block) => {
    const n = norm(noun).replace(PARTICLES, "");
    if (n.length < 2) return;
    if (TOTAL_RE.test(n)) return;
    if (lang === "en" && n.length < 3) return;
    numberHits.push({ noun: n, value, unit: norm(unit), sentence, block });
  };
  for (const s of sentences) {
    const line = s.text;
    // 「키워드 370개」 · 「370개의 키워드」
    const unitAlt = [...COUNT_UNITS, ...PCT_UNITS.map((u) => u.replace("%", "\\%"))].join("|");
    const reA = new RegExp(`([가-힣]{2,10})\\s*(?:은|는|이|가|의|을|를|에서|으로|로|와|과|에|도)?\\s*(\\d[\\d,]*(?:\\.\\d+)?)\\s*(${unitAlt})`, "g");
    let m;
    while ((m = reA.exec(line))) pushHit(m[1], Number(m[2].replace(/,/g, "")), m[3].replace("\\", ""), line, s.block);
    const reB = new RegExp(`(\\d[\\d,]*(?:\\.\\d+)?)\\s*(${unitAlt})\\s*(?:의\\s*)?([가-힣]{2,10})`, "g");
    while ((m = reB.exec(line))) pushHit(m[3], Number(m[1].replace(/,/g, "")), m[2].replace("\\", ""), line, s.block);
    if (lang === "en") {
      const reEn = /\b(\d[\d,]*(?:\.\d+)?)\s*(items?|records?|files?|pages?|groups?|keywords?|sites?|meetings?|minutes?|percent)\s+(?:of\s+)?([A-Za-z]{3,20})/gi;
      while ((m = reEn.exec(line))) pushHit(m[3], Number(m[1].replace(/,/g, "")), m[2].toLowerCase().replace(/s$/, ""), line, s.block);
    }
  }
  const groups = new Map();
  for (const h of numberHits) {
    const k = `${h.unit}::${h.noun}`;
    if (!groups.has(k)) groups.set(k, []);
    const g = groups.get(k);
    if (!g.some((x) => x.value === h.value)) g.push(h);
  }
  stats.numberKeys = groups.size;
  const figureIssues = [];
  for (const [k, list] of groups) {
    if (list.length >= 2) {
      const [unit, noun] = k.split("::");
      figureIssues.push({ noun, unit, a: list[0], b: list[1], count: list.length });
      stats.figures++;
    }
  }
  for (const fi of figureIssues) {
    add({
      code: "figure_conflict",
      severity: "high",
      block: fi.a.block,
      data: { noun: fi.noun, unit: fi.unit, a: fi.a.value, b: fi.b.value, aLine: fi.a.block + 1, bLine: fi.b.block + 1 },
      excerpt: `${fi.noun} ${fmtNum(fi.a.value)}${fi.unit} / ${fmtNum(fi.b.value)}${fi.unit}`,
    });
  }

  /* ③ 용어 표기 변이 — 자모 순서 전도 */
  const tokens = new Map();
  paragraphs.forEach((b) => {
    const words = b.text.match(/[가-힣]{2,}/g) || [];
    for (const raw of words) {
      const w = stem(raw);
      if (w.length < 2) continue;
      if (!tokens.has(w)) tokens.set(w, { count: 0, block: b.index });
      tokens.get(w).count++;
    }
  });
  stats.terms = tokens.size;
  const jamoGroups = new Map();
  for (const [w, info] of tokens) {
    if (w.length < 2) continue;
    const k = jamoKey(w);
    if (!jamoGroups.has(k)) jamoGroups.set(k, []);
    jamoGroups.get(k).push({ word: w, ...info });
  }
  const variants = [];
  for (const [, list] of jamoGroups) {
    if (list.length < 2) continue;
    // 같은 자모 구성, 다른 배열 — 자모 전도 후보
    const uniq = [...new Set(list.map((x) => x.word))];
    if (uniq.length < 2) continue;
    list.sort((a, b) => b.count - a.count);
    variants.push({ a: list[0].word, b: list[1].word, aCount: list[0].count, bCount: list[1].count, block: list[1].block });
  }
  // 띄어쓰기 변이 (같은 글자, 공백만 다름)
  const spaced = new Map();
  paragraphs.forEach((b) => {
    const words = b.text.match(/[가-힣]{2,}(?:\s[가-힣]{2,})+/g) || [];
    for (const w of words) {
      const k = w.replace(/\s/g, "");
      if (k.length < 4) continue;
      spaced.set(k, (spaced.get(k) || 0) + 1);
    }
  });
  for (const [k, c] of spaced) {
    if (tokens.has(k) && tokens.get(k).count <= 3 && c <= 3) {
      variants.push({ a: k, b: k.slice(0, Math.max(2, Math.floor(k.length / 2))) + " " + k.slice(Math.max(2, Math.floor(k.length / 2))), aCount: tokens.get(k).count, bCount: c, block: 0, weak: true });
    }
  }
  for (const v of variants.slice(0, 6)) {
    add({
      code: "term_variant",
      severity: v.weak ? "low" : "med",
      block: v.block,
      data: { a: v.a, b: v.b, aCount: v.aCount, bCount: v.bCount },
      excerpt: `${v.a} / ${v.b}`,
    });
  }

  /* ④ 상호참조 */
  const refs = new Map();
  const defs = new Map();
  const refRe = /(?:〈|\[|\(|『)?\s*(표|그림|도표|각주|tables?|figures?|notes?)\s*(\d+)/gi;
  const defRe = /^\s*(?:〈|\[|【)?\s*(표|그림|도표|각주|tables?|figures?|notes?)\s*(\d+)\s*(?:(?:〉|\]|】)\s*|[.:)·\-—])/i;
  blocks.forEach((b) => {
    if (b.kind === "table") return;
    const first = b.text.split("\n")[0];
    const d = defRe.exec(first);
    if (d) {
      defs.set(`${d[1].toLowerCase()}:${d[2]}`, b.index);
      stats.defs++;
    }
    let m;
    const re = new RegExp(refRe.source, "gi");
    while ((m = re.exec(b.text))) {
      refs.set(`${m[1].toLowerCase()}:${m[2]}`, b.index);
    }
  });
  // table captions like 「〈표 1〉 모듈 구조」 already counted by defRe.
  const refKeys = [...refs.keys()];
  stats.refs = refKeys.length;
  const missingRefs = refKeys.filter((k) => !defs.has(k));
  for (const k of missingRefs) {
    const [kind, n] = k.split(":");
    add({
      code: "ref_missing",
      severity: "high",
      block: refs.get(k),
      data: { kind, n },
      excerpt: `${kind} ${n}`,
    });
  }
  const unusedDefs = [...defs.keys()].filter((k) => !refs.has(k));
  for (const k of unusedDefs.slice(0, 3)) {
    const [kind, n] = k.split(":");
    add({ code: "ref_unused", severity: "low", block: defs.get(k), data: { kind, n }, excerpt: `${kind} ${n}` });
  }

  /* ⑤ 장 번호 체계 */
  const numbered = [];
  paragraphs.forEach((b) => {
    const first = b.text.split("\n")[0].trim().replace(/^#{1,6}\s*/, "");
    const m = /^(\d{1,3})\.\s+\S/.exec(first);
    if (m) numbered.push({ n: Number(m[1]), block: b.index });
  });
  const numIssues = [];
  let expect = numbered.length ? numbered[0].n : 1;
  const seen = new Set();
  for (const it of numbered) {
    if (seen.has(it.n)) numIssues.push({ type: "dup", n: it.n, block: it.block });
    seen.add(it.n);
    if (it.n !== expect && !seen.has(expect)) numIssues.push({ type: "gap", expect, found: it.n, block: it.block });
    expect = it.n + 1;
    while (seen.has(expect)) expect++;
  }
  for (const it of numIssues.slice(0, 5)) {
    add({
      code: it.type === "dup" ? "numbering_dup" : "numbering_gap",
      severity: "med",
      block: it.block,
      data: it,
      excerpt: it.type === "dup" ? `${it.n}.` : `${it.expect} → ${it.found}`,
    });
  }

  /* ⑥ 되풀이 문장 */
  const longSentences = sentences.filter((s) => {
    const n = s.text.replace(/[\s\p{P}]/gu, "");
    return n.length >= (lang === "en" ? 42 : 24);
  });
  const repeatPairs = [];
  const keyed = longSentences.map((s) => ({
    ...s,
    k: s.text.replace(/[\s\p{P}]/gu, "").toLowerCase(),
    sh: shingles(s.text.replace(/[\s\p{P}]/gu, "").toLowerCase()),
  }));
  for (let i = 0; i < keyed.length; i++) {
    for (let j = i + 1; j < keyed.length; j++) {
      const a = keyed[i];
      const b = keyed[j];
      if (a.k === b.k || jaccard(a.sh, b.sh) >= 0.82) {
        repeatPairs.push({ a, b });
        break;
      }
    }
  }
  for (const p of repeatPairs.slice(0, 4)) {
    add({
      code: "sentence_repeat",
      severity: "med",
      block: p.b.block,
      data: { aLine: p.a.block + 1, bLine: p.b.block + 1 },
      excerpt: p.b.text.slice(0, 48),
    });
  }

  /* ⑦ 숫자 표기 */
  const notationIssues = [];
  paragraphs.forEach((b) => {
    const re = /(?<![\d.,#-])(\d{4,})(?![\d.,%])/g;
    let m;
    while ((m = re.exec(b.text))) {
      const v = Number(m[1]);
      if (v >= 1900 && v <= 2099) continue; // 연도
      notationIssues.push({ type: "comma", value: m[1], block: b.index });
    }
  });
  // 같은 항목의 소수 자릿수 변이
  const decGroups = new Map();
  for (const h of numberHits) {
    const dec = String(h.value).split(".")[1];
    if (!dec) continue;
    const k = `${h.unit}::${h.noun}`;
    if (!decGroups.has(k)) decGroups.set(k, { lens: new Set(), block: h.block });
    const g = decGroups.get(k);
    if (!g.lens.has(dec.length)) {
      g.lens.add(dec.length);
      g.block = h.block;
    }
  }
  for (const [k, g] of decGroups) {
    if (g.lens.size > 1) {
      const [unit, noun] = k.split("::");
      notationIssues.push({ type: "decimal", noun, unit, block: g.block });
    }
  }
  for (const it of notationIssues.slice(0, 6)) {
    add({
      code: it.type === "comma" ? "comma_missing" : "decimal_mixed",
      severity: "low",
      block: it.block,
      data: it,
      excerpt: it.type === "comma" ? it.value : it.noun,
    });
  }

  /* ⑧ 문장부호·공백 */
  const punct = [];
  paragraphs.forEach((b) => {
    const t = b.text;
    if (/ {2,}/.test(t.replace(/\n/g, " "))) {
      const n = (t.match(/ {2,}/g) || []).length;
      punct.push({ type: "doubleSpace", block: b.index, count: n });
    }
    if (/\s+[,.;:!?]/.test(t)) punct.push({ type: "spaceBefore", block: b.index });
    if (/\.\.[^.]|。。/.test(t)) punct.push({ type: "doublePeriod", block: b.index });
    if ((t.match(/[!?]/g) || []).length > 6) punct.push({ type: "marks", block: b.index });
    const tight = /[.!?](?=[가-힣A-Za-z])/.exec(t);
    if (tight) punct.push({ type: "tight", block: b.index, sample: t.slice(Math.max(0, tight.index - 8), tight.index + 10) });
    const dq = (t.match(/[“”]/g) || []).length;
    if (dq % 2 === 1) punct.push({ type: "quotes", block: b.index });
  });
  for (const p of punct.slice(0, 8)) {
    add({
      code: `punct_${p.type}`,
      severity: "low",
      block: p.block,
      data: p,
      excerpt: p.sample || "",
    });
  }

  /* 짧은 문서 */
  if (chars < 200) {
    add({ code: "thin_text", severity: "low", block: 0, data: { chars }, excerpt: `${chars}자` });
  }
  const hasTable = tables.length > 0;
  if (!hasTable) add({ code: "no_table", severity: "low", block: 0, data: {}, excerpt: "" });

  /* ── 점수 ───────────────────────────────────────────────────────────── */
  const sig = {};
  const penalty = (base, per, count) => clamp(base - per * count, 0, base);

  sig.totals = {
    max: 18,
    score: totalChecks === 0 ? 18 : penalty(18, 9, totalIssues.length),
    count: totalIssues.length,
    checks: totalChecks,
  };
  sig.figures = {
    max: 16,
    score: penalty(16, 5, figureIssues.length),
    count: figureIssues.length,
    keys: stats.numberKeys,
  };
  sig.terms = {
    max: 14,
    score: penalty(14, 6, variants.filter((v) => !v.weak).length) - variants.filter((v) => v.weak).length,
    count: variants.length,
    tokens: stats.terms,
  };
  sig.terms.score = clamp(sig.terms.score, 0, 14);
  sig.refs = {
    max: 12,
    score: penalty(12, 4, missingRefs.length),
    count: missingRefs.length,
    refs: stats.refs,
    defs: stats.defs,
  };
  sig.numbering = {
    max: 10,
    score: penalty(10, 3, numIssues.length),
    count: numIssues.length,
    numbered: numbered.length,
  };
  sig.repeats = {
    max: 12,
    score: penalty(12, 3, repeatPairs.length),
    count: repeatPairs.length,
    longSentences: longSentences.length,
  };
  sig.notation = {
    max: 8,
    score: penalty(8, 2, notationIssues.length),
    count: notationIssues.length,
  };
  sig.punctuation = {
    max: 10,
    score: penalty(10, 1, punct.length),
    count: punct.length,
  };

  let total = 0;
  for (const s of SIGNALS) total += sig[s.key].score;
  // 200자 미만은 표·참조를 점검할 것이 없다 — 일관성을 주장할 수 없으므로 상한을 둔다.
  if (chars < 200) total = Math.min(total, 50);
  total = Math.round(total * 10) / 10;

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity] || a.block - b.block);

  return {
    lang,
    score: total,
    grade: gradeOf(total),
    band: bandOf(total),
    signals: sig,
    findings,
    stats,
    blocks,
    version: VERSION,
    ruleDate: RULE_DATE,
  };
}

function shingles(s) {
  const out = new Set();
  const n = 4;
  for (let i = 0; i + n <= s.length; i++) out.add(s.slice(i, i + n));
  return out;
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}

/* ── 내보내기 ───────────────────────────────────────────────────────────── */

export function toCSV(r) {
  const head = ["severity", "code", "line", "excerpt"];
  const rows = r.findings.map((f) => [f.severity, f.code, String(f.block + 1), f.excerpt || ""]);
  const esc = (v) => '"' + String(v).replace(/"/g, '""') + '"';
  return "\uFEFF" + [head, ...rows].map((row) => row.map(esc).join(",")).join("\r\n") + "\r\n";
}

export function escapeHtml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
