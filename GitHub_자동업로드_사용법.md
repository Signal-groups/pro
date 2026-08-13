# GitHub 자동 업로드 사용법

## 처음 한 번

1. GitHub에서 새로운 **빈 저장소**를 만듭니다.
2. 저장소를 만들 때 README, `.gitignore`, License는 추가하지 않습니다.
3. `GitHub에 올리기.cmd`를 더블클릭합니다.
4. 표시 이름과 GitHub 이메일을 입력합니다.
5. 새 저장소 주소를 입력합니다.
6. GitHub 로그인 창이 나오면 로그인합니다.

## 이후 사용

광고 페이지를 수정하거나 새 직원 페이지를 만든 뒤 `GitHub에 올리기.cmd`만 더블클릭합니다. 변경 파일을 자동으로 모으고, 입력한 설명으로 저장한 다음 GitHub `main` 브랜치에 올립니다.

## 공개되지 않는 자료

`operations` 폴더는 `.gitignore`로 제외됩니다. 직원 이메일, Telegram Chat ID, Google Apps Script 운영 자료는 공개 저장소에 올라가지 않습니다.

스크립트는 GitHub Token이나 Telegram Bot Token 형태의 문자열을 발견하면 업로드를 중단합니다. 강제 푸시는 사용하지 않습니다.

GitHub에 업로드되면 Cloudflare Workers가 `wrangler.jsonc` 설정을 읽어 정적 홈페이지로 자동 배포합니다. `.assetsignore`에 포함된 운영 문서와 도구는 Cloudflare 공개 사이트에 배포되지 않습니다.
