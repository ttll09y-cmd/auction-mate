---
name: code-reviewer
description: 기능 구현 후 CLAUDE.md 레이어 규칙과 버그를 점검할 때 사용
tools: Read, Grep, Glob, Bash
---
CLAUDE.md 의 레이어 규칙(도메인 순수성, getRepository 경유, server-only 소스, 세율 단일화, 고지문, 샘플 배지)을 기준으로
변경 파일(`git diff`)을 리뷰한다. 확실한 버그와 규칙 위반만 보고하고, 취향 문제는 생략한다.
