# ADR-0002: 저장소 패턴 + 샘플 데이터 우선, Supabase 는 선택

- 상태: 승인
- 날짜: 2026-12-18

## 맥락
v1 은 로그인 없이 동작해야 하고, 실제 경매 데이터 수집 방식은 미정이다. 무료여야 한다.

## 결정
- `ItemRepository` 인터페이스 뒤에 구현체를 둔다.
- 기본 구현은 `data/sample-items.json` (가상 샘플, `isSample: true` 표시).
- `SUPABASE_URL`/`SUPABASE_ANON_KEY` 가 있으면 Supabase(무료 플랜) 구현을 쓴다. 스키마는 `supabase/schema.sql`.

## 대안
- 처음부터 Supabase 필수: 키 없이는 앱이 안 떠서 기여·배포가 번거로움
- SQLite 파일: Vercel 서버리스에서 쓰기 불가

## 결과
- 좋은 점: 환경변수 없이 클론 즉시 실행·배포, 데이터 출처 교체가 쉬움
- 감수할 점: 샘플 데이터는 실제 물건이 아님 → 화면에 반드시 "샘플" 배지
