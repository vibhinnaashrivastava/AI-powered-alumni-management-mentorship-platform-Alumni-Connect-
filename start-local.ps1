<#
  AlumniConnect - one-command local startup
  Loads gitignored .env secrets (MySQL, Gemini key, Brevo SMTP, Cloudinary),
  then opens FastAPI and
  Spring Boot in separate windows so each can be stopped with Ctrl+C.

  Usage:
    .\start-local.ps1                 # FastAPI (8000) + Spring Boot (8081)
    .\start-local.ps1 -WithFrontend   # + React/Vite (5173)
    .\start-local.ps1 -Stop           # stop local services on 8000/8081/5173
#>
param([switch]$WithFrontend, [switch]$Stop)

$root = $PSScriptRoot
$backend = Join-Path $root 'AlumniConnect-Backend'
$frontend = Join-Path $root 'AlumniConnect'
$venvPython = Join-Path $backend 'ai-service\.venv\Scripts\python.exe'
$mvn = 'C:\Program Files\JetBrains\IntelliJ IDEA Community Edition 2025.1.1\plugins\maven\lib\maven3\bin\mvn.cmd'

function Import-DotEnv([string]$path) {
    if (!(Test-Path $path)) { return }
    foreach ($line in Get-Content $path) {
        $t = $line.Trim()
        if (!$t -or $t.StartsWith('#') -or !$t.Contains('=')) { continue }
        $i = $t.IndexOf('=')
        $key = $t.Substring(0, $i).Trim()
        $val = $t.Substring($i + 1).Trim().Trim('"').Trim("'")
        if ($key -and -not [Environment]::GetEnvironmentVariable($key)) {
            [Environment]::SetEnvironmentVariable($key, $val)
        }
    }
}

if ($Stop) {
    foreach ($port in 8000, 8081, 5173) {
        Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue |
            Where-Object { $_.OwningProcess -gt 0 } |
            ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
    }
    Get-CimInstance Win32_Process -Filter "Name='python.exe'" |
        Where-Object { $_.CommandLine -like '*uvicorn*' } |
        ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
    Get-CimInstance Win32_Process -Filter "Name='java.exe'" |
        Where-Object { $_.CommandLine -like '*com.alumniconnect.AlumniConnectApplication*' -or $_.CommandLine -like '*spring-boot:run*' } |
        ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
    Write-Host 'Local AlumniConnect services stopped.' -ForegroundColor Yellow
    return
}

Import-DotEnv (Join-Path $backend '.env')
Import-DotEnv (Join-Path $backend 'ai-service\.env')

if (!(Test-Path $venvPython)) { throw "FastAPI venv missing: $venvPython" }
if (!(Test-Path $mvn)) { throw "Maven missing: $mvn (or edit `$mvn in this script)" }

# Environment variables are inherited by child processes (no secrets on command lines).
$aiWindow = Start-Process powershell -PassThru -ArgumentList @(
    '-NoProfile', '-ExecutionPolicy', 'Bypass',
    '-Command', "cd '$backend'; & '$venvPython' -m uvicorn app:app --app-dir ai-service --port 8000"
)
Write-Host "FastAPI AI service starting on http://127.0.0.1:8000 (PID $($aiWindow.Id))" -ForegroundColor Cyan

$springWindow = Start-Process powershell -PassThru -ArgumentList @(
    '-NoProfile', '-ExecutionPolicy', 'Bypass',
    '-Command', "cd '$backend'; & '$mvn' spring-boot:run"
)
Write-Host "Spring Boot backend starting on http://localhost:8081 (PID $($springWindow.Id))" -ForegroundColor Cyan

if ($WithFrontend) {
    $uiWindow = Start-Process powershell -PassThru -ArgumentList @(
        '-NoProfile', '-ExecutionPolicy', 'Bypass',
        '-Command', "cd '$frontend'; npm run dev"
    )
    Write-Host "React frontend starting on http://localhost:5173 (PID $($uiWindow.Id))" -ForegroundColor Cyan
}

Write-Host ''
Write-Host 'Wait ~10s, then open http://localhost:5173 (student@alumniconnect.edu / Alumni@123)' -ForegroundColor Green
Write-Host 'Health checks: http://127.0.0.1:8000/health  |  http://localhost:8081/api/v1/health' -ForegroundColor Green
Write-Host "Gemini answers: $(if ([Environment]::GetEnvironmentVariable('GEMINI_API_KEY')) { 'ENABLED (llm-rag)' } else { 'OFF (local-rag only)' })" -ForegroundColor Green
Write-Host 'Close each service window (or run .\start-local.ps1 -Stop) to stop.' -ForegroundColor DarkGray
