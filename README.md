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
| `check06` | 보험점검 카드형 페이지 | 배진우 |
| `standard` | 보험의 기준 미팅신청 | 공용 |
| `jinwoo-landing` | 배진우 광고·랜딩 모음 | 배진우/박주완 |
| `signalad` | 시그널그룹 공용 광고 | 공용 |
| `trip` | 여행 리쿠르팅 | 공용 |

독립 저장소까지 포함한 공식 프로젝트 위치는 `projects/README.md`에서 확인합니다. 실제 소스를 중앙 저장소에 다시 복사하지 않고, 중앙 허브에서 공개주소·HTML 다운로드·GitHub 원본 폴더를 연결합니다.

## 중앙 접수 v3 분류

- 시니어 돌봄비 자료 및 고객 DB: `intake_type=senior_db`, `source_code=BJW-SENIOR-DB-001`
- 지역별 시니어케어 컨설턴트 지원: `intake_type=senior_consultant`, `source_code=BJW-SENIOR-CONSULTANT-001`
- 지역 정보: `region`과 `ad_region`에 함께 전송
- 광고 채널: URL의 `source` 또는 `utm_source`
- 캠페인: URL의 `campaign` 또는 `utm_campaign`

로컬 배포 준비본은 `operations/google-apps-script/Code-v3.gs`에 보관합니다. Apps Script에 적용한 뒤 `setupSheetsV3()`, `setupNewSourceCatalogV3()`, `validateSetupV3()` 순서로 실행합니다.

`ad/index.html`은 공개 운영 페이지 관리 화면이고, `ad/campaigns.js`가 프로젝트·목적·채널·담당자·출처코드·실제 파일 경로를 관리합니다. 각 카드에서 공개 주소를 복사하고 랜딩페이지 HTML을 내려받을 수 있습니다. 고정 배포 링크 목록은 `ad/깃허브_통합_링크표.md`에서 확인합니다.

`ad/examples.html`은 배진우·고정윤·박주완의 대표 홈페이지와 시니어케어, 당근광고, 보험점검 캠페인을 프로젝트·목적·채널별로 보여주는 공개 예시관입니다. 직원 홈페이지 안에서 연결되는 상담·채용·교육 페이지는 따로 중복 표시하지 않습니다. 예시를 바로 열거나 주소를 복사하고 HTML을 내려받을 수 있으며, `ad/files.html`도 같은 대표 페이지만 간단히 제공합니다.

- 시니어케어 당근 모집: `senior-care/recruit/carrot/index.html`
- 장기요양 안내책자 DB수집: `senior-care/db-guide/index.html`
- 지역 당근 보험점검: `carrotwj`, `carrotcc`, `당근광고/이천`
- 보험점검 추가 예시: `check06`, `signalad/건강검진 랜딩`, `signalad/보험상담 랜딩down`

분류 순서는 아래 기준을 사용합니다.

1. 프로젝트: 시그널, 시니어케어, 굿피플 등
2. 목적: 리쿠르팅, DB생성, 개인 홈페이지, 공식 홈페이지 등
3. 채널: 당근, 인스타그램, 전단, 랜딩페이지 등

업로드 기능은 제공하지 않습니다. 새 파일 등록과 배포는 운영자가 저장소에서 관리하고, 방문자는 공개 링크 복사·페이지 확인·HTML 다운로드만 할 수 있습니다.

`ad/guide.html`은 Google Sheet DB 저장과 이메일 알림 연결을 처음 설정하는 사용자를 위한 공개 가이드입니다. 웹에서 바로 읽고, 가이드 HTML을 내려받거나 브라우저 인쇄 기능으로 PDF 저장할 수 있습니다. 아래 범용 파일은 기존 직원 정보나 운영용 비밀값을 포함하지 않습니다.

- `downloads/google-sheet-email-form.html`: 다운로드 후 수정해 사용하는 기본 신청 폼
- `downloads/google-apps-script-db-email.gs`: 신청DB 저장과 이메일 알림용 Apps Script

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
