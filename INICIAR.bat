@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Brasa de Casa

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo O Node.js nao esta instalado. Baixe a versao LTS em https://nodejs.org , instale e abra este arquivo de novo.
  echo.
  pause
  exit /b 1
)

if not exist node_modules (
  echo Instalando o sistema pela primeira vez, aguarde...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo.
    echo ERRO na instalacao. Verifique a internet e tente de novo.
    pause
    exit /b 1
  )
)

node scripts\iniciar.mjs %1
echo.
echo O sistema foi encerrado.
pause
