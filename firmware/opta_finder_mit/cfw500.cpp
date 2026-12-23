#include "cfw500.h"

CFW500::CFW500(uint8_t modbusAddr, uint8_t vfdType)
  : _addr(modbusAddr), _vfdType(vfdType), _nominalFreq(60.0f) {}

// ============================================================
//  Helpers Modbus
// ============================================================

long CFW500::readHoldingReg(uint16_t reg) {
  long val = ModbusRTUClient.holdingRegisterRead(_addr, reg);
  if (val < 0) {
    Serial.print("[VFD] Erro leitura addr=");
    Serial.print(_addr);
    Serial.print(" reg=");
    Serial.println(reg);
  }
  return val;
}

bool CFW500::writeHoldingReg(uint16_t reg, uint16_t value) {
  int ok = ModbusRTUClient.holdingRegisterWrite(_addr, reg, value);
  if (ok == 0) {
    Serial.print("[VFD] Erro escrita addr=");
    Serial.print(_addr);
    Serial.print(" reg=");
    Serial.print(reg);
    Serial.print(" val=");
    Serial.println(value);
    return false;
  }
  return true;
}

// ============================================================
//  Leitura individual — Telemetria via holdingRegisterRead
//
//  Usa leituras individuais em vez de requestFrom (block read)
//  porque requestFrom retorna zeros com inversores WEG.
//
//  Registradores e escalas conforme manual CFW300:
//    P0002: Velocidade saida    (÷10 → Hz)
//    P0003: Corrente motor      (÷10 → A)
//    P0005: Frequencia saida    (÷10 → Hz)
//    P0007: Tensao de saida     (direto → V, NAO dividir por 10)
//    P0009: Torque no motor     (int16_t ÷10 → %, sinalizado)
//    P0048: Alarme
//    P0049: Falha
//
//  ~7 transacoes × ~24ms cada ≈ 170ms por inversor a 9600 baud
// ============================================================

CFW500Telemetry CFW500::readTelemetryBlock() {
  CFW500Telemetry t;
  memset(&t, 0, sizeof(t));
  t.current = -1;
  t.voltage = -1;
  t.valid = false;

  int okCount = 0;

  // P0002 — Velocidade de saida (÷10 → Hz)
  long r2 = readHoldingReg(REG_SPEED);
  if (r2 >= 0) { t.speed = r2 / 10.0f; okCount++; }
  else { t.speed = -1.0f; }

  // P0003 — Corrente do motor (÷10 → A)
  long r3 = readHoldingReg(REG_CURRENT);
  if (r3 >= 0) { t.current = r3 / 10.0f; okCount++; }
  else { t.current = -1.0f; }

  // P0005 — Frequencia de saida (÷10 → Hz)
  long r5 = readHoldingReg(REG_FREQUENCY);
  if (r5 >= 0) { t.frequency = r5 / 10.0f; okCount++; }
  else { t.frequency = -1.0f; }

  // P0007 — Tensao de saida (valor DIRETO em Volts, NAO dividir por 10)
  long r7 = readHoldingReg(REG_VOLTAGE);
  if (r7 >= 0) { t.voltage = (float)r7; okCount++; }
  else { t.voltage = -1.0f; }

  // P0009 — Torque no motor (int16_t ÷10 → %, sinalizado -200 a +200%)
  long r9 = readHoldingReg(REG_TORQUE);
  if (r9 >= 0) { t.torque = (int16_t)r9 / 10.0f; okCount++; }
  else { t.torque = -1.0f; }

  // P0004 — Tensao barramento CC (direto em Volts)
  long r4 = readHoldingReg(REG_DC_BUS);
  if (r4 >= 0) { t.dcBus = (float)r4; okCount++; }
  else { t.dcBus = -1.0f; }

  // P0048 — Alarme
  long r48 = readHoldingReg(REG_ALARM);
  t.alarm = (r48 >= 0) ? (uint16_t)r48 : 0xFFFF;

  // P0049 — Falha
  long r49 = readHoldingReg(REG_FAULT);
  t.fault = (r49 >= 0) ? (uint16_t)r49 : 0xFFFF;

  // P0037 — Sobrecarga motor IxT (0-100%, inteiro direto)
  long r37 = readHoldingReg(REG_IXT);
  t.ixt = (r37 >= 0) ? (uint16_t)r37 : 0;

  // Valido se pelo menos corrente e tensao retornaram OK
  t.valid = (t.current >= 0 && t.voltage >= 0);

  if (okCount == 0) {
    Serial.print("[VFD] Telemetria FALHOU addr=");
    Serial.println(_addr);
  }

  return t;
}

// ============================================================
//  Leitura individual (mantida para diagnostico/probe)
// ============================================================

float CFW500::readCurrent() {
  long raw = readHoldingReg(REG_CURRENT);
  return (raw >= 0) ? raw / 10.0f : -1.0f;
}

float CFW500::readFrequency() {
  long raw = readHoldingReg(REG_FREQUENCY);
  return (raw >= 0) ? raw / 10.0f : -1.0f;
}

uint16_t CFW500::readFault() {
  long raw = readHoldingReg(REG_FAULT);
  return (raw >= 0) ? (uint16_t)raw : 0xFFFF;
}

uint16_t CFW500::readAlarm() {
  long raw = readHoldingReg(REG_ALARM);
  return (raw >= 0) ? (uint16_t)raw : 0xFFFF;
}

// ============================================================
//  Escrita — Setup (dados de placa)
// ============================================================

bool CFW500::writeNominalVoltage(uint16_t volts) {
  return writeHoldingReg(REG_NOM_VOLTAGE, volts);
}

bool CFW500::writeNominalCurrent(float amps) {
  uint16_t val = (uint16_t)(amps * 10.0f);
  return writeHoldingReg(REG_NOM_CURRENT, val);
}

bool CFW500::writeNominalRPM(uint16_t rpm) {
  return writeHoldingReg(REG_NOM_RPM, rpm);
}

bool CFW500::writeNominalPower(uint16_t wegCode) {
  return writeHoldingReg(REG_NOM_POWER, wegCode);
}

bool CFW500::writePowerFactor(uint16_t pf) {
  return writeHoldingReg(REG_POWER_FACTOR, pf);
}

// ============================================================
//  Configuracao — Controle remoto via serial
// ============================================================

bool CFW500::configureRemoteControl() {
  Serial.print("[VFD] Configurando controle remoto addr=");
  Serial.print(_addr);
  Serial.print(_vfdType == VFD_TYPE_CFW300 ? " (CFW300)" : " (CFW500)");
  Serial.println();

  bool ok = true;
  ok &= writeHoldingReg(REG_LOC_REM, CFG_ALWAYS_REMOTE);
  delay(50);
  ok &= writeHoldingReg(REG_REF_VEL_REM, CFG_REF_SERIAL);
  delay(50);
  ok &= writeHoldingReg(REG_GIRO_REM, CFG_GIRO_HORARIO);
  delay(50);
  ok &= writeHoldingReg(REG_GIRA_PARA_REM, CFG_GIRA_PARA_SERIAL);
  delay(50);

  Serial.print("[VFD] Controle remoto addr=");
  Serial.print(_addr);
  Serial.println(ok ? " → OK" : " → FALHA");
  return ok;
}

// ============================================================
//  Diagnostico
// ============================================================

long CFW500::probeRegister(uint16_t reg) {
  return readHoldingReg(reg);
}

// ============================================================
//  Escrita — Controle
// ============================================================

bool CFW500::setControlWord(uint16_t cmd) {
  return writeHoldingReg(REG_CTRL_WORD, cmd);
}

bool CFW500::setSpeedRef(float freqHz) {
  if (_vfdType == VFD_TYPE_CFW300) {
    if (_nominalFreq <= 0) _nominalFreq = 60.0f;
    int16_t val = (int16_t)((freqHz / _nominalFreq) * 8192.0f);
    return writeHoldingReg(REG_SPEED_13BIT, (uint16_t)val);
  } else {
    int16_t val = (int16_t)(freqHz * 10.0f);
    return writeHoldingReg(REG_SPEED_REF, (uint16_t)val);
  }
}

bool CFW500::stop() {
  return setControlWord(CTRL_DISABLE);
}

bool CFW500::enable() {
  return setControlWord(CTRL_ENABLE);
}

bool CFW500::run() {
  if (_vfdType == VFD_TYPE_CFW300) {
    return setControlWord(CTRL_RUN_FWD);
  }
  return setControlWord(CTRL_RUN);
}
