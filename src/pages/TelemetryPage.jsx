import { useState } from 'react';
import { useBench } from '../hooks/useBench';
import { useLanguage } from '../hooks/useLanguage';
import TelemetryChart from '../components/TelemetryChart';
import SafetyControls from '../components/SafetyControls';
import { exportCSV, getBuffer } from '../services/telemetryStore';
import recipeStore from '../services/recipeStore';
import motorStore from '../services/motorStore';

/* ───── Helpers ───── */

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatDuration(totalSeconds) {
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return s > 0 ? `${h}h${m}m${s}s` : m > 0 ? `${h}h${m}m` : `${h}h`;
  return `${m}m${s}s`;
}

function resolveSegmentState(elapsed, segments) {
  let cumulative = 0;
  for (let i = 0; i < segments.length; i++) {
    const segEnd = cumulative + segments[i].duration_s;
    if (elapsed < segEnd) {
      return { activeIdx: i, segElapsed: elapsed - cumulative, segDuration: segments[i].duration_s };
    }
    cumulative = segEnd;
  }
  return { activeIdx: -1, segElapsed: 0, segDuration: 0 };
}

function buildRecipePayload(saved, motor) {
  const withLoad = saved.with_load !== false;
  const isCycled = saved.mode === 'cycled' && saved.segments?.length > 0;
  const segments = isCycled
    ? saved.segments.map((s) => ({
        duration_s: s.duration_s,
        speed_rpm: s.speed_rpm || saved.target_rpm || motor.rpm,
        load_percent: withLoad ? s.load_percent : 0,
      }))
    : [{
        duration_s: saved.time_seconds,
        speed_rpm: saved.target_rpm || motor.rpm,
        load_percent: withLoad ? saved.load_percent : 0,
      }];
  const totalTime = segments.reduce((sum, s) => sum + s.duration_s, 0);
  return {
    test_name: saved.name, motor,
    target_rpm: saved.target_rpm || motor.rpm,
    with_load: withLoad,
    mode: saved.mode || 'continuous',
    segment_count: segments.length, segments, time_seconds: totalTime,
    load_percent: segments[0].load_percent,
  };
}

/* ───── Value Card ───── */

function ValueCard({ label, value, unit, color }) {
  return (
    <div className="bg-surface-1 rounded-lg p-3 border border-border text-center">
      <div className="text-[10px] text-tx-faint uppercase tracking-wider mb-0.5">{label}</div>
      <div className={`text-xl font-mono font-bold leading-tight ${color}`}>{value}</div>
      <div className="text-[10px] text-tx-faint">{unit}</div>
    </div>
  );
}

/* ───── Control Bar (recipe + interlock + timer in one row) ───── */

function ControlBar({ recipe, sendRecipe, recipeBlocked, timer, isRunning, t }) {
  const [selectedId, setSelectedId] = useState('');
  const [sent, setSent] = useState(false);
  const recipes = recipeStore.getAll();

  const handleLoad = () => {
    if (!selectedId) return;
    const saved = recipeStore.getById(selectedId);
    if (!saved) return;
    const motor = motorStore.getById(saved.motor_id);
    if (!motor) return;
    const ok = sendRecipe(buildRecipePayload(saved, motor));
    if (ok !== false) { setSent(true); setTimeout(() => setSent(false), 4000); }
  };

  const selected = recipes.find((r) => r.id === selectedId);
  const motorMissing = selected && !motorStore.getById(selected.motor_id);

  return (
    <div className="bg-surface-1 rounded-lg border border-border p-3 mb-4">
      <div className="flex flex-wrap items-center gap-3">
        {/* Recipe selector */}
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <select
            value={selectedId}
            onChange={(e) => { setSelectedId(e.target.value); setSent(false); }}
            disabled={recipeBlocked}
            className="flex-1 bg-input-bg border border-input-border rounded px-2 py-1.5 text-tx-primary
                       text-sm focus:outline-none focus:border-brand-blue disabled:opacity-50"
          >
            <option value="">{t.telemetry.selectRecipe}</option>
            {recipes.map((r) => {
              const m = motorStore.getById(r.motor_id);
              const isCyc = r.mode === 'cycled' && r.segments?.length > 0;
              const lbl = isCyc ? `${r.segments.length} ${t.recipes.cycles.toLowerCase()}` : `${r.load_percent}%`;
              return (
                <option key={r.id} value={r.id}>
                  {r.name} — {m ? m.name : '(?)'} — {lbl} / {r.time_seconds}s
                </option>
              );
            })}
          </select>

          <button
            onClick={handleLoad}
            disabled={recipeBlocked || !selectedId || motorMissing}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap ${
              recipeBlocked || !selectedId || motorMissing
                ? 'bg-surface-2 text-tx-faint cursor-not-allowed'
                : sent ? 'bg-brand-green text-white' : 'bg-brand-blue hover:bg-blue-600 text-white'
            }`}
          >
            {sent ? t.telemetry.loaded : t.telemetry.send}
          </button>
        </div>

        {/* Divider */}
        <div className="hidden lg:block w-px h-8 bg-border" />

        {/* Safety controls */}
        <SafetyControls />

        {/* Divider */}
        <div className="hidden lg:block w-px h-8 bg-border" />

        {/* Timer */}
        <div className="flex items-center gap-3">
          <div className="text-center">
            <div className={`text-xl font-mono font-bold leading-none ${
              isRunning ? 'text-brand-green' : 'text-tx-faint'
            }`}>
              {formatTime(timer.elapsed)}
            </div>
            {recipe && (
              <div className="text-[10px] text-tx-faint mt-0.5">
                / {formatTime(recipe.time_seconds)}
              </div>
            )}
          </div>
          <span className={`text-[10px] font-mono uppercase tracking-wider px-2 py-1 rounded ${
            isRunning
              ? 'bg-brand-green/15 text-brand-green'
              : 'bg-surface-0 text-tx-faint'
          }`}>
            {isRunning ? 'REC' : 'IDLE'}
          </span>
        </div>
      </div>

      {/* Sent confirmation */}
      {sent && (
        <div className="mt-2 flex items-center gap-2 text-xs text-brand-green">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-green shrink-0" />
          {t.telemetry.recipeSent}
        </div>
      )}

      {motorMissing && selectedId && (
        <p className="mt-2 text-xs text-brand-red">{t.telemetry.motorDeleted}</p>
      )}
    </div>
  );
}

/* ───── Segment Progress (compact table) ───── */

function SegmentProgress({ recipe, elapsed, isRunning, t }) {
  if (!recipe) return null;

  const segments = recipe.segments?.length > 0
    ? recipe.segments
    : [{ duration_s: recipe.time_seconds, load_percent: recipe.load_percent }];

  const { activeIdx, segElapsed, segDuration } = isRunning
    ? resolveSegmentState(elapsed, segments)
    : { activeIdx: -1, segElapsed: 0, segDuration: 0 };
  const testFinished = isRunning && activeIdx === -1;

  return (
    <div className="bg-surface-1 rounded-lg border border-border mb-4 overflow-hidden">
      <div className="px-3 py-1.5 border-b border-border/50 flex items-center justify-between">
        <span className="text-xs text-tx-muted">
          <span className="text-tx-secondary font-medium">{recipe.test_name}</span>
          {' '}&mdash; {recipe.motor?.name}
        </span>
        {recipe.segments?.length > 1 && (
          <span className="text-[10px] font-semibold uppercase tracking-wider text-violet-400 bg-violet-900/30 px-1.5 py-0.5 rounded">
            {recipe.segments.length} {t.recipes.cycles}
          </span>
        )}
      </div>

      <div className="divide-y divide-border/30">
        {segments.map((seg, i) => {
          const isDone = isRunning && (i < activeIdx || testFinished);
          const isActive = isRunning && i === activeIdx;
          const pct = isActive && segDuration > 0
            ? Math.min(100, Math.round((segElapsed / segDuration) * 100))
            : isDone ? 100 : 0;

          return (
            <div
              key={i}
              className={`flex items-center gap-3 px-3 py-1.5 text-sm ${
                isActive ? 'bg-brand-blue/8' : isDone ? 'opacity-50' : ''
              }`}
            >
              {/* Icon */}
              <span className="w-4 text-center shrink-0">
                {isDone ? (
                  <span className="text-brand-green text-xs">&#10003;</span>
                ) : isActive ? (
                  <span className="inline-block w-2 h-2 rounded-full bg-brand-blue animate-pulse" />
                ) : (
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-surface-3" />
                )}
              </span>

              {/* Label */}
              <span className={`w-12 text-xs shrink-0 ${isActive ? 'text-tx-primary font-medium' : 'text-tx-faint'}`}>
                {t.telemetry.step(i + 1)}
              </span>

              {/* Speed */}
              <span className={`w-16 text-xs text-right font-mono shrink-0 ${
                isActive ? 'text-tx-primary' : 'text-tx-faint'
              }`}>
                {seg.speed_rpm || recipe.target_rpm} RPM
              </span>

              {/* Load (only if recipe has load) */}
              {recipe.with_load !== false && (
                <span className={`w-10 text-xs text-right font-mono shrink-0 ${
                  isActive ? (seg.load_percent > 75 ? 'text-brand-yellow' : 'text-tx-primary') : 'text-tx-faint'
                }`}>
                  {seg.load_percent}%
                </span>
              )}

              {/* Duration */}
              <span className={`w-14 text-xs text-right shrink-0 ${isActive ? 'text-tx-secondary' : 'text-tx-faintest'}`}>
                {formatDuration(seg.duration_s)}
              </span>

              {/* Progress bar */}
              <div className="flex-1 flex items-center gap-2">
                <div className="flex-1 h-1 bg-surface-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${isDone ? 'bg-brand-green' : 'bg-brand-blue'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {isActive && (
                  <span className="text-[10px] font-mono text-brand-blue w-10 text-right shrink-0">
                    {formatTime(segElapsed)}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ───── Page ───── */

export default function TelemetryPage() {
  const { isRunning, telemetry, telemetryHistory, timer, recipe, isOffline,
          sendRecipe, systemEnable, resetFault, safetyTrip, dismissSafetyTrip } = useBench();
  const { t } = useLanguage();
  const isFault = telemetry?.state === 'FAULT';

  const handleExport = () => exportCSV(recipe?.test_name || 'test');
  const bufferLen = getBuffer().length;
  const recipeBlocked = systemEnable || isRunning;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">{t.telemetry.title}</h2>
        <div className="flex items-center gap-3">
          {isFault && (
            <button
              onClick={resetFault}
              className="text-xs bg-brand-red/20 text-brand-red px-3 py-1.5 rounded font-medium
                         hover:bg-brand-red/30 transition-colors border border-brand-red/30"
            >
              {t.telemetry.faultReset}
            </button>
          )}
          {isOffline && !isFault && (
            <span className="text-xs bg-brand-red/20 text-brand-red px-2 py-1 rounded font-medium animate-pulse">
              {t.telemetry.plcOffline}
            </span>
          )}
          {safetyTrip && (
            <span className="text-xs bg-brand-red/20 text-brand-red px-3 py-1.5 rounded font-medium
                             border border-brand-red/30 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-brand-red animate-pulse" />
              {t.telemetry.safetyTrip}: {t.telemetry.safetyReasons?.[safetyTrip.reason] || safetyTrip.reason}
              {safetyTrip.current > 0 && ` (${safetyTrip.current.toFixed(2)}A)`}
              {safetyTrip.ixt > 0 && ` IXT:${safetyTrip.ixt}%`}
              <button
                onClick={dismissSafetyTrip}
                className="ml-1 text-brand-red/70 hover:text-brand-red text-sm leading-none"
              >&times;</button>
            </span>
          )}
          <button
            onClick={handleExport}
            disabled={bufferLen === 0}
            className={`px-3 py-1.5 rounded font-medium text-xs transition-colors ${
              bufferLen === 0
                ? 'bg-surface-2 text-tx-faint cursor-not-allowed'
                : 'bg-brand-blue hover:bg-blue-600 text-white'
            }`}
          >
            {t.telemetry.exportCsv(bufferLen)}
          </button>
        </div>
      </div>

      {/* Unified control bar: recipe + interlock + timer */}
      <ControlBar
        recipe={recipe}
        sendRecipe={sendRecipe}
        recipeBlocked={recipeBlocked}
        timer={timer}
        isRunning={isRunning}
        t={t}
      />

      {/* Segment progress (only when recipe loaded) */}
      {recipe && (
        <SegmentProgress recipe={recipe} elapsed={timer.elapsed} isRunning={isRunning} t={t} />
      )}

      {/* Live values: MUT + Brake in one row */}
      <div className="grid grid-cols-3 sm:grid-cols-9 gap-3 mb-4">
        <ValueCard label={t.telemetry.time} value={formatTime(timer.elapsed)}
          unit={recipe ? `/ ${formatTime(recipe.time_seconds)}` : ''}
          color={isRunning ? 'text-brand-green' : 'text-tx-faint'} />
        <ValueCard label={t.telemetry.mutSpeed} value={telemetry?.mut_speed?.toFixed(1) ?? '--'} unit="Hz" color="text-cyan-400" />
        <ValueCard label={t.telemetry.mutCurrent} value={telemetry?.mut_current?.toFixed(2) ?? '--'} unit="A" color="text-red-400" />
        <ValueCard label={t.telemetry.mutVoltage} value={telemetry?.mut_voltage?.toFixed(1) ?? '--'} unit="V" color="text-yellow-400" />
        <ValueCard label={t.telemetry.mutPower} value={telemetry?.mut_power?.toFixed(3) ?? '--'} unit="kW" color="text-green-400" />
        <ValueCard label={t.telemetry.mutTorque} value={telemetry?.mut_torque?.toFixed(1) ?? '--'} unit="%" color="text-blue-400" />
        <ValueCard label={t.telemetry.brakeCurrent} value={telemetry?.brake_current?.toFixed(2) ?? '--'} unit="A" color="text-orange-400" />
        <ValueCard label={t.telemetry.brakeTorque} value={telemetry?.brake_torque?.toFixed(1) ?? '--'} unit="%" color="text-violet-400" />
        <ValueCard label={t.telemetry.mutIxt} value={telemetry?.mut_ixt ?? '--'} unit="%"
          color={
            (telemetry?.mut_ixt ?? 0) >= 85 ? 'text-red-400' :
            (telemetry?.mut_ixt ?? 0) >= 70 ? 'text-yellow-400' :
            'text-teal-400'
          } />
      </div>

      {/* Chart */}
      <TelemetryChart history={telemetryHistory} isRunning={isRunning} />

      {/* Status bar */}
      <div className="mt-3 flex items-center justify-between text-[10px] text-tx-faint font-mono">
        <span>{isRunning ? t.telemetry.recording : t.telemetry.stopped}</span>
        <span>BUF {bufferLen}</span>
        <span>{recipe ? `${recipe.test_name} / ${recipe.motor?.name}` : t.telemetry.noRecipe}</span>
      </div>
    </div>
  );
}
