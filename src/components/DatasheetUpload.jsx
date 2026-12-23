import { useState, useRef } from 'react';
import { parseDatasheet } from '../services/datasheetParser';
import { useLanguage } from '../hooks/useLanguage';

const FIELDS = ['manufacturer', 'power_kw', 'voltage_v', 'current_a', 'rpm', 'frequency_hz'];

export default function DatasheetUpload({ onExtracted, onCancel }) {
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const inputRef = useRef(null);
  const { t } = useLanguage();

  const handleFile = async (file) => {
    if (!file || !file.name.toLowerCase().endsWith('.pdf')) {
      setStatus('error');
      setErrorMsg(t.datasheet.selectPdf);
      return;
    }

    setStatus('loading');
    setErrorMsg('');
    try {
      const data = await parseDatasheet(file);
      setResult(data);
      setStatus('done');
    } catch (err) {
      setStatus('error');
      setErrorMsg(t.datasheet.parseFail(err.message));
    }
  };

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleConfirm = () => {
    if (!result) return;
    onExtracted({
      manufacturer: result.manufacturer || '',
      power_kw: result.power_kw != null ? String(result.power_kw) : '',
      voltage_v: result.voltage_v != null ? String(result.voltage_v) : '',
      current_a: result.current_a != null ? String(result.current_a) : '',
      rpm: result.rpm != null ? String(result.rpm) : '',
      frequency_hz: result.frequency_hz != null ? String(result.frequency_hz) : '60',
    });
  };

  const foundCount = result ? FIELDS.filter((f) => result[f] != null).length : 0;
  const missingCount = result ? FIELDS.length - foundCount : 0;

  return (
    <div className="bg-surface-1 rounded-lg p-6 border border-border">
      <h3 className="text-lg font-semibold mb-4">{t.datasheet.title}</h3>

      {/* Drop zone */}
      {status === 'idle' && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-border-strong rounded-lg p-10 text-center
                     cursor-pointer hover:border-brand-blue transition-colors"
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf"
            onChange={handleInputChange}
            className="hidden"
          />
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 mx-auto text-tx-faint mb-3">
            <path fillRule="evenodd" d="M5.625 1.5H9a3.75 3.75 0 013.75 3.75v1.875c0 1.036.84 1.875 1.875 1.875H16.5a3.75 3.75 0 013.75 3.75v7.875c0 1.035-.84 1.875-1.875 1.875H5.625a1.875 1.875 0 01-1.875-1.875V3.375c0-1.036.84-1.875 1.875-1.875zM12.75 12a.75.75 0 00-1.5 0v2.69l-.72-.72a.75.75 0 00-1.06 1.06l2 2a.75.75 0 001.06 0l2-2a.75.75 0 10-1.06-1.06l-.72.72V12z" clipRule="evenodd" />
            <path d="M14.25 5.25a5.23 5.23 0 00-1.279-3.434 9.768 9.768 0 016.963 6.963A5.23 5.23 0 0016.5 7.5h-1.875a.375.375 0 01-.375-.375V5.25z" />
          </svg>
          <p className="text-tx-secondary font-medium">{t.datasheet.dropPdf}</p>
          <p className="text-xs text-tx-faint mt-1">{t.datasheet.supported}</p>
        </div>
      )}

      {/* Loading */}
      {status === 'loading' && (
        <div className="text-center py-10">
          <div className="inline-block w-8 h-8 border-2 border-brand-blue border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-tx-secondary">{t.datasheet.extracting}</p>
        </div>
      )}

      {/* Error */}
      {status === 'error' && (
        <div className="py-6">
          <div className="bg-brand-red/10 border border-brand-red/20 rounded p-4 mb-4">
            <p className="text-sm text-brand-red font-medium">{errorMsg}</p>
          </div>
          <button
            onClick={() => { setStatus('idle'); setErrorMsg(''); }}
            className="bg-surface-2 hover:bg-surface-3 text-tx-secondary px-4 py-2 rounded
                       font-medium transition-colors text-sm"
          >
            {t.datasheet.tryAgain}
          </button>
        </div>
      )}

      {/* Results */}
      {status === 'done' && result && (
        <div>
          {/* Summary */}
          <div className={`rounded p-3 mb-4 ${
            missingCount === 0
              ? 'bg-brand-green/10 border border-brand-green/20'
              : 'bg-brand-yellow/10 border border-brand-yellow/20'
          }`}>
            <p className={`text-sm font-medium ${missingCount === 0 ? 'text-brand-green' : 'text-brand-yellow'}`}>
              {missingCount === 0
                ? t.datasheet.allExtracted(foundCount)
                : t.datasheet.partialExtracted(foundCount, FIELDS.length, missingCount)}
            </p>
          </div>

          {/* Extracted values table */}
          <div className="divide-y divide-border/50 mb-4">
            {FIELDS.map((key) => {
              const found = result[key] != null;
              const value = found
                ? (typeof result[key] === 'number' ? result[key] : result[key])
                : null;
              return (
                <div key={key} className="flex items-center py-2">
                  <span className={`w-2 h-2 rounded-full shrink-0 mr-3 ${
                    found ? 'bg-brand-green' : 'bg-brand-yellow'
                  }`} />
                  <span className="text-sm text-tx-muted w-36">{t.datasheet.fields[key]}</span>
                  <span className={`text-sm font-mono ${found ? 'text-tx-primary' : 'text-brand-yellow'}`}>
                    {found ? String(value) : t.datasheet.notFound}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={handleConfirm}
              className="bg-brand-blue hover:bg-blue-600 text-white px-4 py-2 rounded
                         font-medium transition-colors text-sm"
            >
              {t.datasheet.continueToForm}
            </button>
            <button
              onClick={() => { setStatus('idle'); setResult(null); }}
              className="bg-surface-2 hover:bg-surface-3 text-tx-secondary px-4 py-2 rounded
                         font-medium transition-colors text-sm"
            >
              {t.datasheet.uploadAnother}
            </button>
            <button
              onClick={onCancel}
              className="bg-surface-2 hover:bg-surface-3 text-tx-secondary px-4 py-2 rounded
                         font-medium transition-colors text-sm"
            >
              {t.common.cancel}
            </button>
          </div>
        </div>
      )}

      {/* Cancel for idle/loading */}
      {(status === 'idle' || status === 'loading') && (
        <div className="mt-4">
          <button
            onClick={onCancel}
            className="bg-surface-2 hover:bg-surface-3 text-tx-secondary px-4 py-2 rounded
                       font-medium transition-colors text-sm"
          >
            {t.common.cancel}
          </button>
        </div>
      )}
    </div>
  );
}
