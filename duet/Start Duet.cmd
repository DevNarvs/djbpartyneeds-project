@echo off
setlocal
cd /d "%~dp0"
set "PORT=4173"
echo Open http://127.0.0.1:4173 in your browser.
node --no-warnings server.mjs
if errorlevel 1 pause
