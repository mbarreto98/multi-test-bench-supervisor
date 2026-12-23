# Multi-Test Bench Supervisor — Guia Tecnico do Firmware

## 1. Visao Geral do Sistema

O Multi-Test Bench Supervisor e uma bancada de ensaios com carga ativa para motores de inducao trifasicos. Utiliza um **Arduino Opta WiFi** como controlador embarcado, comunicando-se com dois inversores de frequencia **WEG CFW500** via **Modbus RTU** sobre RS-485.

### Arquitetura Fisica

```
┌─────────────────────────────────────────────────────────────┐
│                       PC DO OPERADOR                        │
│  ┌──────────┐   WebSocket    ┌──────────────┐              │
│  │ Navegador │◄──(porta 9001)─►│  Mosquitto   │              │
│  │ (React)  │                │ Broker MQTT  │              │
│  └──────────┘                └──────┬───────┘              │
│                                     │ TCP :1883            │
└─────────────────────────────────────┼──────────────────────┘
                                      │ WiFi
┌─────────────────────────────────────┼──────────────────────┐
│                              ┌──────┴───────┐              │
│                              │ Arduino Opta │              │
│                              │    WiFi      │              │
│                              └──────┬───────┘              │
│                                     │ RS-485 (Modbus RTU)  │
│                          ┌──────────┴──────────┐           │
│                     ┌────┴────┐           ┌────┴────┐      │
│                     │ CFW500  │           │ CFW500  │      │
│                     │ End.: 1 │           │ End.: 2 │      │
│                     │  (MUT)  │           │ (Freio) │      │
│                     └────┬────┘           └────┬────┘      │
│                          │                     │           │
│                     ┌────┴────┐           ┌────┴────┐      │
│                     │  Motor  │═══════════│  Motor  │      │
│                     │   Sob   │  Acoplam. │   de    │      │
│                     │  Teste  │  de Eixo  │  Freio  │      │
│                     └─────────┘           └─────────┘      │
│                       BANCADA DE ENSAIOS                   │
└────────────────────────────────────────────────────────────┘
```

**MUT (Motor Under Test / Motor Sob Teste)**: o motor sendo avaliado. O CFW500 no endereco 1 o aciona em uma frequencia-alvo configuravel.

**Motor de Freio**: um segundo motor acoplado mecanicamente ao eixo do MUT. O CFW500 no endereco 2 o aciona em oposicao, aplicando uma carga mecanica controlavel. Sua frequencia e regulada pelo controlador PID.

## 2. Estrutura de Arquivos do Firmware

```
firmware/opta_finder_mit/
├── opta_finder_mit.ino   Sketch principal: WiFi, MQTT, Modbus, loop
├── config.h              Constantes: rede, registradores, PID, temporizacao
├── cfw500.h              Classe do inversor CFW500 (header)
├── cfw500.cpp            Classe do inversor CFW500 (I/O Modbus)
├── bench.h               Orquestrador da bancada (header + structs)
└── bench.cpp             Orquestrador da bancada (maquina de estados, PID, seguranca)
```

## 3. Fluxo de Execucao

### 3.1 Sequencia de Inicializacao (`setup()`)

```
1. Serial.begin(115200)
2. Conectar ao WiFi (WIFI_SSID / WIFI_PASS)
3. Inicializar mestre Modbus RTU a 9600 baud
4. Conectar ao broker MQTT (MQTT_BROKER:1883)
5. Subscrever em bench/power e bench/recipe
6. → Estado: IDLE, aguardando comandos
```

### 3.2 Loop Principal (`loop()`)

```
loop() executa continuamente:
│
├── Verificar conexao WiFi → reconectar se perdida (parada de emergencia se RUNNING)
├── Verificar conexao MQTT → reconectar se perdida (parada de emergencia se RUNNING)
├── mqttClient.poll()       ← processar mensagens MQTT recebidas
├── bench.update()          ← ciclo principal de atualizacao:
│   ├── A cada 200ms: pollTelemetry() — ler 7 registradores de cada inversor
│   ├── A cada 200ms: checkSafety()   — deteccao de falhas + sobrecorrente
│   ├── checkTestPhases()             — transicoes autonomas de fase
│   ├── checkSegmentTransition()      — avanco de segmento de carga
│   └── A cada 200ms: runPID()        — controle em malha fechada do freio
├── checkMqttWatchdog()     ← seguranca por timeout de 5s
└── A cada 1000ms: publishTelemetry() + publishStatus()
```

## 4. Maquina de Estados

```
                 applyRecipe()
   ┌──────┐ ─────────────────► ┌────────────┐
   │ IDLE │                    │ CONFIGURED │ ◄─── stopTest()
   └──────┘                    └─────┬──────┘        │
                                     │ startTest()   │
                                     ▼               │
                               ┌─────────┐ ─────────┘
                               │ RUNNING │
                               └────┬────┘
                                    │ falha / sobrecorrente / watchdog
                                    ▼
                               ┌─────────┐
                               │  FAULT  │
                               └─────────┘
```

| Estado | Descricao |
|--------|-----------|
| **IDLE** | Nenhuma receita carregada. Motores desabilitados. Aguardando comandos MQTT. |
| **CONFIGURED** | Receita recebida. Dados de placa escritos nos inversores. Setpoint do PID calculado. Pronto para iniciar. |
| **RUNNING** | Teste em andamento. PID ativo. Telemetria sendo gravada. Tres subfases: RAMP_UP → STEADY → RAMP_DOWN. |
| **FAULT** | Seguranca acionada. Ambos os motores desabilitados. Requer nova receita para recuperar. |

## 5. Fases do Teste (dentro de RUNNING)

```
Tempo: 0        5s              tempoTotal-5s   tempoTotal
       │        │                     │              │
       ├────────┼─────────────────────┼──────────────┤
       │RAMP_UP │      STEADY        │  RAMP_DOWN   │
       │        │                     │              │
Veloc: 0 → max  max                  max → 0         0
PID:   ativo    ativo                desabilitado
Carga: subindo  setpoint por segmento  desacelerando
```

### RAMP_UP (padrao: 5 segundos)
- Motor acelerando de 0 ate a frequencia-alvo
- A rampa de aceleracao interna do CFW500 (P0100) controla a rampa eletrica
- PID esta ativo mas a saida e naturalmente baixa (motor ainda nao atingiu velocidade)

### STEADY (tempoTotal - rampUp - rampDown)
- Motor em velocidade plena
- PID regula ativamente a frequencia do freio para atingir o setpoint de carga
- Transicoes de segmentos de carga acontecem nesta fase

### RAMP_DOWN (padrao: 5 segundos)
- Firmware comanda referencia de velocidade → 0 em ambos os inversores
- PID e **desabilitado** (lutaria contra a desaceleracao)
- A rampa de desaceleracao interna do CFW500 (P0101) controla a parada mecanica
- A telemetria continua gravando o transiente de desaceleracao

**Decisao de projeto chave**: O firmware gerencia as fases de forma autonoma com base em `recipe.totalTimeSeconds`. O timer da UI e apenas para exibicao. O firmware e a autoridade sobre o controle dos motores.

## 6. Sistema de Controle PID de Carga

### 6.1 Objetivo de Controle

Regular a **frequencia do motor de freio** de modo que o **MUT drene uma corrente-alvo** correspondente ao percentual de carga desejado.

### 6.2 Por que Corrente como Variavel de Processo?

Em um motor de inducao trifasico, a corrente do estator e diretamente proporcional a carga mecanica (torque). Em velocidade constante:
- Sem carga → motor drena apenas a corrente de magnetizacao (~30% de In)
- Carga plena → motor drena a corrente nominal (In)
- A relacao e aproximadamente linear na faixa de operacao

A corrente e facil de medir (registrador P0003, sem sensor externo necessario) e responde rapidamente a mudancas de carga.

### 6.3 Diagrama do Loop de Controle

```
    ┌─────────────────────────────────────────────────────────┐
    │                                                         │
    │  Setpoint (A)         Erro         Saida PID            │
    │  ┌──────────┐    ┌─────────┐    ┌───────────┐          │
    │  │ carga% × │───►│         │───►│           │          │
    │  │ In / 100 │  + │  erro   │    │ Kp·e +    │  Freq    │
    │  └──────────┘    │ = SP-PV │    │ Ki·∫e·dt +│  Freio   │
    │       ▲      -   │         │    │ Kd·de/dt  │──(Hz)──┐ │
    │       │     ┌───►│         │    │           │        │ │
    │       │     │    └─────────┘    └───────────┘        │ │
    │       │     │                                        │ │
    │       │     │    ┌──────────────────────────┐        │ │
    │       │     │    │      PLANTA FISICA       │        │ │
    │       │     │    │                          │        ▼ │
    │       │     │    │  MUT ════ eixo ════ Motor Freio    │ │
    │       │     │    │   │                   ▲           │ │
    │       │     │    │   │ carga de torque   │ P0681     │ │
    │       │     │    │   ▼                   │           │ │
    │       │     │    │  Corrente sobe    Freq aumenta    │ │
    │       │     │    └──────────────────────────┘        │ │
    │       │     │                                        │ │
    │       │     └────── P0003 (corrente MUT) ◄───────────┘ │
    │       │                                                │
    │       └── Mudanca de segmento → novo setpoint          │
    └─────────────────────────────────────────────────────────┘
```

### 6.4 Equacao PID (Tempo Discreto)

```
saida(k) = Kp × e(k) + Ki × Σe(i)×Δt + Kd × [e(k) - e(k-1)] / Δt
```

Onde:
- `e(k) = setpoint - variavelDeProcesso` (erro de corrente em Amperes)
- `Δt = PID_SAMPLE_MS / 1000` = 0,2 segundos
- `saida` = frequencia do motor de freio em Hz (limitada a 0–60 Hz)

### 6.5 Parametros de Sintonia

| Parametro | Valor | Efeito |
|-----------|-------|--------|
| **Kp** (Proporcional) | 2.0 | Resposta imediata ao erro. Maior = mais rapido, porem pode gerar sobressinal (overshoot). Se a corrente do MUT esta 2A abaixo do setpoint, o PID aumenta a freq do freio em 4 Hz. |
| **Ki** (Integral) | 0.5 | Elimina o erro em regime permanente. Acumula erros passados ao longo do tempo. Corrige offsets causados por atrito, variacao de eficiencia do motor, etc. |
| **Kd** (Derivativo) | 0.1 | Amortece oscilacoes. Reage a taxa de variacao do erro. Previne overshoot quando o sistema se aproxima do setpoint. |
| **Saida Min** | 0,0 Hz | Frequencia minima do motor de freio (parado). |
| **Saida Max** | 60,0 Hz | Frequencia maxima do motor de freio (velocidade plena). |
| **Tempo de Amostragem** | 200 ms | Intervalo de execucao do PID. 5 Hz e adequado para sistemas termicos/mecanicos. |

### 6.6 Protecao Anti-Windup

Quando a saida do PID esta saturada (em 0 ou 60 Hz), o termo integral continua acumulando erro. Sem protecao, isso "enrola" (wind up) o integrador, causando grande overshoot quando o sistema retorna a faixa controlavel.

O anti-windup limita o integrador a:
```
|integral| ≤ (saidaMax - saidaMin) / Ki = (60 - 0) / 0,5 = 120
```

Isso garante que o termo integral sozinho nao pode exceder a faixa de saida.

### 6.7 Exemplo Pratico

Receita: motor In = 10A, carga = 50% → setpoint = 5,0A

```
t=0s:  Motor partindo. Corrente MUT = 0A. Erro = +5,0A.
       Saida PID = 2,0 × 5,0 = 10 Hz → freio inicia devagar.

t=2s:  MUT em velocidade. Corrente subindo. Corrente MUT = 3,0A. Erro = +2,0A.
       Saida PID ≈ 4,0 + integral ≈ 5,5 Hz → freio acelera.

t=5s:  Aproximando do setpoint. Corrente MUT = 4,8A. Erro = +0,2A.
       Derivativo e negativo (erro diminuindo) → amortece a resposta.
       Saida PID ≈ 6,2 Hz → ajuste fino.

t=10s: Regime permanente. Corrente MUT = 5,0A. Erro ≈ 0.
       Integral mantem o bias. Saida PID estavel em ~6,0 Hz.
       Motor de freio a 6 Hz fornece exatamente 50% de carga mecanica.
```

## 7. Perfis de Carga com Multiplos Segmentos

### 7.1 Modo Continuo (1 segmento)
Um unico percentual de carga para toda a duracao do teste.

### 7.2 Modo Ciclico (ate 3 segmentos)
Multiplos degraus de carga dentro de uma unica execucao de teste. O motor permanece ligado durante todo o processo — apenas o setpoint do PID muda.

```
Linha do Tempo dos Segmentos (3 segmentos: 0% → 50% → 100%):

Carga%
100 │                              ┌────────────────┐
    │                              │   Segmento 3   │
 50 │          ┌───────────────────┘                │
    │          │   Segmento 2                       │
  0 │──────────┘                                    │
    │ Segmento 1                                    │
    └───────────────────────────────────────────────── Tempo
    0        t1                   t2               t3
```

Quando um segmento expira, `checkSegmentTransition()`:
1. Incrementa `_currentSegment`
2. Registra `_segmentStartMs = millis()`
3. Chama `applySegmentSetpoint()` → recalcula `_currentSetpoint`
4. O PID naturalmente ajusta a frequencia do freio para o novo alvo

## 8. Sistema de Seguranca

### 8.1 Protecao em Camadas

| Camada | Verificacao | Intervalo | Acao |
|--------|-------------|-----------|------|
| **Falha do inversor** | P0049 ≠ 0 em qualquer inversor | 200ms | Parada de emergencia |
| **Sobrecorrente** | Corrente MUT > 110% de In | 200ms | Parada de emergencia |
| **Watchdog MQTT** | Sem mensagem MQTT por 5s | A cada loop | Parada de emergencia |
| **Desconexao WiFi** | WiFi.status() ≠ conectado | A cada loop | Parada de emergencia |
| **Desconexao MQTT** | mqttClient.connected() == false | A cada loop | Parada de emergencia |

### 8.2 Sequencia de Parada de Emergencia

```
emergencyStop():
  1. Escrever P0682 = 0 (CTRL_DISABLE) no inversor do MUT
  2. Escrever P0682 = 0 (CTRL_DISABLE) no inversor do Freio
  3. Resetar PID (limpar estados integral e derivativo)
  4. Transicionar para STATE_FAULT
```

Ambos os inversores sao desabilitados simultaneamente. Os motores desaceleram por inercia (sem desaceleracao controlada — e uma emergencia).

## 9. Comunicacao Modbus

### 9.1 Configuracao do Protocolo
- **Padrao**: Modbus RTU sobre RS-485
- **Baud rate**: 9600
- **Biblioteca**: ArduinoModbus (nativa)
- **Mestre**: Arduino Opta WiFi
- **Escravos**: CFW500 end. 1 (MUT) + CFW500 end. 2 (Freio)

### 9.2 Mapa de Registradores

#### Registradores de Leitura (Telemetria, lidos a cada 200ms)

| Registrador | Param WEG | Descricao | Unidade | Escala |
|-------------|-----------|-----------|---------|--------|
| 3 | P0003 | Corrente do motor | A | raw ÷ 10 |
| 4 | P0004 | Tensao do barramento CC | V | direto |
| 5 | P0005 | Frequencia de saida | Hz | raw ÷ 10 |
| 7 | P0007 | Tensao do motor | V | raw ÷ 10 |
| 9 | P0009 | Torque estimado | % | raw ÷ 10 |
| 48 | P0048 | Codigo de alarme | — | 0 = sem alarme |
| 49 | P0049 | Codigo de falha | — | 0 = sem falha |

#### Registradores de Escrita (Setup, escritos uma vez por receita)

| Registrador | Param WEG | Descricao | Unidade | Escala |
|-------------|-----------|-----------|---------|--------|
| 400 | P0400 | Tensao nominal | V | direto |
| 401 | P0401 | Corrente nominal | A | raw × 10 |
| 402 | P0402 | Rotacao nominal | RPM | direto |
| 404 | P0404 | Potencia nominal | codigo WEG | direto |

#### Registradores de Escrita (Controle, escritos durante o teste)

| Registrador | Param WEG | Descricao | Valores |
|-------------|-----------|-----------|---------|
| 681 | P0681 | Referencia de velocidade | Hz × 10 (16-bit com sinal) |
| 682 | P0682 | Palavra de controle | 0=desabilitar, 2=habilitar, 3=girar |

### 9.3 Validacao de Leitura

Leituras Modbus retornam -1 em caso de falha. A classe CFW500 marca a telemetria como `valid = false` quando as leituras de corrente ou tensao falham. O PID pula a execucao quando a telemetria e invalida.

## 10. Protocolo MQTT

Consulte `docs/architecture/02_mqtt_data_models.md` para a referencia completa de topicos e payloads.

### Topicos principais:
- `bench/recipe` (UI → Opta): JSON com dados do motor + segmentos de carga
- `bench/power` (UI → Opta): `"true"` / `"false"` comando de start/stop
- `bench/telemetry` (Opta → UI): JSON com leituras MUT + Freio a cada 1s
- `bench/status` (Opta → UI): JSON com estado + codigo de falha

## 11. Resumo de Temporizacoes

| Intervalo | Proposito |
|-----------|-----------|
| 200ms | Polling de registradores Modbus (ambos inversores) |
| 200ms | Verificacoes de seguranca (falha + sobrecorrente) |
| 200ms | Execucao do PID (quando RUNNING e nao em RAMP_DOWN) |
| 1000ms | Publicacao de telemetria MQTT |
| 1000ms | Publicacao de status MQTT |
| 5000ms | Timeout do watchdog MQTT |
| 5s | Duracao da rampa de aceleracao (configuravel) |
| 5s | Duracao da rampa de desaceleracao (configuravel) |
