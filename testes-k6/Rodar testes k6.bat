@echo off
rem Abre o menu dos testes k6 (nao precisa ser Administrador)
title Testes k6
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0testes.ps1"
pause
