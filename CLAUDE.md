# 경매메이트 (auction-mate) — Claude 작업 규칙

경매 물건을 분석해 **가격대별·위험 낮은 순**으로 분류하고, 경매 초보가 혼자서도 끝까지 진행할 수 있게
**실전 가이드·비용 계산**을 제공하는 반응형 웹 서비스. 운영비 0원이 원칙.

@AGENTS.md

## 먼저 읽을 문서
- 요구사항: `docs/PRD.md`
- 구조: `docs/ARCHITECTURE.md`, 결정 기록: `docs/adr/`
- 디자인: `docs/DESIGN.md`

## 명령어
| 목적 | 명령 |
|---|---|
| 개발 서버 | `npm run dev` |
| 전체 검증 | `npm run verify` (lint + typecheck + test + build) |
| 테스트 | `npm test` / 단일 파일 `npx vitest run src/lib/domain/risk.test.ts` |
| 타입체크 | `npm run typecheck` |

## 레이어 규칙 (어기지 말 것)
1. `src/lib/domain/**` 는 순수 함수. React, Next, fetch, process.env import 금지.
2. 화면(`src/app`, `src/components`)은 계산하지 않는다. domain 함수를 호출만 한다.
3. 데이터 접근은 `getRepository()` 로만. 구현체를 직접 import 하지 않는다.
4. 외부 API(`src/lib/sources`)는 `server-only`, 키가 없으면 `null` 을 반환하고 절대 throw 하지 않는다.
5. 가이드·용어 문구는 `src/content/` 에 데이터로 둔다.

## 도메인 규칙 (틀리면 사용자가 돈을 잃는다)
- **세율·보증금 비율은 `src/lib/rules/tax-2026.ts` 에만** 둔다. 다른 파일에 숫자를 하드코딩하지 않는다.
- 세율을 바꾸면 출처 URL과 기준일을 주석으로 남기고 `cost.test.ts` 를 갱신한다.
- 위험 규칙을 추가·변경하면 `risk.test.ts` 에 케이스를 추가하고 PRD 6.2 표를 맞춘다.
- 모든 분석 화면에 고지문(`<Disclaimer />`)을 둔다.
- 샘플 데이터는 실제 물건이 아니다. `isSample` 이면 반드시 "샘플" 배지를 보인다. 실제 사건번호·실존 주소처럼 보이는 값을 만들지 않는다.
- 초보 대상 문구: 전문용어는 처음 나올 때 풀어 쓴다. "~하세요" 체.

## 코드 스타일
- TypeScript strict, `any` 금지. 금액은 원 단위 `number`(정수).
- 컴포넌트는 기본 서버 컴포넌트, 상호작용이 필요할 때만 `"use client"`.
- 색만으로 의미를 전달하지 않는다(위험도 배지는 라벨 병기).

## 작업 흐름
- 큰 결정은 `docs/adr/` 에 새 ADR (`/new-adr`).
- 커밋 전 `npm run verify` 통과. 커밋 메시지는 한국어 요약 + 본문.
- 도메인 변경 후에는 `rights-analyst`, `tax-checker` 에이전트로 검수 받는다.
