@echo off
echo ==============================================
echo  지출결의서 스킬 (Disbursement Skill) Installer
echo ==============================================

echo [*] Node.js 설치 확인 중...
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] Node.js가 설치되어 있지 않습니다.
    pause
    exit /b
)

echo [*] 필요한 모듈을 설치합니다...
call npm install

echo [*] 설치 완료!
pause