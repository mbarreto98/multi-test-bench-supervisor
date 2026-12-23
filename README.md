# Multi-Test Bench Supervisor

**Sistema de Automacao e Supervisao para Bancada Multiensaio de Motores de Inducao Trifasicos**

> Trabalho de Conclusao de Curso — Tecnologia em Eletronica Industrial | SENAI SP — Campus Vila Mariana (2026)

[Portugues](#-visao-geral) | [English](#-overview)

---

## Visao Geral

Sistema integrado que substitui a operacao manual de uma bancada de ensaios de motores eletricos por automacao completa com supervisao remota via interface web. O CLP Arduino Opta WiFi atua como mestre Modbus RTU, controlando dois inversores de frequencia WEG (CFW300 + CFW500) e comunicando-se com a interface web via protocolo MQTT.

### Arquitetura

```
  ┌─────────────────────────────────────────────────────────────────┐
  │                    CAMADA DE SUPERVISAO                         │
  │                                                                 │
  │   React 18 SPA         Mosquitto Broker         Arduino Opta    │
  │  ┌─────────────┐      ┌───────────────┐      ┌─────────────┐   │
  │  │  Telemetria  │      │  TCP    :1883 │      │  Firmware   │   │
  │  │  Receitas    │◄─WS─►│  WS     :9001 │◄TCP─►│  C++        │   │
  │  │  Diagnostico │ 9001 │  On-Premise   │ 1883 │  Autonomo   │   │
  │  └─────────────┘      └───────────────┘      └──────┬──────┘   │
  │       Browser               Servidor                 │          │
  └──────────────────────────────────────────────────────┼──────────┘
                        CAMADA DE CONTROLE               │
  ┌──────────────────────────────────────────────────────┼──────────┐
  │                                                      │          │
  │                    Modbus RTU (RS-485, 9600 8E1)      │          │
  │                    Par trancado blindado              │          │
  │                                                      │          │
  └──────────────────────────────────────────────────────┼──────────┘
                        CAMADA DE CAMPO                  │
  ┌──────────────────────────────────────────────────────┼──────────┐
  │                                              ┌───────┴───────┐  │
  │  Motor Teste ◄──── CFW300 (Addr 1) ◄────────┤  Opta WiFi    │  │
  │  Controle V/f      Escalar                   │  Mestre RTU   │  │
  │                                              ├───────────────┤  │
  │  Motor Freio ◄──── CFW500 (Addr 2) ◄────────┤  RS-485 A/B   │  │
  │  Controle VVW      Torque Sensorless         └───────────────┘  │
  │  (Dinamometro Virtual)                                          │
  └─────────────────────────────────────────────────────────────────┘
```

### Interface Web

<table>
  <tr>
    <td align="center"><strong>Status do Sistema</strong></td>
    <td align="center"><strong>Perfis de Motor</strong></td>
  </tr>
  <tr>
    <td><img src="deliverables/monografia/figures/fig_tela1_status.jpeg" width="400"/></td>
    <td><img src="deliverables/monografia/figures/fig_tela2_motores.jpeg" width="400"/></td>
  </tr>
  <tr>
    <td align="center"><strong>Receitas de Teste</strong></td>
    <td align="center"><strong>Telemetria em Tempo Real</strong></td>
  </tr>
  <tr>
    <td><img src="deliverables/monografia/figures/fig_tela3_receitas.jpeg" width="400"/></td>
    <td><img src="deliverables/monografia/figures/fig_tela4_telemetria.jpeg" width="400"/></td>
  </tr>
</table>

---

## Funcionalidades

- **Comunicacao industrial Modbus RTU** — Parametrizacao remota dos inversores WEG via escrita em Holding Registers (dados de placa, controle, telemetria)
- **Supervisao MQTT on-premise** — 7 topicos bidirecionais, latencia < 100ms, nenhum dado na nuvem
- **Firmware autonomo** — Gerencia fases do ensaio (RAMP_UP, STEADY, RAMP_DOWN) com 5 camadas de protecao sobrepostas
- **Telemetria em tempo real** — 7 grandezas eletricas (corrente, tensao, velocidade, frequencia, torque, potencia, tensao CC) com graficos interativos e exportacao CSV
- **Receitas parametrizaveis** — Ate 3 segmentos de velocidade independentes, com ou sem acionamento do motor freio
- **Diagnostico hierarquico** — Checklist visual: Broker → Opta → RS-485 → CFW300 → CFW500 → Telemetria
- **Cadastro de motores via PDF** — Extracao automatica de dados de placa a partir de datasheets
- **Internacionalizacao** — PT-BR / EN-US com alternancia instantanea
- **Tema claro/escuro** — Adaptavel ao ambiente de operacao
- **Proposta PID** — Controlador para regulacao autonoma de carga em malha fechada (simulacao numerica validada, implementacao experimental futura)

---

## Stack Tecnologico

| Camada | Tecnologia | Funcao |
|---|---|---|
| **Interface Web** | React 18, Tailwind CSS, Vite, Chart.js, mqtt.js, pdfjs-dist | SPA de supervisao e operacao |
| **Broker MQTT** | Eclipse Mosquitto | Roteamento TCP:1883 + WebSocket:9001 |
| **Firmware** | Arduino C++ (Opta WiFi), ArduinoModbus, ArduinoMqttClient, ArduinoJson | Mestre Modbus RTU + cliente MQTT + PID |
| **Comunicacao** | Modbus RTU (RS-485, 9600 8E1) + MQTT (TCP/WebSocket) | Campo ↔ Controle ↔ Supervisao |
| **Inversores** | WEG CFW300 (escalar V/f) + WEG CFW500 (vetorial VVW) | Acionamento + dinamometro virtual |
| **Simulacao** | Python 3, Matplotlib | Modelagem PID e curvas teoricas |

---

## Quick Start

### Interface Web

**Windows (plug & play):**
```
Duplo-clique em start.bat
```

**Manual (qualquer OS):**
```bash
npm install
npm run dev        # abre http://localhost:3000
```

> Requisito: [Node.js 18+](https://nodejs.org/)

### Broker MQTT (Windows)

```bash
# Executar como Administrador
firmware\mosquitto\setup_mosquitto.bat
```

### Firmware

1. Abrir `firmware/opta_finder_mit/opta_finder_mit.ino` no Arduino IDE
2. Editar `config.h` com SSID WiFi e IP do broker
3. Instalar board package: **Arduino Mbed OS Opta Boards**
4. Instalar bibliotecas: ArduinoRS485, ArduinoModbus, ArduinoMqttClient, ArduinoJson
5. Upload para o Opta WiFi

> Requisitos completos: [REQUIREMENTS.md](REQUIREMENTS.md)

---

## Estrutura do Repositorio

```
multi-test-bench-supervisor/
├── src/                            React SPA (componentes, paginas, hooks, services, i18n)
├── firmware/
│   ├── opta_finder_mit/            Firmware Arduino Opta WiFi (C++)
│   └── mosquitto/                  Configuracao do broker MQTT
├── docs/                           Documentacao tecnica (arquitetura, firmware)
├── deliverables/                   Entregaveis do TCC (figuras, markdown)
├── scripts/                        Scripts auxiliares Python
├── start.bat                       Plug & play — roda a UI no Windows
├── REQUIREMENTS.md                 Requisitos completos de setup
├── package.json                    Dependencias npm
├── vite.config.js                  Configuracao Vite (dev server porta 3000)
├── tailwind.config.js              Tema e design tokens
└── index.html                      Entry point HTML
```

---

## Diagramas Tecnicos

<table>
  <tr>
    <td align="center"><strong>Arquitetura do Sistema</strong></td>
    <td align="center"><strong>Barramento RS-485</strong></td>
  </tr>
  <tr>
    <td><img src="deliverables/monografia/figures/fig_arquitetura.png" width="400"/></td>
    <td><img src="deliverables/monografia/figures/fig_rs485.png" width="400"/></td>
  </tr>
  <tr>
    <td align="center"><strong>Protocolo MQTT</strong></td>
    <td align="center"><strong>Malha PID Proposta</strong></td>
  </tr>
  <tr>
    <td><img src="deliverables/monografia/figures/fig_mqtt.png" width="400"/></td>
    <td><img src="deliverables/monografia/figures/fig_malha_pid.png" width="400"/></td>
  </tr>
  <tr>
    <td align="center"><strong>Resposta PID Simulada</strong></td>
    <td align="center"><strong>Malha Aberta vs. Fechada</strong></td>
  </tr>
  <tr>
    <td><img src="deliverables/monografia/figures/fig_resposta_pid.png" width="400"/></td>
    <td><img src="deliverables/monografia/figures/fig_comparacao_malhas.png" width="400"/></td>
  </tr>
</table>

---

## Autores

| Nome | Funcao |
|---|---|
| **Andre Guilherme da Cruz** | Desenvolvimento |
| **Henrique Paulino Belisse** | Desenvolvimento |
| **Joao Victor Marques Bernardo** | Desenvolvimento |
| **Marcos Vinicius Barreto Lima** | Desenvolvimento |

**Orientador:** Prof. Esp. Ivo Lima de Souza

**Instituicao:** Centro Universitario SENAI Sao Paulo — Campus Vila Mariana
Curso Superior de Tecnologia em Eletronica Industrial (2026)

---

## Licenca

Este projeto foi desenvolvido como Trabalho de Conclusao de Curso com finalidade academica.
O codigo-fonte e disponibilizado para fins de estudo e pesquisa.

---
---

# English Version

## Overview

Integrated automation and supervision system for a three-phase induction motor multi-test bench. Replaces fully manual operation with remote parameterization, supervised drive control, real-time telemetry and parameterizable test recipes.

An Arduino Opta WiFi PLC acts as Modbus RTU master on an RS-485 bus, controlling a WEG CFW300 drive (test motor, scalar V/f) and a WEG CFW500 drive (brake motor, sensorless vector VVW torque control). The operator interface is a React 18 SPA communicating via MQTT through a local Mosquitto broker — all data stays on-premise.

### Key Features

- **Modbus RTU industrial communication** — Remote inverter parameterization via Holding Register writes
- **On-premise MQTT supervision** — 7 bidirectional topics, < 100ms latency, zero cloud dependency
- **Autonomous firmware** — Manages test phases (RAMP_UP, STEADY, RAMP_DOWN) with 5 overlapping safety layers
- **Real-time telemetry** — 7 electrical quantities with interactive charts and CSV export
- **Parameterizable recipes** — Up to 3 independent speed segments, with or without brake motor
- **Hierarchical diagnostics** — Visual checklist: Broker → Opta → RS-485 → CFW300 → CFW500 → Telemetry
- **Motor registration via PDF** — Automatic nameplate data extraction from datasheets
- **i18n** — PT-BR / EN-US with instant toggle
- **Light/dark theme**
- **PID proposal** — Closed-loop autonomous load regulation controller (numerically simulated, experimental validation as future work)

### Tech Stack

| Layer | Technology | Role |
|---|---|---|
| **Web Interface** | React 18, Tailwind CSS, Vite, Chart.js, mqtt.js, pdfjs-dist | Supervision & operation SPA |
| **MQTT Broker** | Eclipse Mosquitto | Message routing (TCP:1883 + WebSocket:9001) |
| **Firmware** | Arduino C++ (Opta WiFi), ArduinoModbus, ArduinoMqttClient, ArduinoJson | Modbus RTU master + MQTT client + PID |
| **Communication** | Modbus RTU (RS-485, 9600 8E1) + MQTT (TCP/WebSocket) | Field ↔ Control ↔ Supervision |
| **Drives** | WEG CFW300 (scalar V/f) + WEG CFW500 (vector VVW) | Drive + virtual dynamometer |
| **Simulation** | Python 3, Matplotlib | PID modeling and theoretical curves |

### Quick Start

```bash
npm install
npm run dev        # opens http://localhost:3000
```

On Windows, double-click `start.bat` for a guided setup.

> Full requirements (hardware, Arduino libraries, inverter configuration): [REQUIREMENTS.md](REQUIREMENTS.md)

### Authors

Andre Guilherme da Cruz, Henrique Paulino Belisse, Joao Victor Marques Bernardo & Marcos Vinicius Barreto Lima

**Advisor:** Prof. Esp. Ivo Lima de Souza — SENAI SP, Vila Mariana Campus (2026)

### License

This project was developed as a Bachelor's Capstone Project for academic purposes.
Source code is provided for study and research.
