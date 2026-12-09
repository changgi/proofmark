/*!
 * app.js — Proofmark 화면. 판정은 proofmark.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, SIGNALS, gradeOf, VERSION, RULE_DATE, escapeHtml } from "./proofmark.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const KIND = { ko: { 표: "표", 그림: "그림", 도표: "도표", 각주: "각주", table: "표", figure: "그림", note: "각주" }, en: { 표: "Table", 그림: "Figure", 도표: "Chart", 각주: "Note", table: "Table", figure: "Figure", note: "Note" } };
const kind = (k) => KIND[EN ? "en" : "ko"][k] || k;

const T = {
  ko: {
    ready: (s) => `${NF.format(s.chars)}자 · ${s.paragraphs}문단 · ${s.sentences}문장 · 표 ${s.tables}개`,
    empty: "원고를 기다리는 중입니다.",
    noDoc: "점검할 원고가 없습니다.",
    band: {
      ready: "정합성 양호 — 표시된 곳만 확인하면 됩니다",
      partial: "부분 정합 — 고칠 자리가 남아 있습니다",
      poor: "정합성 미흡 — 수정본의 표시부터 보세요",
    },
    scoreNote: (v) => `규칙 ${v}`,
    signalsNote: (n) => `${n} / 8 신호 충족`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "어긋난 자리를 찾지 못했습니다. 남은 것은 사람이 확인할 몫입니다.",
    none: "없음",
    unit: (n) => `${n}건`,
    markedNote: (n, t) => `${n}곳 표시 · 표 ${t}개`,
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 브라우저 권한을 확인해 주세요.",
    savedMd: "Markdown 파일을 저장했습니다.",
    savedCsv: "CSV 파일을 저장했습니다.",
    printTitle: "원고 정합성 검수",
    reportStatus: "인쇄 대화상자에서 PDF로 저장할 수 있습니다.",
    findings: "발견",
    signals: {
      totals: { name: "표 합계", ev: (s) => `합계 행 ${s.checks}건 검산 · 불일치 ${s.count}건`, next: "합계 행을 다시 더하거나, 합계가 맞는지 표를 고치세요." },
      figures: { name: "수치 대조", ev: (s) => `수치 항목 ${s.keys}개 · 다른 값 ${s.count}쌍`, next: "같은 항목의 두 값을 하나로 정하고, 표와 본문을 함께 고치세요." },
      terms: { name: "용어 표기", ev: (s) => `용어 ${s.tokens}개 · 변이 ${s.count}쌍`, next: "표기 하나를 정해 전부 통일하세요. 자모가 뒤바뀐 오타가 섞여 있습니다." },
      refs: { name: "상호참조", ev: (s) => `참조 ${s.refs}건 · 정의 ${s.defs}건 · 없는 참조 ${s.count}건`, next: "가리키는 표·그림·각주를 실제로 넣거나, 참조 문장을 지우세요." },
      numbering: { name: "장 번호", ev: (s) => `번호 붙은 항목 ${s.numbered}개 · 문제 ${s.count}건`, next: "빠진 번호를 채우거나 번호를 다시 매기세요." },
      repeats: { name: "되풀이", ev: (s) => `긴 문장 ${s.longSentences}개 · 되풀이 ${s.count}쌍`, next: "같은 문장이 두 번 필요하지 않다면 하나를 지우세요." },
      notation: { name: "숫자 표기", ev: (s) => `표기 문제 ${s.count}건`, next: "네 자리 이상 숫자에 천 단위 쉼표를 넣고, 소수 자릿수를 통일하세요." },
      punctuation: { name: "문장부호", ev: (s) => `부호·공백 문제 ${s.count}건`, next: "이중 공백, 부호 앞 공백, 마침표 뒤 띄어쓰기를 정리하세요." },
    },
    code: {
      totals_mismatch: { title: "표의 합계가 열 합과 다름", fix: (d) => `합계 행에 ${NF.format(d.stated)}이라 적혀 있지만 열을 더하면 ${NF.format(d.sum)}입니다. 합계를 ${NF.format(d.sum)}으로 고치거나, 합이 ${NF.format(d.stated)}이 되도록 빠진 행을 채우세요.` },
      figure_conflict: { title: "같은 항목에 다른 값", fix: (d) => `「${d.noun}」이(가) ${NF.format(d.a)}${d.unit}과 ${NF.format(d.b)}${d.unit}으로 두 번 적혔습니다. 어느 값이 맞는지 정하고 표와 본문을 함께 고치세요.` },
      term_variant: { title: "용어 표기 변이", fix: (d) => `「${d.a}」와 「${d.b}」가 함께 쓰였습니다. 자모 순서가 뒤바뀐 표기로 보입니다. 하나를 정해 통일하세요.` },
      ref_missing: { title: "정의 없는 참조", fix: (d) => `${kind(d.kind)} ${d.n}을(를) 가리키지만 원고에 그 ${kind(d.kind)}가 없습니다. ${kind(d.kind)} ${d.n}을(를) 넣거나 참조를 지우세요.` },
      ref_unused: { title: "인용되지 않는 정의", fix: (d) => `${kind(d.kind)} ${d.n}은(는) 정의만 있고 본문에서 가리키지 않습니다. 참조를 넣거나 번호를 확인하세요.` },
      numbering_gap: { title: "장 번호가 건너뜀", fix: (d) => `${d.expect}번 다음에 ${d.found}번이 왔습니다. 빠진 번호를 채우거나 번호를 다시 매기세요.` },
      numbering_dup: { title: "같은 장 번호", fix: (d) => `${d.n}번이 두 번 나옵니다. 하나를 다른 번호로 고치세요.` },
      sentence_repeat: { title: "같은 문장이 두 번", fix: () => "같은 문장을 두 번 쓸 이유가 없다면 하나를 지우고, 다르게 써야 한다면 차이를 분명히 하세요." },
      comma_missing: { title: "천 단위 쉼표 없음", fix: (d) => `${d.value}에 천 단위 쉼표를 넣어 ${NF.format(Number(d.value))}로 적으세요.` },
      decimal_mixed: { title: "소수 자릿수가 다름", fix: (d) => `「${d.noun}」의 소수 자릿수가 값마다 다릅니다. 자릿수를 하나로 맞추세요.` },
      punct_doubleSpace: { title: "이중 공백", fix: () => "공백을 하나로 줄이세요." },
      punct_spaceBefore: { title: "부호 앞 공백", fix: () => "쉼표·마침표 앞의 공백을 지우세요." },
      punct_doublePeriod: { title: "마침표 중복", fix: () => "마침표를 하나로 줄이세요." },
      punct_marks: { title: "감탄·의문 부호 과다", fix: () => "학술·공공 문서에서는 감탄·의문 부호를 줄이세요." },
      punct_tight: { title: "마침표 뒤 띄어쓰기 없음", fix: () => "마침표 뒤에 한 칸을 띄우세요." },
      punct_quotes: { title: "따옴표 짝이 맞지 않음", fix: () => "여는 따옴표와 닫는 따옴표의 짝을 맞추세요." },
      thin_text: { title: "원고가 짧음", fix: () => "200자 미만이면 표·수치·참조를 점검하기 어렵습니다." },
      no_table: { title: "표가 없음", fix: () => "표가 없으면 합계 검산을 하지 않습니다. 본문 수치끼리만 비교했습니다." },
    },
    where: (f) => `문단 ${f.block + 1}`,
    report: (r) => [
      `원고 ${NF.format(r.stats.chars)}자(공백 제외 ${NF.format(r.stats.charsNoSpace)}자) · 문단 ${r.stats.paragraphs}개 · 문장 ${r.stats.sentences}개 — 이 조건에서 검사했습니다.`,
      `표 ${r.stats.tables}개 중 합계 행이 있는 표 ${r.stats.tablesWithTotal}개, 검산 ${r.signals.totals.checks}건, 불일치 ${r.signals.totals.count}건입니다.`,
      `수치 항목 ${r.stats.numberKeys}개를 대조해 같은 항목의 다른 값 ${r.signals.figures.count}쌍을 찾았습니다.`,
      `용어 ${NF.format(r.stats.terms)}개를 자모 단위로 비교해 표기 변이 ${r.signals.terms.count}쌍을 찾았습니다.`,
      `표·그림·각주 참조 ${r.stats.refs}건, 정의 ${r.stats.defs}건 중 정의 없는 참조가 ${r.signals.refs.count}건입니다.`,
      `번호 붙은 항목 ${r.signals.numbering.numbered}개에서 번호 문제 ${r.signals.numbering.count}건, 되풀이 문장 ${r.signals.repeats.count}쌍, 숫자 표기 ${r.signals.notation.count}건, 문장부호 ${r.signals.punctuation.count}건입니다.`,
      `정합성 ${r.score.toFixed(1)}/100 (${r.grade}). 확인하지 못한 것: 수치의 사실 여부, 같은 뜻을 다르게 쓴 모순, 표에 없는 계산식.`,
    ],
    markedEmpty: "표시할 원고가 없습니다.",
    notePrefix: "고침",
    fileTooBig: "1MB 이하 파일만 열 수 있습니다.",
    fileError: "파일을 읽지 못했습니다.",
    printReport: "인쇄 · PDF",
  },
  en: {
    ready: (s) => `${NF.format(s.chars)} chars · ${s.paragraphs} paragraphs · ${s.sentences} sentences · ${s.tables} tables`,
    empty: "Waiting for a manuscript.",
    noDoc: "Nothing to check yet.",
    band: {
      ready: "Consistent — only the marked places need a look",
      partial: "Partly consistent — some places still need fixing",
      poor: "Inconsistent — start from the marks in the marked copy",
    },
    scoreNote: (v) => `rules ${v}`,
    signalsNote: (n) => `${n} / 8 signals satisfied`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No mismatch found. What remains is a human check.",
    none: "none",
    unit: (n) => `${n}`,
    markedNote: (n, t) => `${n} marks · ${t} tables`,
    copied: "Copied.",
    copyFail: "Could not copy. Check the browser permission.",
    savedMd: "Saved a Markdown file.",
    savedCsv: "Saved a CSV file.",
    printTitle: "Manuscript consistency check",
    reportStatus: "You can save a PDF from the print dialog.",
    findings: "Findings",
    signals: {
      totals: { name: "Table totals", ev: (s) => `${s.checks} total rows checked · ${s.count} mismatches`, next: "Re-add the total row, or fix the table so the total holds." },
      figures: { name: "Figure match", ev: (s) => `${s.keys} number keys · ${s.count} conflicts`, next: "Pick one value for each item and fix both the table and the text." },
      terms: { name: "Term spelling", ev: (s) => `${s.tokens} terms · ${s.count} variants`, next: "Choose one spelling and use it everywhere. Some are jamo-order typos." },
      refs: { name: "Cross-references", ev: (s) => `${s.refs} references · ${s.defs} captions · ${s.count} missing`, next: "Add the table, figure or note you point to, or remove the reference." },
      numbering: { name: "Section numbers", ev: (s) => `${s.numbered} numbered items · ${s.count} problems`, next: "Fill the skipped number or renumber the sections." },
      repeats: { name: "Repeated sentences", ev: (s) => `${s.longSentences} long sentences · ${s.count} repeats`, next: "Remove one copy unless the sentence is needed twice." },
      notation: { name: "Number notation", ev: (s) => `${s.count} notation issues`, next: "Add thousands separators and use one decimal precision." },
      punctuation: { name: "Punctuation", ev: (s) => `${s.count} spacing issues`, next: "Fix double spaces, spaces before punctuation and missing space after a period." },
    },
    code: {
      totals_mismatch: { title: "Table total does not match the column", fix: (d) => `The total row says ${NF.format(d.stated)} but the column adds up to ${NF.format(d.sum)}. Change the total to ${NF.format(d.sum)}, or add the missing rows.` },
      figure_conflict: { title: "Same item, two values", fix: (d) => `“${d.noun}” is written as ${NF.format(d.a)}${d.unit} and ${NF.format(d.b)}${d.unit}. Decide which is right and fix both places.` },
      term_variant: { title: "Term spelling variant", fix: (d) => `“${d.a}” and “${d.b}” are both used; the jamo order is swapped in one. Choose one spelling.` },
      ref_missing: { title: "Reference without a caption", fix: (d) => `The text points to ${kind(d.kind)} ${d.n}, but this draft has no such ${kind(d.kind)}. Add it or drop the reference.` },
      ref_unused: { title: "Caption never referenced", fix: (d) => `${kind(d.kind)} ${d.n} has a caption but is never referenced. Add a reference or check the number.` },
      numbering_gap: { title: "Section number skipped", fix: (d) => `Number ${d.found} follows ${d.expect}. Fill the gap or renumber.` },
      numbering_dup: { title: "Duplicate section number", fix: (d) => `Number ${d.n} appears twice. Change one.` },
      sentence_repeat: { title: "Sentence repeated", fix: () => "Remove one copy unless the repetition is intended; if both are needed, make the difference explicit." },
      comma_missing: { title: "Missing thousands separator", fix: (d) => `Write ${NF.format(Number(d.value))} instead of ${d.value}.` },
      decimal_mixed: { title: "Mixed decimal precision", fix: (d) => `“${d.noun}” uses different decimal precision across values. Use one precision.` },
      punct_doubleSpace: { title: "Double space", fix: () => "Reduce to a single space." },
      punct_spaceBefore: { title: "Space before punctuation", fix: () => "Remove the space before the mark." },
      punct_doublePeriod: { title: "Repeated period", fix: () => "Use a single period." },
      punct_marks: { title: "Too many exclamation marks", fix: () => "Use fewer exclamation and question marks in academic or public documents." },
      punct_tight: { title: "No space after a period", fix: () => "Add one space after the period." },
      punct_quotes: { title: "Unbalanced quotation marks", fix: () => "Match opening and closing quotation marks." },
      thin_text: { title: "Manuscript is short", fix: () => "Under 200 characters, tables, figures and references are hard to check." },
      no_table: { title: "No table", fix: () => "Without a table there is no total to check; only the prose numbers were compared." },
    },
    where: (f) => `paragraph ${f.block + 1}`,
    report: (r) => [
      `${NF.format(r.stats.chars)} characters (${NF.format(r.stats.charsNoSpace)} without spaces), ${r.stats.paragraphs} paragraphs, ${r.stats.sentences} sentences — checked under these conditions.`,
      `Of ${r.stats.tables} tables, ${r.stats.tablesWithTotal} have a total row; ${r.signals.totals.checks} totals were re-added and ${r.signals.totals.count} did not match.`,
      `Compared ${r.stats.numberKeys} number keys and found ${r.signals.figures.count} conflicts for the same item.`,
      `Compared ${NF.format(r.stats.terms)} terms jamo by jamo and found ${r.signals.terms.count} spelling variants.`,
      `Of ${r.stats.refs} references and ${r.stats.defs} captions, ${r.signals.refs.count} references have no caption.`,
      `${r.signals.numbering.numbered} numbered items gave ${r.signals.numbering.count} numbering problems; ${r.signals.repeats.count} repeated sentences, ${r.signals.notation.count} notation issues and ${r.signals.punctuation.count} punctuation issues.`,
      `Consistency ${r.score.toFixed(1)}/100 (${r.grade}). Not checked: whether the numbers are true, meaning-level contradictions, and calculations the table does not show.`,
    ],
    markedEmpty: "No manuscript to mark.",
    notePrefix: "Fix",
    fileTooBig: "Only files up to 1MB can be opened.",
    fileError: "Could not read the file.",
    printReport: "Print · PDF",
  },
};

const t = T[EN ? "en" : "ko"];

/* ── 점검 ─────────────────────────────────────────────────────────────── */

async function loadSample(which) {
  const suffix = EN ? "en" : "ko";
  const file = `data/sample-${which}-${suffix}.md`;
  try {
    const res = await fetch(file, { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    return await res.text();
  } catch (e) {
    return "";
  }
}

async function useSample(which) {
  const text = await loadSample(which);
  $("#doc-text").value = text;
  run();
}

function run() {
  const text = $("#doc-text").value;
  if (!text.trim()) {
    state = null;
    renderEmpty();
    return;
  }
  state = analyze(text, { lang: EN ? "en" : "ko" });
  render();
}

function severityCount(r, sev) {
  return r.findings.filter((f) => f.severity === sev).length;
}

function renderEmpty() {
  $("#score").textContent = "—";
  $("#grade").textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#input-status").textContent = t.empty;
  $("#c-high").textContent = "0";
  $("#c-med").textContent = "0";
  $("#c-low").textContent = "0";
  $("#signal-bars").innerHTML = "";
  $("#signal-table tbody").innerHTML = "";
  $("#findings").innerHTML = "";
  $("#marked-body").innerHTML = `<p class="hint">${t.markedEmpty}</p>`;
  $("#marked-note").textContent = "—";
  $("#report-body").innerHTML = "";
}

function render() {
  const r = state;
  $("#input-status").textContent = t.ready(r.stats);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  $("#signals-note").textContent = t.signalsNote(SIGNALS.filter((s) => r.signals[s.key].score >= s.max * 0.9).length);
  $("#c-high").textContent = String(severityCount(r, "high"));
  $("#c-med").textContent = String(severityCount(r, "med"));
  $("#c-low").textContent = String(severityCount(r, "low"));

  renderBars(r);
  renderFindings(r);
  renderSignals(r);
  renderMarked(r);
  renderReport(r);
}

function renderBars(r) {
  const box = $("#signal-bars");
  box.innerHTML = "";
  for (const s of SIGNALS) {
    const v = r.signals[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = t.signals[s.key].name;
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    const pct = Math.max(3, Math.round((v.score / v.max) * 100));
    fill.style.width = pct + "%";
    fill.setAttribute("data-low", v.score < v.max * 0.5 ? "1" : "0");
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${Math.round(v.score)}/${v.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function renderFindings(r) {
  const ul = $("#findings");
  ul.innerHTML = "";
  const list = filter === "all" ? r.findings : r.findings.filter((f) => f.severity === filter);
  if ((filter !== "all" && list.length === 0) || r.findings.length === 0) {
    const li = document.createElement("li");
    li.className = "finding finding--empty";
    li.textContent = t.noFindings;
    ul.appendChild(li);
    return;
  }
  for (const f of list) {
    const c = t.code[f.code] || { title: f.code, fix: () => "" };
    const li = document.createElement("li");
    li.className = "finding";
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
    h.textContent = c.title;
    const where = document.createElement("span");
    where.className = "finding__line";
    where.textContent = t.where(f);
    head.append(h, where);
    const text = document.createElement("p");
    text.className = "finding__text";
    text.textContent = c.fix(f.data);
    body.append(head, text);
    li.append(badge, body);
    ul.appendChild(li);
  }
}

function renderSignals(r) {
  const tb = $("#signal-table tbody");
  tb.innerHTML = "";
  for (const s of SIGNALS) {
    const v = r.signals[s.key];
    const meta = t.signals[s.key];
    const tr = document.createElement("tr");
    const name = document.createElement("td");
    name.textContent = meta.name;
    const sc = document.createElement("td");
    sc.className = "num";
    sc.textContent = `${Math.round(v.score)} / ${v.max}`;
    const ev = document.createElement("td");
    ev.textContent = meta.ev(v);
    const nx = document.createElement("td");
    nx.textContent = meta.next;
    tr.append(name, sc, ev, nx);
    tb.appendChild(tr);
  }
}

/* ── 수정본 ───────────────────────────────────────────────────────────── */

function marksFor(r, block) {
  const marks = [];
  const notes = [];
  for (const f of r.findings) {
    if (f.block !== block.index) continue;
    const c = t.code[f.code] || { title: f.code, fix: () => "" };
    const note = document.createElement("p");
    note.className = "pm-note";
    note.dataset.sev = f.severity;
    note.textContent = `${t.notePrefix} · ${c.title}: ${c.fix(f.data)}`;
    notes.push(note);
    if (f.code === "figure_conflict") marks.push({ needle: `${NF.format(f.data.a)}${f.data.unit}`, all: false });
    if (f.code === "figure_conflict") marks.push({ needle: `${NF.format(f.data.b)}${f.data.unit}`, all: false });
    if (f.code === "term_variant") marks.push({ needle: f.data.b, all: true });
    if (f.code === "ref_missing") marks.push({ needle: `${kind(f.data.kind)} ${f.data.n}`, all: true });
    if (f.code === "comma_missing") marks.push({ needle: f.data.value, all: true });
    if (f.code === "sentence_repeat") marks.push({ needle: f.excerpt, all: true });
  }
  return { marks, notes };
}

function markText(text, marks) {
  let html = escapeHtml(text);
  for (const m of marks) {
    const needle = escapeHtml(m.needle);
    if (!needle) continue;
    if (m.all) html = html.split(needle).join(`<mark class="pm-mark">${needle}</mark>`);
    else html = html.replace(needle, `<mark class="pm-mark">${needle}</mark>`);
  }
  return html;
}

function renderMarked(r) {
  const box = $("#marked-body");
  box.innerHTML = "";
  if (!r.blocks.length) {
    box.innerHTML = `<p class="hint">${t.markedEmpty}</p>`;
    return;
  }
  let count = 0;
  for (const b of r.blocks) {
    const { marks, notes } = marksFor(r, b);
    count += notes.length;
    if (b.kind === "table") {
      const wrap = document.createElement("div");
      wrap.className = "pm-block";
      const table = document.createElement("table");
      table.className = "pm-table";
      b.rows.forEach((row, ri) => {
        const tr = document.createElement("tr");
        row.forEach((cell) => {
          const td = document.createElement(ri === 0 ? "th" : "td");
          td.textContent = cell;
          tr.appendChild(td);
        });
        table.appendChild(tr);
      });
      wrap.appendChild(table);
      notes.forEach((n) => wrap.appendChild(n));
      box.appendChild(wrap);
      continue;
    }
    const wrap = document.createElement("div");
    wrap.className = "pm-block";
    const p = document.createElement("p");
    p.className = b.kind === "heading" ? "pm-head" : "pm-para";
    const shown = b.kind === "heading" ? b.text.replace(/^#{1,6}\s*/, "") : b.text;
    p.innerHTML = markText(shown, marks);
    wrap.appendChild(p);
    notes.forEach((n) => wrap.appendChild(n));
    box.appendChild(wrap);
  }
  $("#marked-note").textContent = t.markedNote(count, r.stats.tables);
}

/* ── 보고서 ───────────────────────────────────────────────────────────── */

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

/* ── 내보내기 ─────────────────────────────────────────────────────────── */

function reportText() {
  if (!state) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function markedText() {
  if (!state) return "";
  const r = state;
  const out = [];
  out.push(`# ${t.printTitle} — Proofmark v${VERSION}`);
  out.push("");
  out.push(`정합성 ${r.score.toFixed(1)}/100 (${r.grade}) · ${r.ruleDate}`);
  out.push("");
  for (const b of r.blocks) {
    if (b.kind === "table") {
      out.push(b.rows.map((row) => `| ${row.join(" | ")} |`).join("\n"));
    } else {
      out.push(b.text);
    }
    const { notes } = marksFor(r, b);
    for (const n of notes) out.push(`> ${n.textContent}`);
    out.push("");
  }
  return out.join("\n");
}

function findingsCsv() {
  if (!state) return "";
  const r = state;
  const rows = [[EN ? "severity" : "심각도", EN ? "code" : "코드", EN ? "paragraph" : "문단", EN ? "title" : "제목", EN ? "fix" : "고침"]];
  for (const f of r.findings) {
    const c = t.code[f.code] || { title: f.code, fix: () => "" };
    rows.push([t.sev[f.severity], f.code, String(f.block + 1), c.title, c.fix(f.data)]);
  }
  const esc = (v) => '"' + String(v).replace(/"/g, '""') + '"';
  return "\uFEFF" + rows.map((row) => row.map(esc).join(",")).join("\r\n") + "\r\n";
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
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

/* ── 이벤트 ───────────────────────────────────────────────────────────── */

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#doc-text").focus();
  });
  $("#sample-heavy").addEventListener("click", () => useSample("heavy"));
  $("#sample-heavy-2").addEventListener("click", () => useSample("heavy"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      $("#input-status").textContent = t.fileTooBig;
      return;
    }
    try {
      $("#doc-text").value = await file.text();
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state) renderFindings(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    download("proofmark-report.md", reportText() + "\n", "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    download("proofmark-findings.csv", findingsCsv(), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());

  $("#copy-marked").addEventListener("click", () => copyText(markedText(), $("#marked-status")));
  $("#export-marked").addEventListener("click", () => {
    download("proofmark-marked.md", markedText() + "\n", "text/markdown;charset=utf-8");
    $("#marked-status").textContent = t.savedMd;
  });
  $("#print-marked").addEventListener("click", () => window.print());
}

wire();
useSample("heavy");
