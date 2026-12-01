@echo off
cd /d "%~dp0"
where cloudflared >nul 2>nul
if errorlevel 1 (
 echo Install cloudflared: winget install --id Cloudflare.cloudflared -e
 echo Reopen CMD after installing.
 pause
 exit /b 1
)
cloudflared tunnel --url http://localhost:3000
pause
