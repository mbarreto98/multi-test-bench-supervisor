import { useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useLanguage } from '../hooks/useLanguage';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

// MUT = solid lines, Brake = dashed lines
const COLORS = {
  mut_speed:     { border: '#06B6D4', bg: 'rgba(6,182,212,0.1)' },
  mut_current:   { border: '#EF4444', bg: 'rgba(239,68,68,0.1)' },
  mut_voltage:   { border: '#EAB308', bg: 'rgba(234,179,8,0.1)' },
  mut_power:     { border: '#22C55E', bg: 'rgba(34,197,94,0.1)' },
  mut_torque:    { border: '#2563EB', bg: 'rgba(37,99,235,0.1)' },
  brake_current: { border: '#F97316', bg: 'rgba(249,115,22,0.1)' },
  brake_torque:  { border: '#8B5CF6', bg: 'rgba(139,92,246,0.1)' },
  mut_ixt:       { border: '#14B8A6', bg: 'rgba(20,184,166,0.1)' },
};

const MAX_POINTS = 120;

function getChartThemeColors() {
  const style = getComputedStyle(document.documentElement);
  const grid = style.getPropertyValue('--chart-grid').trim() || 'rgba(75,85,99,0.3)';
  const tickRaw = style.getPropertyValue('--chart-tick').trim() || '156 163 175';
  const tick = `rgb(${tickRaw})`;
  return { grid, tick };
}

export default function TelemetryChart({ history, isRunning }) {
  const chartRef = useRef(null);
  const { t } = useLanguage();
  const { grid, tick } = getChartThemeColors();

  const sliced = history.length > MAX_POINTS ? history.slice(-MAX_POINTS) : history;
  const labels = sliced.map((p) => p.elapsed + 's');

  const baseCfg = (key, label, opts = {}) => ({
    label,
    data: sliced.map((p) => p[key]),
    borderColor: COLORS[key].border,
    backgroundColor: COLORS[key].bg,
    borderWidth: 2,
    pointRadius: 0,
    tension: 0.3,
    ...opts,
  });

  const data = {
    labels,
    datasets: [
      // --- MUT (solid) ---
      baseCfg('mut_speed',   t.chart.mutSpeed),
      baseCfg('mut_current', t.chart.mutCurrent, { fill: true }),
      baseCfg('mut_voltage', t.chart.mutVoltage, { yAxisID: 'y1' }),
      baseCfg('mut_power',   t.chart.mutPower),
      baseCfg('mut_torque',  t.chart.mutTorque),
      // --- Brake (dashed) ---
      baseCfg('brake_current', t.chart.brakeCurrent, { borderDash: [6, 3] }),
      baseCfg('brake_torque',  t.chart.brakeTorque,  { borderDash: [6, 3] }),
      // --- IXT (dotted) ---
      baseCfg('mut_ixt', t.chart.mutIxt, { borderDash: [2, 4], borderWidth: 1.5 }),
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
        labels: { color: tick, usePointStyle: true, pointStyle: 'line' },
      },
      title: {
        display: true,
        text: isRunning ? t.chart.liveTelemetry : t.chart.telemetryStopped,
        color: isRunning ? '#22C55E' : tick,
      },
    },
    scales: {
      x: {
        ticks: { color: tick, maxTicksLimit: 20 },
        grid: { color: grid },
      },
      y: {
        position: 'left',
        ticks: { color: tick },
        grid: { color: grid },
        title: { display: true, text: t.chart.yAxisLeft, color: tick },
      },
      y1: {
        position: 'right',
        ticks: { color: '#EAB308' },
        grid: { drawOnChartArea: false },
        title: { display: true, text: t.chart.yAxisRight, color: '#EAB308' },
      },
    },
  };

  return (
    <div className="bg-surface-1 rounded-lg p-4 border border-border" style={{ height: 400 }}>
      {history.length === 0 ? (
        <div className="h-full flex items-center justify-center text-tx-faint">
          {isRunning ? t.chart.waitingData : t.chart.startToView}
        </div>
      ) : (
        <Line ref={chartRef} data={data} options={options} />
      )}
    </div>
  );
}
