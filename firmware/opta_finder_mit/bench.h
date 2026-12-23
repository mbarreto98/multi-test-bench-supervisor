#ifndef BENCH_H
#define BENCH_H

#include <Arduino.h>
#include "cfw500.h"
#include "config.h"

// ============================================================
//  Maquina de estados da bancada
// ============================================================
enum BenchState {
  STATE_IDLE,        // Sem receita, inversores desligados
  STATE_CONFIGURED,  // Receita recebida, inversores parametrizados
  STATE_RUNNING,     // Teste em andamento
  STATE_FAULT,       // Falha detectada
};

// Fase dentro de STATE_RUNNING
enum RunPhase {
  PHASE_RAMP_UP,     // Acelerando
  PHASE_STEADY,      // Regime permanente
  PHASE_RAMP_DOWN,   // Desacelerando
};

// ============================================================
//  Segmento de carga
// ============================================================
struct LoadSegment {
  uint16_t duration_s;
  uint16_t speedRPM;      // velocidade alvo deste segmento (0 = usar targetRPM)
  float    loadPercent;    // 0-100 (ignorado quando withLoad == false)
};

// ============================================================
//  Dados da receita (recebidos via MQTT)
// ============================================================
struct Recipe {
  char testName[64];
  // Motor (dados de placa)
  float    motorVoltage;
  float    motorCurrent;
  uint16_t motorRPM;
  uint16_t motorPowerCode;  // codigo WEG P0404
  float    motorFrequency;
  // Teste
  float    targetRPM;
  bool     withLoad;        // false = sem freio, sem PID
  // Perfis de carga/velocidade
  uint8_t      segmentCount;
  LoadSegment  segments[MAX_SEGMENTS];
  uint16_t     totalTimeSeconds;  // soma das duracoes dos segmentos
};

// ============================================================
//  Controlador PID simples
// ============================================================
class PIDController {
public:
  PIDController(float kp, float ki, float kd, float outMin, float outMax);
  float compute(float setpoint, float processVar, float dt);
  void  reset();

private:
  float _kp, _ki, _kd;
  float _outMin, _outMax;
  float _integral;
  float _prevError;
};

// ============================================================
//  Callback de trip de seguranca (implementado no .ino para MQTT)
// ============================================================
typedef void (*SafetyTripCallback)(const char* reason, float current, uint16_t ixt);

// ============================================================
//  Bancada (orquestra inversores + PID + seguranca)
// ============================================================
class Bench {
public:
  Bench(CFW500& testInv, CFW500& brakeInv);

  // Comandos vindos do MQTT
  bool applyRecipe(const Recipe& recipe);
  void startTest();
  void stopTest();
  void emergencyStop();
  void resetFault();  // FAULT → IDLE (via MQTT)

  // Callback de seguranca (notifica .ino para publicar MQTT)
  void setSafetyTripCallback(SafetyTripCallback cb) { _safetyTripCb = cb; }

  // Chamado no loop() principal
  void update();

  // Getters
  BenchState        state()     const { return _state; }
  const char*       stateStr()  const;
  RunPhase          runPhase()  const { return _runPhase; }
  const char*       phaseStr()  const;
  const CFW500Telemetry& testTelemetry()  const { return _testTel; }
  const CFW500Telemetry& brakeTelemetry() const { return _brakeTel; }
  const Recipe&     recipe()    const { return _recipe; }
  bool              hasFault()  const { return _state == STATE_FAULT; }
  uint16_t          lastFault() const { return _lastFault; }
  unsigned long     testElapsedS() const;
  uint8_t           currentSegment() const { return _currentSegment; }
  uint16_t          mutIXT()         const { return _testTel.ixt; }

private:
  CFW500& _testInv;
  CFW500& _brakeInv;
  PIDController _pid;

  BenchState _state;
  Recipe     _recipe;
  bool       _hasRecipe;
  bool       _brakeAvailable;
  bool       _loadEnabled;    // withLoad AND brakeAvailable

  CFW500Telemetry _testTel;
  CFW500Telemetry _brakeTel;

  unsigned long _lastModbusPoll;
  unsigned long _lastPidRun;
  uint16_t      _lastFault;

  float _targetFreqHz;     // freq alvo Motor Teste (derivada do RPM)
  float _currentSetpoint;  // corrente alvo para o PID (A)

  // Gerenciamento autonomo de fases
  unsigned long _testStartMs;
  RunPhase      _runPhase;

  // Segmentos de carga
  uint8_t       _currentSegment;
  unsigned long _segmentStartMs;

  // Seguranca — sobrecorrente com histerese
  unsigned long _ocTimerStartMs;
  bool          _ocTimerActive;

  // Callback para notificacao MQTT de trip
  SafetyTripCallback _safetyTripCb;

  void triggerSafetyTrip(const char* reason);
  void pollTelemetry();
  void runPID();
  void checkSafety();
  void checkTestPhases();
  void checkSegmentTransition();
  void applySegmentSetpoint(uint8_t segIdx);
  void applySegmentSpeed(uint8_t segIdx);
  float computeFreqHz(uint16_t speedRPM);
  void transitionTo(BenchState newState);
  bool writeMotorSetup(CFW500& inv);
};

#endif
