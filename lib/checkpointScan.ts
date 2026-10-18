/**
 * Treat barcode content as untrusted plain text. Never auto-open links or
 * interpret it as evidence that the user is physically at a place.
 */
export function parseCheckpointScan(raw: string): { code: string; preview: string } {
  const value = raw.trim();
  const prefix = /^nazarsaathi:checkpoint:/i;
  const code = (prefix.test(value) ? value.replace(prefix, '') : value).trim();
  // A short value is suitable for matching a configured checkpoint code.
  // URLs, extremely long and multiline payloads are not checkpoint codes.
  const isCode = /^[A-Za-z0-9_-]{1,64}$/.test(code);
  return {
    code: isCode ? code : '',
    preview: value.length <= 180 ? value : value.slice(0, 177) + '...',
  };
}
