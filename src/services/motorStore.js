const STORAGE_KEY = 'motors';

function getAll() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function getById(id) {
  return getAll().find((m) => m.id === id) || null;
}

function save(motor) {
  const motors = getAll();
  if (motor.id) {
    const idx = motors.findIndex((m) => m.id === motor.id);
    if (idx >= 0) {
      motors[idx] = motor;
    } else {
      motors.push(motor);
    }
  } else {
    motor.id = crypto.randomUUID();
    motors.push(motor);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(motors));
  return motor;
}

function remove(id) {
  const motors = getAll().filter((m) => m.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(motors));
}

export default { getAll, getById, save, remove };
