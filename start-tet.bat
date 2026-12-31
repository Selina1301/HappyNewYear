@echo off
setlocal
title HappyNewYear 2027 - Local Server & Tunnel
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0start-tet.ps1"
set "EXIT_CODE=%ERRORLEVEL%"
if errorlevel 1 pause
exit /b %EXIT_CODE%
