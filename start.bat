@echo off
chcp 65001 >nul 2>&1
title Opta-FinderUI — Interface Web da Bancada Multiensaio
color 0A

echo.
echo  ╔═══════════════════════════════════════════════════════╗
echo  ║   OPTA-FINDER UI — Bancada Multiensaio MIT           ║
echo  ║   Interface Web de Supervisao e Telemetria            ║
echo  ╚═══════════════════════════════════════════════════════╝
echo.

:: -----------------------------------------------------------
:: 1. Verificar Node.js
:: -----------------------------------------------------------
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo  [ERRO] Node.js nao encontrado!
    echo         Baixe em: https://nodejs.org/
    echo         Versao minima: 18.0.0
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
echo  [OK] Node.js %NODE_VER%

:: -----------------------------------------------------------
:: 2. Instalar dependencias (se necessario)
:: -----------------------------------------------------------
if not exist "node_modules\" (
    echo.
    echo  Instalando dependencias (primeira execucao)...
    echo  Isso pode levar alguns minutos.
    echo.
    call npm install
    if %errorlevel% neq 0 (
        echo.
        echo  [ERRO] Falha ao instalar dependencias.
        pause
        exit /b 1
    )
    echo.
    echo  [OK] Dependencias instaladas.
) else (
    echo  [OK] Dependencias ja instaladas.
)

:: -----------------------------------------------------------
:: 3. Verificar Mosquitto (opcional)
:: -----------------------------------------------------------
echo.
sc query mosquitto >nul 2>&1
if %errorlevel% equ 0 (
    echo  [OK] Servico Mosquitto detectado.
) else (
    echo  [!]  Mosquitto nao detectado como servico.
    echo       A UI abre normalmente, mas sem o broker MQTT
    echo       nao havera conexao com o firmware.
    echo       Para instalar: firmware\mosquitto\setup_mosquitto.bat
)

:: -----------------------------------------------------------
:: 4. Iniciar servidor de desenvolvimento
:: -----------------------------------------------------------
echo.
echo  Iniciando servidor de desenvolvimento...
echo  A UI vai abrir automaticamente em: http://localhost:3000
echo.
echo  Para parar: Ctrl+C ou feche esta janela.
echo  ─────────────────────────────────────────────────────────
echo.

call npm run dev
