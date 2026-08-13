[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$projectRoot = $PSScriptRoot
$branchName = 'main'

function Write-Step([string]$Message) {
    Write-Host "`n== $Message ==" -ForegroundColor Cyan
}

function Run-Git {
    param([Parameter(ValueFromRemainingArguments = $true)][string[]]$Arguments)
    & git @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "Git 명령을 완료하지 못했습니다: git $($Arguments -join ' ')"
    }
}

try {
    Set-Location -LiteralPath $projectRoot
    Write-Host '시그널 광고 페이지 GitHub 업로드' -ForegroundColor Green
    Write-Host "대상 폴더: $projectRoot"

    if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
        throw 'Git이 설치되어 있지 않습니다. Git for Windows를 먼저 설치해주세요.'
    }

    if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
        throw '광고 링크 생성과 HTML 검사를 위한 Node.js가 설치되어 있지 않습니다.'
    }

    Write-Step '이니셜 주소 생성과 페이지 검사'
    & node (Join-Path $projectRoot 'tools\build-ad-links.js')
    if ($LASTEXITCODE -ne 0) { throw '이니셜 주소를 생성하지 못했습니다.' }
    & node (Join-Path $projectRoot 'tools\check-ad-html-scripts.js')
    if ($LASTEXITCODE -ne 0) { throw 'HTML 또는 스크립트 오류가 발견되어 업로드를 중단했습니다.' }

    Write-Step '공개하면 안 되는 인증정보 검사'
    $secretPattern = '(github_pat_[A-Za-z0-9_]{20,}|ghp_[A-Za-z0-9]{20,}|\b\d{8,12}:[A-Za-z0-9_-]{30,}\b)'
    $scanFiles = Get-ChildItem -LiteralPath $projectRoot -Recurse -File -Force | Where-Object {
        $_.FullName -notlike "$projectRoot\.git\*" -and
        $_.FullName -notlike "$projectRoot\operations\*" -and
        $_.Length -le 5MB -and
        $_.Extension -match '^\.(html?|js|css|json|md|txt|csv|ps1|cmd)$'
    }
    $secretHits = $scanFiles | Select-String -Pattern $secretPattern -List -ErrorAction SilentlyContinue
    if ($secretHits) {
        $secretHits | ForEach-Object { Write-Host "확인 필요: $($_.Path)" -ForegroundColor Red }
        throw 'GitHub Token 또는 Telegram Bot Token 형태의 문자열이 발견되어 업로드를 중단했습니다.'
    }
    Write-Host '인증정보 형태의 문자열이 발견되지 않았습니다.' -ForegroundColor Green

    if (-not (Test-Path -LiteralPath (Join-Path $projectRoot '.git'))) {
        Write-Step 'Git 저장소 처음 만들기'
        Run-Git init -b $branchName
    }

    $gitName = (& git config --local user.name 2>$null)
    if (-not $gitName) {
        $gitName = Read-Host 'GitHub에 표시할 이름을 입력하세요'
        if (-not $gitName.Trim()) { throw '표시 이름이 필요합니다.' }
        Run-Git config --local user.name $gitName.Trim()
    }

    $gitEmail = (& git config --local user.email 2>$null)
    if (-not $gitEmail) {
        $gitEmail = Read-Host 'GitHub 계정 이메일을 입력하세요'
        if (-not $gitEmail.Trim()) { throw '이메일이 필요합니다.' }
        Run-Git config --local user.email $gitEmail.Trim()
    }

    $remoteUrl = (& git remote get-url origin 2>$null)
    if (-not $remoteUrl) {
        Write-Step 'GitHub 저장소 연결'
        Write-Host 'GitHub에서 README나 .gitignore 없이 빈 저장소를 먼저 만드세요.' -ForegroundColor Yellow
        $remoteUrl = Read-Host '저장소 주소를 입력하세요 (예: https://github.com/아이디/저장소.git)'
        if ($remoteUrl -notmatch '^https://github\.com/[^/]+/[^/]+(?:\.git)?$') {
            throw '올바른 GitHub 저장소 주소가 아닙니다.'
        }
        Run-Git remote add origin $remoteUrl
    }
    Write-Host "연결 저장소: $remoteUrl"

    Write-Step '원격 변경사항 확인'
    & git fetch origin $branchName
    $fetchResult = $LASTEXITCODE
    if ($fetchResult -eq 0) {
        & git rev-parse --verify HEAD *> $null
        $hasLocalCommit = $LASTEXITCODE -eq 0
        if ($hasLocalCommit) {
            & git merge-base --is-ancestor "origin/$branchName" HEAD
            if ($LASTEXITCODE -ne 0) {
                Write-Host '원격 저장소에 로컬에 없는 변경사항이 있습니다. 자동으로 안전하게 합치는 중입니다.' -ForegroundColor Yellow
                Run-Git pull --rebase --autostash origin $branchName
            }
        } else {
            throw '원격 저장소가 비어 있지 않습니다. 충돌 방지를 위해 README 없이 만든 빈 저장소를 연결해주세요.'
        }
    } else {
        Write-Host '원격 main 브랜치가 아직 없습니다. 첫 업로드를 진행합니다.' -ForegroundColor Yellow
    }

    Write-Step '변경 파일 확인'
    Run-Git add --all
    & git diff --cached --quiet
    $hasChanges = $LASTEXITCODE -ne 0
    if ($hasChanges) {
        & git status --short
        $defaultMessage = '광고 페이지 업데이트 ' + (Get-Date -Format 'yyyy-MM-dd HH:mm')
        $commitMessage = Read-Host "커밋 설명을 입력하세요 (Enter: $defaultMessage)"
        if (-not $commitMessage.Trim()) { $commitMessage = $defaultMessage }
        Run-Git commit -m $commitMessage
    } else {
        Write-Host '새로 커밋할 변경사항이 없습니다.' -ForegroundColor Yellow
    }

    Write-Step 'GitHub 업로드'
    Run-Git push -u origin $branchName
    Write-Host "`n업로드가 완료되었습니다." -ForegroundColor Green
    Write-Host "저장소: $remoteUrl"
}
catch {
    Write-Host "`n업로드를 완료하지 못했습니다." -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host '파일은 삭제되거나 강제로 덮어쓰이지 않았습니다.' -ForegroundColor Yellow
    exit 1
}
