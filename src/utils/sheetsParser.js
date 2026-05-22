/**
 * sheetsParser.js
 * Fetches and parses a published Google Sheets CSV into component schedule records.
 * The sheet must be published via File → Share → Publish to web → CSV.
 *
 * Expected columns (order matters, headers required):
 * id, name, type, phase, status, startDate, endDate, material, profile, rebar, notes
 */

/**
 * Parse raw CSV text into an array of objects using the first row as keys.
 * Handles quoted fields with commas inside them.
 */
function parseCSV(text) {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = splitCSVRow(lines[0]);
  return lines.slice(1).map((line) => {
    const values = splitCSVRow(line);
    const obj = {};
    headers.forEach((h, i) => {
      obj[h.trim()] = (values[i] ?? '').trim();
    });
    return obj;
  });
}

/**
 * Split a single CSV row respecting double-quoted fields.
 */
function splitCSVRow(row) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < row.length; i++) {
    const ch = row[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

/**
 * Fetch and parse the Google Sheets CSV.
 * Returns an array of component records, or throws on network/parse error.
 * @param {string} url - The published CSV URL from Google Sheets.
 * @returns {Promise<Array>}
 */
export async function fetchSheetData(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch sheet: ${response.status} ${response.statusText}`);
  }
  const text = await response.text();
  const rows = parseCSV(text);

  // Normalise: parse phase as int, coerce status to uppercase
  return rows
    .filter((r) => r.id && r.name) // skip empty rows
    .map((r) => ({
      id: r.id,
      name: r.name,
      type: r.type || 'Unknown',
      phase: parseInt(r.phase, 10) || 0,
      status: (r.status || 'PENDING').toUpperCase().replace(' ', '-'),
      startDate: r.startDate || null,
      endDate: r.endDate || null,
      metadata: {
        profile: r.profile || '',
        material: r.material || '',
        rebar: r.rebar || '',
        notes: r.notes || '',
      },
    }));
}
