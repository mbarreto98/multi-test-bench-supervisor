@echo off
:: ============================================================
::  Setup Mosquitto para OptaFinder
::  EXECUTAR COMO ADMINISTRADOR (clique direito > Executar como admin)
:: ============================================================

echo [1/4] Parando servico Mosquitto...
net stop mosquitto >nul 2>&1

echo [2/4] Atualizando configuracao (TCP:1883 + WebSocket:9001)...
copy /Y "%~dp0mosquitto.conf" "C:\Program Files\mosquitto\mosquitto.conf"

echo [3/4] Liberando portas no Windows Firewall...
netsh advfirewall firewall delete rule name="Mosquitto MQTT" >nul 2>&1
netsh advfirewall firewall add rule name="Mosquitto MQTT" dir=in action=allow protocol=TCP localport=1883 >nul
netsh advfirewall firewall delete rule name="Mosquitto WebSocket" >nul 2>&1
netsh advfirewall firewall add rule name="Mosquitto WebSocket" dir=in action=allow protocol=TCP localport=9001 >nul
echo    Portas 1883 e 9001 liberadas.

echo [4/4] Reiniciando servico...
net start mosquitto

echo.
echo ========================================
echo   Mosquitto configurado!
echo   TCP:       1883  (Opta WiFi)
echo   WebSocket: 9001  (Browser UI)
echo ========================================
echo.

:: Teste rapido
"C:\Program Files\mosquitto\mosquitto_pub.exe" -t test/ping -m "ok" -q 0
if %ERRORLEVEL% EQU 0 (
    echo [OK] Broker respondendo na porta 1883!
) else (
    echo [ERRO] Broker nao respondeu.
)

pause
