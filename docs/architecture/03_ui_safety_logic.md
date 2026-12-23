# Safety Interlock Logic — Multi-Test Bench Supervisor

The web UI implements the same safety interlocks validated in the previous Node-RED system. This machine handles high-power induction motors with mechanical coupling, so prevention of involuntary actuation is critical.

## 1. Hardware Safety Principle (Involuntary Start)

The WEG CFW500 inverter energizes the DC bus and IGBTs immediately upon receiving the "General Enable" command. If the web system loses connection while the enable switch is active, the motor could start abruptly.

- **UI Guard**: The recipe selector is disabled (locked) when the system is enabled or running. Motor nameplate parameters can only be sent with the inverter disabled.

## 2. Interlock Logic (AND Condition)

Motor actuation requires a two-key interlock, not a single button. The UI provides two independent controls that feed a logical check before publishing to `bench/power`:

1. **System Enable** (toggle switch): Returns `true` (enabled) or `false` (disabled). Acts as the main electrical permissive.
2. **Start / Stop** (button): Returns `true` (start) or `false` (stop). Secondary march command.
3. **Condition**: `is_running = (Enable == true) AND (Start == true)`

If the operator sets Enable to `false` or Start to `false` at any moment, the UI immediately publishes `"false"` to `bench/power`, cutting the control word (P0682=0).

## 3. Test Timer and Autonomous Phase Management

The firmware manages the test lifecycle autonomously with three phases:

```
|-- RAMP_UP (5s) --|-- STEADY (time - 10s) --|-- RAMP_DOWN (5s) --|
0                  5                          time-5               time
```

- **RAMP_UP**: Motor accelerating. PID active.
- **STEADY**: Full-speed regime. PID regulates brake load. Load segments transition here.
- **RAMP_DOWN**: Firmware commands speed ref → 0. PID disabled. Inverter decelerates per its internal ramp.
- When total time expires, firmware calls `stopTest()` (P0682=0 on both inverters).

The UI timer runs in parallel for display purposes. The firmware is authoritative.

## 4. Load Segment Transitions

For recipes with multiple load cycles (up to 3 segments), the firmware tracks the active segment and transitions automatically:

- Motor remains running throughout — only the PID setpoint changes
- `_currentSetpoint = segments[n].loadPercent × motorCurrent / 100`
- Segment index published in telemetry as `"segment": 0|1|2`

## 5. Safety Checks (every 200ms)

The firmware runs `checkSafety()` every Modbus poll cycle:

1. **Inverter fault detection**: Any non-zero fault code from P0049 on either inverter triggers `emergencyStop()`
2. **Overcurrent protection**: If `testTel.current > motorCurrent × 1.1` during RUNNING → emergency stop
3. **MQTT watchdog**: If no MQTT message received for 5 seconds during RUNNING → emergency stop
4. **Network loss**: WiFi or MQTT disconnect during RUNNING → emergency stop

## 6. Telemetry Recording

- Telemetry data is ingested and stored only when `is_running == true`
- Buffer capped at 600 points in the UI (10 minutes at 1Hz)
- CSV export available at any time (includes all MUT and Brake columns)
- Chart displays last 120 points with auto-scroll
