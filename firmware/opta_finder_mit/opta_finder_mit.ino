// ============================================================
//  Multi-Test Bench Supervisor — Firmware
//  Arduino Opta WiFi | Modbus RTU Master | MQTT | PID Load Control
//
//  Barramento Modbus RS-485:
//    Addr 1 — WEG CFW300 + modulo Modbus (Motor Teste / MUT)
//    Addr 2 — WEG CFW500 (Motor Freio / Brake)
//
//  RS-485 init conforme tutorial Finder:
//    https://opta.findernet.com/en/tutorial/getting-started-modbus
// ============================================================

#include <WiFi.h>
#include <ArduinoRS485.h>
#include <ArduinoModbus.h>
#include <ArduinoMqttClient.h>
#include <ArduinoJson.h>

#include "config.h"
#include "cfw500.h"
#include "bench.h"

// ============================================================
//  Objetos globais
// ============================================================

WiFiClient    wifiClient;
MqttClient    mqttClient(wifiClient);

CFW500 testInverter(MODBUS_ADDR_TEST, VFD_TYPE_CFW300);   // CFW300 addr 1
CFW500 brakeInverter(MODBUS_ADDR_BRAKE, VFD_TYPE_CFW500); // CFW500 addr 2
Bench  bench(testInverter, brakeInverter);

unsigned long lastTelemetryPub = 0;
unsigned long lastModbusProbe  = 0;
bool modbusOk = false;  // RS-485 inicializado com sucesso?

// Conectividade Modbus (atualizado pelo probe periodico)
bool inv1Reachable = false;
bool inv2Reachable = false;

// ============================================================
//  WiFi
// ============================================================

void connectWiFi() {
  Serial.print("[WiFi] Conectando a ");
  Serial.print(WIFI_SSID);

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    digitalWrite(LED_D1, HIGH);
    Serial.print("\n[WiFi] Conectado! IP: ");
    Serial.println(WiFi.localIP());
  } else {
    digitalWrite(LED_D1, LOW);
    Serial.println("\n[WiFi] FALHA na conexao");
  }
}

// ============================================================
//  MQTT
// ============================================================

void connectMQTT() {
  mqttClient.setId(MQTT_CLIENT_ID);
  mqttClient.setTxPayloadSize(1024);  // Default=256, telemetria precisa ~300 bytes

  Serial.print("[MQTT] Conectando a ");
  Serial.print(MQTT_BROKER);
  Serial.print(":");
  Serial.println(MQTT_PORT);

  int attempts = 0;
  while (!mqttClient.connect(MQTT_BROKER, MQTT_PORT) && attempts < 10) {
    Serial.print(".");
    delay(1000);
    attempts++;
  }

  if (mqttClient.connected()) {
    digitalWrite(LED_D2, HIGH);
    Serial.println("\n[MQTT] Conectado!");
    mqttClient.subscribe(TOPIC_POWER);
    mqttClient.subscribe(TOPIC_RECIPE);
    mqttClient.subscribe(TOPIC_SETUP);
  } else {
    digitalWrite(LED_D2, LOW);
    Serial.print("\n[MQTT] FALHA. Codigo: ");
    Serial.println(mqttClient.connectError());
  }
}

// ============================================================
//  Handlers MQTT
// ============================================================

void handlePowerMessage(const String& payload) {
  if (payload == "true") {
    Serial.println("[MQTT] bench/power = true");
    bench.startTest();
  } else if (payload == "reset") {
    Serial.println("[MQTT] bench/power = reset");
    bench.resetFault();
  } else {
    Serial.println("[MQTT] bench/power = false");
    bench.stopTest();
  }
}

// ============================================================
//  Safety trip callback — invocado por Bench::triggerSafetyTrip()
//
//  Publica duas mensagens MQTT:
//  1. bench/power = "false"  (desarma interlock na UI)
//  2. bench/safety = JSON    (motivo + snapshot de telemetria)
// ============================================================

void onSafetyTrip(const char* reason, float current, uint16_t ixt) {
  if (mqttClient.connected()) {
    // Desarmar interlock na UI
    mqttClient.beginMessage(TOPIC_POWER);
    mqttClient.print("false");
    mqttClient.endMessage();

    // Publicar evento de seguranca
    JsonDocument doc;
    doc["tripped"]      = true;
    doc["reason"]       = reason;
    doc["current"]      = round(current * 100) / 100.0;
    doc["ixt"]          = ixt;
    doc["timestamp_ms"] = millis();

    char buffer[256];
    serializeJson(doc, buffer);

    mqttClient.beginMessage(TOPIC_SAFETY);
    mqttClient.print(buffer);
    mqttClient.endMessage();

    Serial.print("[Safety] Published to ");
    Serial.print(TOPIC_SAFETY);
    Serial.print(": ");
    Serial.println(buffer);
  }
}

// ============================================================
//  Helper: probe completo de um inversor
//  Le registradores de comunicacao, controle e telemetria
// ============================================================

void probeInverter(CFW500& inv, const char* label, JsonObject& out) {
  out["addr"] = inv.addr();

  // Comunicacao serial (verificar config)
  long p311 = inv.probeRegister(REG_SERIAL_ADDR);  delay(30);
  long p312 = inv.probeRegister(REG_SERIAL_BAUD);  delay(30);
  long p313 = inv.probeRegister(REG_SERIAL_BYTE);  delay(30);
  long p314 = inv.probeRegister(REG_SERIAL_PROTO); delay(30);

  bool reachable = (p311 >= 0);
  out["reachable"] = reachable;

  if (!reachable) {
    Serial.print("[Setup] ");
    Serial.print(label);
    Serial.println(" → INALCANCAVEL");
    return;
  }

  // Serial config
  JsonObject serial = out["serial"].to<JsonObject>();
  serial["P0311_addr"]  = (int)p311;
  serial["P0312_baud"]  = (int)p312;
  serial["P0313_byte"]  = (int)p313;
  serial["P0314_proto"] = (int)p314;

  // Controle remoto (estado atual)
  long p220 = inv.probeRegister(REG_LOC_REM);       delay(30);
  long p222 = inv.probeRegister(REG_REF_VEL_REM);   delay(30);
  long p226 = inv.probeRegister(REG_GIRO_REM);      delay(30);
  long p227 = inv.probeRegister(REG_GIRA_PARA_REM); delay(30);

  JsonObject ctrl = out["remote_ctrl"].to<JsonObject>();
  ctrl["P0220_loc_rem"]   = (int)p220;
  ctrl["P0222_ref_vel"]   = (int)p222;
  ctrl["P0226_giro"]      = (int)p226;
  ctrl["P0227_gira_para"] = (int)p227;
  ctrl["ready"] = (p220 == CFG_ALWAYS_REMOTE &&
                   p222 == CFG_REF_SERIAL &&
                   p227 == CFG_GIRA_PARA_SERIAL);

  // Status / telemetria basica
  long p47 = inv.probeRegister(REG_CONFIG_STATE); delay(30);
  long p03 = inv.probeRegister(REG_CURRENT);      delay(30);
  long p49 = inv.probeRegister(REG_FAULT);         delay(30);
  long p48 = inv.probeRegister(REG_ALARM);

  JsonObject status = out["status"].to<JsonObject>();
  status["P0047_state"]   = (int)p47;
  status["P0003_current"] = (p03 >= 0) ? p03 / 10.0f : -1;
  status["P0049_fault"]   = (int)p49;
  status["P0048_alarm"]   = (int)p48;

  Serial.print("[Setup] ");
  Serial.print(label);
  Serial.print(" → OK | P0311=");
  Serial.print((int)p311);
  Serial.print(" P0220=");
  Serial.print((int)p220);
  Serial.print(" P0222=");
  Serial.print((int)p222);
  Serial.print(" P0227=");
  Serial.println((int)p227);
}

// ============================================================
//  Handler: bench/setup — Diagnostico e configuracao completa
//
//  Acoes (campo "action" do JSON):
//    "probe"     → le TODOS registradores relevantes, reporta estado
//    "configure" → escreve P0220/P0222/P0224 + verifica
//    "full"      → probe + configure + verify (default)
// ============================================================

void handleSetupMessage(const String& payload) {
  JsonDocument doc;
  DeserializationError err = deserializeJson(doc, payload);

  String action = "full";
  if (!err && doc["action"].is<const char*>()) {
    action = doc["action"].as<String>();
  }

  Serial.println("========================================");
  Serial.print("[Setup] action=");
  Serial.println(action);

  JsonDocument resp;
  resp["action"] = action;

  // --- PROBE: leitura completa de ambos inversores ---
  if (action == "probe" || action == "full") {
    JsonObject probe = resp["probe"].to<JsonObject>();

    JsonObject inv1 = probe["inv1_test"].to<JsonObject>();
    probeInverter(testInverter, "INV1 CFW300 (teste)", inv1);

    delay(50);

    JsonObject inv2 = probe["inv2_brake"].to<JsonObject>();
    probeInverter(brakeInverter, "INV2 CFW500 (freio)", inv2);

    // Atualizar flags globais de conectividade
    inv1Reachable = inv1["reachable"] | false;
    inv2Reachable = inv2["reachable"] | false;
  }

  // --- CONFIGURE: habilitar controle remoto via serial ---
  if (action == "configure" || action == "full") {
    Serial.println("[Setup] Configurando controle remoto...");

    bool ok1 = testInverter.configureRemoteControl();
    delay(50);
    bool ok2 = brakeInverter.configureRemoteControl();
    delay(50);

    JsonObject cfg = resp["configure"].to<JsonObject>();
    cfg["inv1_test"]  = ok1 ? "ok" : "fail";
    cfg["inv2_brake"] = ok2 ? "ok" : "fail";
    cfg["written_P0220"] = CFG_ALWAYS_REMOTE;
    cfg["written_P0222"] = CFG_REF_SERIAL;
    cfg["written_P0227"] = CFG_GIRA_PARA_SERIAL;

    // Verificacao: reler para confirmar que a escrita pegou
    Serial.println("[Setup] Verificando escrita...");
    JsonObject verify = resp["verify"].to<JsonObject>();

    long v1_220 = testInverter.probeRegister(REG_LOC_REM);        delay(30);
    long v1_222 = testInverter.probeRegister(REG_REF_VEL_REM);   delay(30);
    long v1_227 = testInverter.probeRegister(REG_GIRA_PARA_REM); delay(30);

    JsonObject v1 = verify["inv1_test"].to<JsonObject>();
    v1["P0220"] = (int)v1_220;
    v1["P0222"] = (int)v1_222;
    v1["P0227"] = (int)v1_227;
    v1["ok"] = (v1_220 == CFG_ALWAYS_REMOTE &&
                v1_222 == CFG_REF_SERIAL &&
                v1_227 == CFG_GIRA_PARA_SERIAL);

    long v2_220 = brakeInverter.probeRegister(REG_LOC_REM);        delay(30);
    long v2_222 = brakeInverter.probeRegister(REG_REF_VEL_REM);   delay(30);
    long v2_227 = brakeInverter.probeRegister(REG_GIRA_PARA_REM);

    JsonObject v2 = verify["inv2_brake"].to<JsonObject>();
    v2["P0220"] = (int)v2_220;
    v2["P0222"] = (int)v2_222;
    v2["P0227"] = (int)v2_227;
    v2["ok"] = (v2_220 == CFG_ALWAYS_REMOTE &&
                v2_222 == CFG_REF_SERIAL &&
                v2_227 == CFG_GIRA_PARA_SERIAL);

    Serial.print("[Setup] Verify inv1: ");
    Serial.print(v1["ok"].as<bool>() ? "OK" : "FALHA");
    Serial.print(" | inv2: ");
    Serial.println(v2["ok"].as<bool>() ? "OK" : "FALHA");
  }

  // Publicar resultado em bench/diag
  char buffer[1024];
  size_t len = serializeJson(resp, buffer, sizeof(buffer));
  mqttClient.beginMessage(TOPIC_DIAG);
  mqttClient.print(buffer);
  mqttClient.endMessage();

  Serial.println("[Setup] Resultado publicado em bench/diag");
  Serial.println("========================================");
}

void handleRecipeMessage(const String& payload) {
  if (bench.state() == STATE_RUNNING) {
    Serial.println("[MQTT] Receita IGNORADA — teste em andamento");
    return;
  }

  JsonDocument doc;
  DeserializationError err = deserializeJson(doc, payload);
  if (err) {
    Serial.print("[MQTT] Erro JSON receita: ");
    Serial.println(err.c_str());
    return;
  }

  Recipe recipe;
  memset(&recipe, 0, sizeof(recipe));

  strlcpy(recipe.testName, doc["test_name"] | "teste", sizeof(recipe.testName));

  // Dados do motor (vindo do objeto "motor" na receita)
  JsonObject motor = doc["motor"];
  recipe.motorVoltage   = motor["voltage_v"]    | 220.0f;
  recipe.motorCurrent   = motor["current_a"]    | 1.0f;
  recipe.motorRPM       = motor["rpm"]          | 1750;
  recipe.motorFrequency = motor["frequency_hz"] | 60.0f;
  recipe.motorPowerCode = motor["power_code"]   | 0;

  recipe.targetRPM = doc["target_rpm"] | recipe.motorRPM;
  recipe.withLoad  = doc["with_load"]  | true;  // retrocompat: ausente = true

  // Segmentos de carga/velocidade
  JsonArray segs = doc["segments"];
  if (segs && segs.size() > 0) {
    recipe.segmentCount = min((int)segs.size(), MAX_SEGMENTS);
    uint16_t totalTime = 0;
    for (uint8_t i = 0; i < recipe.segmentCount; i++) {
      recipe.segments[i].duration_s  = segs[i]["duration_s"]  | 60;
      recipe.segments[i].speedRPM    = segs[i]["speed_rpm"]   | 0;
      recipe.segments[i].loadPercent = segs[i]["load_percent"] | 0.0f;
      if (recipe.segments[i].loadPercent > MAX_LOAD_PERCENT) {
        recipe.segments[i].loadPercent = MAX_LOAD_PERCENT;
      }
      // Backfill: speedRPM 0 = usar targetRPM da receita
      if (recipe.segments[i].speedRPM == 0) {
        recipe.segments[i].speedRPM = (uint16_t)recipe.targetRPM;
      }
      totalTime += recipe.segments[i].duration_s;
    }
    recipe.totalTimeSeconds = totalTime;
  } else {
    // Fallback: continuous mode (1 segmento)
    recipe.segmentCount = 1;
    recipe.segments[0].duration_s  = doc["time_seconds"]  | 60;
    recipe.segments[0].speedRPM    = (uint16_t)recipe.targetRPM;
    recipe.segments[0].loadPercent = doc["load_percent"]   | 50.0f;
    if (recipe.segments[0].loadPercent > MAX_LOAD_PERCENT) {
      recipe.segments[0].loadPercent = MAX_LOAD_PERCENT;
    }
    recipe.totalTimeSeconds = recipe.segments[0].duration_s;
  }

  Serial.print("[MQTT] Receita recebida: ");
  Serial.print(recipe.testName);
  Serial.print(" | segmentos=");
  Serial.print(recipe.segmentCount);
  Serial.print(" | totalTime=");
  Serial.print(recipe.totalTimeSeconds);
  Serial.println("s");

  bench.applyRecipe(recipe);
}

void onMqttMessage(int messageSize) {
  String topic = mqttClient.messageTopic();
  String payload = "";
  while (mqttClient.available()) {
    payload += (char)mqttClient.read();
  }

  if (topic == TOPIC_POWER) {
    handlePowerMessage(payload);
  } else if (topic == TOPIC_RECIPE) {
    handleRecipeMessage(payload);
  } else if (topic == TOPIC_SETUP) {
    handleSetupMessage(payload);
  }
}

// ============================================================
//  Probe leve de conectividade Modbus
//  Le apenas P0003 (corrente) de cada inversor para verificar
//  se responde. Rapido (~60ms por inversor no pior caso).
// ============================================================

void probeModbusConnectivity() {
  long r1 = testInverter.probeRegister(REG_CURRENT);
  inv1Reachable = (r1 >= 0);
  delay(20);

  long r2 = brakeInverter.probeRegister(REG_CURRENT);
  inv2Reachable = (r2 >= 0);

  Serial.print("[Modbus] Probe: INV1(CFW300)=");
  Serial.print(inv1Reachable ? "OK" : "FALHA");
  Serial.print(" INV2(CFW500)=");
  Serial.println(inv2Reachable ? "OK" : "FALHA");
}

// ============================================================
//  Publicacao de telemetria
// ============================================================

void publishTelemetry() {
  const CFW500Telemetry& t = bench.testTelemetry();
  const CFW500Telemetry& b = bench.brakeTelemetry();

  JsonDocument doc;

  // --- Motor Under Test (MUT) ---
  doc["mut_speed"]   = round(t.speed * 10) / 10.0;      // P0002 ÷10 Hz
  doc["mut_current"] = round(t.current * 100) / 100.0;  // P0003 ÷10 A
  doc["mut_voltage"] = round(t.voltage * 10) / 10.0;    // P0007 direto V
  doc["mut_torque"]  = round(t.torque * 10) / 10.0;     // P0009 int16 ÷10 %

  // Potencia estimada: P = V * I * sqrt(3) * FP / 1000 (kW, trifasico)
  float mutPower = 0;
  if (t.voltage > 0 && t.current > 0) {
    mutPower = (t.voltage * t.current * 1.732f * 0.85f) / 1000.0f;
  }
  doc["mut_power"] = round(mutPower * 1000) / 1000.0;

  // --- Brake Motor ---
  doc["brake_current"] = round(b.current * 100) / 100.0;
  doc["brake_torque"]  = round(b.torque * 10) / 10.0;

  // --- Extras (diagnostico) ---
  doc["mut_frequency"]   = round(t.frequency * 10) / 10.0;  // P0005 ÷10 Hz
  doc["mut_dc_bus"]      = t.dcBus;                          // P0004 direto V
  doc["mut_fault"]       = t.fault;
  doc["mut_alarm"]       = t.alarm;
  doc["mut_ixt"]         = t.ixt;    // P0037 imagem termica %
  doc["brake_frequency"] = round(b.frequency * 10) / 10.0;
  doc["brake_fault"]     = b.fault;
  doc["state"]           = bench.stateStr();
  doc["phase"]           = bench.phaseStr();
  doc["segment"]         = bench.currentSegment();
  doc["test_elapsed_s"]  = bench.testElapsedS();

  char buffer[512];
  serializeJson(doc, buffer);

  mqttClient.beginMessage(TOPIC_TELEMETRY);
  mqttClient.print(buffer);
  mqttClient.endMessage();
}

// ============================================================
//  Publicacao de status (inclui conectividade Modbus)
//
//  Payload JSON:
//  {
//    "state": "IDLE",
//    "fault": 0,
//    "modbus_ok": true,
//    "inv1_test":  { "reachable": true,  "addr": 1, "model": "CFW300" },
//    "inv2_brake": { "reachable": false, "addr": 2, "model": "CFW500" },
//    "uptime_s": 1234
//  }
// ============================================================

void publishStatus() {
  JsonDocument doc;
  doc["state"] = bench.stateStr();
  doc["fault"] = bench.lastFault();
  doc["modbus_ok"] = modbusOk;

  // Conectividade por inversor
  // Durante RUNNING: usa telemetria valid flag (ja esta lendo)
  // Durante IDLE/CONFIGURED: usa probe periodico
  bool r1, r2;
  if (bench.state() == STATE_RUNNING) {
    r1 = bench.testTelemetry().valid;
    r2 = bench.brakeTelemetry().valid;
  } else {
    r1 = inv1Reachable;
    r2 = inv2Reachable;
  }

  JsonObject o1 = doc["inv1_test"].to<JsonObject>();
  o1["reachable"] = r1;
  o1["addr"] = MODBUS_ADDR_TEST;
  o1["model"] = "CFW300";

  JsonObject o2 = doc["inv2_brake"].to<JsonObject>();
  o2["reachable"] = r2;
  o2["addr"] = MODBUS_ADDR_BRAKE;
  o2["model"] = "CFW500";

  doc["uptime_s"] = millis() / 1000;

  char buffer[256];
  serializeJson(doc, buffer);

  mqttClient.beginMessage(TOPIC_STATUS);
  mqttClient.print(buffer);
  mqttClient.endMessage();
}

// ============================================================
//  setup()
// ============================================================

void setup() {
  // LEDs de status (4 LEDs verdes do painel frontal)
  pinMode(LED_D0, OUTPUT);  // Energizado
  pinMode(LED_D1, OUTPUT);  // WiFi
  pinMode(LED_D2, OUTPUT);  // MQTT
  pinMode(LED_D3, OUTPUT);  // Teste rodando
  digitalWrite(LED_D0, HIGH);  // Energizado — acende imediatamente

  Serial.begin(115200);
  delay(2000);
  Serial.println("========================================");
  Serial.println("  Multi-Test Bench Supervisor");
  Serial.println("  Firmware — Opta WiFi");
  Serial.println("  VFDs: CFW300 (teste) + CFW500 (freio)");
  Serial.println("========================================");

  // WiFi
  connectWiFi();

  // Modbus RTU Master (RS-485)
  // Delays calculados conforme tutorial Finder (Opta):
  //   delay_us = (1/baud) * 9.6 * 3.5 * 1e6
  //   9600 → 3500us, 19200 → 1750us
  //
  // Config serial unificada: 9600 baud, 8-E-1 (Modbus standard)
  // Deve coincidir com CFW300 P311=1 e CFW500 P0313=1
  Serial.println("[Modbus] Iniciando RS-485...");
  Serial.print("[Modbus] Baud=");
  Serial.print(MODBUS_BAUDRATE);
  Serial.print(" Delay=");
  Serial.print(MODBUS_RS485_DELAY_US);
  Serial.println("us Config=8E1");

  RS485.setDelays(MODBUS_RS485_DELAY_US, MODBUS_RS485_DELAY_US);

  if (!ModbusRTUClient.begin(MODBUS_BAUDRATE, SERIAL_8E1)) {
    Serial.println("[Modbus] FALHA ao iniciar RS-485!");
    Serial.println("[Modbus] Continuando sem Modbus — apenas MQTT");
    modbusOk = false;
    // NAO trava mais — continua operando para MQTT/diagnostico
  } else {
    modbusOk = true;
    Serial.println("[Modbus] RS-485 OK");
  }

  // Callback de seguranca (antes do MQTT para estar pronto)
  bench.setSafetyTripCallback(onSafetyTrip);

  // MQTT
  mqttClient.onMessage(onMqttMessage);
  connectMQTT();

  // Probe inicial de conectividade (se Modbus OK)
  if (modbusOk) {
    Serial.println("[Modbus] Probe inicial...");
    probeModbusConnectivity();
  }

  Serial.println("[Setup] Pronto. Aguardando comandos...");
}

// ============================================================
//  loop()
// ============================================================

void loop() {
  // --- Reconexao WiFi ---
  if (WiFi.status() != WL_CONNECTED) {
    digitalWrite(LED_D1, LOW);
    Serial.println("[WiFi] Conexao perdida — reconectando...");
    if (bench.state() == STATE_RUNNING) {
      bench.emergencyStop();
    }
    connectWiFi();
    return;
  }

  // --- Reconexao MQTT ---
  if (!mqttClient.connected()) {
    digitalWrite(LED_D2, LOW);
    Serial.println("[MQTT] Conexao perdida — reconectando...");
    if (bench.state() == STATE_RUNNING) {
      bench.emergencyStop();
    }
    connectMQTT();
    return;
  }

  // --- LED teste rodando ---
  digitalWrite(LED_D3, bench.state() == STATE_RUNNING ? HIGH : LOW);

  // --- Poll MQTT (processa mensagens recebidas) ---
  mqttClient.poll();

  // --- Atualiza bancada (Modbus + PID + seguranca) ---
  bench.update();

  unsigned long now = millis();

  // --- Probe periodico de conectividade Modbus (quando NAO rodando teste) ---
  // Durante teste, pollTelemetry() do bench ja verifica conectividade.
  if (modbusOk && bench.state() != STATE_RUNNING
      && (now - lastModbusProbe >= MODBUS_PROBE_INTERVAL_MS)) {
    lastModbusProbe = now;
    probeModbusConnectivity();
  }

  // --- Publica telemetria + status a cada 1s ---
  if (now - lastTelemetryPub >= TELEMETRY_INTERVAL_MS) {
    lastTelemetryPub = now;

    // Publica telemetria sempre (valores zerados quando IDLE)
    // para manter o watchdog da UI alimentado
    publishTelemetry();

    if (mqttClient.connected()) {
      publishStatus();
    }
  }
}
