#ifndef CFW500_H
#define CFW500_H

#include <Arduino.h>
#include <ArduinoModbus.h>
#include "config.h"

struct CFW500Telemetry {
  float speed;       // Hz (P0002 ÷10)
  float current;     // A  (P0003 ÷10)
  float voltage;     // V  (P0007 direto)
  float frequency;   // Hz (P0005 ÷10)
  float torque;      // %  (P0009 int16_t ÷10, sinalizado)
  float dcBus;       // V  (P0004 direto)
  uint16_t fault;
  uint16_t alarm;
  uint16_t ixt;        // P0037 — imagem termica IxT (0-100%)
  bool valid;          // leitura OK?
};

// Driver generico para inversores WEG (CFW300 e CFW500)
class CFW500 {
public:
  CFW500(uint8_t modbusAddr, uint8_t vfdType = VFD_TYPE_CFW500);

  void setNominalFreq(float freqHz) { _nominalFreq = freqHz; }

  // --- Leitura em bloco (otimizada — 2 transacoes em vez de 9) ---
  CFW500Telemetry readTelemetryBlock();

  // --- Leitura individual (mantida para diagnostico) ---
  float    readCurrent();
  float    readFrequency();
  uint16_t readFault();
  uint16_t readAlarm();

  // --- Escrita (Setup — dados de placa) ---
  bool writeNominalVoltage(uint16_t volts);
  bool writeNominalCurrent(float amps);
  bool writeNominalRPM(uint16_t rpm);
  bool writeNominalPower(uint16_t wegCode);
  bool writePowerFactor(uint16_t pf);

  // --- Escrita (Controle) ---
  bool setControlWord(uint16_t cmd);
  bool setSpeedRef(float freqHz);
  bool stop();
  bool enable();
  bool run();

  // --- Configuracao do inversor ---
  bool configureRemoteControl();

  // --- Diagnostico ---
  long probeRegister(uint16_t reg);

  uint8_t addr() const { return _addr; }
  uint8_t vfdType() const { return _vfdType; }

private:
  uint8_t _addr;
  uint8_t _vfdType;
  float   _nominalFreq;

  long readHoldingReg(uint16_t reg);
  bool writeHoldingReg(uint16_t reg, uint16_t value);
};

#endif
