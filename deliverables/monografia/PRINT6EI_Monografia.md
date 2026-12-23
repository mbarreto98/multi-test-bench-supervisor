***![][image1]***  
**CENTRO UNIVERSITÁRIO SENAI SÃO PAULO**  
**CAMPUS VILA MARIANA**

**CURSO SUPERIOR DE TECNOLOGIA**   
**EM ELETRÔNICA INDUSTRIAL**

**ANDRÉ GUILHERME DA CRUZ**  
**HENRIQUE PAULINO BELISSE**  
**JOÃO VICTOR MARQUES BERNARDO**  
**MARCOS VINÍCIUS BARRETO LIMA**

**SISTEMA DE AUTOMAÇÃO E SUPERVISÃO PARA BANCADA MULTIENSAIO DE MOTORES DE INDUÇÃO TRIFÁSICOS: integração de comunicação industrial Modbus RTU, protocolo MQTT e interface web para operação remota e telemetria**

**SÃO PAULO**  
**2026**  
**ANDRÉ GUILHERME DA CRUZ**  
**HENRIQUE PAULINO BELISSE**  
**JOÃO VICTOR MARQUES BERNARDO**  
**MARCOS VINÍCIUS BARRETO LIMA**

**SISTEMA DE AUTOMAÇÃO E SUPERVISÃO PARA BANCADA MULTIENSAIO DE MOTORES DE INDUÇÃO TRIFÁSICOS: integração de comunicação industrial Modbus RTU, protocolo MQTT e interface web para operação remota e telemetria**

Trabalho de Conclusão de Curso apresentado a Faculdade de Tecnologia SENAI “Anchieta” como requisito parcial para obtenção do título de Tecnólogo em Eletrônica Industrial.  
Orientador: Prof. Esp. Ivo Lima de Souza

**SÃO PAULO**  
**2026**

AUTORIZO A REPRODUÇÃO E DIVULGAÇÃO TOTAL OU PARCIAL DESTE TRABALHO, POR QUALQUER MEIO CONVENCIONAL OU ELETRÔNICO, PARA FINS DE ESTUDO E PESQUISA, DESDE QUE CITADA A FONTE.

Catalogação da publicação no  
Serviço de Biblioteca e de Documentação da  
Escola e Faculdade de Tecnologia SENAI Anchieta

|  Sobrenome, Nome Aluno. \<TÍTULO\> / \<Nome Completo do Aluno\>; orientador \<Nome Completo do Orientador\>. \-- São Paulo, \<ANO\>. \<Total de Páginas\> p. Monografia (Graduação – Curso de Tecnologia em Eletrônica Industrial) – Escola e Faculdade de Tecnologia SENAI Anchieta. 1\. palavra-chave1   2\. palavra-chave2   3\. palavra-chave3   4\. palavra‑chave4   5\. palavra-chave5   I. Título. \<CÓDIGO DE CATALOGAÇÃO DA BIBLIOTECA\>  |
| ----- |

**ANDRÉ GUILHERME DA CRUZ**  
**HENRIQUE PAULINO BELISSE**  
**JOÃO VICTOR MARQUES BERNARDO**  
**MARCOS VINÍCIUS BARRETO LIMA**

**SISTEMA DE AUTOMAÇÃO E SUPERVISÃO PARA BANCADA MULTIENSAIO DE MOTORES DE INDUÇÃO TRIFÁSICOS: integração de comunicação industrial Modbus RTU, protocolo MQTT e interface web para operação remota e telemetria**

Trabalho de Conclusão de Curso apresentado a Banca Examinadora como requisito parcial para obtenção do título de Tecnólogo em Eletrônica Industrial.

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

Orientador  
 \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  
Prof. Esp. Ivo Lima de Souza

Banca examinadora

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  
Prof. Dr. Leandro Poloni Dantas

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  
Prof. Dr. Fernando Simplicio de Sousa

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  
Prof. Me. Rubem Nero Gomes Xavier

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  
Prof. Dr. Rodrigo Vieira dos Santos  
Coordenador do Curso

São Paulo, \_\_\_\_\_ de \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ de 2026.

Dedicatória (preferencialmente até três linhas)

**AGRADECIMENTOS**

Primeiramente, agradecemos a Deus acima de tudo e aos nossos familiares e amigos pelo apoio. sem vocês, não chegaríamos a este grande dia.

**RESUMO**

O presente trabalho descreve o desenvolvimento de um Sistema de Automação e Supervisão para uma bancada multiensaio de motores de indução trifásicos, com o objetivo de substituir a operação integralmente manual vigente por um sistema integrado de comunicação industrial, supervisão remota e ensaios parametrizáveis. A arquitetura do sistema é centralizada em um Controlador Lógico Programável (CLP) Arduino Opta WiFi, que atua como mestre em uma rede de comunicação industrial Modbus RTU (RS-485), interligando um inversor de frequência WEG CFW300 (motor teste, controle escalar V/f) e um inversor WEG CFW500 (motor freio, controle vetorial *sensorless* VVW). O firmware embarcado no CLP gerencia autonomamente as fases do ensaio — incluindo rampas de aceleração, regime permanente e desaceleração — e implementa cinco camadas de proteção sobrepostas, garantindo a integridade dos equipamentos sem intervenção do operador. A interface de operação e supervisão foi desenvolvida como aplicação web de página única (*Single Page Application*) em React 18, comunicando-se com o CLP via protocolo MQTT por meio de um *broker* local (Mosquitto), oferecendo diagnóstico hierárquico de comunicação, cadastro de motores com extração automática de dados a partir de *datasheets* PDF, receitas de teste parametrizáveis com até três segmentos de velocidade independentes, telemetria em tempo real de sete grandezas elétricas e exportação de dados em CSV. O sistema foi implementado e validado operacionalmente, demonstrando a viabilidade da parametrização remota dos inversores, do acionamento supervisionado e da aquisição contínua de dados via barramento industrial. Adicionalmente, apresenta-se uma proposta teórica — fundamentada em simulação numérica — de um controlador PID para regulação autônoma de carga mecânica em malha fechada, cuja validação experimental constitui a principal linha de trabalho futuro. O projeto integra de forma multidisciplinar áreas como Eletrônica de Potência, Automação Industrial, Comunicação Industrial, IoT, Máquinas Elétricas e Desenvolvimento de Software, demonstrando a convergência entre Tecnologia de Operação (TO) e Tecnologia da Informação (TI) alinhada aos paradigmas da Indústria 4.0.

**Palavras-chave**: Motor de Indução Trifásico; Inversor de Frequência; Modbus RTU; MQTT; Automação de Bancada de Ensaios.

**ABSTRACT**

This work describes the development of an Automation and Supervision System for a multi-test bench for three-phase induction motors, aiming to replace the fully manual operation with an integrated system featuring industrial communication, remote supervision and parameterizable test recipes. The system architecture is centered on an Arduino Opta WiFi Programmable Logic Controller (PLC), acting as master on a Modbus RTU (RS-485) industrial communication network, connecting a WEG CFW300 variable frequency drive (test motor, scalar V/f control) and a WEG CFW500 drive (brake motor, sensorless vector VVW control). The embedded firmware autonomously manages test phases — including acceleration ramps, steady state and deceleration — and implements five overlapping protection layers, ensuring equipment integrity without operator intervention. The operator interface was developed as a React 18 Single Page Application, communicating with the PLC via MQTT protocol through a local broker (Mosquitto), offering hierarchical communication diagnostics, motor registration with automatic data extraction from PDF datasheets, parameterizable test recipes with up to three independent speed segments, real-time telemetry of seven electrical quantities and CSV data export. The system was implemented and operationally validated, demonstrating the feasibility of remote inverter parameterization, supervised drive operation and continuous data acquisition over the industrial bus. Additionally, a theoretical proposal — supported by numerical simulation — of a PID controller for autonomous closed-loop mechanical load regulation is presented, whose experimental validation constitutes the main line of future work. The project integrates multiple disciplines including Power Electronics, Industrial Automation, Industrial Communication, IoT, Electrical Machines and Software Development, demonstrating the convergence of Operational Technology (OT) and Information Technology (IT) aligned with Industry 4.0 paradigms.

**Keywords**: Three-Phase Induction Motor; Variable Frequency Drive; Modbus RTU; MQTT; Test Bench Automation.
**LISTA DE FIGURAS**

Figura 1 — Arquitetura geral do sistema (três camadas funcionais)
Figura 2 — Diagrama de blocos dos estágios internos do inversor de frequência
Figura 3 — Estrutura do frame de comunicação Modbus RTU
Figura 4 — Topologia do barramento RS-485 em daisy-chain
Figura 5 — Arquitetura Publish/Subscribe do protocolo MQTT
Figura 6a — Interface web React SPA — Tela 1: Status do Sistema
Figura 6b — Interface web React SPA — Tela 2: Perfis de Motor
Figura 6c — Interface web React SPA — Tela 3: Receitas de Teste
Figura 6d — Interface web React SPA — Tela 4: Execução e Telemetria
Figura 7 — Curva V/f do controle escalar aplicado ao motor teste
Figura 8 — Mapa de quadrantes Torque × Velocidade do dinamômetro virtual
Figura 9 — Diagrama de blocos da malha de controle PID proposta
Figura 10 — Simulação da resposta ao degrau da malha PID proposta
Figura 11 — Simulação comparativa: operação em malha aberta vs. malha fechada (PID)
Figura 12 — Curva de proteção térmica — Função imagem térmica ($I \times t$)

**LISTA DE TABELAS**

Tabela 1 — Componentes de hardware do sistema
Tabela 2 — Ferramentas de software do sistema
Tabela 3 — Mapa de registradores Modbus utilizados (inversores CFW300 e CFW500)
Tabela 4 — Estrutura de tópicos MQTT do sistema
Tabela 5 — Parâmetros da simulação numérica do controlador PID proposto
Tabela 6 — Métricas de desempenho da resposta PID simulada
Tabela 7 — Cenários de teste do sistema (validados e propostos)
Tabela 8 — Cronograma de execução do projeto

**LISTA DE ABREVIATURAS E SIGLAS**

CA — Corrente Alternada
CC — Corrente Contínua
CLP — Controlador Lógico Programável
CRC — *Cyclic Redundancy Check* (Verificação Cíclica de Redundância)
CSS — *Cascading Style Sheets*
CSV — *Comma-Separated Values*
DAQ — *Data Acquisition System* (Sistema de Aquisição de Dados)
ED — *Duty Cycle* (Ciclo de Trabalho)
IA — Inteligência Artificial
IEC — *International Electrotechnical Commission*
IGBT — *Insulated Gate Bipolar Transistor*
IHM — Interface Homem-Máquina
IIoT — *Industrial Internet of Things* (Internet das Coisas Industrial)
IT — *Information Technology* (Tecnologia da Informação)
JSON — *JavaScript Object Notation*
MIT — Motor de Indução Trifásico
MQTT — *Message Queuing Telemetry Transport*
NEMA — *National Electrical Manufacturers Association*
OSI — *Open Systems Interconnection*
OT — *Operational Technology* (Tecnologia de Operação)
PID — Proporcional-Integral-Derivativo
PWM — *Pulse Width Modulation* (Modulação por Largura de Pulso)
RS-485 — Padrão de comunicação serial diferencial (EIA/TIA-485-A)
RTU — *Remote Terminal Unit*
SCADA — *Supervisory Control and Data Acquisition*
SPA — *Single Page Application* (Aplicação Web de Página Única)
TC — Transformador de Corrente
TCP — *Transmission Control Protocol*
VFD — *Variable Frequency Drive* (Inversor de Frequência)
VVW — *Voltage Vector WEG*

**LISTA DE SÍMBOLOS**

$ED$ — Ciclo de trabalho da frenagem reostática (%)
$e(t)$ — Sinal de erro do controlador PID (A)
$f$ — Frequência elétrica (Hz)
$I_d$ — Componente de corrente de magnetização (A)
$I_q$ — Componente de corrente de torque (A)
$I_n$ — Corrente nominal do motor (A)
$I_{ref}$ — Corrente de referência / set-point (A)
$K$ — Ganho estático da planta (A/%)
$K_d$ — Ganho derivativo do controlador PID (s)
$K_i$ — Ganho integral do controlador PID (s⁻¹)
$K_p$ — Ganho proporcional do controlador PID
$N_s$ — Velocidade síncrona do motor (RPM)
$P_{gerada}$ — Potência regenerada pelo motor freio (W)
$P_{med}$ — Potência média dissipada no resistor de frenagem (W)
$P_{pico}$ — Potência instantânea dissipada no resistor de frenagem (W)
$p$ — Número de polos do motor
$t_{trip}$ — Tempo até o desarme térmico (s)
$R$ — Resistência ôhmica do banco de resistores de frenagem (Ω)
$R_{max}$ — Resistência máxima para dissipar a potência regenerada (Ω)
$R_{min}$ — Resistência mínima admitida pelo IGBT de frenagem (Ω)
$u(t)$ — Ação de controle / limite de torque (%)
$V$ — Tensão de alimentação do motor (V)
$V_{BR}$ — Tensão de atuação da frenagem reostática (V)
$V_{cc}$ — Tensão do barramento de corrente contínua (V)
$y(t)$ — Variável de processo / corrente do motor teste (A)
$\zeta$ — Fator de amortecimento
$\omega_n$ — Frequência natural do sistema (rad/s)
$\Phi$ — Fluxo magnético (Wb)
$\tau_{th}$ — Constante de tempo térmica do motor (s)

**SUMÁRIO**

**1.**	**INTRODUÇÃO**

1.1.	Objetivo  
1.2.	Estado da Arte

**2.**	**DESENVOLVIMENTO**

2.1.	Materiais e Métodos  
*2.1.1.*	*Materiais*  
*2.1.2.*	*Métodos*  
2.1.2.1.	Preparação da Infraestrutura  
2.1.2.2.	Métodos de Análise  
2.1.2.3.	Cenários de Teste  
2.2.	Cronograma  
2.3.	Resultados Obtidos  
*2.3.1.*	*Validação operacional do sistema*  
*2.3.2.*	*Simulação numérica do controlador PID*

**3.**	**CONCLUSÃO**

**REFERÊNCIAS**

**GLOSSÁRIO**

**APÊNDICE**

**ANEXO**

**1 INTRODUÇÃO**

Os motores de indução trifásicos (MIT) constituem a principal força motriz do parque industrial contemporâneo, sendo responsáveis pela conversão de energia elétrica em mecânica na vasta maioria dos processos produtivos. Em virtude de sua robustez construtiva, baixo custo relativo e elevada confiabilidade, essas máquinas elétricas encontram-se presentes em aplicações que abrangem desde o acionamento de bombas e ventiladores até sistemas de transporte e conformação mecânica (IEC 60034-17, 2006). Nesse contexto, o ensaio e a caracterização dessas máquinas sob condições controladas de carga representam etapas indispensáveis para assegurar a eficiência energética, a confiabilidade operacional e a conformidade com as normas técnicas vigentes.

Em ambientes de validação e manutenção preditiva, as bancadas multiensaio desempenham papel central na avaliação do comportamento eletromecânico de motores elétricos. A bancada objeto deste estudo é empregada não apenas para a caracterização elétrica e térmica dos motores, mas também para a aquisição de dados de vibração, análise por ultrassom e monitoramento do consumo de corrente elétrica. Sua versatilidade mecânica permite a avaliação sob diferentes arranjos de transmissão — acoplamentos diretos rígidos ou flexíveis, bem como sistemas de polias e correias — e o diagnóstico do efeito de componentes mecânicos agregados, como mancais de rolamento.

O princípio de funcionamento da bancada fundamenta-se na topologia clássica de um dinamômetro: dois motores elétricos são acoplados mecanicamente ao mesmo eixo, sendo um designado como "motor teste" e outro como "motor freio". O motor teste é acionado por um inversor de frequência WEG CFW300 operando em modo de controle escalar (V/f), o qual mantém a relação tensão/frequência constante para preservar o fluxo magnético da máquina e impor a rotação determinada pela receita de ensaio. O motor freio, por sua vez, é comandado por um inversor WEG CFW500 configurado no modo de controle vetorial *sensorless* (VVW — *Voltage Vector WEG*) operando em **modo de torque**. Nessa configuração, o inversor decompõe matematicamente a corrente do estator nas componentes de magnetização ($I_d$) e de torque ($I_q$), controlando diretamente o conjugado eletromagnético imposto ao eixo — ou seja, o motor freio não é acionado para girar a uma velocidade específica, mas sim para **resistir ao movimento** do motor teste por meio da magnetização dos seus enrolamentos, impondo um conjugado reverso no quadrante de regeneração. A energia cinética absorvida por essa resistência eletromagnética retorna pelo barramento de corrente contínua (Link DC) do inversor e é dissipada em calor por meio de um banco de resistores de frenagem reostática.

Apesar de a topologia de acionamento descrita representar um estágio tecnicamente avançado — por dispensar transdutores mecânicos de torque mediante a estimativa *sensorless* do conjugado —, o fluxo operacional vigente impõe severas limitações ao processo de ensaio. A operação da bancada é integralmente manual e em malha aberta: o operador deve ajustar a frequência do motor freio diretamente pela interface local do inversor, reduzindo a rotação de forma gradativa para forçar o escorregamento e aplicar carga mecânica indiretamente — até que o motor teste atinja a corrente nominal desejada. Nessa abordagem, a carga não é controlada pelo conjugado eletromagnético do motor freio, mas sim pela manipulação da velocidade para criar um diferencial mecânico. Esse procedimento manual acarreta gargalos significativos, a saber: (i) a ineficiência operacional decorrente do tempo de ajuste e da necessidade de supervisão contínua; (ii) a ausência de repetibilidade dos ensaios, uma vez que os resultados ficam condicionados à sensibilidade e ao tempo de reação do operador; e (iii) a exposição dos equipamentos a riscos térmicos, especialmente em ensaios de longa duração, nos quais a sobrecarga contínua pode exceder os limites da curva de imagem térmica (função $I \times t$) do motor sem que haja uma interrupção automática, precisa e segura.

Diante das limitações identificadas, o presente trabalho propõe o desenvolvimento de um Sistema de Automação e Supervisão para a bancada multiensaio, substituindo a operação integralmente manual e local por um sistema integrado de comunicação industrial, supervisão remota e ensaios parametrizáveis. A arquitetura do sistema é centralizada em um Controlador Lógico Programável (CLP) Arduino Opta WiFi, que atua como dispositivo mestre em uma rede de comunicação industrial Modbus RTU sobre barramento físico RS-485, interligando o inversor CFW300 (motor teste) e o inversor CFW500 (motor freio) como dispositivos escravos. O firmware embarcado no CLP gerencia autonomamente as fases do ensaio — rampas de aceleração, regime permanente e desaceleração — e implementa cinco camadas de proteção sobrepostas, eliminando a dependência do operador durante a execução. A interface de operação e supervisão é implementada como aplicação web de página única em React 18, comunicando-se com o CLP por intermédio do protocolo MQTT (*Message Queuing Telemetry Transport*) através de um *broker* local (Mosquitto), viabilizando a parametrização remota dos inversores, a configuração de receitas de teste, o acionamento supervisionado e a aquisição de telemetria em tempo real com exportação de dados. Adicionalmente, o trabalho apresenta uma proposta teórica — fundamentada em simulação numérica — de controlador PID para regulação autônoma de carga mecânica em malha fechada, cuja validação experimental constitui a principal linha de trabalho futuro.

O presente documento está organizado da seguinte forma: o Capítulo 1 apresenta a contextualização do problema, os objetivos do projeto e o estado da arte das tecnologias envolvidas; o Capítulo 2 descreve os materiais e métodos empregados, a preparação da infraestrutura de comunicação e controle, os métodos de análise — incluindo a simulação numérica do controlador PID proposto —, os cenários de teste e os resultados obtidos; por fim, o Capítulo 3 expõe as conclusões e as perspectivas de trabalhos futuros.

1. **Objetivo**

O presente projeto tem como objetivo principal o desenvolvimento de um sistema de automação e supervisão remota para uma bancada multiensaio de motores de indução trifásicos, substituindo a operação integralmente manual e local por um sistema integrado de comunicação industrial, interface web de operação e telemetria em tempo real. O escopo do trabalho concentra-se na concepção, implementação e validação da solução de comunicação, controle de acionamento, supervisão e aquisição de dados, empregando a integração entre um Controlador Lógico Programável (CLP Opta WiFi) e dois inversores de frequência WEG — CFW300 (motor teste) e CFW500 (motor freio) — por meio de uma rede de comunicação Modbus RTU.

A solução desenvolvida visa automatizar o fluxo operacional da bancada — desde a parametrização dos inversores até a aquisição e exportação dos dados de ensaio —, eliminando a necessidade de interação direta com a Interface Homem-Máquina (IHM) local dos inversores e proporcionando padronização, repetibilidade e rastreabilidade aos ensaios. Para tal, são definidos os seguintes objetivos específicos:

a) implementar a comunicação bidirecional entre o CLP Opta WiFi e os inversores WEG (CFW300 e CFW500) via protocolo Modbus RTU (RS-485), contemplando a parametrização dinâmica dos dados de placa do motor — por meio da escrita nos *Holding Registers* dos inversores (e.g., P0400 para tensão, P0401 para corrente) — e o controle em tempo real por meio das Palavras de Controle (*Control Word*, Registrador 682) e das Referências de Velocidade (Registrador 681);

b) implementar a camada de comunicação IoT entre o CLP e a interface de operação por meio do protocolo MQTT (*Message Queuing Telemetry Transport*), utilizando um *broker* local (Mosquitto) com *listeners* TCP (porta 1883) e WebSocket (porta 9001), assegurando que nenhum dado trafegue pela nuvem e viabilizando a supervisão remota em tempo real;

c) projetar e implementar uma Interface Homem-Máquina (IHM) como aplicação web de página única (React 18, Tailwind CSS), que permita ao operador realizar o diagnóstico hierárquico da comunicação, cadastrar motores (com extração automática de dados a partir de *datasheets* PDF), configurar receitas de teste parametrizáveis com até três segmentos de velocidade independentes, comandar o acionamento do sistema e monitorar em tempo real as grandezas elétricas da bancada por meio de gráficos de telemetria, com exportação de dados em CSV;

d) desenvolver firmware embarcado autônomo no CLP, capaz de gerenciar integralmente as fases do ensaio (rampas de aceleração, regime permanente e desaceleração) e implementar cinco camadas de proteção sobrepostas (falha do inversor, sobrecorrente, *watchdog* MQTT, perda de WiFi e perda de conexão MQTT), garantindo a segurança operacional dos equipamentos — complementada pela proteção térmica nativa dos inversores (função $I \times t$);

e) apresentar, como proposta teórica fundamentada em simulação numérica, a viabilidade de um controlador PID (Proporcional-Integral-Derivativo) embarcado para regulação autônoma de carga mecânica em malha fechada, cuja validação experimental constitui linha de trabalho futuro.

2. **Estado da Arte**

A caracterização de máquinas elétricas rotativas sob condições de carga constitui um dos pilares da engenharia de acionamentos e da manutenção preditiva industrial. Tradicionalmente, essa tarefa é desempenhada por dinamômetros instrumentados, os quais empregam transdutores mecânicos de torque rotativos — também denominados células de carga — acoplados ao eixo entre o motor sob ensaio e o dispositivo de frenagem. Esses transdutores, associados a complexos Sistemas de Aquisição de Dados (DAQ), fornecem medições diretas do conjugado mecânico com elevada precisão. Contudo, o custo de aquisição e manutenção desses sensores constitui uma barreira significativa para a adoção generalizada dessa abordagem em bancadas de aplicação industrial corrente, especialmente quando se consideram os requisitos de instalação mecânica e calibração periódica inerentes a esses dispositivos (DEWESOFT, 2024).

A evolução dos inversores de frequência estáticos nas últimas décadas introduziu uma alternativa de elevado custo-benefício para a aferição do conjugado: o Controle Vetorial *Sensorless*. Nessa abordagem, o microprocessador embarcado no inversor avalia continuamente a tensão aplicada e as correntes de fase — medidas por transformadores de corrente (TCs) internos — e, com base nos parâmetros de placa do motor, realiza a estimativa matemática do torque desenvolvido no eixo em tempo real. Essa técnica permite que o inversor de frequência atue como um "dinamômetro virtual", dispensando a instrumentação mecânica externa e os custos a ela associados. O modo de Controle Vetorial VVW (*Voltage Vector WEG*), implementado nos inversores da linha CFW500, exemplifica essa capacidade ao decompor o vetor de corrente do estator nas componentes de magnetização e de torque, viabilizando o controle preciso do conjugado desde velocidades próximas a zero (WEG, 2015).

A bancada de testes objeto deste estudo já incorpora essa topologia avançada de acionamento, empregando o motor teste sob controle escalar (V/f) para a imposição de velocidade e o motor freio sob controle vetorial *sensorless* (VVW) no quadrante de regeneração para a aplicação de carga. Entretanto, toda a operação é realizada em malha aberta e com intervenção integralmente manual. O operador ajusta a frequência do motor freio diretamente na IHM local do inversor, reduzindo gradativamente a rotação para forçar o escorregamento do motor teste até que este atinja a corrente nominal — ou seja, a carga é aplicada **indiretamente**, por meio da manipulação da velocidade, e não pelo controle direto do conjugado eletromagnético. Essa dependência da intervenção humana e da abordagem por escorregamento impossibilita a padronização das receitas de ensaio, compromete a repetibilidade dos resultados e impõe riscos de degradação térmica nos equipamentos, visto que a sobrecarga pode ser sustentada além dos limites seguros definidos pela curva de proteção por imagem térmica (função $I \times t$) antes que o operador intervenha ou que a proteção do inversor desarme o sistema.

A superação dessas limitações demanda, em primeiro lugar, a **automação integral do fluxo operacional** — eliminando a dependência da interação manual com a IHM local dos inversores para parametrização, acionamento e monitoramento — e, em segundo lugar, a **implementação de controle em malha fechada** para a aplicação autônoma de carga. Embora o controle direto do conjugado eletromagnético via algoritmo PID represente o estágio mais avançado dessa evolução, a etapa precedente e estruturante — a virtualização do sistema, com parametrização remota, acionamento supervisionado, telemetria contínua e rastreabilidade dos ensaios — constitui, por si só, uma contribuição de elevado impacto operacional, pois resolve os gargalos de ineficiência, falta de repetibilidade e ausência de registro histórico que caracterizam a operação manual vigente.

O presente projeto situa-se nessa fronteira ao implementar a evolução da bancada existente para um sistema de automação e supervisão remota, empregando o CLP Opta WiFi como mestre Modbus RTU e integrando uma camada de supervisão e parametrização fundamentada em tecnologias da Internet das Coisas Industrial (IIoT) — uma aplicação web em React como plataforma de IHM e o protocolo MQTT como barramento de comunicação entre as camadas de Tecnologia da Informação (TI) e de Tecnologia de Operação (TO). Essa arquitetura híbrida, que conjuga protocolos industriais consolidados (Modbus RTU) com protocolos de IoT (MQTT), visa conciliar a confiabilidade determinística exigida pelo controle em tempo real com a flexibilidade e a capacidade de supervisão demandadas pelos paradigmas contemporâneos da Indústria 4.0. Adicionalmente, o trabalho apresenta uma proposta teórica — validada por simulação numérica — de controlador PID para regulação autônoma de carga mecânica em malha fechada, pavimentando o caminho para a próxima etapa evolutiva da bancada.

**2 DESENVOLVIMENTO**

O presente capítulo descreve os materiais empregados, os métodos adotados e os resultados obtidos no desenvolvimento do Sistema de Controle e Automação de Carga para a bancada multiensaio de motores de indução trifásicos. A abordagem metodológica segue uma estrutura sequencial: inicialmente são apresentados os componentes de hardware e software que compõem a arquitetura do sistema; em seguida, detalham-se os procedimentos de preparação da infraestrutura de comunicação e controle; posteriormente, são expostos os métodos de análise empregados na validação do sistema; e, por fim, descrevem-se os cenários de teste planejados e os resultados obtidos.

**2.1 Materiais e Métodos**

A concepção do sistema fundamenta-se na integração de três camadas funcionais: a **camada de campo**, composta pelos inversores de frequência e motores elétricos; a **camada de controle**, centralizada no CLP Arduino Opta WiFi; e a **camada de supervisão**, implementada como aplicação web em React 18. A comunicação entre essas camadas é assegurada por dois protocolos complementares: o Modbus RTU, responsável pela troca de dados determinística em tempo real entre o CLP e os inversores, e o MQTT, responsável pela comunicação assíncrona entre o CLP e a interface de operação.

**Figura 1** — Arquitetura geral do sistema: três camadas funcionais (Supervisão, Controle, Campo) e os protocolos de comunicação entre elas. *(ver: figures/fig_arquitetura.png)*
**Fonte:** Elaborado pelo autor.

**2.1.1 Materiais**

Os componentes utilizados no desenvolvimento do sistema são apresentados nas Tabelas 1 e 2, organizados em hardware e software, respectivamente.

**Tabela 1** — Componentes de hardware do sistema.

| Componente | Fabricante | Função no sistema |
|---|---|---|
| CLP Opta WiFi | Arduino / Finder | Mestre Modbus RTU; firmware embarcado (C++); cliente MQTT via WiFi |
| Inversor CFW300 (Motor Teste) | WEG | Acionamento do motor teste — controle escalar (V/f) |
| Inversor CFW500 (Motor Freio) | WEG | Acionamento do motor freio — controle vetorial VVW *sensorless* |
| Motor de Indução Trifásico (Motor Teste) | WEG — W22 Premium Efficiency (cód. 11417336), 0,37 kW, 4 polos, 220/380 V, carcaça 71 | Máquina sob ensaio |
| Motor de Indução Trifásico (Motor Freio) | WEG — W22 Premium Efficiency (cód. 11417336), 0,37 kW, 4 polos, 220/380 V, carcaça 71 | Imposição de carga mecânica (dinamômetro virtual) |
| Banco de Resistores de Frenagem | Dimensionado conforme potência regenerada (resistores de fio em suporte cerâmico) | Dissipação da energia de frenagem reostática |
| Cabo par trançado blindado (RS-485) | — | Meio físico da rede Modbus RTU (sinais A, B e GND) |
| Resistores de terminação de linha (120 Ω) | — | Supressão de reflexão de sinal nos extremos do barramento |

**Fonte:** Elaborado pelo autor.

**Tabela 2** — Ferramentas de software do sistema.

| Software | Função no sistema |
|---|---|
| Arduino IDE | Programação do CLP Opta WiFi (linguagem C/C++) |
| React 18 + Vite + Tailwind CSS | Desenvolvimento da Interface Homem-Máquina (SPA Web) |
| Broker MQTT (Mosquitto) | Roteamento das mensagens entre interface web e Opta WiFi |
| Chart.js / react-chartjs-2 | Gráficos de telemetria em tempo real na interface web |
| mqtt.js | Cliente MQTT para comunicação via WebSocket no navegador |
| Python 3 / Matplotlib | Simulação numérica e geração dos gráficos de análise |

**Fonte:** Elaborado pelo autor.

O CLP Arduino Opta WiFi, fabricado pela Finder, consiste em um controlador programável de arquitetura aberta baseada na plataforma Arduino, dotado de portas de comunicação serial RS-485, Ethernet e Wi-Fi. Essas características o habilitam a atuar simultaneamente como mestre Modbus RTU — comunicando-se com os inversores via barramento serial — e como cliente MQTT — intercambiando dados com a interface web via rede IP (FINDER, 2026).

Os inversores de frequência WEG das linhas CFW300 e CFW500 são equipamentos de eletrônica de potência projetados para o acionamento de motores de corrente alternada com variação de velocidade. Internamente, o processamento de energia percorre três estágios fundamentais: o **retificador**, que converte a tensão alternada senoidal da rede (CA) em tensão contínua pulsante por meio de uma ponte de diodos; o **barramento de corrente contínua (Link DC)**, que filtra a tensão pulsante por meio de capacitores e indutores, gerando uma tensão contínua linear elevada; e o **estágio inversor**, que utiliza transistores de potência IGBT chaveados em alta frequência pela técnica PWM (*Pulse Width Modulation*) para sintetizar, nos terminais do motor, uma forma de onda de tensão com frequência e amplitude controláveis (WEG, 2015).

**Figura 2** — Diagrama de blocos dos estágios internos do inversor de frequência: Rede CA → Retificador → Link DC → Inversor PWM → Motor. *(ver: figures/fig_inversor_blocos.png)*
**Fonte:** Adaptado de WEG (2015).

**2.1.2 Métodos**

A implementação do sistema foi organizada em etapas sequenciais, iniciando pela preparação da infraestrutura de comunicação e configuração dos equipamentos, seguida pela modelagem e análise do sistema de controle, e culminando na definição dos cenários de teste para validação.

**2.1.2.1 Preparação da Infraestrutura**

*a) Rede de comunicação industrial — Protocolo Modbus RTU*

O Modbus é um protocolo de comunicação de dados posicionado na camada de aplicação (camada 7) do modelo OSI, desenvolvido originalmente em 1979 pela Modicon (atualmente Schneider Electric) para uso em Controladores Lógicos Programáveis (MODBUS.ORG, 2012). Sua arquitetura fundamenta-se no modelo Mestre-Escravo (*Master-Slave*): apenas o dispositivo mestre pode iniciar a comunicação, enquanto os escravos apenas escutam o barramento e respondem exclusivamente quando solicitados. Desde 2004, o protocolo é mantido pela comunidade Modbus-IDA, que assegura a padronização aberta e a compatibilidade entre fabricantes (GUARESE, 2012). Devido à sua simplicidade, robustez e por ser de código aberto (isento de *royalties*), o Modbus consolidou-se como o protocolo padrão *de facto* na indústria para integração de equipamentos de automação multifornecedor.

A relevância do protocolo no contexto industrial decorre de três fatores: a **interoperabilidade** entre equipamentos de fabricantes distintos (neste projeto, Finder e WEG comunicam-se perfeitamente); o **baixo custo de implementação**, por requerer hardware simples como portas seriais RS-485; e a **confiabilidade**, assegurada por mecanismos embutidos de verificação de erros por CRC (*Cyclic Redundancy Check*).

Na variante Modbus RTU (*Remote Terminal Unit*), os dados são transmitidos em formato binário de 8 bits, onde valores inteiros de −32.768 a 32.767 podem ser representados em 2 bytes. A troca de mensagens segue uma estrutura padronizada de requisição e resposta (MODBUS.ORG, 2012):

1. **Requisição (*Query*):** O mestre envia um pacote (*frame*) contendo o Endereço do Escravo (*Node ID*, 1 byte), o Código da Função (1 byte — leitura ou escrita), os Dados (endereço do registrador e quantidade/valor, N bytes) e o campo CRC-16 de verificação de integridade (2 bytes).
2. **Resposta (*Response*):** O escravo processa a requisição e devolve o dado solicitado ou a confirmação de escrita, também finalizando com CRC-16.

O protocolo impõe requisitos temporais rigorosos: entre *frames* deve existir um silêncio mínimo de 3,5 caracteres (*inter-frame delay*), e dentro de um mesmo *frame*, o intervalo entre caracteres não pode exceder 1,5 caracteres (*inter-character timeout*), sob pena de erro de comunicação (GUARESE, 2012). Cada caractere transmitido corresponde a 11 bits (8 de dados + 3 de controle).

**Figura 3** — Estrutura do frame de comunicação Modbus RTU: Endereço do Escravo (1 byte), Código da Função (1 byte), Dados (N bytes) e CRC-16 (2 bytes). *(ver: figures/fig_frame_modbus.png)*
**Fonte:** Adaptado de MODBUS.ORG (2012).

O mapa de memória Modbus organiza-se em quatro tipos básicos de registradores:

- **Coils (0x):** Saídas digitais (leitura/escrita, 1 bit).
- **Discrete Inputs (1x):** Entradas digitais (somente leitura, 1 bit).
- **Input Registers (3x):** Registradores de entrada (somente leitura, 16 bits).
- **Holding Registers (4x):** Registradores de uso geral (leitura/escrita, 16 bits).

No presente projeto, a comunicação com os inversores CFW300 e CFW500 utiliza exclusivamente *Holding Registers* para parametrização e controle em tempo real.

Na topologia implementada, o CLP Opta WiFi atua como mestre Modbus RTU, enquanto os inversores CFW300 (endereço 1, motor teste) e CFW500 (endereço 2, motor freio) são configurados como escravos com endereços de rede (*Node IDs*) distintos. A camada física empregada é o padrão **RS-485** (EIA/TIA-485-A), que utiliza cabo par trançado blindado com sinal diferencial (terminais A, B e GND), operando em modo *half-duplex* — a comunicação flui nos dois sentidos, porém não simultaneamente. Essa configuração garante elevada imunidade a ruídos eletromagnéticos industriais por meio do cancelamento de modo comum, permitindo distâncias de até 1000 m e conexão de até 32 dispositivos sem repetidores (GUARESE, 2012). A topologia de barramento segue o arranjo *daisy-chain*, com resistores de terminação de 120 Ω instalados nos extremos do barramento para suprimir reflexões de sinal. Todos os dispositivos compartilham os mesmos parâmetros de comunicação: *Baud Rate* de 9600 bps, paridade par (*Even*) e 1 *Stop Bit*.

**Figura 4** — Topologia do barramento RS-485 em daisy-chain: Opta WiFi (Mestre) → CFW300 (Node ID 1) → CFW500 (Node ID 2), com resistores de terminação de 120 Ω nos extremos. *(ver: figures/fig_rs485.png)*
**Fonte:** Elaborado pelo autor.

O Opta WiFi realiza duas tarefas essenciais por meio da rede Modbus:

- **Parametrização dinâmica (escrita):** O Opta escreve os dados de placa do motor (recebidos da IHM via MQTT) diretamente nos *Holding Registers* dos inversores, configurando tensão nominal (P0400), corrente nominal (P0401) e demais parâmetros da máquina.
- **Controle e telemetria (*polling*):** O Opta escreve continuamente as Palavras de Controle (*Control Word*, Registrador 682) para comandar Gira/Para e as Referências de Velocidade (Registrador 681). Simultaneamente, realiza a leitura contínua de corrente, velocidade estimada e status para alimentar o laço de controle PID.

A Tabela 3 apresenta o mapa dos principais registradores Modbus utilizados.

**Tabela 3** — Mapa de registradores Modbus utilizados na comunicação com os inversores CFW300 e CFW500.

| Registrador | Parâmetro | Tipo | Escala | Função |
|---|---|---|---|---|
| **Parametrização (escrita)** | | | | |
| P0400 | Tensão nominal do motor | Escrita | V | Dados de placa — parametrização dinâmica |
| P0401 | Corrente nominal do motor | Escrita | A | Dados de placa — parametrização dinâmica |
| P0402–P0406 | Demais dados de placa | Escrita | — | Frequência, RPM, potência e fator de serviço |
| **Controle (escrita)** | | | | |
| P0682 | Palavra de controle (*Control Word*) | Escrita | — | Comandos de Gira/Para e habilitação geral |
| P0683 | Referência de velocidade 13 bits | Escrita | 0–8192 | Imposição da rotação — utilizado no CFW300 |
| P0681 | Referência de velocidade serial | Escrita | 0,1 Hz | Imposição da rotação — utilizado no CFW500 |
| **Telemetria (leitura)** | | | | |
| P0002 | Velocidade de saída do motor | Leitura | ÷10 → Hz | Velocidade real estimada pelo inversor |
| P0003 | Corrente do motor | Leitura | ÷10 → A | Variável de processo para telemetria e PID |
| P0004 | Tensão do barramento CC (Link DC) | Leitura | V | Monitoramento do barramento de corrente contínua |
| P0005 | Frequência de saída | Leitura | ÷10 → Hz | Frequência aplicada ao motor |
| P0007 | Tensão de saída CA | Leitura | V | Tensão aplicada nos terminais do motor |
| P0009 | Torque estimado | Leitura | ÷10 → % | Conjugado estimado pelo inversor (com sinal) |
| **Diagnóstico (leitura)** | | | | |
| P0037 | Imagem térmica ($I \times t$) | Leitura | % | Nível de aquecimento estimado (0–100%) |
| P0047 | Estado do inversor | Leitura | — | Código de estado da máquina de estados interna |
| P0048 | Alarme ativo | Leitura | — | Código do alarme atual (0 = nenhum) |
| P0049 | Falha ativa | Leitura | — | Código da falha atual (0 = nenhuma) |

**Fonte:** Adaptado de WEG (2014; 2015).

*b) Camada de comunicação IoT — Protocolo MQTT*

O MQTT (*Message Queuing Telemetry Transport*) é um protocolo de mensagens leve e de código aberto, criado em 1999, projetado para cenários de largura de banda limitada ou alta latência. Diferentemente do modelo cliente-servidor tradicional, o MQTT opera sob a arquitetura **Publicador-Assinante** (*Publish/Subscribe*): os dispositivos que geram informação não se comunicam diretamente com os destinatários, sendo toda a mediação realizada por um servidor centralizador denominado **Broker**. Sua relevância na indústria decorre da capacidade de transportar dados de forma agnóstica quanto ao tipo de conteúdo, exigindo recursos mínimos de processamento nos dispositivos de borda.

O mecanismo de comunicação opera em três etapas:

1. **Publish (Publicar):** Um dispositivo envia uma mensagem associada a um rótulo específico chamado **Tópico** (ex: `bench/recipe`).
2. **Subscribe (Assinar):** Outro dispositivo registra junto ao Broker seu interesse em tudo o que for publicado naquele tópico.
3. **Roteamento:** O Broker recebe a mensagem do publicador e a distribui simultaneamente a todos os assinantes do tópico. Os nós não precisam conhecer a existência uns dos outros — apenas o endereço IP do Broker.

**Figura 5** — Arquitetura Publish/Subscribe do protocolo MQTT: React SPA ↔ Broker Mosquitto ↔ Opta WiFi, com 7 tópicos bidirecionais. *(ver: figures/fig_mqtt.png)*
**Fonte:** Adaptado de MQTT.ORG (2019).

Na topologia do projeto, o MQTT atua como a espinha dorsal de comunicação entre a camada de Tecnologia da Informação (aplicação web React) e a camada de Tecnologia de Operação (Opta WiFi). Um *broker* local (Mosquitto) é executado *on-premise* na máquina hospedeira, garantindo que **nenhum dado trafegue pela nuvem** e assegurando conformidade com diretrizes de segurança da informação, isolando o tráfego da rede corporativa e da internet. A Tabela 4 detalha a estrutura de tópicos implementada.

**Tabela 4** — Estrutura de tópicos MQTT do sistema.

| Tópico | Publicador | Assinante | Conteúdo |
|---|---|---|---|
| `bench/recipe` | React SPA | Opta WiFi | Objeto JSON com dados de placa do motor, parâmetros da receita (segmentos, velocidades, cargas) e flag de acionamento do freio |
| `bench/power` | React SPA | Opta WiFi | Comando de controle: `"true"` (ligar), `"false"` (desligar) ou `"reset"` (resetar falha) |
| `bench/telemetry` | Opta WiFi | React SPA | Pacote JSON com as grandezas elétricas lidas dos inversores e estado do ensaio (~1 s) |
| `bench/status` | Opta WiFi | React SPA | Estado do sistema: fase do ensaio, alcançabilidade dos inversores (CFW300 e CFW500) e status Modbus |
| `bench/setup` | React SPA | Opta WiFi | Comandos de diagnóstico: `"probe"` (sonda de conectividade) ou `"configure"` (configuração remota dos inversores) |
| `bench/diag` | Opta WiFi | React SPA | Resposta de diagnóstico: configuração serial, estado de *faults*, parâmetros de controle remoto de cada inversor |
| `bench/safety` | Opta WiFi | React SPA | Evento de desarme de segurança: motivo (*overcurrent*, *thermal*, *fault*), valores instantâneos de corrente e imagem térmica |

**Fonte:** Elaborado pelo autor.

O fluxo operacional pode ser descrito da seguinte forma: quando o operador confirma a receita de teste na interface web, a aplicação publica um JSON com os dados do motor no tópico `bench/recipe`. O Opta WiFi, previamente inscrito (*subscribed*) neste tópico, intercepta o JSON, decodifica a mensagem e extrai os valores numéricos para parametrização dos inversores via Modbus. Na via de retorno, o Opta — após ler os dados reais dos inversores — assume o papel de publicador, enviando pacotes contínuos no tópico `bench/telemetry` contendo as sete grandezas elétricas em tempo real.

*c) Interface Homem-Máquina — Aplicação Web (React SPA)*

A Interface Homem-Máquina (IHM) foi desenvolvida como uma *Single Page Application* (SPA) utilizando a biblioteca React 18, com o *framework* de estilização Tailwind CSS e o *bundler* Vite. Diferentemente de soluções de prototipagem rápida baseadas em fluxos visuais (como Node-RED), a opção por uma aplicação web customizada permitiu implementar uma experiência de usuário profissional com fluxo guiado, diagnósticos hierárquicos e funcionalidades avançadas como internacionalização (PT-BR / EN-US), alternância de tema (claro/escuro) e extração automática de dados de placa a partir de *datasheets* PDF.

A comunicação entre a aplicação web e o CLP é mediada pelo protocolo MQTT: o navegador conecta-se ao *broker* Mosquitto via WebSocket (porta 9001), enquanto o Opta WiFi conecta-se ao mesmo *broker* via TCP (porta 1883). A aplicação utiliza a biblioteca `mqtt.js` para publicar e assinar tópicos, e os dados trafegam exclusivamente na rede local (*on-premise*), sem exposição à nuvem.

A interface é organizada em um fluxo guiado de quatro etapas, que conduz o operador desde o cadastro do motor até a visualização da telemetria em tempo real:

1. **Status do Sistema:** Painel de diagnóstico hierárquico que exibe o estado de cada camada de comunicação — Broker MQTT, Opta WiFi, barramento RS-485, inversores (CFW300 e CFW500) e telemetria — com indicadores visuais de conectividade.

2. **Perfis de Motor:** Cadastro de motores com dados de placa (fabricante, potência, tensão, corrente, RPM, frequência). O operador pode inserir os dados manualmente ou carregar um *datasheet* em PDF, do qual os parâmetros são extraídos automaticamente por um *parser* offline.

3. **Receitas de Teste:** Criação de receitas parametrizáveis com suporte a dois modos de operação — contínuo (velocidade e carga fixas por tempo determinado) e cíclico (até 3 segmentos com velocidades e cargas independentes). O operador pode optar por testes com ou sem acionamento do motor de freio, permitindo perfis de velocidade pura ou perfis de carga complexos.

4. **Execução e Telemetria:** Controle do ensaio (Enable + Start) com exibição em tempo real de grandezas elétricas (corrente, tensão, velocidade, potência, torque) em cartões numéricos e gráfico temporal (Chart.js). Os dados são armazenados em *buffer* e exportáveis em formato CSV para análise posterior.

A aplicação é servida localmente pelo Vite (desenvolvimento) ou por qualquer servidor HTTP estático (produção), mantendo toda a operação *on-premise*.

**Figura 6a** — Interface web React SPA — Tela 1: Status do Sistema (diagnóstico hierárquico de comunicação e checklist Modbus). *(ver: figures/fig_tela1_status.jpeg)*

**Figura 6b** — Interface web React SPA — Tela 2: Perfis de Motor (cadastro com dados de placa). *(ver: figures/fig_tela2_motores.jpeg)*

**Figura 6c** — Interface web React SPA — Tela 3: Receitas de Teste (três segmentos de velocidade independentes). *(ver: figures/fig_tela3_receitas.jpeg)*

**Figura 6d** — Interface web React SPA — Tela 4: Execução e Telemetria em tempo real (cartões numéricos, gráfico temporal e exportação CSV). *(ver: figures/fig_tela4_telemetria.jpeg)*

**Fonte:** Elaborado pelo autor.

*d) Configuração dos inversores de frequência*

Os dois inversores da bancada — CFW300 (motor teste) e CFW500 (motor freio) — são configurados com modos de controle eletricamente antagônicos, cujo princípio de operação é detalhado a seguir.

**Motor Teste — Controle Escalar (V/f):** O inversor do motor teste opera no modo de controle escalar, no qual a relação tensão/frequência é mantida constante para preservar o fluxo magnético da máquina ($V/f \approx \Phi$) e evitar a saturação do circuito magnético. Esse modo é adequado para o acionamento em que não se exige alto torque dinâmico em baixa rotação, sendo o motor teste acionado exclusivamente para imposição da velocidade determinada pela receita de ensaio. A Figura 7 apresenta a curva V/f teórica, evidenciando a região de fluxo constante (0 a 60 Hz) e a região de enfraquecimento de campo (acima da frequência nominal).

**Figura 7** — Curva V/f do controle escalar aplicado ao motor teste. *(ver: figures/fig_curva_vf.png)*
**Fonte:** Elaborado pelo autor (simulação em Python/Matplotlib).

**Motor Freio — Controle Vetorial VVW *Sensorless* (Controle de Torque):** O inversor do motor freio opera no modo de controle vetorial *sensorless* (VVW — *Voltage Vector WEG*), configurado especificamente para **controle de torque**. Nesse modo, o microprocessador embarcado no inversor decompõe a corrente do estator em duas componentes vetoriais ortogonais: a componente de magnetização ($I_d$), responsável pela criação e manutenção do fluxo magnético ($\Phi$) no entreferro da máquina, e a componente de torque ($I_q$), diretamente proporcional ao conjugado eletromagnético produzido. Essa decomposição permite o controle independente e preciso do torque desde velocidades próximas a zero, tratando o motor de indução de forma análoga a um motor de corrente contínua. O microprocessador avalia continuamente a tensão aplicada e as correntes de fase — medidas por transformadores de corrente (TCs) internos — e, com base nos dados de placa do motor (parâmetros P0400 a P0406), realiza a estimativa do torque no eixo em tempo real, dispensando transdutores mecânicos externos de alto custo (WEG, 2015).

É fundamental destacar que, no modo de controle de torque, a lógica de acionamento se diferencia radicalmente do controle de velocidade convencional e, em particular, do método manual anteriormente empregado na bancada. Enquanto a operação manual aplicava carga **indiretamente** — reduzindo a frequência do motor freio para forçar escorregamento mecânico —, o controle de torque VVW impõe a carga **diretamente** por meio da resistência eletromagnética: o inversor energiza os enrolamentos do estator do motor freio criando um campo magnético controlado que **se opõe ao giro** do eixo imposto pelo motor teste. Ao modular a componente $I_q$ da corrente, o inversor controla com precisão a intensidade dessa oposição magnética, sem necessidade de manipular velocidade ou frequência. O motor freio, portanto, opera no **quadrante de regeneração/frenagem** (Q2) impondo um conjugado reverso (torque negativo) ao eixo compartilhado, e a energia cinética absorvida por essa resistência eletromagnética retorna pelo Link DC do inversor e é dissipada em calor em um **banco de resistores de frenagem reostática**. Essa configuração permite que o conjunto motor freio + inversor atue como um "dinamômetro virtual", eliminando a necessidade de células de carga mecânicas e dispensando a intervenção manual para aplicação de carga.

A Figura 8 ilustra o mapa de quadrantes de operação, evidenciando as regiões de atuação de cada motor na topologia do dinamômetro.

**Figura 8** — Mapa de quadrantes Torque × Velocidade: motor teste no Q1 (*motoring*) e motor freio no Q2 (frenagem regenerativa), com indicação do ponto de operação nominal e do fluxo de energia para o banco de resistores. *(ver: figures/fig_quadrantes.png)*
**Fonte:** Elaborado pelo autor (simulação em Python/Matplotlib).

*e) Dimensionamento do banco de resistores de frenagem reostática*

O dimensionamento do banco de resistores de frenagem reostática deve ser realizado em função da potência elétrica regenerada a ser dissipada por efeito Joule e do regime de trabalho da aplicação (WEG, 2005). Durante o ensaio dinamométrico, o motor freio atua continuamente como gerador assíncrono, devolvendo energia ao barramento de corrente contínua (Link DC) do inversor CFW500. Sem um caminho de dissipação, a tensão do barramento sobe até disparar a proteção de sobretensão (falha F0022). O IGBT de frenagem interno ao inversor chaveia o banco de resistores externo quando a tensão do barramento atinge o limiar de atuação configurado no parâmetro P0153 — ajustado em $V_{BR} = 375\text{ V}_{cc}$ para redes de $200\text{–}240\text{ V}_{ca}$ (WEG, 2014) —, convertendo o excesso de energia em calor por efeito Joule.

A potência instantânea dissipada no resistor ($P_{pico}$) e a potência média ($P_{med}$) em função do ciclo de trabalho ($ED$) são expressas pelas Equações (1) e (2):

$$P_{pico} = \frac{V_{cc}^2}{R} \quad \text{(1)}$$

$$P_{med} = P_{pico} \cdot ED \quad \text{(2)}$$

onde $V_{cc}$ é a tensão do barramento CC no momento da atuação da frenagem e $R$ é a resistência ôhmica equivalente do banco.

Diferentemente de aplicações industriais intermitentes — nas quais o resistor é dimensionado para uma fração da potência nominal do motor (tipicamente 20% a 40%) —, a operação contínua do dinamômetro ($ED = 100\%$) exige que a potência nominal do banco de resistências seja igual ou superior à máxima potência regenerada no eixo. A resistência ôhmica equivalente deve respeitar o intervalo definido pela Equação (3):

$$R_{min\,(IGBT)} \le R \le R_{max} = \frac{V_{BR}^2}{P_{gerada}} \quad \text{(3)}$$

onde $R_{min}$ é a resistência mínima admitida pelo IGBT de frenagem do inversor, determinada pela corrente máxima de frenagem suportada pelo módulo de potência (WEG, 2021). O tipo construtivo recomendado consiste em resistores de fio ou fita em suporte cerâmico com ventilação natural ou forçada, associados em série/paralelo para atingir a resistência e a potência desejadas, acompanhados de proteção contra sobreaquecimento.

**2.1.2.2 Métodos de Análise**

*a) Proposta teórica — Controlador PID para regulação de carga em malha fechada*

Como extensão natural do sistema de automação e supervisão implementado, o projeto propõe a adoção de um laço de controle em **malha fechada** utilizando um controlador PID (Proporcional-Integral-Derivativo) executado no CLP Opta WiFi, com o objetivo de automatizar a aplicação de carga mecânica no motor teste. Esta seção apresenta a fundamentação teórica e a simulação numérica da proposta; a validação experimental constitui trabalho futuro (Capítulo 3). O funcionamento proposto da malha de controle é descrito em quatro etapas:

1. **Set-point (Meta):** A interface web transmite ao Opta WiFi, via MQTT, o valor da corrente desejada para o ensaio (por exemplo, $I_{ref}$ = 5,0 A).
2. **Variável de Processo (Feedback):** O Opta, atuando como mestre Modbus, lê continuamente a corrente que o motor teste está consumindo no instante atual ($I_{MT}$).
3. **Ação de Controle (Regulação):** O algoritmo PID calcula o erro $e(t) = I_{ref} - I_{MT}$ e gera a saída de controle $u(t)$, que determina o **limite de torque** a ser imposto ao inversor do motor freio. A lei de controle PID é expressa pela Equação (4):

$$u(t) = K_p \cdot e(t) + K_i \int_0^t e(\tau) \, d\tau + K_d \frac{de(t)}{dt} \quad \text{(4)}$$

onde $K_p$ é o ganho proporcional, $K_i$ o ganho integral e $K_d$ o ganho derivativo.

4. **Emulação da Carga por Resistência Eletromagnética:** O inversor do motor freio recebe o novo limite de torque via Modbus e intensifica a magnetização do estator, aumentando a componente de torque ($I_q$) e criando uma resistência eletromagnética mais intensa ao eixo. O motor teste, ao enfrentar essa oposição magnética crescente, consome proporcionalmente mais corrente da rede para manter sua rotação. Esse ciclo contínuo de **leitura → cálculo → escrita → magnetização** eleva e estabiliza a corrente de forma automática, anulando a intervenção humana.

**Figura 9** — Diagrama de blocos da malha de controle PID proposta: Set-point → Comparador → PID (Opta) → Limite de Torque (CFW500) → Planta (motores acoplados) → Sensor (corrente via Modbus) → Realimentação. *(ver: figures/fig_malha_pid.png)*
**Fonte:** Elaborado pelo autor.

Os algoritmos de proteção por imagem térmica (função $I \times t$) dos inversores permanecem ativos de forma autônoma durante toda a operação, proporcionando uma camada de segurança independente do laço PID.

*b) Simulação numérica da proposta de controle*

Para avaliar a viabilidade teórica da malha de controle proposta e estimar o comportamento esperado antes de uma eventual implementação em bancada, realizou-se uma simulação numérica em ambiente Python utilizando a biblioteca Matplotlib. A planta — que representa o conjunto motor teste + motor freio acoplados, incluindo as dinâmicas elétrica e mecânica — foi modelada como um sistema de segunda ordem, conforme a Equação (5):

$$\ddot{y}(t) + 2\zeta\omega_n \dot{y}(t) + \omega_n^2 y(t) = \omega_n^2 \cdot K \cdot u(t) \quad \text{(5)}$$

onde $y(t)$ é a corrente do motor teste (variável de processo), $u(t)$ é o limite de torque do freio (ação de controle), $\omega_n$ é a frequência natural do sistema, $\zeta$ é o fator de amortecimento e $K$ é o ganho estático da planta (relação entre o percentual de torque imposto e a corrente resultante em Amperes). Os parâmetros utilizados na simulação são apresentados na Tabela 5.

**Tabela 5** — Parâmetros da simulação numérica do controlador PID.

| Parâmetro | Símbolo | Valor | Unidade |
|---|---|---|---|
| Ganho proporcional | $K_p$ | 25,0 | — |
| Ganho integral | $K_i$ | 6,0 | s⁻¹ |
| Ganho derivativo | $K_d$ | 0,8 | s |
| Frequência natural da planta | $\omega_n$ | 4,0 | rad/s |
| Fator de amortecimento da planta | $\zeta$ | 0,2 | — |
| Ganho estático da planta | $K$ | 0,12 | A/% |
| Set-point de corrente | $I_{ref}$ | 5,0 | A |
| Passo de integração | $\Delta t$ | 0,02 | s |
| Duração da simulação | $T$ | 30,0 | s |

**Fonte:** Elaborado pelo autor.

A simulação consistiu na aplicação de um degrau de referência de 0 a 5,0 A no instante $t = 0$ e na observação da resposta temporal do sistema em malha fechada. É importante ressaltar que os parâmetros da planta ($\omega_n$, $\zeta$, $K$) foram estimados com base em valores típicos da literatura para sistemas eletromecânicos de porte semelhante, e não a partir de identificação experimental na bancada. A Figura 10 apresenta o resultado, exibindo simultaneamente a evolução da corrente do motor teste (variável de processo) e a ação de controle (limite de torque enviado ao motor freio).

**Figura 10** — Simulação da resposta ao degrau da malha PID em malha fechada: corrente do motor teste (acima) e ação de controle — limite de torque do freio (abaixo). *(ver: figures/fig_resposta_pid.png)*
**Fonte:** Elaborado pelo autor (simulação em Python/Matplotlib).

A análise da resposta simulada revela as seguintes métricas de desempenho, sintetizadas na Tabela 6.

**Tabela 6** — Métricas de desempenho da resposta PID simulada.

| Métrica | Valor |
|---|---|
| Sobressinal (*Overshoot*) | 21,4% ($I_{max}$ = 6,07 A) |
| Tempo de acomodação (critério ±2%) | 14,1 s |
| Erro em regime permanente | ≈ 0% (ação integral elimina erro estático) |
| Torque em regime permanente | ≈ 41,7% |

**Fonte:** Elaborado pelo autor.

O sobressinal de 21,4% indica uma resposta subamortecida, característica de sistemas com fator de amortecimento $\zeta < 1$, com oscilações amortecidas que convergem para o valor de referência. O tempo de acomodação de 14,1 s demonstra que o sistema atinge a faixa de ±2% do set-point em um intervalo compatível com a dinâmica de ensaios de bancada. O erro em regime permanente nulo é assegurado pela parcela integral do controlador, que acumula o erro residual ao longo do tempo até eliminá-lo.

Para evidenciar a potencial contribuição do controle automatizado proposto em relação à operação manual vigente, realizou-se uma simulação comparativa (Figura 11). Na malha aberta, modelou-se o comportamento típico de um operador que realiza ajustes manuais espaçados e irregulares no torque do freio; na malha fechada, utilizou-se o mesmo controlador PID da simulação anterior.

**Figura 11** — Comparação entre operação em malha aberta (manual) e malha fechada (PID): a operação manual apresenta ajustes lentos, irregulares e imprecisos, enquanto o PID estabiliza a corrente no set-point de forma rápida e autônoma. *(ver: figures/fig_comparacao_malhas.png)*
**Fonte:** Elaborado pelo autor (simulação em Python/Matplotlib).

A Figura 11 evidencia que, na simulação, enquanto o controlador PID estabiliza a corrente no *set-point* em aproximadamente 14 segundos, a operação manual modelada requer mais de 40 segundos para aproximar-se do valor desejado, ainda assim com oscilações residuais significativas e risco de ultrapassagem dos limites térmicos. Esses resultados simulados reforçam a motivação para a validação experimental futura do controlador.

*c) Proteção térmica — Função imagem térmica ($I \times t$)*

A operação prolongada acima da corrente nominal expõe os enrolamentos do motor a um aquecimento progressivo que pode degradar o isolamento e comprometer a integridade da máquina. Os inversores WEG das linhas CFW300 e CFW500 incorporam nativamente o algoritmo de proteção por **imagem térmica** (função $I \times t$), que modela o comportamento térmico do motor em tempo real. O tempo até o desarme ($t_{trip}$) é inversamente proporcional ao quadrado da sobrecorrente, conforme a Equação (6):

$$t_{trip} = \frac{\tau_{th}}{(I/I_n)^2 - 1} \quad \text{(6)}$$

onde $\tau_{th}$ é a constante de tempo térmica do motor e $I/I_n$ é a corrente normalizada em relação à nominal.

A Figura 12 apresenta a curva de proteção térmica simulada, ilustrando a relação entre a magnitude da sobrecorrente e o tempo disponível antes do desarme automático do inversor.

**Figura 12** — Curva de proteção térmica (função imagem térmica $I \times t$): relação entre corrente normalizada e tempo até o desarme, com indicação da região de operação segura e da região de desarme térmico. *(ver: figures/fig_curva_ixt.png)*
**Fonte:** Elaborado pelo autor (simulação em Python/Matplotlib).

No sistema de automação implementado, a proteção térmica $I \times t$ dos inversores permanece ativa como camada de segurança independente durante toda a operação, monitorando continuamente a corrente do motor e atuando de forma autônoma caso os limites térmicos sejam atingidos. Essa proteção é especialmente relevante no contexto da bancada, onde ensaios prolongados ou com cargas elevadas podem expor os enrolamentos a condições de aquecimento acima do nominal. Na proposta futura de controle de carga em malha fechada (controlador PID), a proteção $I \times t$ atuaria como camada de segurança redundante, complementando a regulação do controlador.

**2.1.2.3 Cenários de Teste**

A validação do sistema foi organizada em dois grupos de cenários: os cenários de **validação operacional**, executados e verificados na bancada física, e os cenários de **validação do controle de carga**, planejados como trabalho futuro a partir da proposta teórica do controlador PID. A Tabela 7 sintetiza ambos os grupos.

**Tabela 7** — Cenários de teste do sistema.

| Cenário | Descrição | Critério de Aceitação | Status |
|---|---|---|---|
| **1 — Comunicação Modbus RTU** | Parametrização e leitura de registradores nos inversores CFW300 e CFW500 via barramento RS-485 | Escrita e leitura de *Holding Registers* sem erros de CRC; valores coerentes com os dados de placa e manuais | Validado |
| **2 — Comunicação MQTT** | Publicação e recepção de mensagens entre a interface web e o CLP via *broker* local | Troca de mensagens JSON nos tópicos `bench/recipe`, `bench/power` e `bench/telemetry` com latência inferior a 100 ms | Validado |
| **3 — Acionamento remoto supervisionado** | Comando de habilitação e giro do motor teste a partir da interface web | Motor teste aciona e desacelera conforme comandos da IHM; firmware gerencia fases (RAMP_UP → STEADY → RAMP_DOWN) | Validado |
| **4 — Telemetria em tempo real** | Aquisição contínua de grandezas elétricas e exibição em gráficos temporais | Sete grandezas (velocidade, corrente, tensão, frequência, torque, tensão CC e potência) exibidas com atualização a cada 1 s; exportação CSV funcional | Validado |
| **5 — Receitas parametrizáveis** | Execução de receitas com múltiplos segmentos de velocidade | Transições automáticas entre até 3 segmentos com velocidades independentes, com e sem acionamento do motor freio | Validado |
| **6 — Proteções de segurança** | Verificação das cinco camadas de proteção e da função $I \times t$ nativa | Sistema desarma automaticamente em cenários de falha simulados (perda MQTT, perda WiFi, sobrecorrente); inversores mantêm proteção térmica ativa | Validado |
| **7 — Degrau de corrente (PID)** | Aplicação de carga via PID até atingir corrente nominal | Estabilização com sobressinal e tempo de acomodação compatíveis com a simulação | Proposto (futuro) |
| **8 — Rampa de carga (PID)** | Rastreamento de perfil de carga progressiva via PID | Rastreamento suave sem oscilações bruscas | Proposto (futuro) |

**Fonte:** Elaborado pelo autor.

Os **Cenários 1 a 6** constituem a validação do sistema de automação e supervisão, abrangendo desde a comunicação industrial até a execução supervisionada de ensaios com telemetria. Esses cenários foram executados na bancada física e seus resultados são apresentados na Seção 2.3.

Os **Cenários 7 e 8** correspondem à validação experimental do controlador PID proposto na Seção 2.1.2.2, cuja fundamentação teórica foi demonstrada por simulação numérica (Figuras 10 e 11). A implementação desses cenários — incluindo o refinamento dos ganhos do controlador com base na resposta real do sistema eletromecânico — constitui a principal linha de trabalho futuro.

**2.2 Cronograma**

A Tabela 8 apresenta o cronograma de execução do projeto, organizado por etapas ao longo de seis meses.

**Tabela 8** — Cronograma de execução do projeto.

| Etapa | Mês 1 | Mês 2 | Mês 3 | Mês 4 | Mês 5 | Mês 6 |
|---|---|---|---|---|---|---|
| Revisão bibliográfica e levantamento de requisitos | ██ | ██ | | | | |
| Projeto da arquitetura do sistema | | ██ | ██ | | | |
| Implementação da rede Modbus RTU | | | ██ | ██ | | |
| Implementação MQTT e interface web (React SPA) | | | | ██ | ██ | |
| Desenvolvimento do algoritmo PID | | | | ██ | ██ | |
| Integração, testes e validação em bancada | | | | | ██ | ██ |
| Análise de resultados e ajustes | | | | | | ██ |
| Redação da monografia | ██ | ██ | ██ | ██ | ██ | ██ |

**Fonte:** Elaborado pelo autor.

**2.3 Resultados Obtidos**

Os resultados obtidos são apresentados em duas categorias: os **resultados da validação operacional** — referentes ao sistema de automação e supervisão implementado e testado na bancada física — e os **resultados da simulação numérica** — referentes à proposta teórica do controlador PID para regulação de carga em malha fechada.

**2.3.1 Validação operacional do sistema**

O sistema completo de automação e supervisão foi implementado e validado operacionalmente na bancada multiensaio, atendendo aos Cenários 1 a 6 definidos na Tabela 7. Os resultados concretos são detalhados a seguir.

*a) Comunicação Modbus RTU (Cenário 1)*

O barramento RS-485 opera de forma estável com os seguintes parâmetros: *Baud Rate* de 9600 bps, paridade par (*Even*), 8 bits de dados e 1 *Stop Bit* (configuração 8-E-1). O CLP Opta WiFi atua como mestre Modbus RTU, comunicando-se com o inversor CFW300 (endereço 1, motor teste) e o inversor CFW500 (endereço 2, motor freio) como escravos.

A **parametrização dinâmica** foi validada com sucesso: a interface web transmite os dados de placa do motor via MQTT, e o CLP escreve os valores diretamente nos *Holding Registers* dos inversores — tensão nominal (P0400), corrente nominal (P0401) e demais parâmetros —, eliminando a necessidade de acesso à IHM local dos equipamentos.

A **telemetria** é extraída por leituras individuais de *Holding Registers*, com os seguintes registradores validados contra o manual de programação do fabricante (WEG, 2014): velocidade de saída do motor (P0002, escala ÷10 Hz), corrente do motor (P0003, escala ÷10 A), tensão do barramento CC (P0004, V), frequência de saída (P0005, escala ÷10 Hz), tensão de saída CA (P0007, V), torque estimado (P0009, escala ÷10 %, com sinal), imagem térmica $I \times t$ (P0037, %), alarme ativo (P0048) e falha ativa (P0049). As escalas de conversão foram verificadas individualmente para garantir a correspondência entre os valores brutos dos registradores e as grandezas físicas exibidas na interface. A potência estimada é calculada no firmware a partir das grandezas lidas ($P = V \times I \times \sqrt{3} \times 0{,}85$).

*b) Comunicação MQTT (Cenário 2)*

O *broker* Mosquitto opera localmente com dois *listeners* configurados: TCP (porta 1883) para a conexão do Opta WiFi e WebSocket (porta 9001) para a conexão da interface web no navegador. A troca de mensagens ocorre por meio de sete tópicos estruturados (Tabela 4), organizados em três categorias funcionais:

- **Comando e parametrização** (`bench/recipe`, `bench/power`, `bench/setup`): publicados pela interface web, transportam receitas de ensaio, comandos de ligar/desligar/resetar e comandos de diagnóstico;
- **Telemetria e status** (`bench/telemetry`, `bench/status`): publicados pelo Opta WiFi, transportam as grandezas elétricas e o estado do sistema a cada 1 segundo;
- **Diagnóstico e segurança** (`bench/diag`, `bench/safety`): publicados pelo Opta WiFi sob demanda, transportam respostas de sonda de conectividade e eventos de desarme de proteção.

A latência típica — medida entre a leitura do registrador Modbus pelo CLP e a exibição do valor na interface web — é inferior a 100 ms, compatível com os requisitos de supervisão em tempo real. Toda a comunicação ocorre *on-premise*, sem exposição de dados à nuvem.

*c) Acionamento remoto supervisionado (Cenário 3)*

O acionamento do motor teste é realizado integralmente a partir da interface web, por meio de um fluxo de dois estágios: **Enable** (habilitação do inversor via escrita na *Control Word*, Registrador 682) e **Start** (envio da referência de velocidade via Registrador 681). O firmware embarcado gerencia autonomamente as fases do ensaio:

1. **RAMP_UP:** Aceleração gradual do motor até a velocidade definida na receita;
2. **STEADY:** Manutenção da velocidade de regime durante o tempo programado;
3. **RAMP_DOWN:** Desaceleração controlada ao término do segmento ou do ensaio.

As transições entre fases são automáticas e determinísticas, eliminando a variabilidade da operação manual. Em receitas com múltiplos segmentos, o firmware executa a sequência completa sem intervenção do operador.

*d) Telemetria em tempo real (Cenário 4)*

O sistema exibe em tempo real sete grandezas elétricas do motor teste: velocidade de saída (RPM), corrente do motor (A), tensão de saída (V), frequência de saída (Hz), torque estimado (%), tensão do barramento CC (V) e potência estimada (W). Os valores são apresentados simultaneamente em cartões numéricos e em gráfico temporal interativo (Chart.js), com *buffer* de dados em memória que permite a visualização do histórico completo do ensaio. Ao término do teste, os dados podem ser exportados em formato CSV para análise posterior em ferramentas externas.

*e) Receitas parametrizáveis (Cenário 5)*

O sistema suporta receitas de teste com até três segmentos independentes, cada um configurável com velocidade (RPM) e duração próprias. O operador pode configurar dois modos de operação:

- **Sem acionamento do motor freio:** Perfis de velocidade pura, úteis para caracterização do motor em vazio ou com carga mecânica fixa;
- **Com acionamento do motor freio:** Perfis que incluem a imposição de carga pelo dinamômetro virtual, preparados para a futura integração com o controlador PID.

As receitas são reutilizáveis e armazenadas na interface, garantindo a padronização e repetibilidade dos ensaios — um dos principais ganhos em relação à operação manual.

*f) Proteções de segurança (Cenário 6)*

O firmware implementa cinco camadas de proteção sobrepostas, cada uma atuando de forma autônoma e independente:

1. **Falha do inversor:** Monitoramento contínuo do *status word* dos inversores via Modbus; desarme imediato em caso de *fault*;
2. **Sobrecorrente:** Verificação da corrente do motor contra limites configuráveis;
3. **Watchdog MQTT:** Temporização que desarma o sistema caso a interface web deixe de enviar sinais de *keep-alive*;
4. **Perda de WiFi:** Detecção de desconexão da rede sem fio e transição para estado seguro;
5. **Perda de conexão MQTT:** Detecção de desconexão do *broker* e interrupção do ensaio.

Complementarmente, a proteção térmica nativa dos inversores (função $I \times t$) permanece ativa como camada de segurança independente, proporcionando proteção contra sobrecarga prolongada mesmo em cenários não cobertos pelas camadas do firmware.

*g) Interface web profissional*

A aplicação React SPA oferece um conjunto de funcionalidades que ultrapassam os requisitos mínimos de operação:

- **Diagnóstico hierárquico:** Painel que exibe o estado de cada camada de comunicação — Broker MQTT, Opta WiFi, barramento RS-485, inversores (CFW300 e CFW500) e telemetria — com indicadores visuais de conectividade, permitindo a identificação rápida de falhas;
- **Cadastro de motores com extração de PDF:** O operador pode inserir os dados de placa manualmente ou carregar um *datasheet* em PDF, do qual os parâmetros são extraídos automaticamente por um *parser* offline;
- **Internacionalização:** Suporte a dois idiomas (PT-BR e EN-US), com alternância instantânea via seletor na barra lateral;
- **Temas visuais:** Alternância entre tema claro e escuro, adaptando-se à preferência do operador e às condições de iluminação do ambiente;
- **Simulador de hardware:** Modo de desenvolvimento que emula as respostas dos inversores via MQTT, permitindo o teste e demonstração da interface sem a bancada física conectada.

**2.3.2 Simulação numérica do controlador PID**

A simulação da resposta ao degrau (Figura 10) demonstrou a viabilidade teórica do controlador PID proposto para a regulação de carga em malha fechada. O sistema simulado conduz a corrente do motor teste desde o repouso até o *set-point* de 5,0 A, apresentando resposta subamortecida com sobressinal de 21,4% e tempo de acomodação de 14,1 s (critério ±2%). A ação integral do controlador assegura erro nulo em regime permanente, conforme detalhado na Tabela 6.

A simulação comparativa (Figura 11) evidenciou as deficiências da operação em malha aberta: o operador manual necessita de mais de 40 segundos para se aproximar do *set-point*, com oscilações residuais significativas e risco de ultrapassagem dos limites térmicos — resultado que reforça a motivação para a implementação futura do controlador PID.

Cabe ressaltar que esses resultados são provenientes de **simulação numérica** com modelo de planta de segunda ordem (Equação 5), e não de medições experimentais na bancada. A validação experimental — incluindo o refinamento dos ganhos do controlador com base na resposta real do sistema eletromecânico — constitui a principal linha de trabalho futuro, conforme detalhado no Capítulo 3.

**3 CONCLUSÃO**

O presente trabalho desenvolveu um Sistema de Automação e Supervisão para uma bancada multiensaio de motores de indução trifásicos, substituindo a operação integralmente manual e local por um sistema integrado de comunicação industrial, supervisão remota e ensaios parametrizáveis. O projeto alcançou os objetivos específicos de automação e supervisão (itens *a* a *d* da Seção 1.1) e apresentou a fundamentação teórica da proposta de controle de carga em malha fechada (item *e*), cuja validação experimental permanece como trabalho futuro.

A arquitetura implementada integra um CLP Arduino Opta WiFi como mestre Modbus RTU, dois inversores WEG — CFW300 para o motor teste (controle escalar V/f) e CFW500 para o motor freio (controle vetorial VVW) — como escravos, uma interface de operação web desenvolvida em React 18 e o protocolo MQTT como camada de comunicação entre supervisão e controle, com *broker* Mosquitto operando localmente.

Do ponto de vista das contribuições técnicas, o projeto demonstrou:

a) **Comunicação industrial robusta:** A integração Modbus RTU (RS-485) para a camada de campo com MQTT (WiFi/WebSocket) para a camada de supervisão exemplifica a convergência entre Tecnologia de Operação (TO) e Tecnologia da Informação (TI), alinhando a solução aos paradigmas da Indústria 4.0. A parametrização remota dos inversores — com escrita dos dados de placa diretamente nos *Holding Registers* via Modbus — elimina o principal gargalo operacional: a necessidade de acesso físico à IHM local dos equipamentos para cada novo ensaio.

b) **Firmware autônomo com segurança em camadas:** O firmware embarcado gerencia integralmente as fases do ensaio (rampas de aceleração, regime permanente e desaceleração) e implementa cinco camadas de proteção sobrepostas — falha do inversor, sobrecorrente, *watchdog* MQTT, perda de WiFi e perda de conexão MQTT —, complementadas pela proteção térmica nativa dos inversores (função $I \times t$). Essa arquitetura elimina a dependência do operador durante a execução e garante a integridade dos equipamentos.

c) **Interface web profissional:** A aplicação React SPA oferece um fluxo guiado de operação — desde o diagnóstico da comunicação e o cadastro do motor até a execução do ensaio e a exportação dos dados de telemetria — com diagnósticos hierárquicos, cadastro via PDF, internacionalização (PT-BR / EN-US), temas visuais (claro/escuro) e receitas reutilizáveis que garantem a padronização e repetibilidade dos ensaios.

d) **Telemetria e rastreabilidade:** O sistema adquire e exibe em tempo real sete grandezas elétricas do motor teste (velocidade, corrente, tensão, frequência, torque estimado, tensão do barramento CC e potência estimada), com gráficos temporais interativos e exportação em CSV. A disponibilidade de dados tabulados e rastreáveis atende à necessidade de registro histórico identificada como lacuna no processo manual.

e) **Flexibilidade de ensaio:** O suporte a receitas com até três segmentos de velocidade independentes, operação com ou sem acionamento do motor freio, e transições automáticas de segmento confere à bancada uma versatilidade que a operação manual não oferecia.

O sistema implementado resolve as principais limitações operacionais da bancada — ineficiência do ajuste manual, falta de repetibilidade e ausência de rastreabilidade —, que, em termos de impacto prático, representam a maior parcela dos problemas enfrentados no laboratório. A automação do fluxo operacional (parametrização → acionamento → telemetria → exportação) constitui a base sobre a qual funcionalidades mais avançadas, como o controle autônomo de carga, podem ser construídas de forma incremental.

O projeto exercitou de forma integrada diversas áreas do curso de Tecnologia em Eletrônica Industrial, incluindo: Eletrônica de Potência (inversores PWM, frenagem reostática), Circuitos Elétricos (barramento RS-485, terminação de linha), Comandos Elétricos (acionamento e intertravamento), Automação Industrial (CLP, Modbus RTU, máquina de estados), Redes de Comunicação Industrial (MQTT, WiFi, WebSocket), Máquinas Elétricas (controle escalar V/f, controle vetorial VVW), Elementos de Máquina (acoplamentos e transmissões), Desenvolvimento de Software (React, C++ embarcado) e Gestão de Projetos.

Do ponto de vista metodológico, cabe destacar o papel de ferramentas de Inteligência Artificial (IA) generativa como aceleradoras do desenvolvimento — uma reflexão que os autores consideram pertinente ao contexto acadêmico e profissional contemporâneo.

A adoção de ferramentas de IA no fluxo de trabalho da engenharia é, na prática, um fenômeno irreversível. Assim como a introdução de softwares de simulação transformou o projeto de circuitos eletrônicos, e os ambientes de programação visual (como *ladder* e blocos funcionais) democratizaram a programação de CLPs, as ferramentas de IA generativa estão redefinindo a fronteira entre o que um profissional técnico pode ou não entregar de forma autônoma. Negar essa realidade ou tratá-la como ameaça seria tão contraproducente quanto um engenheiro estrutural que se recusasse a utilizar softwares de elementos finitos por considerar que "o cálculo deve ser feito à mão".

No presente projeto, a IA foi empregada como ferramenta complementar, principalmente na construção da interface web (React SPA), na estruturação do código *frontend* e na documentação técnica. Essas áreas, embora agreguem valor significativo ao produto final, **não constituem o núcleo de formação do curso de Eletrônica Industrial** — e é precisamente nesse ponto que reside a contribuição mais relevante dessa abordagem. Profissionais de Automação Industrial, Sistemas Embarcados e Eletrônica de Potência possuem, por formação, profundo domínio do meio físico: parametrização de inversores de frequência, interpretação de registradores Modbus, projeto de topologias de barramento RS-485, lógica de intertravamento e segurança, validação em bancada, compreensão do comportamento de máquinas elétricas e dos fenômenos eletromagnéticos envolvidos. Esse conhecimento de domínio é **insubstituível** — nenhuma ferramenta de IA é capaz de parametrizar um inversor CFW500, diagnosticar uma falha de comunicação Modbus ou projetar uma lógica de proteção térmica sem a supervisão de quem compreende a física e as normas do sistema. Contudo, esses mesmos profissionais frequentemente não possuem formação em desenvolvimento web, *design* de interfaces ou arquitetura de aplicações *frontend* — disciplinas que, historicamente, limitavam a capacidade de construir sistemas de supervisão profissionais sem o envolvimento de equipes de desenvolvimento de software.

A IA generativa elimina essa barreira. No contexto deste projeto, ela permitiu que a equipe — com domínio das camadas de campo e controle, mas sem experiência prévia em React, Tailwind CSS ou Chart.js — desenvolvesse uma interface de operação com qualidade profissional: diagnóstico hierárquico de comunicação, cadastro de motores com extração automática de PDF, receitas parametrizáveis, telemetria em tempo real com gráficos interativos, internacionalização, alternância de temas e exportação de dados. Sem a IA, essas funcionalidades exigiriam semanas de aprendizado e desenvolvimento por um especialista em *frontend*; com ela, a equipe pôde focar sua energia no que de fato domina — a engenharia do sistema — e delegar a implementação da interface a uma ferramenta que executa sob sua orientação e validação.

É fundamental, contudo, delimitar o escopo dessa delegação: **todo o conhecimento de domínio permaneceu integralmente sob responsabilidade da equipe**. A parametrização dos inversores WEG, a interpretação dos manuais de programação, a definição do mapa de registradores Modbus, o projeto da topologia RS-485, a lógica de segurança em camadas, a validação funcional na bancada e as decisões de arquitetura do sistema foram realizadas pelos autores com base em sua formação técnica. A IA não tomou decisões de engenharia — ela implementou decisões já tomadas. Essa distinção é essencial: a ferramenta amplifica a capacidade de execução, mas não substitui o julgamento técnico.

Essa abordagem demonstra que o profissional de Eletrônica Industrial contemporâneo não precisa dominar todas as áreas envolvidas em um projeto multidisciplinar. O diferencial competitivo reside em saber **integrar ferramentas** — incluindo a IA — para maximizar o valor da entrega, mantendo o domínio técnico irredutível sobre as decisões críticas de engenharia. Projetos de Automação e IoT demandam, por natureza, competências que abrangem desde a eletrônica de potência até o desenvolvimento de interfaces web; a IA permite que o profissional com domínio do meio físico entregue o sistema completo, do barramento RS-485 ao navegador do operador, sem comprometer a qualidade de nenhuma das camadas.

Como principal limitação, destaca-se que a regulação autônoma de carga mecânica em malha fechada — mediante o controlador PID proposto na Seção 2.1.2.2 — não foi validada experimentalmente nesta etapa. A simulação numérica demonstrou a viabilidade teórica da abordagem (Seção 2.3.2), porém o refinamento dos ganhos com dados reais e a comparação quantitativa com a simulação permanecem pendentes. O algoritmo PID com *anti-windup* encontra-se implementado no firmware, aguardando a etapa de comissionamento experimental.

Para trabalhos futuros, sugerem-se as seguintes linhas de desenvolvimento:

a) **validação experimental do controlador PID em malha fechada**, incluindo comissionamento na bancada física, refinamento dos ganhos baseado na resposta real do sistema eletromecânico, estudo de técnicas de sintonia (Ziegler-Nichols, *relay feedback*) e eventual implementação de algoritmos de *auto-tuning* — constituindo a continuação direta e prioritária do presente trabalho;

b) implementação de banco de dados histórico para registro persistente dos ensaios, permitindo busca, filtros e análise estatística temporal;

c) integração com protocolos de comunicação de nível superior, como OPC-UA, para interoperabilidade com sistemas SCADA, MES e ERP;

d) desenvolvimento de aplicação móvel (React Native) para monitoramento e controle remoto na planta industrial.

**REFERÊNCIAS**

CSA. C22.2 No.100-2004 Item 12 \- Motors and Generators – Industrial Products. Canadá, 2004\.

DEWESOFT. A Comprehensive Guide to Dynamometers: Types, Uses, and Benefits. Dewesoft, 2024\. Disponível em: [https\://dewesoft.com/blog/dynamometers-guide](https://dewesoft.com/blog/dynamometers-guide). Acesso em: 14 ago. 2024\.

ECLIPSE FOUNDATION. Eclipse Mosquitto — An open source MQTT broker. Disponível em: [https\://mosquitto.org/](https://mosquitto.org/). Acesso em: 03 nov. 2026\.

EPOWERLABS. Electric Motor Dyno Testing for EV Powertrains. EPowerLabs, 2026\. Disponível em: [https\://epowerlabs.com/insight/electric-motor-dyno-testing/](https://epowerlabs.com/insight/electric-motor-dyno-testing/). Acesso em: 21 maio 2026\.

FINDER. Manual do utilizador OPTA. Finder. Disponível em: [https\://opta.findernet.com/pt-pt/tutorial/user-manual](https://opta.findernet.com/pt-pt/tutorial/user-manual). Acesso em: 03 nov. 2026\.

GUARESE, G. B. M. Arquitetura híbrida de comunicação para ambientes de automação industrial: protocolos IEEE 802.15.4 e Modbus RTU sobre RS485. 2011\. Trabalho de Conclusão de Curso (Engenharia de Computação) — Pontifícia Universidade Católica do Rio Grande do Sul, Porto Alegre, 2011\. Publicado em: Revista da Graduação, v. 5, n. 2, 2012\. ISSN 1983-1374\.

IEC. 60034-17 \- Cage induction motors when fed from converters – application guide. 2006\.

IEC. 60034-25 \- Guide for the design and performance of cage induction motors specifically designed for converter supply. 2007\.

MELFI, M. J. Low-Voltage PWM Inverter-Fed Motor Insulation Issues. IEEE Transactions on Industry Applications, vol. 42, 2006\.

META. React — A JavaScript library for building user interfaces. Disponível em: [https\://react.dev/](https://react.dev/). Acesso em: 03 nov. 2026\.

MODBUS.ORG. Modbus Application Protocol Specification V1.1b3. \[S. l.\]: Modbus Organization, 2012\. Disponível em: [https\://modbus.org/specs.php](https://modbus.org/specs.php). Acesso em: 03 nov. 2026\.

MQTT.ORG. MQTT Version 5.0: OASIS Standard. \[S. l.\]: OASIS, 2019\. Disponível em: [https\://mqtt.org/mqtt-specification/](https://mqtt.org/mqtt-specification/). Acesso em: 03 nov. 2026\.

NEMA. Application Guide for AC Adjustable Speed Drive Systems. 2001\.

NEMA. MG1 Part 30 \- Application considerations for constant speed motors used on a sinusoidal bus with harmonic content and general purpose motors used with adjustable-frequency controls or both. 2006\.

NEMA. MG1 Part 31 \- Definite-purpose inverter-fed polyphase motor. 2006\.

PIRES, W. L.; MELLO, H. G. G. Minimização de Perdas em Motores de Indução Alimentados por Inversores de Frequência – Solução Fluxo Ótimo. PCIC BR, 2006\.

WEG. Guia de aplicação de inversores de frequência. 3\. ed\. Jaraguá do Sul: Grupo WEG, 2005\.

WEG. Guia Técnico: Motores de indução alimentados por inversores de frequência PWM. Jaraguá do Sul: Grupo WEG \- Unidade Motores.

WEG. Manual de Programação: Série CFW500. Versão de software 1.8X. n. 10001469555 / 02\. Jaraguá do Sul: WEG, dez. 2014\.

WEG. Manual do Usuário: Série CFW500. n. 10001278006 / 12\. Jaraguá do Sul: Grupo WEG, jun. 2021\.

WEG. Manual do Usuário SoftPLC: Série CFW500. n. 10001499063 / 01\. Jaraguá do Sul: Grupo WEG, jun. 2015\.

**GLOSSÁRIO**

**Banco de resistores de frenagem** — Conjunto de resistores de potência acoplados ao barramento CC do inversor, utilizados para dissipar em forma de calor a energia cinética proveniente da frenagem regenerativa do motor.

**Broker (MQTT)** — Servidor centralizador responsável por receber mensagens dos publicadores e distribuí-las aos assinantes dos respectivos tópicos.

**Control Word (Palavra de Controle)** — Registrador Modbus utilizado para enviar comandos de operação (gira, para, habilita, desabilita) a um inversor de frequência.

**Daisy-chain** — Topologia de barramento em que os dispositivos são conectados em série, um após o outro, em uma única linha de comunicação.

**Dinamômetro virtual** — Configuração na qual um motor elétrico operando em controle de torque emula o comportamento de um dinamômetro mecânico, dispensando transdutores físicos de torque.

**Frenagem reostática** — Técnica de frenagem na qual a energia cinética do motor é convertida em calor por meio de resistores, ao invés de ser devolvida à rede elétrica.

**Holding Register** — Tipo de registrador Modbus de 16 bits, com permissão de leitura e escrita, utilizado para armazenar parâmetros de configuração e variáveis de controle.

**Imagem térmica (função $I \times t$)** — Algoritmo de proteção embarcado no inversor que modela o aquecimento do motor em tempo real com base na corrente consumida e no tempo de operação.

**Malha fechada** — Sistema de controle no qual a saída é medida e realimentada ao controlador para comparação com a referência, permitindo correção automática de desvios.

**On-Premise** — Modelo de execução de software em que a aplicação roda localmente na infraestrutura do usuário, sem dependência de serviços em nuvem.

**Quadrante de regeneração** — Região de operação de uma máquina elétrica na qual o motor atua como gerador, devolvendo energia ao sistema ao invés de consumi-la.

**Sensorless** — Técnica de controle vetorial que estima grandezas mecânicas (torque, velocidade) por meio de cálculos matemáticos a partir das grandezas elétricas medidas, dispensando sensores físicos no eixo.

**Set-point** — Valor de referência desejado para a variável de processo em um sistema de controle em malha fechada.

**SPA (*Single Page Application*)** — Aplicação web de página única, na qual toda a navegação ocorre sem recarregamento completo da página, proporcionando uma experiência fluida ao usuário.

**Telemetria** — Transmissão remota de dados de medição, neste contexto referindo-se à aquisição e envio contínuo de grandezas elétricas dos inversores para a interface web via MQTT.

**WebSocket** — Protocolo de comunicação bidirecional sobre TCP, que permite a troca de dados em tempo real entre o navegador e um servidor sem a sobrecarga de requisições HTTP repetidas.

**APÊNDICE**

*Reservado para inclusão de código-fonte, diagramas de fluxo da interface web, ou materiais complementares elaborados pelos autores.*

**ANEXO**

*Reservado para inclusão de datasheets, trechos de manuais dos fabricantes (WEG, Finder), ou documentos de referência externa.*

[image1]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAaEAAAB8CAYAAADAfw+HAAATzklEQVR4Xu2de4wkV3XG7/q9y8zOTndXPzZ2EiTAITFgsiQQcJAhJCFEIRLIRAmBIPiDEPIAhaBEkYhNLEMAgRLZQoQ8zCsKBAfCIwEkLDDiIcyGOCyEWBjDiuDH7k73zK696/V6Jud03Tt9+ptbj+6pne7e/n7Sp+m695xzq2uq79fVXV3lHCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghZ4EN53b13N7adoV1CSGEkEJWXXujCmFdQgghJJdVt1hHMxlXXdf6E6xPCCGEZNJzrdNoJtsR1ieEEEKiiGOchyayXeEY5OxTq9X2YhshhEw9aCBVqOeSb+A4s8L+/fs3VNg+zej6ttvth8K6z9r6E0LmGDSQqoTjzAozOolfFB50Op0ftR2EEDK1rLrma9E8qtJx96gWjjcLFJjQriRJ2thoKerPw+degu2BZrPZWl5evgzbAz7/YmwPiEHtUWF7Hv5jvl3YHvBjno/thBBSCBpHleq55mEcbxaImNBuXW61Wgftx10ymX/VxOgEfwb6T4e+SM2hNql9hc3FWOES7Jf6d4dOedzDfpusxoX9ed8hYawf75s2pt1uXwMx67afEEJyWXXJG9E4qhaOOQtEJvG+CanELL4gk+8dJuZCmyMT9QnRdeH7GZnoH6/90rauy/V6fVGXpf/duixHNu/1/Wpg61L/WaLDuA5m/IOSe4PG+vEOSc39oU/zpe1eXW40GgcwX41T8r+O9RETf1pqfiAsLy0tLfuQBdN/nfy9r6gmIYQMccTV9+ep65qfQFOpWhs5H/NMishk2jchmdSfHBpk4v0fH/dyXfYT8vFBynAd6Tugj8UA/ssv903ExltwHXzu39gYWb7RLA59hKfxso4f0cfy9zaf/8rQL+Z3s4953yBrAI4v63u7Lkve8/3yaVx/qX9S25IkeZJtJ4SQsUHTqFo43jSAE7DzJmSWdRJ+m4/bNCGZ0N8DMe+Dibz/cZ0+1r+y/OHQF8aUtjeKbsV18JN79LsmnfRtfvjYMJhQx39Ut7y8vBRy9IgGx7BgnxjMm3U5mBD2+5gXapse5dl2QggZGzSNKiVHWv2PoqaNyARbyoR8TDiyO0+XxQi+HXL27NnT8RP5v2A9HDNj2X7ncoHvvxhjFT9234TEpF6NMbL+j+iy9P3yIGsAxqMJSe0V3x9OSNiFOYQQsm3WXHIVmkdVwrGmhchkWmhC4SMvlM1RsvpCm9T9j/3++x4bE46iUGIOieiffO4Zn9/vCyZk61tJ/8nQj+D4aEI2Btan/3EjIYRUBppHFeq55kEcZ1rACdiVMCFFjiquCkcY+jf23Yi03+MN4EXYJ+0P+In+a5F1UKP7lJnsT9k+yflk6JMx/t2PsWlCiix/2OR/0PYhOH7MhJSO/25I/q5L34ttHyGEVELXtR5GE9mucAxSDp30xUz+E9sJIeScZcUlv4cmsj01P4VjkPLIUcnH8CiJEELOabYayfjC2qQcYj7PlCOh+/GjMkIIOefpuuYpNJNxdMztewLWJoSMybpzF4cXF/aVQZLO77mlA5ovL/J7sL+Iw87txhd5quT2r/lfclfBIecuCrUfdMulL44Y3rFlyX+5WuaaU+djbhWyA2BfVlwZMB+VJMkC5uSB+VmS7fkPmJsH5qOazeZvYg4hZIL0XPPFXZdE3xFibIwNt7RP8q8VncT8sibUc3tr3RFuQHava458EcmeS66RMf4Xa6nKmFCn01nDCS1PeiZR3nWs3IRNSCb3X7GxRWA+ahQTCmcllRXm54G5KJrQ2UP2+bdg27zRarXegW0kgkzGd+JEHBPmWTA2pjImhDmjCGvF6LnWKuah8kxIJq3n4EQ2ilz21X8nakI+dvNS+UVgLmoUE8LcImF+HpiLmlcTwu0w7vbNof/DTjGit2JHleC6V7j+20bW5ft+G9yOfQSYFhMSg/gB5oyqO7Mn+T7bMSHZof4Kd/hxtHfv3hrWdlNgQhifB+ahaELTDW6HcbdvHlXWymDzoqsoDJwE+/bt+zFdl4WFhQT7CDANJoSx29GKG1w/ChnXhPRKwbijb0dSEtdxKkxIf5Bnc7LAPNTZNCH95T7WyAJzUfNuQtg+S8i++i18Du12+x5pP2HbyAwwaRPCuCq05prRjwHGNSGcvKqQTNQvMUNMhQnF8mJgPKqsCYVf348qrJMF5qFoQtngtorlYJ+YwOZlcnRZ/r/P0MeynZ/olx+G+DMhvl6vX431cDyLxF/ua67L/nYN9itYI9wSQnK+jDEoZ67a3YlcUij0Kb7madsny9fpY3mOb7BxKHlTdW1Wf2g/55mkCXVd+wzGVSUcS5kmE5Kd8+/NEFNlQrJuD9lcBONRZU0I88pKJrWbsVYMzEPNuwmh5P/+PIyRyfQ7srhLJssHQ5v268fK4bEicZ9VY7D5aEI+/kJp/2mz3L8galjW7111Wca73o4XA01NcrrOnDWL+XkmFG5jITX+0uaFSwnpJYFsjmyrLTf0k7bXhjY0ITVLX+edumyvDI51JOZdoW0umJQJScELMKZKSf3z7HjKOCZ06aWXZn72HCQ797Nsjux4N2JMkO6MNtZTaEJS8x8xaRSwXpFkvA9gjQDGosqYUNv/Kn5cYb0YmIOadxOS/8HvWO3evftHMCaWh8vt9KKeQ/dN0nY0IYm7M/TL4/6N6eTh7hAvk+91oV+R5f6N82xbDBnnkP2/hnZczjOhsKzIuvXNzfZLzs1Bsl7vzxtHQRPyNR6xMbJdbiqqMxdMyoRWXOMIxlQpHE8Zx4Rkx/n1sHPElHedq0hs1vcZU2dCKqwRwDhUGRPCnFElL+DCU/MxBzXvJoTtllgMttkjHJXsoz+0sRET+mLol767fK1NE1IjDP0+5rO4DnlIfqjZB9e3rAlJ/1fD+tvnhyqoscWE9GjSxoR7HoXlWJ25YFImhP15knU8o79ol7+PYF+e7HjKOCYkL6Dn486HsvGI7ISrGtOBu1ICU2lCMuYPsI6CcagiE5IX3z7MQXUKfoslL+hjWBfBHBRNKJtYDLa1zF1LsU8fj2pC+4fvJ7SlpkVqndIjFtsm6/NFXAe7LPGf8euVa0K2LTyW2leYkKETi2I1YiYUiTmRt75zw/SbUO0Pbd7GCB/j2TxlHBOSHWVP2DmyVPQdhdQ4gG3AVJqQH/eGUWsVmZBsj/swB9VoNJ6JbSisi2A8at5NKCaMieXpY5mUP6KP5X/5XXn8aYz3faVNqGO+/JfHPzSP7wo5FqmZ+QlFiLFtUHOLCWGMqP/R2eLioh4+hbb1tr/Ft8R+C2uEZQVNSP5+yYzTv92Ff7z5EV2szlwwCRNaca1PY39Mdgxk1SUnMB7VdcnHbc44JqSYnbCUZMf6RaxRQKEJjSIZ/yYcAGNGkdT75ii1ikwI41HO/94L22OC0kNgLGpeTUgmxD/OEsbE8myb7BvvFX1ejOinbLvG6cdf+nhhYaGhyxK3ub0l/hW+1gWbSWn79VpP+l5l27OQfe11fnz9Mr9vaBbpe4bou6LPyeJFfj1+K/SHfUHan+vr/O0ge4CM8xjpv6Wdflc6NE5su0j807VN9rGfs+1S/2U6jujttl2J1ZkLJmFCZcxAZcdAeq75uxiPkpjPD+cUj1uFCZkd+5R+7ov1Iky1CankxZR7qqlVngnJi/AgxqNCbDvnBA+MjYGxqHk1ITKgzH5EzjKzakKy3q/AeFRVJlSr1Z6GE9ioEmO4Eesapt6EVPqOtkytPBPCWJQYz5dGiRdT+1Ubb8FYFE2IhH0B28kOQhMaVsyEFJnsXo+T2KjqwCmahombkDy/o9gWU5laWSakv8XAWJSeEm9zsB/ViZ/y3gdjUTQhIvvBbSpsJzsITWhYWSakyCT6WJzIxlG9Xl+E0hM3oTIxqo75ZXiWskwI42LCHDky+ijGoDAngHEomhAhUwBNaFh5JhSQifHfcEIbVVByKkyoTFwZjWtC7YwrNWAcSo7ivoA5CsahaEKETAE7aEKbpzSWMQOVHQOZpAlZlpeXr8DJraxMmakxoTKxRYqZkBjFCsahMCcg5mRPnY0KcxSMQdGE5o9VV788nRta/419SpgH/iJyxZXtIjvphVp7zTV+HvvmmtVKTpfeGo/quca/hvgyZqCyYyDTYkIWvWx7mbO/giT2RT610ITaZ/l3QqPG5ylmQhhTtXA8BWNQNKHZIZiHCvtGIc+Eui55gZ83St+QT95c3ya6H9tjrLrmB9PnkPBK35aeS16FE3Fci3XMVY655cu2xm6VzSljBpiDTMqExAzesh9+2R1hlxyN9K+NVSQfP3UmJFyAMWWFJiTb4s8wpmo1Go3H2TEVjEHRhGaHnTChcer3XPvQKDliQC/DNuLKHcmoxPH/2ubpj0ExJks2r4wZYA4yCRPSs9vsJIb9CE56MfnQaTShwpwsoQlh/9mSHbPMuDQh5+5zSVv2+5duZHz81HONA/JaG7pALyIT60vuNrc+UGSu+AW7nEfP1Z8i45+P7ZYiEzru6lfLejwd2wP6HNO/2SZUhD7Prlv6cdtWxoSOufitJgJrrvZ4qZMbc86DE/HZkB2vjBlgDrKTJiST6lU4gak65tIdMTA+Jh86lSakYFwZ0YSmG9zng4663ZeGGDGRN2G/rSH9D9k+mUT7+6e8Ltdtu17z0eZZJOcbeWNYYiaULm+9corN67nkQdsnc8Ln0r8DE9Llw+YqCCuu9S5tkzfZr0+XG1+JjYFtduxYu6zLL6VjJx8LcbIeD9s42X6b91iaK1Zd8ybcaFVK/pmvs+OVMQOVzUF2yoRkQr0SJy+UmNH1NkdptVqHMS4mHz61JqSGgrFFmpQJyTZ/9yjj0oRU+u4+eWFYHsS01qT9lByl/Iwe1WB/MCF5Td0h88fT9ChEjqoW0rjmDUdMjtYIeRbtW3HNleOu+UR5Pd+jy1mTcLYJqVrf0efR8+u04W8r0XWN1wxikpfKOn9ysE7lTSh93F7Xuidc8qSwDvq8JfautF7zz3XZ1kzVXAntMRNKa9ev1iPOkLPmGm8L/XMFvrOpSrJTDV3pViljBirMs+yQCV2EE1eVkvp7/DiFJjSOxBx/IjwR7EOFuCwwPk/WhGSi37wZ2k5olHWedxOKtcsE+Xf6WCdcmbi/h6+PEBvmi0F2yjHXeN4gvtlLaw5uCGfRMWSiP5o1hiXHhIa+5E/Haz/F9A/Vk/Gu9OtU2oR0DrPrt+aSF4TY8HGc1PuN0KbExo6Z0FFX+8lB7eYD6bjNozZvrrAbuirhGEoZM8jKDeyQCemJCG/AyasqmWGm3oSERczJkjUh7EPp92x6skcZSewtmI+So6HfLzs2TWhru7xm+tcIHLyGWm8P7/5tTsyE5Ijn1domk/jDmiO1TvkaURMavO6Sa+Wo5cs4hqUqE3rAH3GMYkJK1y1daT9qDO3bMaF15y5O45JbdXt1vWnPuQnVnho2XhU67h7VxDGUMmagwjzLTpmQgpNXFYIhZsGE1JBfiXkxBROS8d+Kfai8a7/FwPyYysbOuwn1XOOO0CYT463ahjFZy3ETap4czml+KB1nqwnd7xqdtC95R2jDMSzjmJDU9kcWrf59sTb6R3fhuQ+bkL3ifogZHAk1v61HULZ/zS0k+lgM6zNpveG5BtdVQRMK30+Fftlev52OO8cmpISNV4WwdqCMGeTlKztpQsIunMC2o3q9vmkOnpkwIaXt716Zp2BC2B4T1i8C82Ny/mNObEfNuwmhZPI7iTEyYZ6Q183psBz6YyYkRzPvTOu01rsmJ2ZCymBs/d5ksB4Yp4xjQiZmi6wJ4ckUQfY7IVTIxf6uq/fPJIzFoQmFI0zdlsHA/fJ8m5Ai/5R7caOPplb0RlSBMmagwjzLDptQn7a/S+p25Py9coCZMSEFc1HehEp9n4a1i5CcdayBCmctYjtq3k1owy3t622ePZbcjXFhHpDXzf+lZjT4kaWeUGCXAxL7B+mkmh59aIzMB+/HOEX++bvS/vbGEZm8cQzLSZc8Bvv1sRjFfTYubWs82baJyR30z+OWVdd4rM/7io3p+rs269GJ5L88Xa/ma0L/ikv+eWCujT+yuT1X+9lgysdd7Tlp29bncty1np22Nz8U2sSInptu/1ZPl9Nxk+8PsuaYk671aJygy2jdObw45xbyzOCIW7z8kExgmIPkmVDPNd6M8UreuGsu+dONwYkCeVyCk1lZYSHDTJmQTN5vwnwrf0Zd/9bFRcLaRcjYpW6robHYhpp3E8J2QqYSObx8dniXkCX9AvK42/cEzM0imIHk3SbvAH4N+8sQTEjfocjRy2XYH0PHlbwzK/3LZ2z9hf2otFqtr+PEhhIjeA/mRZgpE1Kk9vewRlDZ07prtdpTsW4ZsE5M8r95NLahaEKEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIIYQQQggh2+b/AelB1T2GPTU/AAAAAElFTkSuQmCC>