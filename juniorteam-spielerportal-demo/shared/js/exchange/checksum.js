/**
 * Prüfsumme für Austauschdateien. Die Daten werden vorher in eine stabile
 * Textform gebracht (Schlüssel sortiert), damit die Prüfsumme unabhängig von
 * Formatierung und Schlüsselreihenfolge ist.
 */
export function stableStringify(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value === undefined ? null : value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  const keys = Object.keys(value).filter((k) => value[k] !== undefined).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(',')}}`;
}

export async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function checksumOf(data) {
  return `sha256:${await sha256Hex(stableStringify(data))}`;
}
