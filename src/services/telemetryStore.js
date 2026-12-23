let buffer = [];

export function pushPoint(point) {
  buffer.push({
    timestamp: new Date().toISOString(),
    elapsed_s: point.elapsed ?? 0,
    // MUT (Motor Under Test)
    mut_current_a: point.mut_current ?? 0,
    mut_voltage_v: point.mut_voltage ?? 0,
    mut_power_kw: point.mut_power ?? 0,
    mut_torque_pct: point.mut_torque ?? 0,
    // Brake Motor
    brake_current_a: point.brake_current ?? 0,
    brake_torque_pct: point.brake_torque ?? 0,
    // Safety
    mut_ixt_pct: point.mut_ixt ?? 0,
  });
}

export function getBuffer() {
  return buffer;
}

export function clearBuffer() {
  buffer = [];
}

export function exportCSV(testName = 'test') {
  if (buffer.length === 0) return;

  const headers = Object.keys(buffer[0]);
  const rows = buffer.map((row) => headers.map((h) => row[h]).join(','));
  const csv = [headers.join(','), ...rows].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${testName}_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
