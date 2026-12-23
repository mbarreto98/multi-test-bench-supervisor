import { useState } from 'react';
import mqttClient from '../services/mqttClient';
import { useMqtt } from '../hooks/useMqtt';
import { useBench } from '../hooks/useBench';
import { useLanguage } from '../hooks/useLanguage';
import ModbusDiagPanel from '../components/ModbusDiagPanel';

export default function SystemStatusPage() {
  const [url, setUrl] = useState(mqttClient.getBrokerUrl());
  const [saved, setSaved] = useState(false);
  const { status } = useMqtt();
  const { simEnabled, toggleSimulator, isRunning } = useBench();
  const { t } = useLanguage();

  const isConnected = status === 'connected';

  const handleSave = () => {
    mqttClient.setBrokerUrl(url);
    mqttClient.disconnect();
    mqttClient.connect();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">{t.systemStatus.title}</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Diagnostico hierarquico de comunicacao */}
        <ModbusDiagPanel />

        {/* Broker Configuration */}
        <div className="space-y-6">
          <div className="bg-surface-1 rounded-lg p-6 border border-border">
            <h3 className="text-sm font-semibold text-tx-muted uppercase tracking-wider mb-4">
              {t.systemStatus.brokerConfig}
            </h3>

            <label className="block text-sm font-medium text-tx-secondary mb-2">
              {t.systemStatus.wsUrl}
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={t.systemStatus.wsPlaceholder}
              className="w-full bg-input-bg border border-input-border rounded px-3 py-2 text-tx-primary
                         focus:outline-none focus:border-brand-blue"
            />
            <p className="text-xs text-tx-faint mt-1">
              {t.systemStatus.wsHint}
            </p>
            <button
              onClick={handleSave}
              className="mt-4 bg-brand-blue hover:bg-blue-600 text-white px-4 py-2 rounded
                         font-medium transition-colors text-sm"
            >
              {t.systemStatus.saveReconnect}
            </button>
            {saved && (
              <span className="ml-3 text-brand-green text-sm">{t.systemStatus.saved}</span>
            )}
          </div>

          {/* Quick reference — parametros para verificar no painel */}
          <div className="bg-surface-1 rounded-lg p-6 border border-border">
            <h3 className="text-sm font-semibold text-tx-muted uppercase tracking-wider mb-3">
              {t.systemStatus.checklistTitle}
            </h3>
            <p className="text-xs text-tx-muted mb-3">
              {t.systemStatus.checklistDesc}
            </p>

            {/* Comunicacao Serial */}
            <p className="text-[10px] font-semibold text-tx-muted uppercase tracking-wider mt-2 mb-1">
              {t.systemStatus.serialComm}
            </p>
            <div className="space-y-1 text-[11px] font-mono text-tx-secondary">
              <div className="flex justify-between">
                <span>{t.systemStatus.serialAddr}</span>
                <span className="text-tx-faint">{t.systemStatus.serialAddrVal}</span>
              </div>
              <div className="flex justify-between">
                <span>{t.systemStatus.serialBaud}</span>
                <span className="text-tx-faint">{t.systemStatus.serialBaudVal}</span>
              </div>
              <div className="flex justify-between">
                <span>{t.systemStatus.serialByte}</span>
                <span className="text-tx-faint">{t.systemStatus.serialByteVal}</span>
              </div>
              <div className="flex justify-between">
                <span>{t.systemStatus.serialProto}</span>
                <span className="text-tx-faint">{t.systemStatus.serialProtoVal}</span>
              </div>
            </div>

            <hr className="border-border/50 my-2" />

            {/* Controle Remoto */}
            <p className="text-[10px] font-semibold text-tx-muted uppercase tracking-wider mb-1">
              {t.systemStatus.remoteControl}
            </p>
            <div className="space-y-1 text-[11px] font-mono text-tx-secondary">
              <div className="flex justify-between">
                <span>{t.systemStatus.remLocRem}</span>
                <span className="text-tx-faint">{t.systemStatus.remLocRemVal}</span>
              </div>
              <div className="flex justify-between">
                <span>{t.systemStatus.remRefVel}</span>
                <span className="text-tx-faint">{t.systemStatus.remRefVelVal}</span>
              </div>
              <div className="flex justify-between">
                <span>{t.systemStatus.remGiro}</span>
                <span className="text-tx-faint">{t.systemStatus.remGiroVal}</span>
              </div>
              <div className="flex justify-between">
                <span>{t.systemStatus.remGiraPara}</span>
                <span className="text-tx-faint">{t.systemStatus.remGiraParaVal}</span>
              </div>
            </div>

            <div className="mt-3 p-2 bg-surface-0 rounded text-[10px] text-tx-faint">
              <strong className="text-tx-muted">{t.systemStatus.checklistNote}</strong> {t.systemStatus.checklistNoteText}
            </div>
          </div>
        </div>
      </div>

      {/* Simulator */}
      <div className={`bg-surface-1 rounded-lg p-6 border ${
        simEnabled ? 'border-brand-yellow/40' : 'border-border'
      }`}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-tx-muted uppercase tracking-wider">
            {t.systemStatus.simulator.title}
          </h3>
          <button
            onClick={() => toggleSimulator(!simEnabled)}
            disabled={isRunning}
            className={`relative w-14 h-7 rounded-full transition-colors ${
              isRunning ? 'opacity-50 cursor-not-allowed' : ''
            } ${simEnabled ? 'bg-brand-yellow' : 'bg-surface-3'}`}
          >
            <span
              className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform ${
                simEnabled ? 'translate-x-7' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        <p className="text-sm text-tx-muted mb-3">
          {t.systemStatus.simulator.desc}
        </p>

        {simEnabled && (
          <div className="bg-brand-yellow/10 border border-brand-yellow/20 rounded p-3">
            <p className="text-xs text-brand-yellow font-medium">
              {t.systemStatus.simulator.active}
            </p>
            <p className="text-xs text-tx-muted mt-1">
              {t.systemStatus.simulator.activeDesc}
            </p>
          </div>
        )}

        {isRunning && (
          <p className="text-xs text-brand-red mt-2">
            {t.systemStatus.simulator.cannotChange}
          </p>
        )}
      </div>
    </div>
  );
}
