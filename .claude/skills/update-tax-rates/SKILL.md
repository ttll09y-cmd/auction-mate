---
name: update-tax-rates
description: 세법 개정·연도 변경으로 취득세·교육세·농특세·보증금 비율을 갱신할 때 사용
---
1. 공식 출처(위택스 wetax.go.kr, 행정안전부, 국가법령정보센터)에서 현재 세율을 확인한다.
2. `src/lib/rules/tax-2026.ts` 만 수정한다(연도가 바뀌면 `tax-YYYY.ts` 새로 만들고 `rules/index.ts` 에서 교체).
3. 각 값 위에 `// 출처: URL (기준일 YYYY-MM-DD)` 주석.
4. `cost.test.ts` 경계값 테스트 갱신 → `tax-checker` 에이전트 검수 → `npm run verify`.
5. 가이드의 비용 안내 문구(`src/content/guide.ts`)에 숫자가 있으면 함께 수정.
