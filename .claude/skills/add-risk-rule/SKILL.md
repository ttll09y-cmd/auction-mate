---
name: add-risk-rule
description: 위험도 엔진에 새 위험 항목(권리·물건 하자)을 추가하거나 가중치를 바꿀 때 사용
---
1. `src/lib/domain/types.ts` 의 `Rights` 에 필요한 필드를 추가한다(선택 필드로).
2. `src/lib/domain/risk.ts` 의 `RISK_RULES` 배열에 규칙 추가: `id`, `label`, `evaluate(item) => { points, reason, howToCheck } | null`.
3. `risk.test.ts` 에 해당 규칙이 켜지는 경우/꺼지는 경우 테스트 추가.
4. `docs/PRD.md` 6.2 표와 `src/content/glossary.ts` 용어를 갱신.
5. `rights-analyst` 에이전트로 검수 → `npm run verify`.
