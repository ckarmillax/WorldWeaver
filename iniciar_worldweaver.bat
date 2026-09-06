@echo off
title WorldWeaver - Iniciar
cd /d "%~dp0"

echo ============================================
echo   WorldWeaver - Criador de Mundos
echo ============================================
echo.

if not exist node_modules (
    echo [1/2] Instalando dependencias (npm install)...
    call npm install
    if errorlevel 1 goto :erro
) else (
    echo [1/2] Dependencias OK (node_modules encontrado).
)

echo.
echo [2/2] Iniciando o app (Vite)...
echo       A janela do navegador abrira em http://localhost:5173
echo       (Feche esta janela para encerrar o app)
echo.
start "" http://localhost:5173
call npm run dev
goto :fim

:erro
echo.
echo  ============================================
echo   ERRO: falha ao instalar dependencias.
echo   Verifique se o Node.js esta instalado:
echo   https://nodejs.org  (use 'node -v' para testar)
echo  ============================================
pause
exit /b 1

:fim
pause