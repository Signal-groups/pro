# 광고 통합 운영 프로젝트 지침

## 공식 작업 위치

- 중앙 광고 허브 및 기존 광고 운영본: `C:\Users\hoo\Documents\ad`
- GitHub 저장소: `https://github.com/Signal-groups/pro`
- 공개 허브: `https://signal-ad.jinwoo8506.workers.dev/`

## 프로젝트 분리 원칙

- 중앙 허브는 `campaigns.js`에서 모든 프로젝트를 연결합니다.
- 독립 저장소의 소스는 복사하여 중복 관리하지 않고 공개 URL, 다운로드 URL, GitHub 원본 폴더를 연결합니다.
- 시니어케어 지역광고 소스: `C:\Users\hoo\Documents\signal-carrot-ad`
- CJON 원주광고 소스: `C:\Users\hoo\Documents\cjon`
- 굿피플 소스: `C:\Users\hoo\Documents\goodpeople`
- 각 프로젝트의 HTML, 이미지, 임시 파일은 해당 공식 프로젝트 안에만 저장합니다.

## 새 광고 등록 순서

1. 광고 소스를 해당 프로젝트 폴더에 만듭니다.
2. 고유한 `source_code`, `intake_type`, `campaign_code`를 정합니다.
3. `campaigns.js`에 미리보기·다운로드·원본 저장소 정보를 등록합니다.
4. 중앙 Apps Script의 `출처코드관리`에 같은 출처코드를 등록합니다.
5. 모바일 화면, HTML 다운로드, 시트 분류, Telegram과 이메일 알림을 검증합니다.

`operations`는 Apps Script와 운영 설정을 보관하는 로컬 전용 폴더이며 공개 Git 저장소에는 올리지 않습니다.
