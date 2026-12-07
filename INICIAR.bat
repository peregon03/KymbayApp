@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Instala Node.js 22 o posterior para abrir el Area Administrativa.
  pause
  exit /b 1
)
node iniciar.mjs
if errorlevel 1 pause
