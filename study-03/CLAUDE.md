# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

상식 퀴즈 게임 웹 애플리케이션. 한국사, 과학, 지리, 일반상식 4개 카테고리에서 총 40문항 제공.

## 기술 스택

- React 18 + TypeScript + Vite
- Tailwind CSS v4 (스타일링)
- React Router v6 (라우팅)
- LocalStorage (점수/순위 저장)

## 명령어

```bash
npm run dev      # 개발 서버 실행
npm run build    # 프로덕션 빌드
npm run preview  # 빌드 미리보기
npx tsc --noEmit # 타입 체크
```

## 디렉터리 구조

```
src/
  components/           # 공용 컴포넌트
    ProgressBar.tsx       # 진행률 바 (ARIA 지원)
    OptionButton.tsx      # 선택지 버튼 (ARIA 지원)
    FeedbackBox.tsx       # 정답/오답 피드백
  data/questions.ts     # 40문항 퀴즈 데이터
  types/index.ts        # Category, Question, GameResult 타입
  pages/                # 페이지 컴포넌트
  App.tsx               # 라우터 설정
  index.css             # 커스텀 애니메이션
```

## 라우팅

- `/` - 홈 (카테고리 선택)
- `/quiz?category=xxx` - 퀴즈 진행 (xxx: korean-history, science, geography, general, all)
- `/result` - 결과 화면 (state로 GameResult 전달)
- `/leaderboard` - 리더보드

## 점수 시스템

- 기본 정답: 100점
- 콤보 보너스: 2연속 +10%, 3연속 +20%, 4연속+ +50%

## LocalStorage 키

- `quiz_leaderboard`: GameResult[] (최대 100개)
- `quiz_last_timestamp`: 최근 등록 기록 timestamp (하이라이트용)

## 타입 import 규칙

- 타입만 import할 때는 `import type { ... }` 사용 (verbatimModuleSyntax)
