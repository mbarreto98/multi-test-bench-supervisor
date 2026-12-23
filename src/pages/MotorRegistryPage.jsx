import { useState, useCallback } from 'react';
import motorStore from '../services/motorStore';
import MotorForm from '../components/MotorForm';
import DatasheetUpload from '../components/DatasheetUpload';
import { useLanguage } from '../hooks/useLanguage';

export default function MotorRegistryPage() {
  const [motors, setMotors] = useState(() => motorStore.getAll());
  const [editing, setEditing] = useState(null);
  const [view, setView] = useState('list'); // list | choose | manual | datasheet | form-from-pdf
  const [pdfData, setPdfData] = useState(null);
  const { t } = useLanguage();

  const refresh = () => setMotors(motorStore.getAll());

  const handleSave = useCallback((motor) => {
    motorStore.save(motor);
    refresh();
    setEditing(null);
    setPdfData(null);
    setView('list');
  }, []);

  const handleDelete = useCallback((id) => {
    motorStore.remove(id);
    refresh();
  }, []);

  const handleEdit = useCallback((motor) => {
    setEditing(motor);
    setPdfData(null);
    setView('manual');
  }, []);

  const handleNew = () => {
    setEditing(null);
    setPdfData(null);
    setView('choose');
  };

  const handleCancel = () => {
    setEditing(null);
    setPdfData(null);
    setView('list');
  };

  const handlePdfExtracted = (data) => {
    setPdfData(data);
    setView('form-from-pdf');
  };

  // --- Choice Screen ---
  if (view === 'choose') {
    return (
      <div className="max-w-2xl">
        <h2 className="text-xl font-bold mb-6">{t.motors.newMotor}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Manual */}
          <button
            onClick={() => setView('manual')}
            className="bg-surface-1 rounded-lg p-6 border border-border hover:border-brand-blue
                       transition-colors text-left group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
              className="w-8 h-8 text-tx-faint group-hover:text-brand-blue transition-colors mb-3">
              <path d="M21.731 2.269a2.625 2.625 0 00-3.712 0l-1.157 1.157 3.712 3.712 1.157-1.157a2.625 2.625 0 000-3.712zM19.513 8.199l-3.712-3.712-12.15 12.15a5.25 5.25 0 00-1.32 2.214l-.8 2.685a.75.75 0 00.933.933l2.685-.8a5.25 5.25 0 002.214-1.32L19.513 8.2z" />
            </svg>
            <h3 className="font-semibold text-tx-primary mb-1">{t.motors.manualEntry}</h3>
            <p className="text-sm text-tx-muted">{t.motors.manualEntryDesc}</p>
          </button>

          {/* Datasheet */}
          <button
            onClick={() => setView('datasheet')}
            className="bg-surface-1 rounded-lg p-6 border border-border hover:border-brand-blue
                       transition-colors text-left group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
              className="w-8 h-8 text-tx-faint group-hover:text-brand-blue transition-colors mb-3">
              <path fillRule="evenodd" d="M5.625 1.5H9a3.75 3.75 0 013.75 3.75v1.875c0 1.036.84 1.875 1.875 1.875H16.5a3.75 3.75 0 013.75 3.75v7.875c0 1.035-.84 1.875-1.875 1.875H5.625a1.875 1.875 0 01-1.875-1.875V3.375c0-1.036.84-1.875 1.875-1.875zM12.75 12a.75.75 0 00-1.5 0v2.69l-.72-.72a.75.75 0 00-1.06 1.06l2 2a.75.75 0 001.06 0l2-2a.75.75 0 10-1.06-1.06l-.72.72V12z" clipRule="evenodd" />
              <path d="M14.25 5.25a5.23 5.23 0 00-1.279-3.434 9.768 9.768 0 016.963 6.963A5.23 5.23 0 0016.5 7.5h-1.875a.375.375 0 01-.375-.375V5.25z" />
            </svg>
            <h3 className="font-semibold text-tx-primary mb-1">{t.motors.loadDatasheet}</h3>
            <p className="text-sm text-tx-muted">{t.motors.loadDatasheetDesc}</p>
          </button>
        </div>

        <button
          onClick={handleCancel}
          className="mt-4 text-sm text-tx-muted hover:text-tx-primary transition-colors"
        >
          {t.common.cancel}
        </button>
      </div>
    );
  }

  // --- Datasheet Upload ---
  if (view === 'datasheet') {
    return (
      <div className="max-w-2xl">
        <DatasheetUpload onExtracted={handlePdfExtracted} onCancel={handleCancel} />
      </div>
    );
  }

  // --- Manual Form or Form pre-filled from PDF ---
  if (view === 'manual' || view === 'form-from-pdf') {
    return (
      <div className="max-w-2xl">
        <MotorForm
          motor={editing}
          initialData={view === 'form-from-pdf' ? pdfData : null}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      </div>
    );
  }

  // --- Motor List ---
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">{t.motors.title}</h2>
        <button
          onClick={handleNew}
          className="bg-brand-blue hover:bg-blue-600 text-white px-4 py-2 rounded
                     font-medium transition-colors text-sm"
        >
          {t.motors.addNewMotor}
        </button>
      </div>

      {motors.length === 0 ? (
        <div className="bg-surface-1 rounded-lg p-8 text-center border border-border">
          <p className="text-tx-muted">{t.motors.noMotors}</p>
          <p className="text-tx-faint text-sm mt-1">
            {t.motors.noMotorsHint}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {motors.map((m) => (
            <div
              key={m.id}
              className="bg-surface-1 rounded-lg p-4 border border-border hover:border-tx-faint
                         transition-colors"
            >
              <h3 className="font-semibold text-tx-primary mb-1">{m.name}</h3>
              {m.manufacturer && (
                <p className="text-xs text-brand-blue mb-2">{m.manufacturer}</p>
              )}
              <div className="grid grid-cols-2 gap-y-1 text-sm">
                <span className="text-tx-muted">{t.motors.powerLabel}</span>
                <span className="text-right">{m.power_kw} kW</span>
                <span className="text-tx-muted">{t.motors.voltageLabel}</span>
                <span className="text-right">{m.voltage_v} V</span>
                <span className="text-tx-muted">{t.motors.currentLabel}</span>
                <span className="text-right">{m.current_a} A</span>
                <span className="text-tx-muted">{t.motors.rotationLabel}</span>
                <span className="text-right">{m.rpm} RPM</span>
                <span className="text-tx-muted">{t.motors.frequencyLabel}</span>
                <span className="text-right">{m.frequency_hz} Hz</span>
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => handleEdit(m)}
                  className="flex-1 bg-surface-2 hover:bg-surface-3 text-tx-secondary px-3 py-1.5
                             rounded text-sm transition-colors"
                >
                  {t.common.edit}
                </button>
                <button
                  onClick={() => handleDelete(m.id)}
                  className="flex-1 bg-red-900/30 hover:bg-red-900/50 text-brand-red px-3 py-1.5
                             rounded text-sm transition-colors"
                >
                  {t.common.delete}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
