# Requisitos da Aplicação: IHM Local do Dinamômetro

## Objetivo
Criar uma interface web local (Single Page Application) para substituir um antigo dashboard em Node-RED. A aplicação se comunicará com um CLP (Opta Finder) através de um Broker MQTT local usando WebSockets.

## Arquitetura de Telas (Roteamento)

### 1. Tela Home
- Dashboard inicial com um resumo do sistema.
- Indicador visual global de status da conexão MQTT (Online/Offline).
- Botões de navegação rápida para as outras telas.

### 2. Tela de Cadastro de Motores
- Formulário para cadastrar perfis de motores de indução trifásica que serão salvos no `localStorage` do navegador.
- **Campos numéricos obrigatórios**: 
  - Nome/Label do Motor (Texto)
  - Potência (kW)
  - Tensão (V)
  - Corrente Nominal (A)
  - Rotação (RPM)
  - Frequência (Hz)

### 3. Tela de Receita de Ensaios
- Formulário para configurar o teste que será enviado ao CLP.
- **Campos obrigatórios**:
  - Seleção do Motor: Dropdown que busca os motores salvos no `localStorage`.
  - Nome do Teste (Texto).
  - Velocidade do Teste (RPM).
  - Carga Aplicada (%).
  - Tempo total do teste (Segundos).

### 4. Tela de Execução de Ensaios e Telemetria
- **Setup**: Exibe um resumo da Receita carregada e um botão "Enviar Receita" (publica o JSON de setup no MQTT).
- **Controle**: Uma chave "Habilita Geral" e um botão "Start/Stop" para comandar o giro do motor.
- **Telemetria (Tempo Real)**: Gráficos de linha do tempo atualizados a cada 1 segundo com os dados lidos do MQTT:
  - Tempo decorrido (s)
  - Corrente (A)
  - Tensão (V)
  - Potência (kW) ou Torque (%)
- **Exportação**: Botão para exportar o array de dados de telemetria da sessão atual para um arquivo `.csv` ao final do teste.