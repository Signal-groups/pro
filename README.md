# 시그널그룹 광고·개인 페이지 운영

이 폴더는 시그널그룹 홈페이지, 개인 홈페이지, 광고·리쿠르팅 랜딩페이지를 한 저장소에서 관리하기 위한 배포 영역입니다.

## 접수 구조

모든 접수는 아래 중앙 Google Apps Script 웹 앱으로 전송됩니다.

`https://script.google.com/macros/s/AKfycbxSI6a82YhBdLoE3lekYihAt2B-MU0bwFUQM5qOb9Lwn8IquOjpa2sdn9SahPjkEics/exec`

페이지마다 고정된 `source_code`가 함께 전송되며, Apps Script가 `출처코드관리` 시트에서 담당자를 확인합니다.

- 개인 페이지: 해당 직원에게 Telegram 또는 이메일 전송
- 공용 페이지: 관리자 배정 대상으로 저장
- 전체 접수: 배진우 통합 Telegram 전송
- 김영은·박주완: 현재 직원관리 설정에 따라 이메일 중심 전송
- 고정윤: 본인 출처에서 접수될 때 Telegram과 이메일 전송

`ad/assets/central-lead-router.js`는 기존 광고 페이지의 여러 전송 형식을 중앙 접수 형식으로 통일하는 공통 연결 파일입니다. Telegram Bot Token이나 담당자 이메일은 광고 HTML에 넣지 않습니다.

## 주요 폴더

| 폴더 | 용도 | 기본 담당 |
|---|---|---|
| `wise` | 배진우 개인 홈페이지 | 배진우 |
| `insuclass` | 박주완 개인 홈페이지 | 박주완 |
| `kojy` | 고정윤 개인 홈페이지 | 고정윤 |
| `carrotcc` | 당근광고 춘천 | 김영은 |
| `carrotwj` | 당근광고 원주 | 배진우 |
| `cjon` | CJ 리쿠르팅 | 배진우 |
| `check06` | 보험점검 카드형 페이지 | 배진우 |
| `standard` | 보험의 기준 미팅신청 | 공용 |
| `recruit-park` | 박주완 CJ 광고 | 박주완 |
| `jinwoo-landing` | 배진우 광고·랜딩 모음 | 배진우/박주완 |
| `signalad` | 시그널그룹 공용 광고 | 공용 |
| `trip` | 여행 리쿠르팅 | 공용 |

`ad/index.html`은 광고 관리 화면이고, `ad/campaigns.js`가 광고명·담당자·출처코드·실제 파일 경로를 관리합니다. 고정 배포 링크 목록은 `ad/깃허브_통합_링크표.md`에서 확인합니다.

독립 저장소에서는 고객 전달 주소를 직원 이니셜과 순번으로 관리합니다.

- 배진우: `bjw-01`, `bjw-02` …
- 박주완: `pjw-01`, `pjw-02` …
- 고정윤: `kjy-01`, `kjy-02` …
- 김영은: `kye-01`, `kye-02` …
- 시그널 공용: `sg-01`, `sg-02` …

실제 공개 주소 예시: `https://signal-ad.jinwoo8506.workers.dev/bjw-01/`

## 새 광고를 추가할 때

1. 광고 폴더와 `index.html`을 만듭니다.
2. 고유 `source_code`를 정합니다.
3. `ad/campaigns.js`에 광고를 등록합니다.
4. 중앙 연결 파일을 적용합니다.
5. `operations/google-apps-script/출처코드관리_광고추가등록.csv`와 실제 Google Sheet의 `출처코드관리`에 같은 코드를 등록합니다.
6. 접수 1건을 시험하여 시트·Telegram·이메일을 확인합니다.

배포 전에는 반드시 `ad/배포전_체크리스트.md`를 확인합니다.
