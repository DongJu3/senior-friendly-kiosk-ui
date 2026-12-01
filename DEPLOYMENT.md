# 배포 가이드

## 현재 배포 상태

- **배포 주소**: https://senior-friendly-kiosk-ui-chi.vercel.app
- **배포 방식**: Vercel과 GitHub 저장소(`DongJu3/senior-friendly-kiosk-ui`)를 직접 연결
- **자동 배포**: `main` 브랜치에 push하면 Vercel이 자동으로 다시 빌드하고 배포함

## Vercel로 배포한 방법

1. **Vercel 가입**
   - https://vercel.com 접속
   - "Continue with GitHub"로 GitHub 계정 로그인

2. **프로젝트 연결**
   - Vercel 대시보드에서 "New Project" 클릭
   - GitHub 저장소 `senior-friendly-kiosk-ui` 선택
   - Vite 프로젝트라 Build Command(`npm run build`), Output Directory(`dist`)가 자동 설정됨
   - "Deploy" 클릭

3. **배포 완료**
   - Vercel이 배포 주소를 만들어 줌
   - 같은 이름의 주소가 이미 있으면 `-chi`처럼 뒤에 글자가 붙을 수 있으므로, 실제 주소는 Vercel 대시보드에서 확인

## 수정한 내용을 다시 배포하는 방법

```bash
git add .
git commit -m "수정 내용"
git push
```

push 후 1~2분 정도 지나면 배포 주소에 반영됩니다. 진행 상황은 Vercel 대시보드의 Deployments에서 볼 수 있습니다.

## 참고: GitHub Actions 방식은 사용하지 않음

처음에는 GitHub Actions(`.github/workflows/deploy.yml`)로 Vercel에 배포하도록 설정했지만, 필요한 Secrets(`VERCEL_TOKEN` 등)를 등록하지 않아 실행이 모두 실패했습니다. Vercel의 GitHub 연결만으로 자동 배포가 되므로 해당 워크플로 파일은 삭제했습니다.

## 배포 후 확인 사항

1. **화면 로드 확인**
   - 배포 주소 접속 후 시작 화면이 정상적으로 나오는지 확인

2. **기능 테스트**
   - 글씨 크기 선택 → 이용 방법 선택 → 메뉴 선택 → 옵션 선택 → 주문 확인 → 주문 완료까지 전체 흐름 확인

3. **화면 크기 확인**
   - 브라우저 크기를 바꿔도 키오스크 화면 비율이 유지되고 잘리지 않는지 확인

## 문제 해결

### 배포 실패 시
- Vercel 대시보드의 Deployments에서 실패한 배포의 빌드 로그 확인
- 로컬에서 `npm run build`가 성공하는지 먼저 확인

### 페이지가 로드되지 않을 때
- 주소가 `senior-friendly-kiosk-ui-chi.vercel.app`이 맞는지 확인 (`-chi`가 빠지면 404)
- 브라우저 캐시 삭제 또는 시크릿 창에서 접속
