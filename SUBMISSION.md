# 과제 제출 정보

## 1. 프로젝트 설명

키오스크 사용이 익숙하지 않은 중장년·노년층을 위해 패스트푸드 키오스크 UI를 개선한 웹 기반 프로토타입(EASY BURGER)입니다. Figma로 1080×1920 세로형 화면을 설계하고 React + TypeScript로 구현했습니다. 시작 화면에서 **일반 주문**과 **쉬운 주문**을 고를 수 있으며, 쉬운 주문은 큰 글씨·큰 이미지·한국어 음성 안내·단계별 옵션 선택을 제공합니다.

- 개발 목적·기존 키오스크의 문제점·한계점·향후 개선 방향: `README.md`, `PROJECT_SUMMARY.md` 참고
- 사용자 조사와 사용자 테스트는 진행하지 않았습니다.

## 2. 주소

| 구분 | 주소 |
|---|---|
| GitHub | https://github.com/DongJu3/senior-friendly-kiosk-ui |
| 배포(Vercel) | https://senior-friendly-kiosk-ui-chi.vercel.app |

## 3. 주요 구현 기능

- 시작 화면에서 일반 주문/쉬운 주문 선택, 매장·포장 선택
- 주문 단계 표시(메뉴 → 옵션 → 주문 확인), 담은 메뉴 수·금액 표시
- 메뉴 선택: 5개 카테고리, 이미지 16종, 선택 표시·개수 뱃지·선택 요약, 추천/세트 탭 통합
- 옵션 선택: 일반 주문은 한 화면 선택, 쉬운 주문은 기본 구성 확인 → "기본 구성으로 담기" 또는 음료 → 사이드 → 구성 확인, 이전 화면으로 돌아가도 선택 유지, 여러 세트 순서 처리
- 주문 확인: 수량 +/−, 옵션 수정(수량 유지), 빼기, 메뉴 더 담기, 총 금액
- 주문 완료: 주문번호, 처음으로 돌아가기
- 쉬운 주문 한국어 음성 안내(Web Speech API), 중복 클릭·이중 담기 방지

## 4. 사용 기술

React 18.3.1, TypeScript 5.3.3, Vite 5.0.8, CSS, Context API, Web Speech API, Figma, GitHub, Vercel, Claude Code

## 5. 실행 방법

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # dist 폴더 생성
```

## 6. 테스트 및 검증 결과

- Puppeteer(Chrome) 자동 시나리오 전체 회귀 약 480개 통과(실패 0), 모바일 크기 포함 옵션 화면·주문 전체 흐름 18개 통과
- `npm run build` 성공, GitHub push 및 Vercel 자동 배포 완료 확인
- 테스트 스크립트는 저장소에 포함하지 않았습니다. 상세 기록은 `DEVELOPMENT_PLAN.md` 14절

## 7. 한계점과 향후 개선

- 한계: 사용자 테스트 미진행(개선 효과 미측정), 실제 음성·터치 기기 미확인, 쉬운 주문 주문 확인 화면의 항목이 많을 때 스크롤, 실제 결제·로그인 등 미구현
- 향후(미구현, 코드에서 확인): 삭제 되돌리기·전체 취소 확인창, 주문 내용 음성 확인, 자동 초기화, 고대비·글자 크기 설정, 직원 도움 요청, 이미지 최적화, 자동 테스트 정리, 실사용자 테스트

## 8. 제출 파일 목록

| 파일 | 내용 |
|---|---|
| `README.md` | 프로젝트 개요, 기능, 실행 방법, 검증 결과, 한계·향후 개선 |
| `PROJECT_SUMMARY.md` | 프로젝트 상세 설명 |
| `DEVELOPMENT_PLAN.md` | 개발 계획과 단계별 진행·검증 기록 |
| `PROMPT_LOG.md` | AI 프롬프트 원문 기록 |
| `SUBMISSION.md` | 제출 정보(이 문서) |
| `DEPLOYMENT.md` | 배포 방법 |
| `src/`, `public/`, `index.html`, `package.json` 등 | 소스 코드와 메뉴 이미지 |
| `figma-ui-reference/` | Figma 설계 참고 이미지 |
