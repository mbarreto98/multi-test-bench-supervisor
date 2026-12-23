import { useMqtt } from '../hooks/useMqtt';
import { useBench } from '../hooks/useBench';
import { useLanguage } from '../hooks/useLanguage';

export default function ConnectionStatus() {
  const { status } = useMqtt();
  const { isOffline } = useBench();
  const { t } = useLanguage();

  const STATUS_MAP = {
    connected: { label: t.connection.mqttOk, color: 'bg-brand-green' },
    reconnecting: { label: t.connection.reconnecting, color: 'bg-brand-yellow' },
    disconnected: { label: t.connection.disconnected, color: 'bg-brand-red' },
    offline: { label: t.connection.offline, color: 'bg-brand-red' },
    error: { label: t.connection.error, color: 'bg-brand-red' },
  };

  const displayStatus = isOffline && status === 'connected' ? 'offline' : status;
  const { label, color } = STATUS_MAP[displayStatus] || STATUS_MAP.disconnected;

  return (
    <div className="flex items-center gap-2">
      <span className={`inline-block w-3 h-3 rounded-full ${color} animate-pulse`} />
      <span className="text-xs font-mono uppercase tracking-wider">{label}</span>
      {isOffline && status === 'connected' && (
        <span className="text-xs text-brand-yellow">{t.connection.noTelemetry}</span>
      )}
    </div>
  );
}
