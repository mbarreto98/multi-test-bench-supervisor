import * as pdfjsLib from 'pdfjs-dist';

// Use bundled worker
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url,
).toString();

/**
 * Extract all text from a PDF file.
 * @param {File} file
 * @returns {Promise<string>}
 */
async function extractText(file) {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    pages.push(content.items.map((item) => item.str).join(' '));
  }
  return pages.join('\n');
}

// --- Helpers ---

/** Parse a numeric string (handles comma as decimal separator). */
function parseNum(str) {
  if (!str) return null;
  // Take the first value when multiple are separated by /
  const first = str.split('/')[0].trim();
  const cleaned = first.replace(',', '.');
  const n = parseFloat(cleaned);
  return isNaN(n) ? null : n;
}

// --- Regex extractors (PT + EN, case-insensitive) ---

function extractManufacturer(text) {
  const brands = ['WEG', 'ABB', 'Siemens', 'Voges', 'Nova', 'Kohlbach', 'Eberle', 'Búfalo', 'Nidec'];
  const upper = text.toUpperCase();
  for (const b of brands) {
    if (upper.includes(b.toUpperCase())) return b;
  }
  return null;
}

function extractPowerKw(text) {
  // Try labeled "Potência : X kW" first
  const labeled = text.match(/pot[eê]ncia\s*:?\s*([\d.,]+)\s*kW/i)
    || text.match(/power\s*(?:output|rating)?\s*:?\s*([\d.,]+)\s*kW/i);
  if (labeled) return parseNum(labeled[1]);

  // Try "X kW" standalone
  const standalone = text.match(/([\d.,]+)\s*kW/i);
  if (standalone) return parseNum(standalone[1]);

  // Try CV/HP and convert
  const cv = text.match(/pot[eê]ncia\s*:?\s*([\d.,]+)\s*(?:CV|HP|cv|hp)/i)
    || text.match(/([\d.,]+)\s*(?:CV|HP)\b/i);
  if (cv) {
    const val = parseNum(cv[1]);
    return val !== null ? Math.round(val * 0.7355 * 1000) / 1000 : null;
  }

  return null;
}

function extractVoltage(text) {
  const m = text.match(/tens[aã]o\s*(?:nominal)?\s*:?\s*([\d.,/]+)\s*V/i)
    || text.match(/voltage\s*(?:rating)?\s*:?\s*([\d.,/]+)\s*V/i)
    || text.match(/([\d]{2,3}(?:\/[\d]{2,3})*)\s*V\b/);
  return m ? parseNum(m[1]) : null;
}

function extractCurrent(text) {
  const m = text.match(/corrente\s*(?:nominal)?\s*:?\s*([\d.,/]+)\s*A/i)
    || text.match(/(?:rated\s+)?current\s*:?\s*([\d.,/]+)\s*A/i);
  return m ? parseNum(m[1]) : null;
}

function extractRpm(text) {
  const m = text.match(/rota[cç][aã]o\s*(?:nominal)?\s*:?\s*(\d+)\s*rpm/i)
    || text.match(/speed\s*(?:rating)?\s*:?\s*(\d+)\s*rpm/i)
    || text.match(/(\d{3,4})\s*rpm/i);
  return m ? parseInt(m[1]) : null;
}

function extractFrequency(text) {
  const m = text.match(/frequ[eê]ncia\s*:?\s*(\d+)\s*Hz/i)
    || text.match(/frequency\s*:?\s*(\d+)\s*Hz/i)
    || text.match(/(\d+)\s*Hz/i);
  return m ? parseInt(m[1]) : null;
}

/**
 * Parse a motor datasheet PDF and extract parameters.
 * @param {File} file - PDF file from input[type=file]
 * @returns {Promise<{manufacturer, power_kw, voltage_v, current_a, rpm, frequency_hz, raw_text}>}
 */
export async function parseDatasheet(file) {
  const raw_text = await extractText(file);

  return {
    manufacturer: extractManufacturer(raw_text),
    power_kw: extractPowerKw(raw_text),
    voltage_v: extractVoltage(raw_text),
    current_a: extractCurrent(raw_text),
    rpm: extractRpm(raw_text),
    frequency_hz: extractFrequency(raw_text),
    raw_text,
  };
}
