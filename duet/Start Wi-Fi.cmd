@echo off
setlocal
cd /d "%~dp0"
set "PORT=4174"
echo Use only on your own trusted private Wi-Fi. This local connection is not encrypted.
echo Complete admin setup on this PC first. Do not forward this port to the internet.
echo Close this window to stop phone access.
node --no-warnings server.mjs --lan
if errorlevel 1 pause
