@echo off
setlocal
set "WALL=%~dp0Boxwood-blog\scripts\wall.ps1"
if not exist "%WALL%" set "WALL=%~dp0wall.ps1"
powershell.exe -NoProfile -STA -ExecutionPolicy RemoteSigned -File "%WALL%"
if errorlevel 1 pause
