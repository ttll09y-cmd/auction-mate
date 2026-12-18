# ADR-0001: Next.js + TypeScript + Tailwind, Vercel 무료 배포

- 상태: 승인
- 날짜: 2026-12-18

## 맥락
반응형 웹(모바일 겸용)이 필요하고, 운영비 0원이 조건이다. 1인 개발 + Claude Code 협업.

## 결정
- Next.js 16 (App Router, Cache Components), React 19, TypeScript strict
- Tailwind CSS v4
- Vercel Hobby 플랜 배포

## 대안
- React SPA + 별도 백엔드: 서버 두 개 운영, 무료 호스팅 조합이 번거로움
- Flutter 앱: 웹 SEO·링크 공유가 약하고 스토어 등록비 발생

## 결과
- 좋은 점: 한 저장소로 화면·API·배포 해결, 무료, 링크 공유 쉬움
- 감수할 점: Next 16 의 새 캐싱 모델 학습 필요 (AGENTS.md 의 문서 경로 참고)
