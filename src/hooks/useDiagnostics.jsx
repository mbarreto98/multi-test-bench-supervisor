import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { useMqtt, useMqttSubscription } from './useMqtt';

const TOPIC_STATUS = 'bench/status';
const TOPIC_DIAG = 'bench/diag';
const TOPIC_SETUP = 'bench/setup';

const DiagContext = createContext(null);

export function DiagProvider({ children }) {
  const { publish, status: mqttStatus } = useMqtt();

  // Status periodico do Opta (bench/status)
  const [optaStatus, setOptaStatus] = useState(null);
  const [optaLastSeen, setOptaLastSeen] = useState(null);

  // Resultado do probe detalhado (bench/diag)
  const [probeResult, setProbeResult] = useState(null);
  const [probeTime, setProbeTime] = useState(null);
  const [probing, setProbing] = useState(false);
  const probeTimeout = useRef(null);

  // Opta online = recebemos status nos ultimos 5s
  const [optaOnline, setOptaOnline] = useState(false);
  const watchdogRef = useRef(null);

  // Subscribe bench/status (publicado a cada 1s pelo Opta)
  useMqttSubscription(TOPIC_STATUS, useCallback((msg) => {
    try {
      const data = JSON.parse(msg);
      setOptaStatus(data);
      setOptaLastSeen(Date.now());
      setOptaOnline(true);

      // Reset watchdog: se nao receber em 5s, Opta offline
      if (watchdogRef.current) clearTimeout(watchdogRef.current);
      watchdogRef.current = setTimeout(() => setOptaOnline(false), 5000);
    } catch {
      // ignore
    }
  }, []));

  // Subscribe bench/diag (resposta de probe on-demand)
  useMqttSubscription(TOPIC_DIAG, useCallback((msg) => {
    try {
      const data = JSON.parse(msg);
      setProbeResult(data);
      setProbeTime(new Date());
      setProbing(false);
      if (probeTimeout.current) {
        clearTimeout(probeTimeout.current);
        probeTimeout.current = null;
      }
    } catch {
      // ignore
    }
  }, []));

  // Cleanup watchdog on unmount
  useEffect(() => {
    return () => {
      if (watchdogRef.current) clearTimeout(watchdogRef.current);
      if (probeTimeout.current) clearTimeout(probeTimeout.current);
    };
  }, []);

  // Enviar probe Modbus (bench/setup action=probe)
  const sendProbe = useCallback(() => {
    if (mqttStatus !== 'connected') return;
    setProbing(true);
    publish(TOPIC_SETUP, JSON.stringify({ action: 'probe' }));

    // Timeout: se nao receber resposta em 10s, desiste
    if (probeTimeout.current) clearTimeout(probeTimeout.current);
    probeTimeout.current = setTimeout(() => setProbing(false), 10000);
  }, [publish, mqttStatus]);

  // Enviar configure (bench/setup action=configure)
  const sendConfigure = useCallback(() => {
    if (mqttStatus !== 'connected') return;
    publish(TOPIC_SETUP, JSON.stringify({ action: 'configure' }));
  }, [publish, mqttStatus]);

  // Dados derivados para a UI
  const inv1 = optaStatus?.inv1_test || null;
  const inv2 = optaStatus?.inv2_brake || null;
  const benchState = optaStatus?.state || null;
  const modbusOk = optaStatus?.modbus_ok ?? false;

  return (
    <DiagContext.Provider value={{
      // MQTT (browser ↔ broker)
      mqttStatus,

      // Opta (broker ↔ Opta)
      optaOnline,
      optaLastSeen,
      optaStatus,
      benchState,
      modbusOk,

      // Inversores (Opta ↔ VFDs via Modbus)
      inv1,
      inv2,

      // Probe detalhado
      probeResult,
      probeTime,
      probing,
      sendProbe,
      sendConfigure,
    }}>
      {children}
    </DiagContext.Provider>
  );
}

export function useDiagnostics() {
  const ctx = useContext(DiagContext);
  if (!ctx) throw new Error('useDiagnostics must be used within DiagProvider');
  return ctx;
}
