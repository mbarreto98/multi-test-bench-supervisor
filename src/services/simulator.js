const STORAGE_KEY = 'simulator_enabled';
const INTERVAL_MS = 1000;

const RAMP_UP_S   = 5;
const RAMP_DOWN_S = 5;
const SEG_TRANSITION_S = 2; // smooth transition between segments

let intervalId = null;
let listener = null;
let elapsedTicks = 0;
let totalDuration = 0;
let segments = [];

function noise(amplitude) {
  return (Math.random() - 0.5) * 2 * amplitude;
}

/**
 * Given a tick and the segments array, return { loadFactor, envelope }.
 * loadFactor: 0-1 based on the current segment's load_percent.
 * envelope: 0→1 (ramp-up), 1 (steady), 1→0 (ramp-down) — only at test boundaries.
 * Between segments, loadFactor transitions linearly over SEG_TRANSITION_S.
 */
function resolveLoad(tick, segs, duration) {
  // Global envelope: ramp-up at start, ramp-down at end
  let env = 1;
  if (tick <= 0) return { loadFactor: 0, env: 0 };
  if (tick < RAMP_UP_S) env = tick / RAMP_UP_S;
  const decelStart = duration - RAMP_DOWN_S;
  if (tick >= duration) return { loadFactor: 0, env: 0 };
  if (tick > decelStart) env = (duration - tick) / RAMP_DOWN_S;

  // Find active segment
  let cumulative = 0;
  let segIdx = 0;
  for (let i = 0; i < segs.length; i++) {
    if (tick <= cumulative + segs[i].duration_s) {
      segIdx = i;
      break;
    }
    cumulative += segs[i].duration_s;
    if (i === segs.length - 1) segIdx = i;
  }

  const segLoad = segs[segIdx].load_percent / 100;

  // Smooth transition from previous segment
  let loadFactor = segLoad;
  if (segIdx > 0) {
    const tickInSeg = tick - cumulative;
    if (tickInSeg < SEG_TRANSITION_S) {
      const prevLoad = segs[segIdx - 1].load_percent / 100;
      const t = tickInSeg / SEG_TRANSITION_S;
      loadFactor = prevLoad + (segLoad - prevLoad) * t;
    }
  }

  return { loadFactor, env };
}

function generatePoint(recipe, tick, segs, duration) {
  const motor = recipe.motor;
  const { loadFactor, env } = resolveLoad(tick, segs, duration);
  const factor = loadFactor * env;

  // --- Motor Under Test (MUT) ---
  const nominalCurrent = motor.current_a * loadFactor;
  const mut_current = nominalCurrent * env + noise(nominalCurrent * 0.03);
  const mut_voltage = env > 0
    ? motor.voltage_v + noise(motor.voltage_v * 0.01)
    : noise(0.5);
  const nominalPower = motor.power_kw * loadFactor;
  const mut_power = nominalPower * env + noise(nominalPower * 0.02);
  const mut_torque = (loadFactor * 100) * env + noise(2);

  // --- Brake Motor ---
  const brakeCurrent = motor.current_a * 0.85 * factor;
  const brake_current = brakeCurrent + noise(brakeCurrent * 0.04);
  const brake_torque = (loadFactor * 100) * 0.92 * env + noise(2.5);

  return {
    mut_current: Math.max(0, parseFloat(mut_current.toFixed(3))),
    mut_voltage: Math.max(0, parseFloat(mut_voltage.toFixed(1))),
    mut_power: Math.max(0, parseFloat(mut_power.toFixed(4))),
    mut_torque: Math.max(0, parseFloat(mut_torque.toFixed(1))),
    brake_current: Math.max(0, parseFloat(brake_current.toFixed(3))),
    brake_torque: Math.max(0, parseFloat(brake_torque.toFixed(1))),
  };
}

function start(recipe, onData) {
  stop();
  if (!recipe?.motor) return;
  elapsedTicks = 0;

  // Normalize to segments array
  if (recipe.segments?.length) {
    segments = recipe.segments;
  } else {
    segments = [{ duration_s: recipe.time_seconds || 60, load_percent: recipe.load_percent ?? 50 }];
  }
  totalDuration = segments.reduce((sum, s) => sum + s.duration_s, 0);
  listener = onData;

  intervalId = setInterval(() => {
    elapsedTicks++;
    const point = generatePoint(recipe, elapsedTicks, segments, totalDuration);
    listener?.(point);
  }, INTERVAL_MS);
}

function stop() {
  clearInterval(intervalId);
  intervalId = null;
  listener = null;
  elapsedTicks = 0;
  totalDuration = 0;
  segments = [];
}

function isEnabled() {
  return localStorage.getItem(STORAGE_KEY) === 'true';
}

function setEnabled(val) {
  localStorage.setItem(STORAGE_KEY, val ? 'true' : 'false');
}

function isActive() {
  return intervalId !== null;
}

export default { start, stop, isEnabled, setEnabled, isActive };
