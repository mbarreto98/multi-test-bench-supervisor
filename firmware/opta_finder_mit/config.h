#ifndef CONFIG_H
#define CONFIG_H

// ============================================================
//  WiFi
// ============================================================
#define WIFI_SSID       "S24"             // <<< ALTERAR
#define WIFI_PASS       "26101998"       // <<< ALTERAR

// ============================================================
//  MQTT
// ============================================================
#define MQTT_BROKER     "10.60.36.96"   // <<< IP do PC com Mosquitto (rede S24)
#define MQTT_PORT       1883             // TCP padrao (Opta usa TCP, nao WS)
#define MQTT_CLIENT_ID  "opta-mit"

// Topicos
#define TOPIC_POWER     "bench/power"
#define TOPIC_RECIPE    "bench/recipe"
#define TOPIC_TELEMETRY "bench/telemetry"
#define TOPIC_STATUS    "bench/status"
#define TOPIC_SETUP     "bench/setup"      // Recebe comandos de diagnostico
#define TOPIC_DIAG      "bench/diag"       // Publica resultado de diagnostico
#define TOPIC_SAFETY    "bench/safety"     // Publica evento de trip de seguranca

// ============================================================
//  Modbus RTU (RS-485)
//
//  Barramento: Opta WiFi (master) + 2 slaves WEG
//    Addr 1 — CFW300 + modulo Modbus (Motor Teste / MUT)
//    Addr 2 — CFW500 (Motor Freio / Brake)
//
//  Config serial unificada: 9600 baud, 8-E-1 (Modbus standard)
//  Parametros de comunicacao IGUAIS entre CFW300 e CFW500:
//    P0308=addr, P0310=baud, P0311=byte config, P0312=protocolo
//    CFW300: P0308=1, P0310=0 (9600), P0311=1 (8E1), P0312=2 (Modbus RTU)
//    CFW500: P0308=2, P0310=0 (9600), P0311=1 (8E1), P0312=2 (Modbus RTU)
//
//  RS-485 delays calculados pela formula do tutorial Finder:
//    delay_us = (1/baud) * 9.6 * 3.5 * 1e6
//    9600 baud  → 3500 us
// ============================================================
#define MODBUS_BAUDRATE    9600
#define MODBUS_ADDR_TEST   1   // Inversor 1 — CFW300 Motor Teste
#define MODBUS_ADDR_BRAKE  2   // Inversor 2 — CFW500 Motor Freio

// Delay RS-485 pre/pos transmissao (microsegundos)
// Calculado: (1/MODBUS_BAUDRATE) * 9.6 * 3.5 * 1e6
#define MODBUS_RS485_DELAY_US  3500

// ============================================================
//  Registradores WEG (comuns CFW300 / CFW500) — Leitura (Telemetria)
// ============================================================
#define REG_SPEED       2     // P0002 — Velocidade de saida (÷10 → Hz, ou RPM conf. P0208/P0210)
#define REG_CURRENT     3     // P0003 — Corrente motor (÷10 → Amperes)
#define REG_DC_BUS      4     // P0004 — Tensao barramento CC (Volts direto)
#define REG_FREQUENCY   5     // P0005 — Frequencia saida (÷10 → Hz)
#define REG_VOLTAGE     7     // P0007 — Tensao de saida AC (Volts DIRETO, NAO dividir por 10)
#define REG_TORQUE      9     // P0009 — Torque no motor (int16_t ÷10 → %, sinalizado, requer P0202=5 VVW)

// ============================================================
//  Registradores WEG — Leitura (Status)
// ============================================================
#define REG_CONFIG_STATE  47   // P0047
#define REG_ALARM         48   // P0048
#define REG_FAULT         49   // P0049
#define REG_IXT           37   // P0037 — Sobrecarga motor IxT (0-100%)
#define REG_SOFTPLC      1000  // P1000

// ============================================================
//  Registradores de comunicacao serial (iguais em CFW300 e CFW500)
//    P0308 = Endereco Serial
//    P0310 = Taxa Comunicacao (0=9600, 1=19200, 2=38400)
//    P0311 = Config Bytes (0=8N1, 1=8E1, 2=8O1, 3=8N2, 4=8E2, 5=8O2)
//    P0312 = Protocolo (2=Modbus RTU Escravo)
//    P0313 = Acao p/ Erro Comunicacao
//    P0314 = Watchdog Serial
//    P0316 = Estado Interface Serial (ro)
// ============================================================
#define REG_SERIAL_ADDR   308  // P0308 — Endereco Modbus (1-247)
#define REG_SERIAL_BAUD   310  // P0310 — Baud rate (0=9600, 1=19200)
#define REG_SERIAL_BYTE   311  // P0311 — Formato byte (0=8N1, 1=8E1, 3=8N2)
#define REG_SERIAL_PROTO  312  // P0312 — Protocolo (2=Modbus RTU Escravo)

// ============================================================
//  Registradores WEG — Controle remoto (iguais CFW300/CFW500)
//
//  P0220 = LOC/REM selection
//  P0222 = Ref Velocidade REM   (9 = Serial/USB)
//  P0226 = Giro REM             (0 = Horario, 5 = Serial H)
//  P0227 = Gira/Para REM        (2 = Serial/USB)
// ============================================================
#define REG_LOC_REM       220   // P0220 — Selecao Local/Remoto
#define REG_REF_VEL_REM   222   // P0222 — Referencia de velocidade REM
#define REG_GIRO_REM      226   // P0226 — Sentido de giro REM
#define REG_GIRA_PARA_REM 227   // P0227 — Gira/Para REM

// Valores
#define CFG_ALWAYS_REMOTE    1   // P0220 = 1 → Sempre remoto
#define CFG_REF_SERIAL       9   // P0222 = 9 → Ref velocidade via Serial/USB
#define CFG_GIRO_HORARIO     0   // P0226 = 0 → Sempre horario
#define CFG_GIRA_PARA_SERIAL 2   // P0227 = 2 → Gira/Para via Serial/USB

// ============================================================
//  Registradores WEG — Escrita (Setup de placa)
// ============================================================
#define REG_NOM_VOLTAGE  400   // P0400 — Tensao nominal (V)
#define REG_NOM_CURRENT  401   // P0401 — Corrente nominal (×10)
#define REG_NOM_RPM      402   // P0402 — Rotacao nominal (RPM)
#define REG_NOM_POWER    404   // P0404 — Potencia nominal (codigo WEG)
#define REG_POWER_FACTOR 407   // P0407 — Fator de potencia

// ============================================================
//  Registradores WEG — Escrita (Controle)
// ============================================================
#define REG_SPEED_REF    681   // P0681 — Ref velocidade CFW500 (0.1 Hz direto)
#define REG_SPEED_13BIT  683   // P683  — Ref velocidade CFW300 (13 bits: 8192 = freq nominal)
#define REG_CTRL_WORD    682   // P0682 — Palavra de controle (ambos)
#define REG_DOUT         695   // P0695 — Saidas digitais
#define REG_SOFTPLC_CMD  1001  // P1001 — Comando SoftPLC

// Valores da Palavra de Controle (P682)
// Bits: 0=Habilita Rampa, 1=Habilita Geral, 2=Girar Horario
#define CTRL_DISABLE     0     // Desabilita tudo
#define CTRL_ENABLE      2     // Habilita geral, mantém parado
#define CTRL_RUN         3     // Habilita Rampa + Habilita Geral (CFW500: giro pelo sinal de P681)
#define CTRL_RUN_FWD     7     // Habilita Rampa + Habilita Geral + Girar Horario (CFW300: precisa bit 2)

// Tipo de inversor (define escala de referencia de velocidade)
#define VFD_TYPE_CFW500  0     // P681: 0.1 Hz direto (600 = 60.0 Hz)
#define VFD_TYPE_CFW300  1     // P683: 13 bits (8192 = frequencia nominal P403)

// ============================================================
//  PID — Emulacao de Carga (Motor Freio)
// ============================================================
#define PID_KP           2.0f
#define PID_KI           0.5f
#define PID_KD           0.1f
#define PID_OUTPUT_MIN   0.0f   // Hz minimo para o freio
#define PID_OUTPUT_MAX   60.0f  // Hz maximo para o freio
#define PID_SAMPLE_MS    200    // Intervalo de execucao do PID

// ============================================================
//  Temporizacao
// ============================================================
#define TELEMETRY_INTERVAL_MS  1000  // Publicacao de telemetria
#define MODBUS_POLL_MS          200  // Leitura de registradores
#define MODBUS_PROBE_INTERVAL_MS 5000  // Probe de conectividade (quando IDLE)

// ============================================================
//  Rampas de aceleracao / desaceleracao (segundos)
// ============================================================
#define RAMP_UP_S            5    // Tempo de aceleracao
#define RAMP_DOWN_S          5    // Tempo de desaceleracao

// ============================================================
//  Perfis de carga (segmentos)
// ============================================================
#define MAX_SEGMENTS         3    // Maximo de segmentos por receita

// ============================================================
//  Limites de Seguranca
// ============================================================

// Protecao termica (IxT — P0037)
#define IXT_TRIP_THRESHOLD    85    // Trip a 85% da imagem termica

// Protecao de sobrecorrente (histerese nao-bloqueante)
#define OC_TRIGGER_FACTOR   1.40f  // 140% da nominal → inicia timer
#define OC_RESET_FACTOR     1.25f  // 125% da nominal → reseta timer (histerese)
#define OC_PERSIST_MS       2500   // Persistencia de 2500ms para trip
#define OC_BLANKING_MS      3000   // Ignorar sobrecorrente nos primeiros 3s apos partida

#define MAX_LOAD_PERCENT    100    // Carga maxima permitida

#endif
