// ============================================================
//  Multi-Test Bench Supervisor — Bench Orchestrator
//
//  This module is the core of the test bench. It orchestrates:
//  - State machine (IDLE → CONFIGURED → RUNNING → FAULT)
//  - PID closed-loop load control (brake motor frequency)
//  - Autonomous test phase management (ramp-up → steady → ramp-down)
//  - Multi-segment load profiles (continuous or cycled)
//  - Safety monitoring (faults, overcurrent)
// ============================================================

#include "bench.h"

// ============================================================
//  PID Controller — Discrete-Time Implementation
//
//  PURPOSE:
//  The PID controller regulates the BRAKE motor frequency to
//  achieve a target current draw on the MOTOR UNDER TEST (MUT).
//
//  HOW IT WORKS:
//  - Setpoint (SP): desired MUT current in Amps, derived from
//    the recipe's load_percent × motor nominal current.
//  - Process Variable (PV): actual MUT current read from P0003.
//  - Output: brake motor frequency in Hz (0–60), written to P0681.
//
//  When the brake motor spins faster, it applies more mechanical
//  load to the MUT, which draws more current. The PID adjusts
//  the brake frequency until the MUT current matches the setpoint.
//
//  TUNING PARAMETERS (defined in config.h):
//  - KP (2.0): Proportional gain. Higher = faster response but
//    can overshoot. Reacts to the CURRENT error.
//  - KI (0.5): Integral gain. Eliminates steady-state error by
//    accumulating past errors. Too high = oscillation.
//  - KD (0.1): Derivative gain. Dampens rapid changes by reacting
//    to the RATE OF CHANGE of error. Too high = noise sensitivity.
//
//  ANTI-WINDUP:
//  The integral term is clamped to prevent accumulation when the
//  output is saturated (brake at 0 Hz or 60 Hz). Without this,
//  the integral would "wind up" during saturation and cause large
//  overshoot when the system returns to the controllable range.
//
//  EXECUTION RATE:
//  Runs every PID_SAMPLE_MS (200ms = 5 Hz). This is fast enough
//  for thermal/mechanical systems but slow enough to let Modbus
//  registers update between cycles.
//
//  DISABLED DURING RAMP-DOWN:
//  When decelerating, the PID is disabled — the brake motor is
//  commanded to 0 Hz directly, letting the inverter's internal
//  deceleration ramp handle the stop.
// ============================================================

PIDController::PIDController(float kp, float ki, float kd, float outMin, float outMax)
  : _kp(kp), _ki(ki), _kd(kd), _outMin(outMin), _outMax(outMax),
    _integral(0), _prevError(0) {}

float PIDController::compute(float setpoint, float processVar, float dt) {
  // Error = how far the MUT current is from the target
  float error = setpoint - processVar;

  // --- Integral term: accumulates error over time ---
  // This eliminates steady-state offset (e.g., brake friction
  // that prevents reaching exact target current).
  _integral += error * dt;

  // Anti-windup: clamp integral to prevent runaway accumulation
  // Max integral = output range / Ki, so the integral alone
  // cannot exceed the output limits.
  float maxI = (_outMax - _outMin) / (_ki > 0 ? _ki : 1.0f);
  _integral = constrain(_integral, -maxI, maxI);

  // --- Derivative term: reacts to rate of change ---
  // Dampens oscillation. If error is decreasing fast, the
  // derivative term reduces the output to prevent overshoot.
  float derivative = (dt > 0) ? (error - _prevError) / dt : 0;
  _prevError = error;

  // --- PID output: sum of three terms ---
  // P: immediate proportional response to error
  // I: accumulated correction for persistent offset
  // D: dampening based on error trajectory
  float output = _kp * error + _ki * _integral + _kd * derivative;

  // Clamp output to valid brake frequency range (0–60 Hz)
  return constrain(output, _outMin, _outMax);
}

void PIDController::reset() {
  _integral = 0;
  _prevError = 0;
}

// ============================================================
//  Bench Constructor
// ============================================================

Bench::Bench(CFW500& testInv, CFW500& brakeInv)
  : _testInv(testInv), _brakeInv(brakeInv),
    _pid(PID_KP, PID_KI, PID_KD, PID_OUTPUT_MIN, PID_OUTPUT_MAX),
    _state(STATE_IDLE), _hasRecipe(false), _brakeAvailable(true), _loadEnabled(true),
    _lastModbusPoll(0), _lastPidRun(0), _lastFault(0),
    _targetFreqHz(0), _currentSetpoint(0),
    _testStartMs(0), _runPhase(PHASE_RAMP_UP),
    _currentSegment(0), _segmentStartMs(0),
    _ocTimerStartMs(0), _ocTimerActive(false),
    _safetyTripCb(nullptr)
{
  memset(&_recipe, 0, sizeof(_recipe));
  memset(&_testTel, 0, sizeof(_testTel));
  memset(&_brakeTel, 0, sizeof(_brakeTel));
}

// ============================================================
//  applyRecipe — Configure inverters from recipe data
//
//  Called when the UI sends a recipe via MQTT (bench/recipe).
//  Writes motor nameplate data to both inverters, computes the
//  target frequency and initial PID setpoint, then transitions
//  to CONFIGURED state.
//
//  BLOCKED if a test is already RUNNING.
// ============================================================

bool Bench::applyRecipe(const Recipe& recipe) {
  if (_state == STATE_RUNNING) {
    Serial.println("[Bench] BLOCKED: cannot apply recipe during test");
    return false;
  }

  _recipe = recipe;
  _hasRecipe = true;

  // Informar frequencia nominal aos drivers (CFW300 precisa para escala 13-bit)
  float nomFreq = _recipe.motorFrequency > 0 ? _recipe.motorFrequency : 60.0f;
  _testInv.setNominalFreq(nomFreq);
  _brakeInv.setNominalFreq(nomFreq);

  // Velocidade inicial: primeiro segmento (ou targetRPM como fallback)
  uint16_t firstSpeed = _recipe.segments[0].speedRPM;
  if (firstSpeed == 0) firstSpeed = (uint16_t)_recipe.targetRPM;
  _targetFreqHz = computeFreqHz(firstSpeed);

  // Write motor nameplate parameters to test inverter (required)
  bool ok1 = writeMotorSetup(_testInv);
  if (!ok1) {
    Serial.println("[Bench] ERROR writing setup to TEST inverter");
    return false;
  }

  // Brake setup: only if recipe requests load
  if (_recipe.withLoad) {
    bool ok2 = writeMotorSetup(_brakeInv);
    _brakeAvailable = ok2;
    _loadEnabled = ok2;
    if (!ok2) {
      Serial.println("[Bench] WARN: brake inverter unreachable — running without load control");
    }
    applySegmentSetpoint(0);
  } else {
    _brakeAvailable = false;
    _loadEnabled = false;
    _currentSetpoint = 0;
    Serial.println("[Bench] INFO: withLoad=false — brake motor disabled");
  }

  transitionTo(STATE_CONFIGURED);
  Serial.print("[Bench] Recipe applied: ");
  Serial.print(_recipe.testName);
  Serial.print(" | targetFreq=");
  Serial.print(_targetFreqHz);
  Serial.print("Hz | withLoad=");
  Serial.print(_loadEnabled ? "YES" : "NO");
  Serial.print(" | segments=");
  Serial.print(_recipe.segmentCount);
  Serial.print(" | totalTime=");
  Serial.print(_recipe.totalTimeSeconds);
  Serial.println("s");
  return true;
}

// ============================================================
//  startTest — Begin test execution
//
//  Sends RUN command to both inverters, starts the phase timer,
//  and initializes segment tracking. The MUT runs at the target
//  frequency; the brake starts at 0 Hz and the PID will ramp it.
// ============================================================

void Bench::startTest() {
  if (_state != STATE_CONFIGURED) {
    Serial.println("[Bench] Cannot start: state != CONFIGURED");
    return;
  }

  _pid.reset();
  _ocTimerActive = false;
  _ocTimerStartMs = 0;
  _testStartMs = millis();
  _segmentStartMs = _testStartMs;
  _currentSegment = 0;
  _runPhase = PHASE_RAMP_UP;

  // Velocidade do primeiro segmento
  applySegmentSpeed(0);
  if (_loadEnabled) applySegmentSetpoint(0);

  // Set MUT speed reference
  _testInv.setSpeedRef(_targetFreqHz);
  _testInv.run();

  // Brake starts at 0 Hz — PID will increase it to reach load setpoint
  if (_loadEnabled) {
    delay(50);
    _brakeInv.setSpeedRef(0);
    _brakeInv.run();
  }

  transitionTo(STATE_RUNNING);
  Serial.print("[Bench] TEST STARTED | totalTime=");
  Serial.print(_recipe.totalTimeSeconds);
  Serial.print("s | segments=");
  Serial.print(_recipe.segmentCount);
  Serial.print(" | seg[0] speed=");
  Serial.print(_recipe.segments[0].speedRPM);
  Serial.print("RPM load=");
  Serial.print(_recipe.segments[0].loadPercent);
  Serial.print("% | withLoad=");
  Serial.println(_loadEnabled ? "YES" : "NO");
}

// ============================================================
//  stopTest — Normal test stop (time expired or manual)
// ============================================================

void Bench::stopTest() {
  _testInv.stop();
  if (_loadEnabled && _brakeAvailable) _brakeInv.stop();
  _pid.reset();

  if (_hasRecipe) {
    transitionTo(STATE_CONFIGURED);
  } else {
    transitionTo(STATE_IDLE);
  }
  Serial.println("[Bench] TEST STOPPED");
}

// ============================================================
//  emergencyStop — Immediate shutdown (fault or safety trip)
// ============================================================

void Bench::emergencyStop() {
  _testInv.stop();
  if (_loadEnabled && _brakeAvailable) _brakeInv.stop();
  _pid.reset();
  transitionTo(STATE_FAULT);
  Serial.println("[Bench] *** EMERGENCY STOP ***");
}

// ============================================================
//  triggerSafetyTrip — Desarme coordenado com notificacao
//
//  1. Escreve P0682=0 em ambos inversores (redundante com stop())
//  2. Reseta timer de overcurrent
//  3. Chama emergencyStop() (transiciona para FAULT)
//  4. Invoca callback para o .ino publicar bench/safety + bench/power
// ============================================================

void Bench::triggerSafetyTrip(const char* reason) {
  Serial.print("[Safety] TRIP: ");
  Serial.println(reason);

  // Escrita direta P0682=0 em ambos (belt-and-suspenders)
  _testInv.setControlWord(CTRL_DISABLE);
  delay(15);  // Turnaround RS-485 half-duplex entre nodes
  if (_loadEnabled && _brakeAvailable) {
    _brakeInv.setControlWord(CTRL_DISABLE);
    delay(15);
  }

  // Resetar timer de overcurrent
  _ocTimerActive = false;
  _ocTimerStartMs = 0;

  // Parada padrao (stop ambos, reset PID, → STATE_FAULT)
  emergencyStop();

  // Notificar .ino para publicar MQTT
  if (_safetyTripCb) {
    _safetyTripCb(reason, _testTel.current, _testTel.ixt);
  }
}

void Bench::resetFault() {
  if (_state != STATE_FAULT) return;
  _testInv.stop();
  if (_loadEnabled && _brakeAvailable) _brakeInv.stop();
  _pid.reset();
  _lastFault = 0;
  _ocTimerActive = false;
  _ocTimerStartMs = 0;
  transitionTo(STATE_IDLE);
  _hasRecipe = false;
  Serial.println("[Bench] FAULT RESET → IDLE");
}

// ============================================================
//  update — Main loop entry point (called every loop() cycle)
//
//  Responsibilities:
//  1. Poll Modbus telemetry from both inverters (every 200ms)
//  2. Run safety checks (every 200ms)
//  3. Manage test phases: RAMP_UP → STEADY → RAMP_DOWN (autonomous)
//  4. Check for segment transitions during STEADY phase
//  5. Run PID controller (every 200ms, except during RAMP_DOWN)
// ============================================================

void Bench::update() {
  unsigned long now = millis();

  // --- Modbus polling + safety (every 200ms, skip when IDLE) ---
  if (_state != STATE_IDLE && (now - _lastModbusPoll >= MODBUS_POLL_MS)) {
    _lastModbusPoll = now;
    pollTelemetry();
    checkSafety();
  }

  // --- Autonomous phase and segment management ---
  if (_state == STATE_RUNNING) {
    checkTestPhases();
    if (_runPhase == PHASE_STEADY) {
      checkSegmentTransition();
    }
  }

  // --- PID execution (every 200ms, disabled during RAMP_DOWN) ---
  // During RAMP_DOWN the brake is commanded to 0 Hz directly;
  // the PID would fight this command, so we disable it.
  if (_state == STATE_RUNNING && _loadEnabled && _runPhase != PHASE_RAMP_DOWN
      && (now - _lastPidRun >= PID_SAMPLE_MS)) {
    _lastPidRun = now;
    runPID();
  }
}

// ============================================================
//  applySegmentSetpoint — Update PID target for a given segment
//
//  The PID setpoint is the desired MUT current in Amps:
//    setpoint = (segment.loadPercent / 100) × motor nominal current
//
//  Example: 50% load on a 10A motor → setpoint = 5.0A
//  The PID will adjust brake frequency until MUT draws ~5A.
// ============================================================

void Bench::applySegmentSetpoint(uint8_t segIdx) {
  if (segIdx >= _recipe.segmentCount) return;
  _currentSetpoint = (_recipe.segments[segIdx].loadPercent / 100.0f) * _recipe.motorCurrent;
  Serial.print("[Bench] Setpoint seg[");
  Serial.print(segIdx);
  Serial.print("] = ");
  Serial.print(_currentSetpoint);
  Serial.print("A (");
  Serial.print(_recipe.segments[segIdx].loadPercent);
  Serial.println("%)");
}

// ============================================================
//  checkSegmentTransition — Advance to next load segment
//
//  Called during PHASE_STEADY. When the current segment's duration
//  expires, advances to the next segment and updates the PID
//  setpoint. The motor keeps running — only the load changes.
//
//  Timeline for a 3-segment recipe (20s + 20s + 20s):
//    t=0:  seg[0] starts (e.g., 0% load)
//    t=20: seg[1] starts (e.g., 50% load) → PID setpoint changes
//    t=40: seg[2] starts (e.g., 100% load) → PID setpoint changes
//    t=55: RAMP_DOWN begins (5s before total end)
//    t=60: stopTest()
// ============================================================

void Bench::checkSegmentTransition() {
  if (_currentSegment >= _recipe.segmentCount - 1) return;

  unsigned long segElapsedMs = millis() - _segmentStartMs;
  unsigned long segDurationMs = (unsigned long)_recipe.segments[_currentSegment].duration_s * 1000UL;

  if (segElapsedMs >= segDurationMs) {
    _currentSegment++;
    _segmentStartMs = millis();

    // Atualizar velocidade do MUT para o novo segmento
    applySegmentSpeed(_currentSegment);
    _testInv.setSpeedRef(_targetFreqHz);

    // Atualizar setpoint de carga (se com carga)
    if (_loadEnabled) {
      applySegmentSetpoint(_currentSegment);
    }

    Serial.print("[Bench] Segment transition → seg[");
    Serial.print(_currentSegment);
    Serial.print("] speed=");
    Serial.print(_recipe.segments[_currentSegment].speedRPM);
    Serial.print("RPM freq=");
    Serial.print(_targetFreqHz);
    Serial.print("Hz load=");
    Serial.print(_recipe.segments[_currentSegment].loadPercent);
    Serial.print("% dur=");
    Serial.print(_recipe.segments[_currentSegment].duration_s);
    Serial.println("s");
  }
}

// ============================================================
//  checkTestPhases — Autonomous phase management
//
//  Manages the three phases within STATE_RUNNING:
//
//  1. RAMP_UP (first RAMP_UP_S seconds):
//     Motor is accelerating from 0 to target frequency.
//     The CFW500 handles the electrical ramp internally.
//     PID is active but output is naturally low (motor not yet
//     at speed, so current is below setpoint).
//
//  2. STEADY (from RAMP_UP_S to totalTime - RAMP_DOWN_S):
//     Motor at full speed. PID actively regulates brake load.
//     Segment transitions happen here.
//
//  3. RAMP_DOWN (last RAMP_DOWN_S seconds):
//     Speed reference set to 0 for both motors. PID disabled.
//     The inverter's internal deceleration ramp handles the stop.
//     Telemetry continues recording the deceleration transient.
// ============================================================

void Bench::checkTestPhases() {
  unsigned long elapsedS = (millis() - _testStartMs) / 1000;

  // Guard: if totalTime <= ramp times, skip directly to RAMP_DOWN
  unsigned long decelStart = (_recipe.totalTimeSeconds > RAMP_DOWN_S)
                             ? (_recipe.totalTimeSeconds - RAMP_DOWN_S)
                             : 0;

  switch (_runPhase) {
    case PHASE_RAMP_UP:
      if (elapsedS >= RAMP_UP_S && decelStart > RAMP_UP_S) {
        _runPhase = PHASE_STEADY;
        Serial.println("[Bench] Phase: STEADY");
      } else if (elapsedS >= decelStart) {
        // Short test: skip STEADY, go directly to RAMP_DOWN
        _runPhase = PHASE_RAMP_DOWN;
        _testInv.setSpeedRef(0);
        if (_loadEnabled && _brakeAvailable) _brakeInv.setSpeedRef(0);
        Serial.print("[Bench] Phase: RAMP_DOWN (short test, t=");
        Serial.print(elapsedS);
        Serial.println("s)");
      }
      break;

    case PHASE_STEADY:
      if (elapsedS >= decelStart) {
        _runPhase = PHASE_RAMP_DOWN;
        _testInv.setSpeedRef(0);
        if (_loadEnabled && _brakeAvailable) _brakeInv.setSpeedRef(0);
        Serial.print("[Bench] Phase: RAMP_DOWN (t=");
        Serial.print(elapsedS);
        Serial.println("s)");
      }
      break;

    case PHASE_RAMP_DOWN:
      if (elapsedS >= _recipe.totalTimeSeconds) {
        Serial.println("[Bench] Total time reached — stopping motors");
        stopTest();
      }
      break;
  }
}

// ============================================================
//  pollTelemetry — Read all registers from both inverters
// ============================================================

void Bench::pollTelemetry() {
  // Leitura em bloco: 2 transacoes por inversor (era 9)
  // Total ~130ms em vez de ~360ms a 9600 baud
  _testTel = _testInv.readTelemetryBlock();
  if (_loadEnabled && _brakeAvailable) {
    delay(10);  // Gap entre inversores para estabilidade do bus
    _brakeTel = _brakeInv.readTelemetryBlock();
  }
}

// ============================================================
//  runPID — Execute one PID control cycle
//
//  Reads the MUT's actual current (process variable) and computes
//  the optimal brake motor frequency to match the setpoint.
//
//  Control loop diagram:
//
//    Setpoint (A)  ──┐
//                    ├──► PID ──► Brake Freq (Hz) ──► Brake Motor
//    MUT Current (A) ┘                                    │
//         ▲                                               │
//         └──────── Mechanical load on MUT shaft ◄────────┘
//
//  The PID output (brake frequency) is written to the brake
//  inverter's P0681 register via Modbus.
// ============================================================

void Bench::runPID() {
  if (!_loadEnabled || !_brakeAvailable || !_testTel.valid) return;

  float pv = _testTel.current;
  float dt = PID_SAMPLE_MS / 1000.0f;

  float brakeFreq = _pid.compute(_currentSetpoint, pv, dt);
  _brakeInv.setSpeedRef(brakeFreq);
}

// ============================================================
//  checkSafety — Monitoramento hibrido de seguranca (cada 200ms)
//
//  Quatro verificacoes independentes:
//  1. Fault de inversor (P0049) em MUT ou Freio → trip instantaneo
//  2. Sobrecarga termica IxT (P0037) >= 85% → trip instantaneo
//  3. Sobrecorrente com histerese no MUT:
//     - Blanking: ignorada nos primeiros 3s apos partida
//     - Trigger: corrente >= 140% nominal → inicia timer
//     - Trip: se persistir por 2500ms
//     - Reset: timer reseta apenas quando corrente < 125% (histerese)
//  4. Watchdog MQTT/WiFi (verificado no .ino, nao aqui)
// ============================================================

void Bench::checkSafety() {
  // --- 1. Fault do inversor MUT (instantaneo) ---
  if (_testTel.fault != 0 && _testTel.fault != 0xFFFF) {
    Serial.print("[Safety] MUT FAULT: F");
    Serial.println(_testTel.fault);
    _lastFault = _testTel.fault;
    triggerSafetyTrip("MUT_INVERTER_FAULT");
    return;
  }

  // --- 2. Fault do inversor Freio (instantaneo) ---
  if (_loadEnabled && _brakeAvailable && _brakeTel.fault != 0 && _brakeTel.fault != 0xFFFF) {
    Serial.print("[Safety] BRAKE FAULT: F");
    Serial.println(_brakeTel.fault);
    _lastFault = _brakeTel.fault;
    triggerSafetyTrip("BRAKE_INVERTER_FAULT");
    return;
  }

  // Verificacoes restantes so se aplica durante RUNNING com telemetria valida
  if (_state != STATE_RUNNING || !_testTel.valid) return;

  // --- 3. Sobrecarga termica IxT (instantaneo) ---
  if (_testTel.ixt >= IXT_TRIP_THRESHOLD) {
    Serial.print("[Safety] IXT THERMAL OVERLOAD: ");
    Serial.print(_testTel.ixt);
    Serial.println("%");
    _lastFault = 9998;  // Codigo interno para trip termico
    triggerSafetyTrip("IXT_THERMAL_OVERLOAD");
    return;
  }

  // --- 4. Sobrecorrente com histerese ---
  unsigned long now = millis();
  unsigned long elapsed = now - _testStartMs;

  // Blanking: ignorar durante inrush de partida
  if (elapsed < OC_BLANKING_MS) return;

  float nominalCurrent = _recipe.motorCurrent;
  float triggerLevel = nominalCurrent * OC_TRIGGER_FACTOR;  // 140%
  float resetLevel   = nominalCurrent * OC_RESET_FACTOR;    // 125%

  if (_testTel.current >= triggerLevel) {
    // Corrente acima do trigger
    if (!_ocTimerActive) {
      // Iniciar timer de persistencia
      _ocTimerActive = true;
      _ocTimerStartMs = now;
      Serial.print("[Safety] OC timer started: ");
      Serial.print(_testTel.current);
      Serial.print("A >= ");
      Serial.print(triggerLevel);
      Serial.println("A (140%)");
    } else {
      // Timer ja rodando — verificar se atingiu persistencia
      if (now - _ocTimerStartMs >= OC_PERSIST_MS) {
        Serial.print("[Safety] OVERCURRENT TRIP: ");
        Serial.print(_testTel.current);
        Serial.print("A sustained for ");
        Serial.print(OC_PERSIST_MS);
        Serial.println("ms");
        _lastFault = 9999;  // Codigo interno de overcurrent
        triggerSafetyTrip("OVERCURRENT");
        return;
      }
    }
  } else if (_testTel.current < resetLevel) {
    // Corrente abaixo do reset de histerese — resetar timer
    if (_ocTimerActive) {
      Serial.print("[Safety] OC timer reset: ");
      Serial.print(_testTel.current);
      Serial.print("A < ");
      Serial.print(resetLevel);
      Serial.println("A (125%)");
      _ocTimerActive = false;
      _ocTimerStartMs = 0;
    }
  }
  // Dead-band entre resetLevel e triggerLevel: timer continua como esta
}

// ============================================================
//  writeMotorSetup — Write nameplate data to an inverter
// ============================================================

bool Bench::writeMotorSetup(CFW500& inv) {
  bool ok = true;
  ok &= inv.writeNominalVoltage((uint16_t)_recipe.motorVoltage);
  delay(20);
  ok &= inv.writeNominalCurrent(_recipe.motorCurrent);
  delay(20);
  ok &= inv.writeNominalRPM(_recipe.motorRPM);
  delay(20);
  if (_recipe.motorPowerCode > 0) {
    ok &= inv.writeNominalPower(_recipe.motorPowerCode);
    delay(20);
  }
  return ok;
}

// ============================================================
//  computeFreqHz — Convert RPM to Hz using motor nameplate
// ============================================================

float Bench::computeFreqHz(uint16_t speedRPM) {
  if (_recipe.motorRPM > 0 && _recipe.motorFrequency > 0) {
    return (float)speedRPM * _recipe.motorFrequency / _recipe.motorRPM;
  }
  return _recipe.motorFrequency > 0 ? _recipe.motorFrequency : 60.0f;
}

// ============================================================
//  applySegmentSpeed — Update MUT target frequency for segment
// ============================================================

void Bench::applySegmentSpeed(uint8_t segIdx) {
  if (segIdx >= _recipe.segmentCount) return;
  uint16_t rpm = _recipe.segments[segIdx].speedRPM;
  if (rpm == 0) rpm = (uint16_t)_recipe.targetRPM;
  _targetFreqHz = computeFreqHz(rpm);
}

// ============================================================
//  State helpers
// ============================================================

void Bench::transitionTo(BenchState newState) {
  Serial.print("[Bench] State: ");
  Serial.print(stateStr());
  Serial.print(" -> ");
  _state = newState;
  Serial.println(stateStr());
}

const char* Bench::stateStr() const {
  switch (_state) {
    case STATE_IDLE:       return "IDLE";
    case STATE_CONFIGURED: return "CONFIGURED";
    case STATE_RUNNING:    return "RUNNING";
    case STATE_FAULT:      return "FAULT";
    default:               return "UNKNOWN";
  }
}

const char* Bench::phaseStr() const {
  if (_state != STATE_RUNNING) return "NONE";
  switch (_runPhase) {
    case PHASE_RAMP_UP:   return "RAMP_UP";
    case PHASE_STEADY:    return "STEADY";
    case PHASE_RAMP_DOWN: return "RAMP_DOWN";
    default:              return "UNKNOWN";
  }
}

unsigned long Bench::testElapsedS() const {
  if (_state != STATE_RUNNING) return 0;
  return (millis() - _testStartMs) / 1000;
}
