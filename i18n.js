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
"01 — 입력": "01 — Input",
"02 — 점수": "02 — Score",
"03 — 신호": "03 — Signals",
"04 — 수정본": "04 — Marked copy",
"05 — 보고서": "05 — Report",
"06 — 규칙": "06 — Rules",
"1쌍": "1 pair",
"2건 틀림": "2 wrong",
"2쌍": "2 pairs",
"2표 · 발견 13건": "2 tables · 13 findings",
"3건": "3",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT license",
"Markdown 저장": "Save Markdown",
"Proofmark 홈": "Proofmark home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no data collection (no server)",
"· 외부 CDN 0 · 정적 페이지": "· external CDN 0 · static page",
"각 신호는 원고에서 센 값으로만 채점합니다. 무엇을 세었는지, 왜 그 점수인지, 다음에 무엇을 하면 되는지 함께 적습니다.": "Each signal is scored only from what was counted in the manuscript. What was counted, why it scored that way, and what to do next are written together.",
"값": "Value",
"같은 값이 두 번 다르게 적히지 않았나": "Is the same value written two different ways?",
"같은 항목 다른 값": "Same item, different value",
"고칠 자리 13곳": "13 places to fix",
"규칙": "Rules",
"근거": "Evidence",
"낮음": "Low",
"내 원고 넣기": "Add my manuscript",
"논문 수정본을 만들 때 쓰던 방식 그대로입니다. 원문 수치는 그대로 두고, 고칠 자리에 빨간 표시와 「고침」을 덧붙입니다. 파일로 저장하거나 인쇄해 교정지로 쓸 수 있습니다.": "It works the way a paper revision does. The original numbers stay; each place that needs a fix gets a red mark and a “Fix” note. Save it as a file or print it as a proof sheet.",
"높음": "High",
"다음 할 일": "Next step",
"되풀이": "Repeats",
"마크다운이면 됩니다. 머리글(#)은 장 번호로 읽고, 파이프(|)로 그린 표는 합계 행까지 읽습니다. 점검은 브라우저 안에서만 돌고 원고는 저장되지 않습니다.": "Markdown is enough. Headings (#) are read as section numbers, and pipe tables are read down to the total row. The check runs inside the browser and the manuscript is not stored.",
"만든 사람": "Built by",
"무엇을 판정하고, 무엇은 하지 않는가": "What it judges, and what it leaves alone",
"무엇이 어긋났나": "What does not line up",
"문장": "Sentences",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(원고 길이·표 수·문장 수·검사 규칙)을 함께 적습니다. 이 보고서는 원고의 사실 여부를 판정하지 않습니다.": "Each sentence carries the conditions it was produced under — manuscript length, table count, sentence count and rule date. This report does not judge whether the manuscript is true.",
"바닥글 링크": "Footer links",
"반복": "Repeat",
"발견한 것": "What it found",
"버전": "Version",
"번호": "Numbers",
"보고서": "Report",
"보통": "Medium",
"부호": "Marks",
"붙여넣은 원고는 어디로도 전송되지 않습니다. 점검 결과와 수정본은 지금 이 화면에서만 만들어집니다.": "Pasted text is never sent anywhere. The check and the marked copy are made on this screen only.",
"비우기": "Clear",
"사실은 판정하지 않음": "It does not judge truth",
"사용 안내": "Usage guide",
"수정본": "Marked copy",
"수정본 Markdown 저장": "Save marked copy",
"수정본 복사": "Copy marked copy",
"수정본은 원문을 지우지 않습니다. 고칠 자리에 「(고침: …)」를 덧붙이고, 저장 여부는 사용자가 정합니다.": "The marked copy never deletes the original. It appends a “(Fix: …)” note at each place, and you decide whether to save it.",
"수치": "Figures",
"수치가 사실인지, 인용이 원문과 같은지는 이 도구가 알 수 없습니다. 원고 안에서 서로 어긋난 자리만 표시하고, 확인은 사람의 몫으로 남깁니다.": "Whether a number is true, or a quotation matches its source, is beyond this tool. It marks only places inside the manuscript that disagree, and leaves confirmation to a person.",
"숫자에 조건을 붙여": "Numbers with their conditions",
"신호": "Signals",
"심각도 필터": "Severity filter",
"어긋난 자리": "Where it breaks",
"여덟 신호": "Eight signals",
"여덟 신호와 그 근거": "The eight signals and their evidence",
"용어": "Terms",
"원고": "Manuscript",
"원고 넣기로 바로 가기": "Skip to the manuscript input",
"원고 안에서 서로 어긋난 값·용어·참조를 찾아 빨간 교정 표시가 붙은 수정본을 만드는 정적 페이지입니다. 원고를 고쳐 쓰거나 어디로 보내지 않습니다.": "A static page that finds values, terms and references inside a manuscript that disagree, and produces a marked copy with red proof marks. It never rewrites or sends the manuscript.",
"원고 정합성 교정대": "Manuscript consistency desk",
"원고를 그대로 붙여넣으세요": "Paste the manuscript as it is",
"원고를 붙여넣으면 표의 합계와 본문 수치가 어긋난 곳, 같은 용어를 다르게 적은 곳, 가리키는 표·그림·각주가 없는 곳, 되풀이된 문장을 찾습니다. 원문은 지우지 않고, 고칠 자리에 빨간 표시를 붙인 수정본을 만들어 줍니다.": "Paste a manuscript and it finds where table totals and prose numbers disagree, where the same term is spelled two ways, where a reference points to a table, figure or note that is missing, and where sentences repeat. It does not delete the original; it builds a marked copy with red marks where a fix belongs.",
"원문 보존": "The original stays",
"원문을 지우지 않고 표시합니다": "Marks, without deleting the original",
"이 도구는 브라우저에서 원고를 점검합니다. JavaScript를 켜 주세요.": "This tool checks manuscripts in your browser. Please turn on JavaScript.",
"인쇄 · PDF": "Print · PDF",
"자동 수정": "Auto fixes",
"적힌 값만 비교": "Compare only what is written",
"전송": "Sent",
"전체": "All",
"점 만점": "Point scale",
"점검하기": "Check",
"점수": "Score",
"점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 확인하지 못한 것(사실 여부·의미의 모순)을 항상 함께 적습니다.": "The score is the sum of eight signals. Separately, it always states what it could not check — whether the facts are true and whether meanings contradict.",
"정의 없는 참조": "Dangling references",
"정합성 점수": "Consistency score",
"주요 섹션": "Main sections",
"참조": "Refs",
"파일 선택": "Choose a file",
"판정 규칙": "Rules",
"표": "Tables",
"표 합계 검산": "Table totals",
"표기": "Notation",
"표본 · 연구 노트": "Sample · research note",
"표본 — 고칠 곳이 많은 원고": "Sample — a manuscript with many fixes",
"표본 — 정합성이 맞은 원고": "Sample — a consistent manuscript",
"표본 원고 점검 요약": "Sample manuscript summary",
"표본 점검하기": "Check the sample",
"표시된 원고": "Marked manuscript",
"표의 합계 행과 열을 더해 비교하고, 본문에 적힌 수치끼리만 맞춰 봅니다. 없는 값을 만들지 않고, 빠진 수치를 추정하지도 않습니다.": "It adds the total row and the column, and compares only numbers written in the manuscript. It never invents a value or estimates a missing one.",
"한국어는 자모를 풀어 순서가 뒤바뀐 표기(우너칙 → 원칙)까지 찾습니다. 다만 같은 뜻을 다르게 서술한 의미 수준의 모순, 표에 없는 계산식, 인용문과 원문의 일치는 잡지 못합니다. 200자 미만의 원고는 판정할 것이 없으므로 점수를 50 이하로 제한합니다. 표본 원고는 모두 가상이며, 붙여넣은 원고는 전송되지 않고 저장되지도 않습니다.": "For Korean, it decomposes jamo and catches letters written in the wrong order (우너칙 → 원칙). It cannot catch meaning-level contradictions, calculations the table does not show, or whether a quotation matches its source. A manuscript under 200 characters has too little to judge, so its score is capped at 50. All samples are fictional, and pasted text is neither sent nor stored.",
"합계": "Totals"
};
  var RULES = [];
  var TITLE_EN = "Proofmark — Is the same value written two different ways?";
  var META_EN = {"description": "Paste a manuscript and Proofmark finds table totals that do not add up, the same item carrying two values, term spelling variants, references to tables and figures that are missing, and repeated sentences — then builds a marked copy with red proof marks. The manuscript never leaves the browser.", "og:locale": "en_US", "og:title": "Is the same value written two different ways?", "og:description": "Table totals, number matching, term variants, cross-references and repeated sentences — marked in a red-pencil copy inside your browser.", "twitter:title": "Proofmark — Is the same value written two different ways?", "twitter:description": "Table totals, number matching, term variants and cross-references, checked inside the browser.", "og:image:alt": "Proofmark screen — consistency score and red proof marks"};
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
