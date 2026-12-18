# 경매메이트 (auction-mate)

> 책으로 경매를 공부했지만 "내 분석이 맞나?" 싶어 멈췄던 사람을 위한 서비스.

경매 물건을 **가격대별 · 위험 낮은 순**으로 분류하고, 학군·역세권·할인율·전세가율·재건축 가능성까지
**우리만의 점수**로 분석합니다. 법원 입찰 당일 준비물부터 낙찰 후 잔금·등기·명도까지 **8단계 실전 가이드**와
**총비용 계산기**를 함께 제공합니다. 모든 구성은 무료 플랜·무료 API로 운영됩니다.

## 주요 기능
| 화면 | 내용 |
|---|---|
| `/` 물건 찾기 | 가격대 5구간(1억↓·1~3억·3~5억·5~10억·10억↑), 지역·종류·위험도 필터, 5가지 정렬 |
| `/items/[id]` 물건 상세 | 위험 항목별 근거와 확인 방법, 차별 지표 5종 + 종합점수, 예상 총비용, 입찰 전 할 일 |
| `/guide` 경매 가이드 | 자금 계획 → 물건 찾기 → 권리분석 → 현장조사 → 법원 입찰 → 잔금 → 등기 → 명도 |
| `/calculator` 비용 계산기 | 취득세(주택 수·조정지역·생애최초), 교육세, 농특세, 법무사비, 명도비, 대출 후 필요 현금 |
| (공매) 온비드 연결 | 물건명(건물명)·최저입찰가·유찰 횟수, 공매 전용 위험(인도명령 없음·권리 미확인) |
| `/glossary` 용어 가이드 | 초보 필수 용어 67개, 5개 분류 |

> 키가 없으면 기능 시연용 **샘플(가상) 데이터**로 동작합니다. 공공데이터포털 키를 넣으면 **온비드 공매 실제 물건**으로 바뀝니다.

## 실제 공매 물건 연결 (무료, 약 10분)
1. [공공데이터포털](https://www.data.go.kr) 회원가입 → 로그인
2. [한국자산관리공사_온비드 부동산 물건목록 조회서비스](https://www.data.go.kr/data/15157207/openapi.do) 페이지에서 **활용신청** (목적: 개인 학습용 서비스 개발). 보통 바로 승인돼요.
3. 마이페이지 → 데이터활용 → Open API → 개발계정에서 **일반 인증키(Decoding)** 복사
4. Vercel → 프로젝트 → Settings → Environment Variables 에 `DATA_GO_KR_KEY` = 복사한 키 → Save
5. Deployments 에서 최신 배포 **Redeploy**. 키가 처음 활성화되는 데 1~2시간 걸릴 수 있어요.

## 시작하기
```bash
npm install
npm run dev        # http://localhost:3000
npm run verify     # lint + typecheck + test + build
```
환경변수는 모두 선택입니다(`.env.example` 참고). 없으면 샘플 데이터로 동작합니다.

## 무료 배포 (Vercel)
1. https://vercel.com 에 GitHub 계정으로 가입 (Hobby 무료)
2. **Add New → Project → `auction-mate` 저장소 Import → Deploy**
3. (선택) Settings → Environment Variables 에 `DATA_GO_KR_KEY`, `NAVER_CLIENT_ID`, `NAVER_CLIENT_SECRET` 추가

## 문서
- [PRD](docs/PRD.md) · [아키텍처](docs/ARCHITECTURE.md) · [ADR](docs/adr/) · [디자인](docs/DESIGN.md)
- Claude Code 하네스: [CLAUDE.md](CLAUDE.md), `.claude/` (에이전트·스킬·훅·명령)

## 데이터 출처
- 공매 물건: 한국자산관리공사 온비드 부동산 물건목록 조회서비스 — `src/lib/sources/onbid.ts`
- 시세: 국토교통부 아파트 매매 실거래가 (공공데이터포털) — `src/lib/sources/molit.ts`
- 뉴스: 네이버 검색 API — `src/lib/sources/naver.ts`
- 세율: 지방세법·지방세특례제한법 (기준일 2026-12-18) — `src/lib/rules/tax-2026.ts`

## 면책
경매메이트의 분석은 참고용입니다. 입찰 전 매각물건명세서·등기부등본을 직접 확인하고 필요하면 법무사·변호사와 상담하세요.
