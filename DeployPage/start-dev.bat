@echo off
title Norque Studios - Dev Server (localhost:3000)
cd /d "%~dp0"
if not exist node_modules (
  echo Installing dependencies...
  call npm.cmd install
)
echo Starting dev server at http://localhost:3000 ... keep this window open.
call npm.cmd run dev
pause
