---
name: write-guide-step
description: 경매 진행 가이드 단계를 새로 쓰거나 고칠 때 사용
---
각 단계(`src/content/guide.ts` 의 `GuideStep`)는 반드시 다음을 채운다:
- `summary`: 한 문장, 이 단계에서 끝내야 할 일
- `where`: 어디서 (사이트 이름·법원 어느 곳·주민센터 등)
- `actions`: 순서 있는 체크리스트 (동사로 시작)
- `bring`: 준비물
- `deadline`: 법정 기한·관행 기한
- `costs`: 드는 돈 (숫자는 tax-2026.ts 참조 문구로)
- `mistakes`: 초보가 자주 하는 실수
작성 후 `beginner-reviewer` 에이전트로 리뷰.
