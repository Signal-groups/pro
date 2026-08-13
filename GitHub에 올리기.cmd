@echo off
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0github-push.ps1"
set "PUSH_EXIT_CODE=%ERRORLEVEL%"
pause
exit /b %PUSH_EXIT_CODE%
