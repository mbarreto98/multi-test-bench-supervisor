import { useState, useEffect, useMemo } from 'react';
import { useLanguage } from '../hooks/useLanguage';

const EMPTY_MOTOR = {
  manufacturer: '',
  power_kw: '',
  voltage_v: '',
  current_a: '',
  rpm: '',
  frequency_hz: '60',
};

const MAX_POWER_KW = 3.7; // ~5cv

// CFW500 P0404 lookup: kW -> WEG power code
// Source: WEG CFW500 Programming Manual, parameter P0404
const POWER_CODE_TABLE = [
  { kw: 0.09, code: 1 },
  { kw: 0.12, code: 2 },
  { kw: 0.18, code: 3 },
  { kw: 0.25, code: 4 },
  { kw: 0.37, code: 5 },
  { kw: 0.55, code: 6 },
  { kw: 0.75, code: 7 },
  { kw: 1.1,  code: 8 },
  { kw: 1.5,  code: 9 },
  { kw: 2.2,  code: 10 },
  { kw: 3.0,  code: 11 },
  { kw: 3.7,  code: 12 },
];

function lookupPowerCode(kw) {
  if (!kw || kw <= 0) return 0;
  let best = POWER_CODE_TABLE[0];
  let bestDiff = Math.abs(kw - best.kw);
  for (const entry of POWER_CODE_TABLE) {
    const diff = Math.abs(kw - entry.kw);
    if (diff < bestDiff) {
      best = entry;
      bestDiff = diff;
    }
  }
  return best.code;
}

function buildMotorName(form) {
  const parts = ['Motor'];
  if (form.manufacturer) parts.push(form.manufacturer);
  if (form.power_kw) parts.push(`${form.power_kw}kW`);
  if (form.voltage_v) parts.push(`${form.voltage_v}V`);
  if (form.rpm) parts.push(`${form.rpm}RPM`);
  return parts.join(' ');
}

export default function MotorForm({ motor, initialData, onSave, onCancel }) {
  const [form, setForm] = useState(EMPTY_MOTOR);
  const [errors, setErrors] = useState({});
  const { t } = useLanguage();

  useEffect(() => {
    if (motor) {
      setForm({ ...EMPTY_MOTOR, ...motor });
    } else if (initialData) {
      setForm({ ...EMPTY_MOTOR, ...initialData });
    } else {
      setForm(EMPTY_MOTOR);
    }
  }, [motor, initialData]);

  const autoName = useMemo(() => buildMotorName(form), [form]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const validate = () => {
    const errs = {};
    if (!form.manufacturer.trim()) errs.manufacturer = t.motors.required;
    const pw = parseFloat(form.power_kw);
    if (!pw || pw <= 0) errs.power_kw = t.motors.mustBePositive;
    else if (pw > MAX_POWER_KW) errs.power_kw = t.motors.maxPower(MAX_POWER_KW);
    if (!parseFloat(form.voltage_v) || parseFloat(form.voltage_v) <= 0) errs.voltage_v = t.motors.mustBePositive;
    if (!parseFloat(form.current_a) || parseFloat(form.current_a) <= 0) errs.current_a = t.motors.mustBePositive;
    if (!parseFloat(form.rpm) || parseFloat(form.rpm) <= 0) errs.rpm = t.motors.mustBePositive;
    if (!parseFloat(form.frequency_hz) || parseFloat(form.frequency_hz) <= 0) errs.frequency_hz = t.motors.mustBePositive;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const powerKw = parseFloat(form.power_kw);
    onSave({
      ...(motor?.id ? { id: motor.id } : {}),
      name: autoName,
      manufacturer: form.manufacturer.trim(),
      power_kw: powerKw,
      power_code: lookupPowerCode(powerKw),
      voltage_v: parseFloat(form.voltage_v),
      current_a: parseFloat(form.current_a),
      rpm: parseFloat(form.rpm),
      frequency_hz: parseFloat(form.frequency_hz),
    });
  };

  const fields = [
    { key: 'manufacturer', label: t.motors.manufacturer, type: 'text', unit: '', placeholder: t.motors.manufacturerPlaceholder },
    { key: 'power_kw', label: t.motors.power, type: 'number', unit: 'kW', step: '0.01' },
    { key: 'voltage_v', label: t.motors.voltage, type: 'number', unit: 'V', step: '1' },
    { key: 'current_a', label: t.motors.nominalCurrent, type: 'number', unit: 'A', step: '0.01' },
    { key: 'rpm', label: t.motors.rotation, type: 'number', unit: 'RPM', step: '1' },
    { key: 'frequency_hz', label: t.motors.frequency, type: 'number', unit: 'Hz', step: '1' },
  ];

  return (
    <form onSubmit={handleSubmit} className="bg-surface-1 rounded-lg p-6 border border-border">
      <h3 className="text-lg font-semibold mb-4">
        {motor?.id ? t.motors.editMotor : t.motors.newMotor}
      </h3>

      {/* Auto-generated name preview */}
      <div className="mb-4 p-3 bg-surface-0 rounded border border-border">
        <label className="block text-xs font-medium text-tx-muted uppercase tracking-wider mb-1">
          {t.motors.nameAuto}
        </label>
        <p className="text-sm font-mono text-tx-primary">
          {autoName || t.motors.nameDefault}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {fields.map(({ key, label, type, unit, step, placeholder }) => (
          <div key={key} className={key === 'manufacturer' ? 'sm:col-span-2' : ''}>
            <label className="block text-sm font-medium text-tx-secondary mb-1">
              {label} {unit && <span className="text-tx-faint">({unit})</span>}
            </label>
            <input
              type={type}
              value={form[key]}
              onChange={handleChange(key)}
              step={step}
              min={type === 'number' ? '0' : undefined}
              placeholder={placeholder}
              className={`w-full bg-input-bg border rounded px-3 py-2 text-tx-primary
                focus:outline-none focus:border-brand-blue
                ${errors[key] ? 'border-brand-red' : 'border-input-border'}`}
            />
            {errors[key] && (
              <p className="text-brand-red text-xs mt-1">{errors[key]}</p>
            )}
          </div>
        ))}
      </div>
      <div className="flex gap-3 mt-6">
        <button
          type="submit"
          className="bg-brand-blue hover:bg-blue-600 text-white px-4 py-2 rounded font-medium
                     transition-colors"
        >
          {motor?.id ? t.motors.update : t.motors.register}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="bg-surface-2 hover:bg-surface-3 text-tx-secondary px-4 py-2 rounded
                       font-medium transition-colors"
          >
            {t.common.cancel}
          </button>
        )}
      </div>
    </form>
  );
}
