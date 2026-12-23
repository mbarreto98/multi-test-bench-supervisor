# Protocolo de Comunicação MQTT e Modelos de Dados

## Regra de Conexão para a Interface Web
Como a interface frontend será construída em JavaScript (React, Vue ou Vanilla) e rodará diretamente no navegador do usuário, a comunicação com o Broker MQTT local (ex: Aedes ou Mosquitto) **DEVE ser feita obrigatoriamente via WebSockets** (geralmente na porta 9001 ou 8080), e não via TCP puro (porta 1883). Utilize a biblioteca `mqtt.js` ou equivalente com suporte a ws://.

---

## 1. Setup e Receita de Teste (Frontend -> Opta)
Este pacote envia os parâmetros de placa do motor para configurar o inversor CFW500 e os parâmetros de tempo e velocidade do ensaio.

- **Tópico MQTT**: `bench/recipe`
- **Gatilho de Envio**: Quando o usuário submete o formulário de "Test Recipe".
- **Formato**: String JSON.
- **Estrutura do Payload**:
```json
{
  "motor": {
    "power": 3.7,
    "voltage": 380,
    "current": 8.14,
    "rpm": 1740,
    "frequency": 60
  },
  "recipe": {
    "test_name": "T72",
    "time_seconds": 600,
    "target_speed": 1740,
    "load_percentage": 100
  }
}
```

---

## 2. Acionamento e Segurança (Frontend -> Opta)
Este tópico atua como o interlock (Guard Rail) do sistema, permitindo ou cortando o giro do motor instantaneamente.

- **Tópico MQTT**: `bench/power`
- **Gatilho de Envio**: Interação do operador com a chave "System Enable / Run" ou botão de Start/Stop.
- **Formato**: String (`"true"` ou `"false"`).
- **Lógica no CLP**: 
  - Receber `"true"` ou `"1"`: O Opta envia o comando decimal 3 (Habilita Geral + Gira) para a Palavra de Controle (P0682) do CFW500.
  - Receber `"false"`: O Opta envia o comando decimal 0 para o CFW500, cortando os IGBTs imediatamente por segurança.

---

## 3. Telemetria em Tempo Real (Opta -> Frontend)
Este é o fluxo contínuo de dados lidos via Modbus RS-485 pelo Opta e repassados para a IHM desenhar os gráficos.

- **Tópico MQTT**: `bench/telemetry`
- **Frequência de Recepção**: O Opta publica neste tópico a cada 1 segundo (1000ms) enquanto o teste estiver rodando.
- **Formato**: String JSON.
- **Estrutura do Payload**:
```json
{
  "time": 15,
  "current": 8.5,
  "voltage": 380.0,
  "power": 3.2
}
```
*Nota de Implementação UI: O campo `time` representa os segundos decorridos desde o início do teste. O frontend deve armazenar esse fluxo contínuo de dados em um estado (ex: array de objetos) para alimentar os gráficos de linha em tempo real e permitir a exportação dos dados ao fim do ensaio.*