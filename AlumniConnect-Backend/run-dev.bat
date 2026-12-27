@echo off
setlocal EnableDelayedExpansion

REM Local development launcher for AlumniConnect Backend (Spring Boot on 8081)
REM Reads credentials from .env if present, otherwise prompts for MySQL password securely.

where mvn >nul 2>nul
if %ERRORLEVEL%==0 (
    set "MVN_CMD=mvn"
) else (
    if exist "C:\Program Files\JetBrains\IntelliJ IDEA Community Edition 2025.1.1\plugins\maven\lib\maven3\bin\mvn.cmd" (
        set "MVN_CMD=C:\Program Files\JetBrains\IntelliJ IDEA Community Edition 2025.1.1\plugins\maven\lib\maven3\bin\mvn.cmd"
    ) else (
        echo Maven was not found on PATH or in IntelliJ IDEA.
        echo Install Maven or set MAVEN_HOME, then run this script again.
        exit /b 1
    )
)

if exist ".env" (
    for /f "usebackq tokens=1,* delims==" %%a in (".env") do (
        if not "%%b"=="" if not defined %%a set "%%a=%%b"
    )
)

if "%DB_USERNAME%"=="" set "DB_USERNAME=root"

if "%DB_PASSWORD%"=="" (
    echo Enter MySQL password for user %DB_USERNAME%:
    for /f "delims=" %%p in ('powershell -NoProfile -Command "$s = Read-Host -AsSecureString; [System.Net.NetworkCredential]::new('', $s).Password"') do set "DB_PASSWORD=%%p"
)

call "%MVN_CMD%" spring-boot:run
endlocal
