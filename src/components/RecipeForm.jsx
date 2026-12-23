import { useState, useEffect } from 'react';
import motorStore from '../services/motorStore';
import { useLanguage } from '../hooks/useLanguage';

const EMPTY_SEGMENT = { duration_s: '60', speed_rpm: '', load_percent: '50' };

const EMPTY_RECIPE = {
  name: '',
  motor_id: '',
  target_rpm: '',
  with_load: true,
  mode: 'continuous',
  time_seconds: '60',
  load_percent: '50',
  segments: [{ ...EMPTY_SEGMENT }],
};

export default function RecipeForm({ recipe, onSave, onCancel }) {
  const [motors, setMotors] = useState([]);
  const [form, setForm] = useState(EMPTY_RECIPE);
  const [errors, setErrors] = useState({});
  const { t } = useLanguage();

  useEffect(() => {
    setMotors(motorStore.getAll());
  }, []);

  useEffect(() => {
    if (recipe) {
      setForm({
        name: recipe.name || '',
        motor_id: recipe.motor_id || '',
        target_rpm: recipe.target_rpm ? String(recipe.target_rpm) : '',
        with_load: recipe.with_load !== false,
        mode: recipe.mode || 'continuous',
        time_seconds: String(recipe.time_seconds || 60),
        load_percent: String(recipe.load_percent ?? 50),
        segments: recipe.segments?.length
          ? recipe.segments.map((s) => ({
              duration_s: String(s.duration_s),
              speed_rpm: s.speed_rpm ? String(s.speed_rpm) : '',
              load_percent: String(s.load_percent ?? 50),
            }))
          : [{ ...EMPTY_SEGMENT }],
      });
    } else {
      setForm(EMPTY_RECIPE);
    }
  }, [recipe]);

  const selectedMotor = motors.find((m) => m.id === form.motor_id);
  const isCycled = form.mode === 'cycled';

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const handleSegmentChange = (idx, field) => (e) => {
    setForm((prev) => {
      const segs = [...prev.segments];
      segs[idx] = { ...segs[idx], [field]: e.target.value };
      return { ...prev, segments: segs };
    });
    setErrors((prev) => ({ ...prev, [`seg_${idx}_${field}`]: null }));
  };

  const addSegment = () => {
    if (form.segments.length >= 3) return;
    setForm((prev) => ({
      ...prev,
      segments: [...prev.segments, { ...EMPTY_SEGMENT }],
    }));
  };

  const removeSegment = (idx) => {
    if (form.segments.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      segments: prev.segments.filter((_, i) => i !== idx),
    }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = t.recipes.required;
    if (!form.motor_id) errs.motor_id = t.recipes.selectAMotor;

    if (isCycled) {
      form.segments.forEach((seg, i) => {
        const d = parseInt(seg.duration_s);
        if (!d || d < 15) errs[`seg_${i}_duration_s`] = t.recipes.minDuration;
        if (d > 86400) errs[`seg_${i}_duration_s`] = t.recipes.maxDuration;
        if (form.with_load) {
          const lp = parseFloat(seg.load_percent);
          if (isNaN(lp) || lp < 0 || lp > 100) errs[`seg_${i}_load_percent`] = t.recipes.loadRange;
        }
      });
    } else {
      const ti = parseInt(form.time_seconds);
      if (!ti || ti < 15) errs.time_seconds = t.recipes.minDuration;
      if (ti > 86400) errs.time_seconds = t.recipes.maxDuration;
      if (form.with_load) {
        const lp = parseFloat(form.load_percent);
        if (isNaN(lp) || lp < 0 || lp > 100) errs.load_percent = t.recipes.loadRange;
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const base = {
      ...(recipe?.id ? { id: recipe.id } : {}),
      name: form.name.trim(),
      motor_id: form.motor_id,
      with_load: form.with_load,
      mode: form.mode,
    };

    if (isCycled) {
      const segments = form.segments.map((s) => ({
        duration_s: parseInt(s.duration_s) || 60,
        speed_rpm: parseInt(s.speed_rpm) || selectedMotor?.rpm || 0,
        load_percent: form.with_load
          ? Math.min(100, Math.max(0, parseFloat(s.load_percent) || 0))
          : 0,
      }));
      onSave({
        ...base,
        target_rpm: segments[0].speed_rpm,
        segments,
        time_seconds: segments.reduce((sum, s) => sum + s.duration_s, 0),
      });
    } else {
      const speed = parseInt(form.target_rpm) || selectedMotor?.rpm || 0;
      onSave({
        ...base,
        target_rpm: speed,
        time_seconds: parseInt(form.time_seconds) || 60,
        load_percent: form.with_load
          ? Math.min(100, Math.max(0, parseFloat(form.load_percent) || 0))
          : 0,
      });
    }
  };

  const totalCycledTime = isCycled
    ? form.segments.reduce((sum, s) => sum + (parseInt(s.duration_s) || 0), 0)
    : 0;

  return (
    <form onSubmit={handleSubmit} className="bg-surface-1 rounded-lg p-6 border border-border">
      <h3 className="text-lg font-semibold mb-4">
        {recipe?.id ? t.recipes.editRecipe : t.recipes.newRecipe}
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Name */}
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-tx-secondary mb-1">{t.recipes.recipeName}</label>
          <input
            type="text"
            value={form.name}
            onChange={handleChange('name')}
            placeholder={t.recipes.recipeNamePlaceholder}
            className={`w-full bg-input-bg border rounded px-3 py-2 text-tx-primary
                       focus:outline-none focus:border-brand-blue
                       ${errors.name ? 'border-brand-red' : 'border-input-border'}`}
          />
          {errors.name && <p className="text-brand-red text-xs mt-1">{errors.name}</p>}
        </div>

        {/* Motor */}
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-tx-secondary mb-1">{t.recipes.motor}</label>
          <select
            value={form.motor_id}
            onChange={handleChange('motor_id')}
            className={`w-full bg-input-bg border rounded px-3 py-2 text-tx-primary
                       focus:outline-none focus:border-brand-blue
                       ${errors.motor_id ? 'border-brand-red' : 'border-input-border'}`}
          >
            <option value="">{t.recipes.selectMotor}</option>
            {motors.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.power_kw} kW / {m.voltage_v} V / {m.current_a} A)
              </option>
            ))}
          </select>
          {motors.length === 0 && (
            <p className="text-xs text-brand-yellow mt-1">{t.recipes.noMotorsWarning}</p>
          )}
          {errors.motor_id && <p className="text-brand-red text-xs mt-1">{errors.motor_id}</p>}
        </div>

        {/* With Load Toggle */}
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-tx-secondary mb-2">{t.recipes.loadToggle}</label>
          <div className="flex rounded overflow-hidden border border-border-strong">
            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, with_load: false }))}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${
                !form.with_load
                  ? 'bg-brand-blue text-white'
                  : 'bg-input-bg text-tx-muted hover:text-tx-primary'
              }`}
            >
              {t.recipes.speedOnly}
            </button>
            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, with_load: true }))}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${
                form.with_load
                  ? 'bg-brand-blue text-white'
                  : 'bg-input-bg text-tx-muted hover:text-tx-primary'
              }`}
            >
              {t.recipes.withLoad}
            </button>
          </div>
          {!form.with_load && (
            <p className="text-xs text-tx-faint mt-1">{t.recipes.speedOnlyHint}</p>
          )}
        </div>

        {/* Test Mode Toggle */}
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-tx-secondary mb-2">{t.recipes.testMode}</label>
          <div className="flex rounded overflow-hidden border border-border-strong">
            <button
              type="button"
              onClick={() => handleChange('mode')({ target: { value: 'continuous' } })}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${
                !isCycled
                  ? 'bg-brand-blue text-white'
                  : 'bg-input-bg text-tx-muted hover:text-tx-primary'
              }`}
            >
              {t.recipes.continuous}
            </button>
            <button
              type="button"
              onClick={() => handleChange('mode')({ target: { value: 'cycled' } })}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${
                isCycled
                  ? 'bg-brand-blue text-white'
                  : 'bg-input-bg text-tx-muted hover:text-tx-primary'
              }`}
            >
              {t.recipes.loadCycles}
            </button>
          </div>
        </div>

        {/* ── Continuous Mode ── */}
        {!isCycled && (
          <>
            {/* Speed */}
            <div>
              <label className="block text-sm font-medium text-tx-secondary mb-1">
                {t.recipes.speed} <span className="text-tx-faint">(RPM)</span>
              </label>
              <input
                type="number"
                value={form.target_rpm}
                onChange={handleChange('target_rpm')}
                placeholder={selectedMotor ? String(selectedMotor.rpm) : ''}
                min="0"
                className="w-full bg-input-bg border border-input-border rounded px-3 py-2 text-tx-primary
                           focus:outline-none focus:border-brand-blue"
              />
            </div>

            {/* Duration */}
            <div>
              <label className="block text-sm font-medium text-tx-secondary mb-1">
                {t.recipes.duration} <span className="text-tx-faint">(s)</span>
              </label>
              <input
                type="number"
                value={form.time_seconds}
                onChange={handleChange('time_seconds')}
                min="15"
                max="86400"
                className={`w-full bg-input-bg border rounded px-3 py-2 text-tx-primary
                           focus:outline-none focus:border-brand-blue
                           ${errors.time_seconds ? 'border-brand-red' : 'border-input-border'}`}
              />
              {errors.time_seconds && <p className="text-brand-red text-xs mt-1">{errors.time_seconds}</p>}
            </div>

            {/* Load (only when with_load) */}
            {form.with_load && (
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-tx-secondary mb-1">
                  {t.recipes.load} <span className="text-tx-faint">(%)</span>
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    value={form.load_percent}
                    onChange={handleChange('load_percent')}
                    min="0" max="100" step="5"
                    className="flex-1 accent-brand-blue"
                  />
                  <span className={`text-sm font-bold w-12 text-right ${
                    parseFloat(form.load_percent) > 75 ? 'text-brand-yellow' : 'text-tx-primary'
                  }`}>
                    {form.load_percent}%
                  </span>
                </div>
              </div>
            )}
          </>
        )}

        {/* ── Cycled Mode: Segment Editor ── */}
        {isCycled && (
          <div className="sm:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-tx-muted uppercase tracking-wider">
                {t.recipes.segments(form.segments.length)}
              </span>
              {form.segments.length < 3 && (
                <button
                  type="button"
                  onClick={addSegment}
                  className="text-xs text-brand-blue hover:text-blue-400 font-medium"
                >
                  {t.recipes.addSegment}
                </button>
              )}
            </div>

            {form.segments.map((seg, i) => (
              <div key={i} className="bg-surface-0 rounded p-3 border border-border space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-tx-faint w-4 shrink-0">
                    {i + 1}
                  </span>

                  {/* Speed per segment */}
                  <div className="flex-1">
                    <label className="block text-xs text-tx-muted mb-1">{t.recipes.speed} (RPM)</label>
                    <input
                      type="number"
                      value={seg.speed_rpm}
                      onChange={handleSegmentChange(i, 'speed_rpm')}
                      placeholder={selectedMotor ? String(selectedMotor.rpm) : ''}
                      min="0"
                      className={`w-full bg-surface-1 border rounded px-2 py-1.5 text-tx-primary text-sm
                                 focus:outline-none focus:border-brand-blue
                                 ${errors[`seg_${i}_speed_rpm`] ? 'border-brand-red' : 'border-input-border'}`}
                    />
                  </div>

                  {/* Duration per segment */}
                  <div className="flex-1">
                    <label className="block text-xs text-tx-muted mb-1">{t.recipes.duration} (s)</label>
                    <input
                      type="number"
                      value={seg.duration_s}
                      onChange={handleSegmentChange(i, 'duration_s')}
                      min="15" max="86400"
                      className={`w-full bg-surface-1 border rounded px-2 py-1.5 text-tx-primary text-sm
                                 focus:outline-none focus:border-brand-blue
                                 ${errors[`seg_${i}_duration_s`] ? 'border-brand-red' : 'border-input-border'}`}
                    />
                    {errors[`seg_${i}_duration_s`] && (
                      <p className="text-brand-red text-xs mt-0.5">{errors[`seg_${i}_duration_s`]}</p>
                    )}
                  </div>

                  {form.segments.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSegment(i)}
                      className="text-brand-red hover:text-red-400 text-lg leading-none shrink-0 self-end pb-1"
                      title={t.recipes.removeSegment}
                    >
                      &times;
                    </button>
                  )}
                </div>

                {/* Load per segment (only when with_load) */}
                {form.with_load && (
                  <div className="ml-7">
                    <label className="block text-xs text-tx-muted mb-1">{t.recipes.load} (%)</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        value={seg.load_percent}
                        onChange={handleSegmentChange(i, 'load_percent')}
                        min="0" max="100" step="5"
                        className="flex-1 accent-brand-blue"
                      />
                      <span className={`text-xs font-bold w-10 text-right ${
                        parseFloat(seg.load_percent) > 75 ? 'text-brand-yellow' : 'text-tx-primary'
                      }`}>
                        {seg.load_percent}%
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}

            <div className="text-xs text-tx-faint text-right">
              {t.recipes.totalDuration} <span className="text-tx-primary font-medium">{formatDuration(totalCycledTime)}</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3 mt-6">
        <button
          type="submit"
          className="bg-brand-blue hover:bg-blue-600 text-white px-4 py-2 rounded font-medium
                     transition-colors text-sm"
        >
          {recipe?.id ? t.common.update : t.recipes.saveRecipe}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="bg-surface-2 hover:bg-surface-3 text-tx-secondary px-4 py-2 rounded
                       font-medium transition-colors text-sm"
          >
            {t.common.cancel}
          </button>
        )}
      </div>
    </form>
  );
}

function formatDuration(totalSeconds) {
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  return `${m}m ${s}s`;
}
