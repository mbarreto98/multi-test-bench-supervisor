import { useBench } from '../hooks/useBench';
import { useLanguage } from '../hooks/useLanguage';

export default function SafetyControls() {
  const { systemEnable, startCommand, isRunning, toggleEnable, toggleStart } = useBench();
  const { t } = useLanguage();

  return (
    <div className="flex items-center gap-3">
      {/* Enable Switch */}
      <div className="flex items-center gap-2 px-3 py-2 bg-surface-0 rounded">
        <span className="text-xs text-tx-muted">{t.telemetry.enable}</span>
        <button
          onClick={() => toggleEnable(!systemEnable)}
          className={`relative w-11 h-6 rounded-full transition-colors ${
            systemEnable ? 'bg-brand-green' : 'bg-surface-3'
          }`}
        >
          <span
            className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
              systemEnable ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {/* Start/Stop Button */}
      <button
        onClick={() => toggleStart(!startCommand)}
        disabled={!systemEnable}
        className={`px-5 py-2 rounded font-bold text-sm tracking-wider transition-colors ${
          !systemEnable
            ? 'bg-surface-2 text-tx-faint cursor-not-allowed'
            : startCommand
              ? 'bg-brand-red hover:bg-red-600 text-white'
              : 'bg-brand-green hover:bg-green-600 text-white'
        }`}
      >
        {startCommand ? t.telemetry.stop : t.telemetry.start}
      </button>

      {/* Status dot */}
      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${
        isRunning ? 'bg-brand-green animate-pulse' : 'bg-surface-3'
      }`} />
    </div>
  );
}
