import { useState } from 'react';
import { useDiagnostics } from '../hooks/useDiagnostics';
import { useBench } from '../hooks/useBench';
import { useLanguage } from '../hooks/useLanguage';

// ============================================================
//  Status hierarquico de comunicacao
//
//  1. MQTT Broker    (browser <-> Mosquitto)
//  2. Opta Online    (Opta <-> rede WiFi + MQTT)
//  3. RS-485 Bus     (Opta Modbus master init)
//  4. VFD Teste      (CFW300 addr 1)
//  5. VFD Freio      (CFW500 addr 2)
//  6. Telemetria     (dados fluindo)
// ============================================================

const DOT_COLORS = {
  green: 'bg-brand-green',
  red: 'bg-brand-red',
  yellow: 'bg-brand-yellow',
  gray: 'bg-surface-3',
};

const TEXT_COLORS = {
  green: 'text-brand-green',
  red: 'text-brand-red',
  yellow: 'text-brand-yellow',
  gray: 'text-tx-faint',
};

function StatusLayer({ color, label, statusText, detail, indent = 0, connector = false }) {
  return (
    <div className="relative">
      {/* Connector vertical line */}
      {connector && indent > 0 && (
        <div
          className="absolute top-0 bottom-0 border-l border-border"
          style={{ left: `${indent * 16 + 6}px` }}
        />
      )}
      <div className="py-2.5" style={{ paddingLeft: `${indent * 16}px` }}>
        <div className="flex items-center gap-2.5">
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${DOT_COLORS[color]}`} />
          <span className="text-sm font-medium text-tx-secondary flex-1">{label}</span>
          <span className={`text-[11px] font-mono uppercase tracking-wide ${TEXT_COLORS[color]}`}>
            {statusText}
          </span>
        </div>
        {detail && (
          <p className="text-[11px] text-tx-faint mt-0.5" style={{ marginLeft: `${indent * 16 + 20}px` }}>
            {detail}
          </p>
        )}
      </div>
    </div>
  );
}

function ProbeDetail({ probe, t }) {
  if (!probe?.probe) return null;

  const renderInv = (key, label) => {
    const inv = probe.probe[key];
    if (!inv) return null;

    if (!inv.reachable) {
      return (
        <div key={key} className="text-[11px] text-tx-faint">
          <span className="font-medium text-brand-red">{label}</span>
          <span className="ml-2">{t.modbus.timeout}</span>
        </div>
      );
    }

    const s = inv.serial || {};
    const st = inv.status || {};
    const ctrl = inv.remote_ctrl || {};
    const baudMap = { 0: '9600', 1: '19200', 2: '38400', 3: '57600' };
    const byteMap = { 0: '8-N-2', 1: '8-E-1', 2: '8-O-1' };

    return (
      <div key={key} className="text-[11px] space-y-0.5">
        <div className="font-medium text-brand-green">{label}</div>
        <div className="text-tx-muted grid grid-cols-2 gap-x-4 gap-y-0.5 ml-2">
          <span>{t.modbus.address}: {s.P0311_addr}</span>
          <span>{t.modbus.baud}: {baudMap[s.P0312_baud] || s.P0312_baud}</span>
          <span>{t.modbus.format}: {byteMap[s.P0313_byte] || s.P0313_byte}</span>
          <span>{t.modbus.protocol}: {s.P0314_proto === 0 ? t.modbus.modbusRtu : s.P0314_proto}</span>
          <span>{t.modbus.state}: {st.P0047_state}</span>
          <span>{t.modbus.current}: {st.P0003_current >= 0 ? `${st.P0003_current} A` : '—'}</span>
          <span>{t.modbus.fault}: {st.P0049_fault || t.modbus.noFault}</span>
          <span>{t.modbus.alarm}: {st.P0048_alarm || t.modbus.noAlarm}</span>
          <span>{t.modbus.remote}: {ctrl.ready ? t.modbus.remoteOk : t.modbus.remoteNotConfigured}</span>
          <span>P0220={ctrl.P0220_loc_rem} P0222={ctrl.P0222_cmd_src} P0224={ctrl.P0224_ref_src}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="mt-3 p-3 bg-surface-0 rounded border border-border space-y-2">
      <div className="text-[11px] font-semibold text-tx-muted uppercase tracking-wider">
        {t.modbus.probeResult}
      </div>
      {renderInv('inv1_test', t.modbus.inv1Label)}
      {renderInv('inv2_brake', t.modbus.inv2Label)}
    </div>
  );
}

// Verifica mismatch de config serial entre os dois inversores
function SerialMismatchWarning({ probe, t }) {
  if (!probe?.probe) return null;
  const inv1 = probe.probe.inv1_test;
  const inv2 = probe.probe.inv2_brake;
  if (!inv1?.reachable || !inv2?.reachable) return null;

  const s1 = inv1.serial || {};
  const s2 = inv2.serial || {};
  const mismatches = [];

  if (s1.P0312_baud !== s2.P0312_baud) mismatches.push(t.modbus.mismatchBaud);
  if (s1.P0313_byte !== s2.P0313_byte) mismatches.push(t.modbus.mismatchByte);
  if (s1.P0314_proto !== s2.P0314_proto) mismatches.push(t.modbus.mismatchProto);

  if (mismatches.length === 0) return null;

  return (
    <div className="mt-2 p-2 bg-brand-yellow/10 border border-brand-yellow/30 rounded">
      <p className="text-[11px] font-semibold text-brand-yellow">
        {t.modbus.mismatchDetected}
      </p>
      <p className="text-[11px] text-tx-muted mt-0.5">
        {t.modbus.mismatchDesc(mismatches.join(', '))}
      </p>
    </div>
  );
}

export default function ModbusDiagPanel() {
  const {
    mqttStatus,
    optaOnline,
    optaLastSeen,
    modbusOk,
    inv1,
    inv2,
    probeResult,
    probeTime,
    probing,
    sendProbe,
    sendConfigure,
  } = useDiagnostics();
  const { isOffline, simEnabled } = useBench();
  const { t, language } = useLanguage();
  const [showProbeDetail, setShowProbeDetail] = useState(true);

  // Cascata: cada camada depende da anterior
  const mqttOk = mqttStatus === 'connected';
  const mqttReconnecting = mqttStatus === 'reconnecting';
  const optaOk = mqttOk && optaOnline;
  const rs485Ok = optaOk && modbusOk;
  const inv1Ok = rs485Ok && inv1?.reachable;
  const inv2Ok = rs485Ok && inv2?.reachable;
  const telOk = optaOk && !isOffline;

  // Telemetria: pode vir do simulador
  const telColor = simEnabled
    ? 'yellow'
    : telOk ? 'green' : optaOk ? 'yellow' : 'red';
  const telText = simEnabled
    ? t.modbus.telSimulator
    : telOk ? t.modbus.telActive : optaOk ? t.modbus.telWaiting : t.modbus.telNoData;

  // Formato de hora
  const locale = language === 'pt-BR' ? 'pt-BR' : 'en-US';
  const fmtTime = (d) => {
    if (!d) return '—';
    const dt = d instanceof Date ? d : new Date(d);
    return dt.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="bg-surface-1 rounded-lg p-6 border border-border">
      <h3 className="text-sm font-semibold text-tx-muted uppercase tracking-wider mb-4">
        {t.modbus.title}
      </h3>

      <div className="divide-y divide-border/30">
        {/* 1. MQTT Broker */}
        <StatusLayer
          color={mqttOk ? 'green' : mqttReconnecting ? 'yellow' : 'red'}
          label={t.modbus.mqttBroker}
          statusText={mqttOk ? t.modbus.connected : mqttReconnecting ? t.modbus.reconnecting : t.modbus.disconnected}
          detail={mqttOk ? null : t.modbus.checkBroker}
        />

        {/* 2. Opta Online */}
        <StatusLayer
          color={!mqttOk ? 'gray' : optaOk ? 'green' : 'red'}
          label={t.modbus.optaWifi}
          statusText={!mqttOk ? '—' : optaOk ? t.modbus.online : t.modbus.optaOffline}
          detail={
            !mqttOk
              ? t.modbus.dependsMqtt
              : optaOk
                ? `${t.modbus.lastSignal} ${fmtTime(optaLastSeen)}`
                : t.modbus.optaNotPublishing
          }
          indent={1}
        />

        {/* 3. RS-485 Bus */}
        <StatusLayer
          color={!optaOk ? 'gray' : rs485Ok ? 'green' : 'red'}
          label={t.modbus.rs485Bus}
          statusText={!optaOk ? '—' : rs485Ok ? t.modbus.rs485Started : t.modbus.rs485Fail}
          detail={!optaOk ? t.modbus.dependsOpta : !rs485Ok ? t.modbus.rs485InitFail : null}
          indent={1}
        />

        {/* 4. VFD Teste (CFW300) */}
        <StatusLayer
          color={!rs485Ok ? 'gray' : inv1Ok ? 'green' : 'red'}
          label={t.modbus.vfdTest}
          statusText={!rs485Ok ? '—' : inv1Ok ? t.modbus.reachable : t.modbus.unreachable}
          detail={
            !rs485Ok
              ? t.modbus.dependsRs485
              : inv1Ok
                ? `Addr ${inv1?.addr ?? 1}`
                : t.modbus.noModbusResponse
          }
          indent={2}
        />

        {/* 5. VFD Freio (CFW500) */}
        <StatusLayer
          color={!rs485Ok ? 'gray' : inv2Ok ? 'green' : 'red'}
          label={t.modbus.vfdBrake}
          statusText={!rs485Ok ? '—' : inv2Ok ? t.modbus.reachable : t.modbus.unreachable}
          detail={
            !rs485Ok
              ? t.modbus.dependsRs485
              : inv2Ok
                ? `Addr ${inv2?.addr ?? 2}`
                : t.modbus.noModbusResponse
          }
          indent={2}
        />

        {/* 6. Telemetria */}
        <StatusLayer
          color={telColor}
          label={t.modbus.telemetry}
          statusText={telText}
          indent={1}
        />
      </div>

      {/* Resumo da cascata */}
      {(() => {
        const allOk = mqttOk && optaOk && rs485Ok && inv1Ok && inv2Ok;
        const summary = !mqttOk
          ? { color: 'bg-brand-red', text: t.modbus.summBrokerDisconnected }
          : !optaOk
            ? { color: 'bg-brand-red', text: t.modbus.summOptaOffline }
            : !rs485Ok
              ? { color: 'bg-brand-red', text: t.modbus.summRs485Fail }
              : allOk
                ? { color: 'bg-brand-green', text: t.modbus.summAllOk }
                : { color: 'bg-brand-yellow', text: t.modbus.summVfdUnreachable(!inv1Ok ? 'CFW300' : 'CFW500') };

        return (
          <div className="mt-4 flex items-center gap-2 px-3 py-2 rounded bg-surface-0">
            <span className={`w-2.5 h-2.5 rounded-full ${summary.color}`} />
            <span className="text-xs font-mono text-tx-secondary">
              {summary.text}
            </span>
          </div>
        );
      })()}

      {/* Botoes de acao */}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={sendProbe}
          disabled={!optaOk || probing}
          className="bg-brand-blue hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed
                     text-white px-3 py-1.5 rounded font-medium text-xs transition-colors"
        >
          {probing ? t.modbus.probing : t.modbus.probeModbus}
        </button>
        <button
          onClick={sendConfigure}
          disabled={!optaOk}
          className="bg-surface-2 hover:bg-surface-3 disabled:opacity-40 disabled:cursor-not-allowed
                     text-tx-primary px-3 py-1.5 rounded font-medium text-xs transition-colors
                     border border-border"
        >
          {t.modbus.configureRemote}
        </button>
        {probeResult && (
          <button
            onClick={() => setShowProbeDetail(!showProbeDetail)}
            className="text-xs text-brand-blue hover:underline ml-auto"
          >
            {showProbeDetail ? t.modbus.hideDetails : t.modbus.showDetails}
          </button>
        )}
      </div>

      {/* Resultado detalhado do probe */}
      {probeResult && showProbeDetail && (
        <>
          <div className="mt-2 text-[11px] text-tx-faint">
            {t.modbus.probeAt} {fmtTime(probeTime)}
          </div>
          <ProbeDetail probe={probeResult} t={t} />
          <SerialMismatchWarning probe={probeResult} t={t} />
        </>
      )}
    </div>
  );
}
