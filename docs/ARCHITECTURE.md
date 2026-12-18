# 아키텍처

> 버전 0.1 · 2026-12-18. 결정의 이유는 `docs/adr/` 참고.

## 한눈에 보기

```
┌──────────────────────── Vercel (Hobby, 무료) ────────────────────────┐
│  Next.js 16 App Router (TypeScript, Tailwind v4)                     │
│                                                                      │
│  app/ (화면)            ─┐                                           │
│   /                 목록 │   lib/domain   순수 함수 (테스트 대상)      │
│   /items/[id]       상세 ├──▶ risk.ts      위험도 엔진                │
│   /guide, /guide/[s] 가이드│  scores.ts    차별 지표·종합점수          │
│   /calculator       계산기│  cost.ts      총비용 계산                 │
│   /glossary         용어 ─┘  price-band.ts 가격대 분류               │
│                              rules/tax-2026.ts 세율 (단일 출처)      │
│                                                                      │
│  lib/data  저장소(Repository) 인터페이스 + queries.ts ("use cache" 로 분석 결과 캐시)                             │
│   ├─ sample-repo   (기본) data/sample-items.json                    │
│   ├─ onbid-repo    (키 있을 때) 온비드 공매 실물건 + onbid-map.ts   │
│   └─ supabase-repo (선택) env 있을 때                                │
│  lib/sources  외부 API 어댑터 (서버 전용)                            │
│   ├─ onbid.ts  온비드 부동산 물건목록 (공공데이터포털 15157207)      │
│   ├─ molit.ts  국토부 아파트 실거래가 (공공데이터포털)               │
│   └─ naver.ts  네이버 검색 API (뉴스·지역)                           │
│  content/guide  가이드·용어 콘텐츠 (TS 데이터)                       │
└──────────────────────────────────────────────────────────────────────┘
          │ (선택)                         │ (선택)
   Supabase Free (Postgres)        공공데이터포털 / 네이버 API (무료 키)
```

## 레이어 규칙

1. **domain** (`src/lib/domain`): React·Next·네트워크 import 금지. 입력 → 출력 순수 함수. 100% 단위 테스트.
2. **data** (`src/lib/data`): `ItemRepository` 인터페이스. 화면은 구현체를 모른다. `getRepository()` 가 env 를 보고 고른다.
3. **sources** (`src/lib/sources`): 외부 API 호출. `server-only`. 키가 없으면 `null` 반환 → 화면은 샘플 시세로 대체.
4. **content** (`src/content`): 가이드·용어. 코드가 아닌 데이터로 관리해 비개발자도 고칠 수 있게.
5. **app / components**: 표시만 담당. 계산은 domain 호출.

## 데이터 모델 (요약)

```ts
AuctionItem {
  id, caseNumber, court, address, region{sido,sigungu}, type,
  areaM2, landAreaM2?, builtYear, floor?,
  appraisalPrice, minBidPrice, bidDate, failedCount, isResale,
  market{ salePrice, jeonsePrice, source },
  rights{ seniorTenant{deposit,hasOpposingPower,claimedDividend}?, lien, statutorySuperficies,
          shareAuction, seniorProvisionalDisposition, landRightUnregistered,
          illegalBuilding, unpaidMgmtFee, occupantUnknown },
  location{ elementaryDistanceM, academyCount, stationDistanceM, stationName, inRedevelopmentZone, floorAreaRatio? }
  isSample: true
}
```

Supabase 스키마는 `supabase/schema.sql` (v2에서 사용).

## 렌더링 전략

- Cache Components 사용(Next 16 기본). 물건 상세는 `generateStaticParams` 로 빌드 시 정적 생성.
- 목록 필터는 URL 쿼리(`?band=B&sort=risk`) + 클라이언트 컴포넌트(`useSearchParams`, `Suspense`) → 공유 가능한 링크.
- 계산기는 클라이언트 컴포넌트(입력 즉시 반영).

## 테스트·품질

- Vitest: `src/lib/domain/**/*.test.ts`
- ESLint (next config), `tsc --noEmit`
- GitHub Actions: lint → typecheck → test → build

## 배포

- Vercel 무료 플랜, GitHub 연동 자동 배포. 환경변수 없이도 샘플 데이터로 동작.
