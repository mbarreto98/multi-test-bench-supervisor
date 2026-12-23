# Multi-Test Bench Supervisor — Roteiro de Apresentacao PRINT6

## Estrategia da Apresentacao

**Foco principal:** O que foi construido, como integra multiplas disciplinas do curso, e os ganhos reais para o laboratorio.

**Estrategia PID/Controle:** O sistema de controle PID esta implementado no firmware e funcional, porem a **validacao experimental completa** (sintonia, curvas de resposta, comparacao simulacao vs real) e posicionada como **trabalho futuro**. Na apresentacao, mencionamos que existe e como funciona, mas nao aprofundamos em metricas ou resultados de controle. O foco fica no **sistema completo entregue**.

**Tom:** Projeto multidisciplinar que integra praticamente todas as areas do curso de Eletronica Industrial — nao e "apenas codigo" ou "apenas controle", e um **produto de engenharia completo**.

---

## Estrutura Geral

A apresentacao segue: **Contexto → Problema → Solucao → Desenvolvimento → Resultados → Melhorias → Conclusao**. Sao **21 slides** organizados em **9 secoes tematicas**, com tempo total estimado de **25 minutos** + 5-10 min para perguntas da banca.

---

## Sumario

1. Introducao e Contexto (Laboratorio e Tractian)
2. Problematica
3. Objetivos
4. Proposta de Solucao e Metodologia
5. Desenvolvimento — Arquitetura e Comunicacao
6. Desenvolvimento — Firmware e Interface Web
7. Resultados e Demonstracao
8. IA como Ferramenta de Engenharia
9. Ganhos, Melhorias Futuras e Conclusao

---

## Distribuicao por Apresentador

| Apresentador | Secoes | Slides | Tempo estimado |
|-------------|--------|--------|----------------|
| Henrique | Capa, Contexto, Problematica | 1-4 | ~5 min |
| Joao | Objetivos, Proposta, Metodologia | 5-7 | ~5 min |
| Andre | Arquitetura HW/Comunicacao, Interface Web | 8-12 | ~7 min |
| Marcos | Firmware, Resultados, IA, Ganhos, Melhorias, Conclusao | 13-21 | ~9 min |
| | **Total** | **21 slides** | **~26 min** |

---

## Roteiro Detalhado

### Slide 1: CAPA
- **Responsavel:** Henrique
- **Fundo:** Vermelho SENAI (image1.jpeg)
- **Conteudo:**
  - Centro Universitario SENAI Sao Paulo — Campus Vila Mariana
  - Projeto Integrador VI — Eletronica Industrial
  - Titulo: "Multi-Test Bench Supervisor — Sistema de Automacao e Supervisao para Bancada Multiensaio de Motores de Inducao Trifasicos"
  - 2026
  - Nomes: Andre Guilherme Cruz, Henrique Paulino Belisse, Joao Victor Marques Bernardo, Marcos Vinicius Barreto Lima
- **Pendencias:**
  - [ ] Inserir foto do grupo ou da bancada no painel branco a direita

---

### Slide 2: SUMARIO
- **Responsavel:** Henrique
- **Fundo:** Branco SENAI (image2.jpeg)
- **Conteudo:** Lista numerada das 8 secoes
- **Abordagem:** Ler brevemente os topicos (< 30 segundos)

---

### Slide 3: O LABORATORIO E A TRACTIAN
- **Responsavel:** Henrique
- **Fundo:** Branco SENAI com painel direito (image3.png)
- **Topico principal:** Onde o projeto nasceu e por que existe
- **Subtopicos:**
  - Tractian: plataforma de monitoramento de ativos industriais (vibracao, temperatura, corrente)
  - Laboratorio: ambiente industrial para ensaios e caracterizacao de equipamentos — gera datasets para tunning de sensores e criacao de modelos de IA
  - Bancada multiensaio: permite avaliar motores sob diferentes arranjos de transmissao (acoplamentos diretos, polias, correias) e condicoes de carga
  - Publico-alvo: equipes de Hardware, Firmware, Data Science, ML, Manutencao Industrial
- **Pendencias:**
  - [ ] Foto da bancada/laboratorio
  - [ ] Numeros reais: "X mil ativos monitored", "Y plantas"
- **Nota do apresentador:** "A Tractian monitora mais de X mil ativos em Y plantas. O laboratorio e onde validamos sensores — e onde este projeto nasceu."

---

### Slide 4: PROBLEMATICA
- **Responsavel:** Henrique
- **Fundo:** Branco SENAI com painel direito (image3.png)
- **Topico principal:** Como a bancada funcionava antes e quais problemas isso gerava
- **Subtopicos:**
  - Operacao integralmente manual: operador ajustava frequencia na IHM local do inversor, Hz por Hz
  - Ineficiencia: processo lento e dependente da experiencia do operador
  - Sem repetibilidade: resultado varia conforme a habilidade de quem opera
  - Risco termico: sobrecarga pode ultrapassar curva IxT sem intervencao automatica
  - Sem rastreabilidade: nenhum dado gravado automaticamente — sem historico de ensaios
  - Sem padronizacao: impossivel reproduzir a mesma receita de teste de forma identica
- **Nota do apresentador:** "O operador precisava ficar o tempo todo olhando o display do inversor, ajustando Hz por Hz. Sem padronizacao, sem dados gravados, sem seguranca automatica."

---

### Slide 5: OBJETIVOS
- **Responsavel:** Joao
- **Fundo:** Branco SENAI com painel direito (image3.png)
- **Topico principal:** O que o projeto se propoe a resolver
- **Conteudo:**
  - **Objetivo Geral:** Desenvolver um sistema de automacao e supervisao para bancada multiensaio de motores de inducao trifasicos, substituindo a operacao manual por um sistema integrado com comunicacao industrial, supervisao remota e receitas de teste parametrizaveis.
  - **Objetivos Especificos:**
    1. Implementar comunicacao bidirecional Modbus RTU (RS-485) entre CLP e inversores WEG para parametrizacao e controle em tempo real
    2. Desenvolver interface web de supervisao (IHM) para configuracao de receitas, controle e monitoramento de telemetria em tempo real
    3. Implementar camadas de seguranca autonomas (interlock, watchdog, protecao contra sobrecorrente e falhas)
    4. Habilitar rastreabilidade dos ensaios com exportacao de dados (CSV) e receitas reutilizaveis
- **Abordagem:** Ler o objetivo geral e apontar cada especifico. Nao aprofundar — o desenvolvimento vem depois.

---

### Slide 6: PROPOSTA DE SOLUCAO
- **Responsavel:** Joao
- **Fundo:** Branco SENAI com painel direito (image3.png)
- **Topico principal:** Arquitetura proposta em alto nivel
- **Subtopicos:**
  - Arquitetura de 3 camadas classicas de automacao industrial:
    - **Camada de Campo:** Inversores WEG (CFW300 motor teste + CFW500 motor freio) + motores
    - **Camada de Controle:** CLP Arduino Opta WiFi — mestre Modbus RTU + firmware embarcado
    - **Camada de Supervisao:** Aplicacao web React SPA + Broker MQTT (Mosquitto)
  - Dois protocolos complementares:
    - **Modbus RTU (RS-485):** comunicacao deterministica em tempo real com inversores
    - **MQTT (WiFi/WebSocket):** comunicacao assincrona entre CLP e interface web
  - Destaque: broker local — nenhum dado trafega pela nuvem (seguranca da informacao)
- **Pendencias:**
  - [ ] Diagrama visual das 3 camadas
- **Nota do apresentador:** "Tres camadas classicas de automacao: campo, controle e supervisao. Modbus embaixo para robustez, MQTT em cima para flexibilidade."

---

### Slide 7: METODOLOGIA E AREAS DO CURSO
- **Responsavel:** Joao
- **Fundo:** Branco SENAI (image2.jpeg)
- **Topico principal:** Como o projeto foi conduzido e quais areas do curso exercita
- **Subtopicos:**
  - Abordagem: desenvolvimento iterativo com validacao incremental
  - **Areas do curso exercitadas (grid 3x4):**
    - Eletronica de Potencia (inversores, PWM, link DC, frenagem reostatica)
    - Circuitos Eletricos (barramento RS-485, terminacao 120ohm, par diferencial)
    - Comandos Eletricos (acionamento de motores, intertravamento, logica de seguranca)
    - Automacao Industrial (CLP, Modbus RTU, maquina de estados, polling)
    - IoT / Redes de Comunicacao Industrial (MQTT, WiFi, WebSocket, JSON)
    - Maquinas Eletricas (MIT, controle escalar V/f, controle vetorial VVW)
    - Elementos de Maquina (acoplamentos, polias, correias, mancais)
    - Sistemas de Controle (PID embarcado — validacao experimental como trabalho futuro)
    - Desenvolvimento de Software (React, C++ embarcado, full-stack)
    - Gestao de Projetos (planejamento, cronograma, divisao de tarefas)
    - Qualidade (rastreabilidade, repetibilidade, padronizacao de ensaios)
    - Documentacao Tecnica (monografia, manuais, versionamento Git)
- **Abordagem:** "Este projeto e genuinamente multidisciplinar — exercita praticamente todas as disciplinas do curso de Eletronica Industrial."

---

### Slide 8: COMUNICACAO INDUSTRIAL — MODBUS RTU
- **Responsavel:** Andre
- **Fundo:** Branco SENAI com painel direito (image3.png)
- **Topico principal:** Protocolo de comunicacao da camada de campo
- **Subtopicos:**
  - Barramento RS-485 em daisy-chain: Opta WiFi (Mestre) → CFW300 addr 1 (Motor Teste) → CFW500 addr 2 (Motor Freio)
  - Especificacoes: 9600 baud, 8-E-1, Modbus RTU, polling 200ms
  - Registradores principais: P0003 (corrente), P0005 (frequencia), P0007 (tensao), P0009 (torque), P0682 (controle), P0683 (ref velocidade)
  - Parametrizacao dinamica: dados de placa do motor escritos via Modbus (P0400-P0404)
  - Terminacao 120ohm nos extremos do barramento
- **Pendencias:**
  - [ ] Diagrama do barramento RS-485
- **Nota do apresentador:** "Modbus e o protocolo industrial mais utilizado no mundo. RS-485 com par diferencial garante imunidade a ruido eletromagnetico."

---

### Slide 9: COMUNICACAO IoT — MQTT
- **Responsavel:** Andre
- **Fundo:** Branco SENAI com painel direito (image3.png)
- **Topico principal:** Protocolo de comunicacao da camada de supervisao
- **Subtopicos:**
  - Publish/Subscribe: Browser (React) <-> Broker Mosquitto <-> Opta WiFi
  - Broker local on-premise — sem nuvem, sem exposicao de dados
  - Topicos implementados:
    - `bench/recipe` (UI→Opta): receita de teste com dados do motor e segmentos
    - `bench/power` (UI→Opta): comandos enable/start/stop/reset
    - `bench/telemetry` (Opta→UI): corrente, tensao, velocidade, torque, potencia a cada 1s
    - `bench/status` (Opta→UI): estado da maquina e conectividade
  - Payload JSON — formato leve e extensivel
- **Pendencias:**
  - [ ] Diagrama Publish/Subscribe
- **Nota do apresentador:** "MQTT e leve, assincrono e perfeito para IoT industrial. Nenhum dado sai da rede local."

---

### Slide 10: INVERSORES E MOTORES
- **Responsavel:** Andre
- **Fundo:** Branco SENAI com painel direito (image3.png)
- **Topico principal:** Configuracao dos inversores e principio de funcionamento
- **Subtopicos:**
  - **Motor Teste (CFW300):** controle escalar V/f — impoe a velocidade determinada pela receita
  - **Motor Freio (CFW500):** controle vetorial VVW sensorless — aplica carga por resistencia eletromagnetica
  - Principio do dinamometro virtual: motor freio resiste ao giro por magnetizacao controlada do estator, dispensando transdutores mecanicos de torque
  - Energia de frenagem dissipada em banco de resistores (frenagem reostatica)
  - Topologia eletrica: retificador → link DC → inversor PWM (IGBTs) → motor
- **Nota do apresentador:** "O motor freio nao gira para uma velocidade — ele RESISTE ao giro. Isso e o que chamamos de dinamometro virtual."

---

### Slide 11: INTERFACE WEB — VISAO GERAL
- **Responsavel:** Andre
- **Fundo:** Branco SENAI (image2.jpeg)
- **Topico principal:** Aplicacao web desenvolvida em React
- **Subtopicos (fluxo guiado de 4 etapas):**
  1. **Status do Sistema:** diagnostico hierarquico de comunicacao (MQTT → Opta → RS-485 → Inversores → Telemetria)
  2. **Perfis de Motor:** cadastro de motores com dados de placa (manual ou extracao automatica de PDF)
  3. **Receitas de Teste:** criacao de receitas com ciclos de velocidade e/ou carga, com ou sem motor de freio
  4. **Execucao e Telemetria:** controle em tempo real + graficos ao vivo + exportacao CSV
- **Destaques extras:**
  - Internacionalizacao (PT-BR / EN-US)
  - Tema claro/escuro
  - Simulador de hardware integrado para testes sem bancada fisica
- **Pendencias:**
  - [ ] Screenshots das 4 telas
- **Nota do apresentador:** "Desenvolvemos uma SPA em React com fluxo guiado de 4 etapas. O operador vai de 'cadastrar motor' ate 'ver telemetria ao vivo' sem precisar de treinamento."

---

### Slide 12: INTERFACE WEB — MODOS DE TESTE
- **Responsavel:** Andre
- **Fundo:** Branco SENAI com painel direito (image3.png)
- **Topico principal:** Flexibilidade das receitas de teste
- **Subtopicos:**
  - **Com ou sem carga:** operador escolhe se o motor de freio sera acionado ou nao
  - **Modo continuo:** velocidade fixa + duracao + carga fixa (se com carga)
  - **Modo ciclico:** ate 3 segmentos, cada um com velocidade e carga independentes
  - Combinacoes possiveis:
    - Velocidade unica, sem carga (apenas acionamento temporizado)
    - Velocidade unica, carga variavel (perfil de carga classico)
    - Velocidades variadas, sem carga (perfil de velocidade)
    - Velocidades variadas, cargas variadas (perfil completo)
  - Receitas salvas e reutilizaveis — padronizacao dos ensaios
- **Pendencias:**
  - [ ] Timeline visual dos segmentos
- **Nota do apresentador:** "O operador pode testar o motor apenas girando em diferentes velocidades, ou aplicar perfis de carga complexos. Tudo parametrizavel e reutilizavel."

---

### Slide 13: FIRMWARE EMBARCADO — MAQUINA DE ESTADOS
- **Responsavel:** Marcos
- **Fundo:** Branco SENAI com painel direito (image3.png)
- **Topico principal:** Logica do firmware no CLP Opta WiFi
- **Subtopicos:**
  - Maquina de estados principal: IDLE → CONFIGURED → RUNNING → FAULT
  - Fases dentro de RUNNING: RAMP_UP (5s) → STEADY → RAMP_DOWN (5s)
  - Autonomia total: firmware gerencia fases, transicoes de segmento e seguranca sem depender da UI
  - Fail-safe: se WiFi cair, firmware para o motor; se tempo acabar, desacelera automaticamente
  - Transicoes de segmento: velocidade E carga mudam automaticamente entre segmentos (o inversor gerencia a rampa internamente)
  - Capacidade de controle PID embarcada: implementada e funcional para regulacao de carga via corrente do motor teste — validacao experimental completa como trabalho futuro
- **Nota do apresentador:** "O firmware e a autoridade do sistema. Se a UI cair, o firmware para o motor sozinho. O PID esta implementado e pronto para validacao experimental."

---

### Slide 14: FIRMWARE EMBARCADO — SEGURANCA EM CAMADAS
- **Responsavel:** Marcos
- **Fundo:** Branco SENAI com painel direito (image3.png)
- **Topico principal:** 5 camadas de protecao sobrepostas
- **Subtopicos:**
  1. Falha do inversor (P0049 != 0) → parada de emergencia
  2. Sobrecorrente do MUT (110% In) → parada de emergencia
  3. Watchdog MQTT (5s sem publicacao) → parada de emergencia
  4. Perda de WiFi → parada de emergencia
  5. Perda de conexao MQTT → parada de emergencia
  - Protecao IxT ativa autonomamente nos inversores — camada independente do firmware
  - Interlock duplo na UI: Enable toggle + Start button (AND logico)
- **Figura presente:** `fig_curva_ixt.png`
- **Nota do apresentador:** "Sao 5 camadas sobrepostas no firmware, mais a protecao termica autonoma do inversor. Mesmo que tudo falhe, o inversor ainda protege o motor."

---

### Slide 15: TELEMETRIA EM TEMPO REAL
- **Responsavel:** Marcos
- **Fundo:** Branco SENAI com painel direito (image3.png)
- **Topico principal:** Dados extraidos do inversor via Modbus e exibidos na interface
- **Subtopicos:**
  - Grandezas lidas do CFW300 a cada 200ms via Modbus:
    - P0002: Velocidade de saida (Hz)
    - P0003: Corrente do motor (A)
    - P0005: Frequencia de saida (Hz)
    - P0007: Tensao de saida (V)
    - P0009: Torque estimado (%)
    - P0004: Tensao do barramento CC (V)
    - P0048/P0049: Alarmes e Falhas
  - Publicacao via MQTT a cada 1 segundo (JSON com todos os valores)
  - Exibicao na UI: cards numericos + grafico temporal ao vivo (Chart.js)
  - Exportacao CSV com todos os dados do ensaio
- **Nota do apresentador:** "O Opta le 7 registradores do inversor a cada 200ms e publica via MQTT a cada segundo. A interface mostra tudo ao vivo."

---

### Slide 16: RESULTADOS — COMPARATIVO ANTES vs DEPOIS
- **Responsavel:** Marcos
- **Fundo:** Branco SENAI (image2.jpeg)
- **Topico principal:** Impacto mensuravel do projeto
- **Subtopicos (tabela Antes vs Depois):**

| Antes (Manual) | Depois (Sistema) |
|----------------|-------------------|
| Ajuste Hz por Hz na IHM local | Receitas parametrizaveis enviadas remotamente |
| Operador no loop durante todo ensaio | Firmware autonomo — operador apenas supervisiona |
| Sem repetibilidade | Receitas reutilizaveis e padronizadas |
| Sem rastreabilidade | Telemetria em tempo real + exportacao CSV |
| Risco termico sem intervencao automatica | 5 camadas de protecao autonomas + IxT |
| Apenas carga fixa (manual) | Ciclos de velocidade e carga programaveis |
| Sem diagnostico remoto | Painel hierarquico de diagnostico (MQTT/Opta/RS-485/VFDs) |
| Interface: display local do inversor | Interface web completa (React SPA) com graficos |

- **Nota do apresentador:** Slide de impacto. Cada linha reforca a transformacao. Falar com convicao.

---

### Slide 17: RESULTADOS — DEMONSTRACAO
- **Responsavel:** Marcos
- **Fundo:** Branco SENAI (image2.jpeg)
- **Topico principal:** Demo ao vivo ou video gravado
- **Roteiro da demonstracao:**
  1. Mostrar painel de diagnostico — tudo verde (MQTT, Opta, RS-485, inversores)
  2. Cadastrar motor com dados de placa
  3. Criar receita com 3 ciclos de velocidade
  4. Enviar receita → Habilitar → Iniciar teste
  5. Mostrar telemetria ao vivo: cards atualizando + grafico desenhando
  6. Transicao de segmento automatica (velocidade muda)
  7. Ramp-down automatico ao final
  8. Exportar CSV
- **Pendencias:**
  - [ ] Gravar video de backup
  - [ ] Ou preparar hardware para demo ao vivo
- **Nota do apresentador:** Este e o momento de maior impacto. Narrar cada passo.

---

### Slide 18: GANHOS E COMPETENCIAS
- **Responsavel:** Marcos
- **Fundo:** Branco SENAI (image2.jpeg)
- **Topico principal:** O que o projeto entregou e quais competencias exercitou
- **Subtopicos:**
  - **Ganhos tecnicos:**
    - Sistema operacional completo: da receita ao CSV exportado
    - Comunicacao industrial robusta (Modbus RTU + MQTT)
    - Firmware autonomo com 5 camadas de seguranca
    - Interface web profissional com i18n, temas, diagnostico
  - **Competencias do curso exercitadas (retomar slide 7):**
    - Eletronica de Potencia, Circuitos, Comandos, Automacao, IoT, Maquinas Eletricas, Elementos de Maquina, Sistemas de Controle, Software, Gestao, Qualidade, Documentacao
  - **Valor para o laboratorio:**
    - Padronizacao e repetibilidade dos ensaios
    - Rastreabilidade completa
    - Reducao da dependencia do operador
- **Nota do apresentador:** "Nao entregamos apenas codigo. Entregamos um produto de engenharia que exercita praticamente todas as disciplinas do curso."

---

### Slide 19: IA COMO FERRAMENTA DE ENGENHARIA
- **Responsavel:** Marcos
- **Fundo:** Branco SENAI com painel direito (image3.png)
- **Topico principal:** Como a Inteligencia Artificial potencializou a entrega do projeto
- **Subtopicos:**
  - **A tese:** O engenheiro de Eletronica Industrial domina o meio fisico — motores, inversores, Modbus, protecao. Mas o mercado exige entregas cada vez mais completas: interfaces profissionais, telemetria visual, experiencia de usuario. A IA entra como **ferramenta multiplicadora**, cobrindo areas complementares sem substituir o conhecimento tecnico do engenheiro.
  - **O que a IA contribuiu no projeto:**
    - Interface web profissional (React SPA) com graficos, diagnostico, i18n
    - Aceleracao do desenvolvimento de firmware (debug Modbus, estrutura de codigo)
    - Documentacao tecnica e organizacao do projeto
  - **O que a IA NAO substitui:**
    - Conhecimento do meio fisico (parametrizacao dos inversores, topologia RS-485, protecao termica)
    - Decisoes de engenharia (escala dos registradores, logica de seguranca, arquitetura de comunicacao)
    - Validacao em bancada (conectar fios, medir sinais, interpretar falhas)
    - Dominio de aplicacao (saber o que um inversor em VVW faz vs V/f, o que e frenagem reostatica)
  - **Analogia:** "A IA e como uma calculadora para o engenheiro civil — nao substitui o conhecimento de estruturas, mas permite calcular mais rapido e entregar projetos mais robustos."
  - **Resultado concreto:** Um grupo de 4 alunos de Eletronica Industrial entregou, em 6 meses, um sistema full-stack (firmware + comunicacao + interface web + telemetria) que normalmente exigiria uma equipe multidisciplinar com desenvolvedor front-end, back-end e designer.
- **Abordagem:** Falar com naturalidade e honestidade. Nao e uma justificativa — e uma demonstracao de **competencia contemporanea**. O profissional do futuro nao faz tudo sozinho; ele sabe integrar ferramentas para maximizar o valor da entrega.
- **Nota do apresentador:** "Nos dominamos o meio fisico. A IA nos ajudou a entregar uma interface web profissional que, sem ela, nao faria parte do escopo de um grupo de Eletronica Industrial. O resultado e um produto que entrega muito mais valor para o usuario final. Essa e uma competencia que o mercado ja exige."

---

### Slide 20: MELHORIAS FUTURAS
- **Responsavel:** Marcos
- **Fundo:** Branco SENAI com painel direito (image3.png)
- **Topico principal:** Evolucoes naturais do sistema
- **Subtopicos (4 cards):**
  - **Validacao do Controle PID:** refinamento experimental dos ganhos com dados reais da bancada, comparacao simulacao vs experimental, estudo aprofundado de sintonia (Ziegler-Nichols, relay feedback, auto-tuning)
  - **Banco de Dados Historico:** rastreabilidade completa com busca, filtros e comparacao temporal de ensaios
  - **Integracao OPC-UA:** conexao com sistemas SCADA de nivel superior (MES/ERP) para supervisao centralizada
  - **App Mobile (React Native):** monitoramento e controle via dispositivo movel na planta
- **Abordagem:** Apresentar como evolucoes naturais, nao como limitacoes. Cada item e um projeto em si. Demonstra visao de continuidade.
- **Nota do apresentador:** "O PID esta implementado e funcional — a proxima etapa e a validacao experimental rigorosa com dados reais, calculo de curvas e ajuste de sintonia. Cada um desses itens e um projeto completo por si so."

---

### Slide 21: ENCERRAMENTO
- **Responsavel:** Marcos (ou todos)
- **Fundo:** Vermelho SENAI (image1.jpeg) — mesmo da capa
- **Conteudo:**
  - "Obrigado"
  - Nomes dos integrantes
  - QR Code para o repositorio (opcional)
  - Projeto Integrador VI — Centro Universitario SENAI Sao Paulo — 2026
- **Pendencias:**
  - [ ] Gerar QR Code do repositorio
- **Abordagem:** Agradecer a banca, abrir para perguntas.

---

## Checklist de Pendencias

### Imagens e Diagramas
- [ ] Slide 1: Foto do grupo ou bancada
- [ ] Slide 3: Foto da bancada/laboratorio; numeros reais (ativos, plantas)
- [ ] Slide 6: Diagrama das 3 camadas de automacao
- [ ] Slide 8: Diagrama barramento RS-485 daisy-chain
- [ ] Slide 9: Diagrama Publish/Subscribe MQTT
- [ ] Slide 11: Screenshots das 4 telas da UI
- [ ] Slide 12: Timeline visual dos segmentos
- [ ] Slide 20: QR Code do repositorio

### Video/Demo
- [ ] Slide 17: Gravar video de backup ou preparar demo ao vivo

### Dados Reais
- [ ] Slide 3: Dados do estudo de caso (volume de ensaios, impacto)

---

## Figuras Ja Disponiveis

| Figura | Arquivo | Uso |
|--------|---------|-----|
| Curva IxT (protecao termica) | `../monografia/figures/fig_curva_ixt.png` | Slide 14 |
| Curva V/f (controle escalar) | `../monografia/figures/fig_curva_vf.png` | Slide 10 (opcional) |
| Mapa de quadrantes T×V | `../monografia/figures/fig_quadrantes.png` | Slide 10 (opcional) |
| Resposta PID simulada | `../monografia/figures/fig_resposta_pid.png` | Backup se perguntarem |
| Malha aberta vs fechada | `../monografia/figures/fig_comparacao_malhas.png` | Backup se perguntarem |

> **Nota:** As figuras de simulacao PID ficam como backup para responder perguntas da banca, mas nao sao slides primarios.

---

## Distribuicao de Tempo (Detalhada)

| Slide | Secao | Apresentador | Tempo |
|-------|-------|-------------|-------|
| 1 | Capa | Henrique | — |
| 2 | Sumario | Henrique | 0:30 |
| 3 | Contexto (Lab/Tractian) | Henrique | 2:00 |
| 4 | Problematica | Henrique | 2:00 |
| 5 | Objetivos | Joao | 2:00 |
| 6 | Proposta de Solucao | Joao | 1:30 |
| 7 | Metodologia e Areas do Curso | Joao | 2:00 |
| 8 | Comunicacao — Modbus RTU | Andre | 1:30 |
| 9 | Comunicacao — MQTT | Andre | 1:30 |
| 10 | Inversores e Motores | Andre | 1:30 |
| 11 | Interface Web — Visao Geral | Andre | 1:30 |
| 12 | Interface Web — Modos de Teste | Andre | 1:00 |
| 13 | Firmware — Maquina de Estados | Marcos | 1:30 |
| 14 | Firmware — Seguranca | Marcos | 1:00 |
| 15 | Telemetria em Tempo Real | Marcos | 1:00 |
| 16 | Resultados — Antes vs Depois | Marcos | 1:00 |
| 17 | Resultados — Demo | Marcos | 2:00 |
| 18 | Ganhos e Competencias | Marcos | 1:00 |
| 19 | IA como Ferramenta de Engenharia | Marcos | 1:30 |
| 20 | Melhorias Futuras | Marcos | 1:00 |
| 21 | Encerramento | Marcos/Todos | 0:30 |
| | | **Total** | **~26 min** |

---

## Perguntas Esperadas da Banca e Respostas Preparadas

**P: "Por que nao apresentaram resultados experimentais do PID?"**
R: "O PID esta implementado e funcional no firmware. A validacao experimental rigorosa — com sintonia baseada em dados reais, calculo de curvas de resposta e comparacao com a simulacao — e o proximo passo natural. Nesta etapa focamos na entrega do sistema completo e operacional."

**P: "Por que React e nao Node-RED?"**
R: "O Node-RED foi considerado inicialmente pela rapidez de prototipagem. Porem, para uma interface profissional com diagnosticos hierarquicos, internacionalizacao, temas e experiencia de usuario guiada, optamos por React. Isso tambem exercita competencias de desenvolvimento de software que sao relevantes para o perfil do tecnologista."

**P: "O sistema funciona sem o motor de freio?"**
R: "Sim. O sistema permite testes apenas com o motor teste (modo 'Apenas Velocidade'), sem acionar o freio. Isso e util para validacao de acionamento em diferentes velocidades sem necessidade de carga."

**P: "Voces usaram IA no projeto? Isso nao invalida o trabalho?"**
R: "Sim, usamos IA como ferramenta de desenvolvimento, especialmente na interface web. Mas a IA nao sabe parametrizar um inversor WEG, nao sabe que o registrador P0007 do CFW300 nao deve ser dividido por 10, nao sabe que o buffer TX do ArduinoMqttClient tem 256 bytes e trunca o JSON. Todo o conhecimento de dominio, as decisoes de engenharia e a validacao em bancada sao nossas. A IA e uma ferramenta — assim como o Arduino IDE, o Matplotlib ou o multimetro. O valor esta em saber usa-la para entregar mais."

**P: "Qual a contribuicao de cada membro?"**
R: Ter preparada a divisao de responsabilidades (hardware, firmware, software, gestao).
