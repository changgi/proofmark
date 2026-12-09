# Proofmark — 원고 정합성 교정대

붙여넣은 원고 안에서 **서로 어긋난 값·용어·참조·문장**을 찾아, 원문을 지우지 않고 빨간 교정 표시를 붙인 **수정본**을 만드는 정적 웹 페이지입니다.

- 라이브: <https://changgi.github.io/proofmark/> (영문 `?lang=en`)
- 서버 없음 · 전송 0 · 외부 CDN 0 · 입력 저장 없음
- MIT License

## 무엇을 세는가 (100점, 8신호)

| 신호 | 배점 | 세는 것 |
| --- | ---: | --- |
| 표 합계 | 18 | 합계·총계 행과 열을 더해 비교 |
| 수치 대조 | 16 | 같은 항목이 본문·표에서 다른 값으로 적힌 경우 |
| 용어 표기 | 14 | 자모 순서가 뒤바뀐 표기(우너칙 → 원칙)·띄어쓰기 변이 |
| 상호참조 | 12 | 정의 없는 표·그림·각주 참조 |
| 장 번호 | 10 | 번호의 건너뜀·중복 |
| 되풀이 | 12 | 같거나 거의 같은 긴 문장 |
| 숫자 표기 | 8 | 천 단위 쉼표 누락, 소수 자릿수 혼용 |
| 문장부호 | 10 | 이중 공백, 부호 앞 공백, 마침표 뒤 띄어쓰기 등 |

등급: A+ ≥90 · A ≥80 · B ≥70 · C ≥60 · D ≥45 · F. 200자 미만 원고는 판정할 것이 없으므로 점수를 50 이하로 제한합니다.

## 표본

| 파일 | 점수 | 무엇을 보여 주나 |
| --- | --- | --- |
| `data/sample-heavy-ko.md` · `-en.md` | 42 (F) | 합계 2건 불일치, 같은 항목 다른 값 2쌍, 정의 없는 참조 3건, 자모 전도, 번호 건너뜀, 문장 되풀이 |
| `data/sample-clean-ko.md` · `-en.md` | 100 (A+) | 정합이 맞은 원고 — 발견 0건 |

모든 표본은 가상입니다.

## 수정본

원문 수치는 그대로 두고, 고칠 자리에 `<mark>` 표시와 「고침 · …」 문단을 덧붙입니다. 화면에서 복사하거나 Markdown으로 저장하고, 인쇄해 교정지로 쓸 수 있습니다.

## 하지 않는 것

- 수치의 **사실 여부**는 판정하지 않습니다.
- 같은 뜻을 다르게 서술한 **의미 수준의 모순**은 잡지 못합니다.
- 표에 없는 계산식, 인용문과 원문의 일치는 확인하지 않습니다.
- 원고를 자동으로 고쳐 쓰지 않습니다.

## 개발

```bash
npm test            # vitest 23건 (엔진)
npm run e2e         # Playwright 실조작 28항목
python3 harness/check.py --with-e2e --with-audit   # 출시 전 하네스 H1~H7
python3 scripts/verify_all.py --tag local          # design-17 · ui-craft strict · i18n --strict
```

`i18n.js`는 `data/i18n-ko-en.json`에서 생성합니다.

```bash
python3 scripts/check_dict.py
python3 scripts/build_i18n.py data/i18n-ko-en.json i18n.js scripts/i18n.template.js
```

## 구조

```
index.html                 한 화면 (KO 기본, ?lang=en 영문)
assets/proofmark.js        검사 엔진 (의존 0, Node·브라우저 공용)
assets/app.js              화면·수정본·내보내기
assets/app.css             디자인 시스템 (등사지 팔레트)
data/                      표본 원고 4종 + KO→EN 사전
scripts/                   빌드·검사·감사 스크립트
tests/                     vitest 단위 테스트
harness/check.py           출시 전 점검 H1~H7
```

## English

**Proofmark** finds values, terms, references and sentences inside a manuscript that disagree, and produces a marked copy with red proof marks — without deleting the original. Everything runs in the browser; nothing is sent or stored. Signals: table totals, number conflicts, term variants (Korean jamo order), dangling table/figure/note references, section numbering, repeated sentences, number notation, punctuation. All samples are fictional.

© 2026 송창기 (Song Chang-gi) · MIT License
