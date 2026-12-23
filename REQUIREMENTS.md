# Requirements — Multi-Test Bench Supervisor (Opta-FinderUI)

Documento de requisitos para configuracao completa do projeto em qualquer
maquina. Cobre os tres subsistemas: **UI web**, **firmware Arduino Opta WiFi**
e **broker MQTT (Mosquitto)**.

---

## 1. Visao Geral da Arquitetura

```
 +--------------+        MQTT/TCP :1883        +------------------+
 | Arduino Opta | <---------------------------> | Mosquitto Broker |
 |   WiFi       |   (telemetria, comandos)      |  (PC Windows)   |
 +--------------+                               +------------------+
       |                                               |
       | Modbus RTU (RS-485, 9600 8E1)                 | MQTT/WebSocket :9001
       |                                               |
  +----+----+                                   +------+-------+
  | CFW300  |   Motor Teste (addr 1)            |  React SPA   |
  | CFW500  |   Motor Freio (addr 2)            |  (Browser)   |
  +---------+                                   +--------------+
```

**Fluxo de dados:**
- Firmware le registradores Modbus dos inversores WEG e publica telemetria via MQTT
- UI web conecta ao Mosquitto via WebSocket e exibe dados em tempo real
- Comandos do usuario (receitas, start/stop) fluem da UI -> MQTT -> Firmware -> Modbus

---

## 2. Pre-requisitos do Sistema Operacional

| Item | Versao minima | Recomendado | Notas |
|------|--------------|-------------|-------|
| **Windows** | 10 (64-bit) | 11 | Testado em Windows 11 Pro |
| **macOS / Linux** | — | — | UI e Mosquitto funcionam; firmware requer Arduino IDE em qualquer OS |

---

## 3. UI Web (React SPA)

### 3.1 Runtime

| Ferramenta | Versao minima | Recomendado | Download |
|------------|--------------|-------------|----------|
| **Node.js** | 18.0.0 | 20 LTS ou 22 LTS | https://nodejs.org/ |
| **npm** | 7.0.0 | (vem com Node.js) | Incluso no Node.js |

> **Por que Node 18+?** O Vite 6.x exige Node >= 18. O `package-lock.json`
> usa lockfileVersion 3, que requer npm >= 7.

### 3.2 Dependencias de Producao

| Pacote | Versao (package.json) | Funcao |
|--------|----------------------|--------|
| `react` | ^18.3.1 | Framework UI |
| `react-dom` | ^18.3.1 | Renderizacao DOM |
| `react-router-dom` | ^6.28.0 | Roteamento SPA |
| `mqtt` | ^5.10.4 | Cliente MQTT (conecta via WebSocket ao Mosquitto) |
| `chart.js` | ^4.4.7 | Motor de graficos |
| `react-chartjs-2` | ^5.3.0 | Wrapper React para Chart.js |
| `pdfjs-dist` | ^6.5.438 | Visualizador/parser de PDF (cadastro motor via PDF) |

### 3.3 Dependencias de Desenvolvimento

| Pacote | Versao (package.json) | Funcao |
|--------|----------------------|--------|
| `vite` | ^6.0.0 | Bundler e dev server (porta 3000) |
| `@vitejs/plugin-react` | ^4.3.4 | Plugin React para Vite (JSX, Fast Refresh) |
| `tailwindcss` | ^3.4.17 | Framework CSS utility-first |
| `postcss` | ^8.4.49 | Processador CSS (exigido pelo Tailwind) |
| `autoprefixer` | ^10.4.20 | Adiciona vendor prefixes automaticamente |
| `@types/react` | ^18.3.12 | Tipos TypeScript para React (IntelliSense em IDEs) |
| `@types/react-dom` | ^18.3.1 | Tipos TypeScript para ReactDOM |

### 3.4 Instalacao e Execucao

```bash
# 1. Entrar na pasta do projeto
cd Opta-FinderUI

# 2. Instalar dependencias (usa o package-lock.json existente)
npm install

# 3. Iniciar servidor de desenvolvimento (abre http://localhost:3000)
npm run dev

# 4. Build de producao (gera pasta dist/)
npm run build

# 5. Preview do build de producao
npm run preview
```

### 3.5 Variaveis de Ambiente

O projeto **nao** usa arquivos `.env`. As configuracoes de rede (IP do broker,
portas) estao definidas em:

- **Firmware:** `firmware/opta_finder_mit/config.h` (MQTT_BROKER, MQTT_PORT)
- **UI:** A conexao WebSocket ao Mosquitto e configurada em runtime nos
  services da aplicacao (porta 9001)

> **Ao mudar de rede:** editar `MQTT_BROKER` em `config.h` com o novo IP do
> PC que roda o Mosquitto, e recompilar o firmware.

---

## 4. Broker MQTT (Mosquitto)

### 4.1 Instalacao

| Item | Versao minima | Download |
|------|--------------|----------|
| **Eclipse Mosquitto** | 2.0.0 | https://mosquitto.org/download/ |

No Windows, o instalador registra Mosquitto como servico do sistema.

### 4.2 Configuracao

O arquivo de configuracao esta em `firmware/mosquitto/mosquitto.conf`:

```
listener 1883               # TCP — Arduino Opta WiFi conecta aqui
listener 9001               # WebSocket — Browser UI conecta aqui
protocol websockets
allow_anonymous true         # Conexoes sem autenticacao (rede local)
log_type all
```

**Portas necessarias:**

| Porta | Protocolo | Uso |
|-------|-----------|-----|
| **1883** | TCP | Arduino Opta WiFi -> Mosquitto |
| **9001** | WebSocket | Browser (React UI) -> Mosquitto |

### 4.3 Setup Automatizado (Windows)

Executar **como Administrador**:

```batch
firmware\mosquitto\setup_mosquitto.bat
```

Este script:
1. Para o servico Mosquitto
2. Copia `mosquitto.conf` para `C:\Program Files\mosquitto\`
3. Libera portas 1883 e 9001 no Windows Firewall
4. Reinicia o servico
5. Testa conectividade

### 4.4 Setup Manual (qualquer OS)

```bash
# Copiar config
cp firmware/mosquitto/mosquitto.conf /etc/mosquitto/mosquitto.conf   # Linux/macOS
# ou
copy firmware\mosquitto\mosquitto.conf "C:\Program Files\mosquitto\"  # Windows

# Iniciar broker
mosquitto -c /etc/mosquitto/mosquitto.conf -v

# Verificar funcionamento
mosquitto_pub -t test/ping -m "ok"
mosquitto_sub -t test/ping
```

### 4.5 Verificacao de Firewall

Garantir que as portas 1883 (TCP) e 9001 (WebSocket) estejam abertas para
conexoes de entrada na rede local.

---

## 5. Firmware (Arduino Opta WiFi)

### 5.1 IDE e Plataforma

| Item | Versao minima | Download |
|------|--------------|----------|
| **Arduino IDE** | 2.0.0 | https://www.arduino.cc/en/software |

### 5.2 Board Package (Board Manager)

No Arduino IDE, ir em **Tools > Board > Boards Manager** e instalar:

| Package | Autor | Notas |
|---------|-------|-------|
| **Arduino Mbed OS Opta Boards** | Arduino | Suporte ao Arduino Opta WiFi |

Apos instalar, selecionar: **Tools > Board > Arduino Opta WiFi**

### 5.3 Bibliotecas Arduino (Library Manager)

Instalar via **Sketch > Include Library > Manage Libraries**:

| Biblioteca | Funcao | Inclusa no sketch como |
|------------|--------|----------------------|
| **ArduinoRS485** | Driver RS-485 para comunicacao serial half-duplex | `#include <ArduinoRS485.h>` |
| **ArduinoModbus** | Master Modbus RTU sobre RS-485 | `#include <ArduinoModbus.h>` |
| **ArduinoMqttClient** | Cliente MQTT para publicar/subscrever topicos | `#include <ArduinoMqttClient.h>` |
| **ArduinoJson** | Serializacao/desserializacao JSON (telemetria) | `#include <ArduinoJson.h>` |
| **WiFi** (Opta) | Conectividade WiFi (inclusa no board package) | `#include <WiFi.h>` |

### 5.4 Estrutura do Firmware

```
firmware/opta_finder_mit/
  opta_finder_mit.ino    # Main sketch — WiFi, MQTT, loop principal
  config.h               # Configuracoes (WiFi, MQTT, Modbus, registradores)
  cfw500.h / cfw500.cpp  # Driver dos inversores WEG (CFW300 e CFW500)
  bench.h  / bench.cpp   # Maquina de estados da bancada (receitas, PID)
```

### 5.5 Compilacao e Upload

1. Abrir `firmware/opta_finder_mit/opta_finder_mit.ino` no Arduino IDE
2. Selecionar placa: **Arduino Opta WiFi**
3. Selecionar porta COM do Opta (USB)
4. Clicar em **Upload**

### 5.6 Configuracao Pre-Upload

Antes de compilar, editar `firmware/opta_finder_mit/config.h`:

```c
// WiFi — ALTERAR para a rede local
#define WIFI_SSID       "NomeDaRede"
#define WIFI_PASS       "SenhaDaRede"

// MQTT — IP do PC rodando Mosquitto
#define MQTT_BROKER     "192.168.x.x"
```

---

## 6. Hardware Necessario

### 6.1 Componentes

| Item | Modelo | Qtd | Funcao |
|------|--------|-----|--------|
| **Controlador IoT** | Arduino Opta WiFi | 1 | Master Modbus + ponte MQTT |
| **Inversor teste** | WEG CFW300 (+ modulo Modbus) | 1 | Controle do motor sob teste (addr 1) |
| **Inversor freio** | WEG CFW500 | 1 | Emulacao de carga mecanica (addr 2) |
| **Motor teste** | Motor de inducao trifasico (MIT) | 1 | Motor sob ensaio |
| **Motor freio** | Motor de inducao trifasico (MIT) | 1 | Aplica carga ao motor teste |

### 6.2 Conexoes Fisicas

**Barramento RS-485 (Modbus RTU):**
```
Arduino Opta (Master) --- par trancado A/B --- CFW300 (Slave 1)
                      \-- par trancado A/B --- CFW500 (Slave 2)
```

**Comunicacao serial:** 9600 baud, 8 bits, paridade Par (Even), 1 stop bit (8E1)

### 6.3 Configuracao dos Inversores WEG

Parametros de comunicacao (identicos para CFW300 e CFW500):

| Parametro | Valor | Significado |
|-----------|-------|-------------|
| P0308 | 1 (CFW300) / 2 (CFW500) | Endereco Modbus |
| P0310 | 0 | Baud rate = 9600 |
| P0311 | 1 | Formato byte = 8E1 |
| P0312 | 2 | Protocolo = Modbus RTU Escravo |

Parametros de controle remoto (ambos inversores):

| Parametro | Valor | Significado |
|-----------|-------|-------------|
| P0220 | 1 | Sempre remoto |
| P0222 | 9 | Referencia velocidade via Serial |
| P0226 | 0 | Sentido giro = horario |
| P0227 | 2 | Gira/Para via Serial |

---

## 7. Topicos MQTT

| Topico | Direcao | Payload | Funcao |
|--------|---------|---------|--------|
| `bench/power` | UI -> Firmware | `"ON"` / `"OFF"` | Ligar/desligar bancada |
| `bench/recipe` | UI -> Firmware | JSON (segmentos) | Receita de teste |
| `bench/telemetry` | Firmware -> UI | JSON (corrente, RPM, etc.) | Dados em tempo real |
| `bench/status` | Firmware -> UI | JSON (estado, erros) | Estado da bancada |
| `bench/setup` | UI -> Firmware | JSON (comando diag) | Comandos de diagnostico |
| `bench/diag` | Firmware -> UI | JSON (resultado) | Resultados de diagnostico |

---

## 8. Checklist — Setup Completo em Maquina Nova

### Software

- [ ] **Node.js 18+** instalado (`node -v` para verificar)
- [ ] **npm 7+** instalado (`npm -v` para verificar)
- [ ] **Mosquitto 2.0+** instalado como servico
- [ ] **Arduino IDE 2.0+** instalado (apenas se for editar/upload firmware)
- [ ] Board package **Arduino Mbed OS Opta Boards** instalado no Arduino IDE
- [ ] Bibliotecas Arduino instaladas: ArduinoRS485, ArduinoModbus, ArduinoMqttClient, ArduinoJson

### Configuracao

- [ ] Executar `setup_mosquitto.bat` como Administrador (ou configurar manualmente)
- [ ] Verificar portas 1883 e 9001 liberadas no firewall
- [ ] Editar `config.h` com SSID/senha WiFi e IP do broker (se for recompilar firmware)
- [ ] Verificar que o Opta e o PC estao na mesma rede WiFi

### Execucao

- [ ] `npm install` na raiz do projeto
- [ ] `npm run dev` — UI acessivel em http://localhost:3000
- [ ] Mosquitto rodando (`mosquitto_pub -t test/ping -m "ok"` para testar)
- [ ] Arduino Opta energizado e conectado ao barramento RS-485

---

## 9. Troubleshooting

| Problema | Causa provavel | Solucao |
|----------|---------------|---------|
| `npm install` falha | Node.js < 18 | Atualizar Node.js para >= 18 LTS |
| UI nao conecta ao MQTT | Mosquitto parado ou porta 9001 bloqueada | Verificar servico Mosquitto e firewall |
| Telemetria zerada | Block read Modbus retornando zeros | Verificar config serial 9600/8E1 nos inversores |
| Firmware nao compila | Board package faltando | Instalar "Arduino Mbed OS Opta Boards" |
| Opta nao conecta WiFi | SSID/senha incorretos em config.h | Editar config.h e recompilar |
| Opta nao conecta MQTT | IP do broker incorreto | Verificar IP em config.h e rede local |

---

## 10. Estrutura de Pastas

```
Opta-FinderUI/
├── src/                            # [CODIGO] React SPA
│   ├── components/                 # Componentes reutilizaveis
│   ├── pages/                      # Paginas da aplicacao
│   ├── hooks/                      # Custom hooks
│   ├── services/                   # MQTT service, stores
│   └── i18n/                       # Internacionalizacao (PT-BR / EN-US)
├── firmware/                       # [CODIGO] Arduino Opta WiFi + Mosquitto
│   ├── opta_finder_mit/            # Firmware embarcado
│   │   ├── opta_finder_mit.ino
│   │   ├── config.h
│   │   ├── bench.h / bench.cpp
│   │   └── cfw500.h / cfw500.cpp
│   └── mosquitto/                  # Config do broker MQTT
│       ├── mosquitto.conf
│       └── setup_mosquitto.bat
├── dist/                           # [BUILD] Producao (gerado por npm run build)
├── docs/                           # [DOC TECNICA] Especificacoes do sistema
│   ├── architecture/               # Requisitos, MQTT data models, safety logic
│   └── firmware/                   # Guia tecnico do firmware
├── deliverables/                   # [ENTREGAVEIS] Documentos finais do TCC
│   ├── monografia/                 # Monografia (PDF, DOCX, MD, figuras)
│   └── apresentacao/               # Slides de defesa (PPTX, HTML, assets)
├── reference/                      # [REFERENCIA] Material externo
│   ├── manuals/                    # Manuais WEG, Opta, datasheets
│   ├── research/                   # Notas de pesquisa (Modbus, MQTT, VFD)
│   └── templates/                  # Template academico do TCC
├── scripts/                        # [FERRAMENTAS] Scripts auxiliares Python
├── index.html                      # Entry point HTML (Vite)
├── package.json                    # Dependencias npm
├── package-lock.json               # Lock file (npm)
├── vite.config.js                  # Configuracao Vite
├── tailwind.config.js              # Configuracao Tailwind CSS
├── postcss.config.js               # Configuracao PostCSS
└── REQUIREMENTS.md                 # Este documento
```

---

## 11. Versoes Testadas (ambiente de desenvolvimento original)

| Componente | Versao |
|------------|--------|
| Node.js | v24.22.0 |
| npm | 11.19.1 |
| Windows | 11 Pro (10.0.26300) |
| Vite | 6.4.6 |
| React | 18.3.1 |
| Tailwind CSS | 3.4.19 |
| mqtt.js | 5.16.1 |
| Chart.js | 4.6.1 |
| pdfjs-dist | 6.5.438 |
| Arduino IDE | 2.x |
