(function (root) {
  'use strict';
  function parseNumber(value) {
    let text = String(value ?? '').trim().replace(/[\s₺]/g, '');
    if (!text) return NaN;
    if (text.includes(',')) text = text.replace(/\./g, '').replace(',', '.');
    else if (/^[-+]?\d{1,3}(\.\d{3})+$/.test(text)) text = text.replace(/\./g, '');
    return Number(text);
  }
  function parseDate(value) {
    const text = String(value ?? '').trim();
    let match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    let year, month, day;
    if (match) [, year, month, day] = match.map(Number);
    else {
      match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(text);
      if (!match) return null;
      [, day, month, year] = match.map(Number);
    }
    const stamp = dateStamp(year, month, day);
    const date = new Date(stamp);
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
    return { year, month, day, stamp };
  }
  function dateText(parts) { return new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(parts.stamp)); }
  function dateStamp(year, month, day) { const date = new Date(0); date.setUTCHours(0, 0, 0, 0); date.setUTCFullYear(year, month - 1, day); return date.getTime(); }
  function formatNumber(value, digits = 2) { return new Intl.NumberFormat('tr-TR', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value); }
  function formatMoney(value) { return `${formatNumber(value)} ₺`; }
  function roundBinary(value, digits, midpointMode) {
    if (!Number.isFinite(value) || value === 0) return value;
    const factor = 10 ** digits;
    if (!Number.isSafeInteger(factor)) throw new RangeError('Yuvarlama basamağı desteklenmiyor.');
    const buffer = new ArrayBuffer(8), view = new DataView(buffer);
    view.setFloat64(0, Math.abs(value));
    const bits = view.getBigUint64(0);
    const exponentBits = Number((bits >> 52n) & 0x7ffn);
    const fraction = bits & 0xfffffffffffffn;
    const significand = exponentBits === 0 ? fraction : (1n << 52n) | fraction;
    const exponent = exponentBits === 0 ? -1074 : exponentBits - 1075;
    let numerator = significand * BigInt(factor), denominator = 1n;
    if (exponent >= 0) numerator <<= BigInt(exponent);
    else denominator <<= BigInt(-exponent);
    let integer = numerator / denominator;
    const remainder = numerator % denominator, comparison = remainder * 2n - denominator;
    if (comparison > 0 || (comparison === 0 && (midpointMode === 'away' || integer % 2n !== 0n))) integer++;
    return Math.sign(value) * Number(integer) / factor;
  }
  function roundAway(value, digits = 2) { return roundBinary(value, digits, 'away'); }
  function roundEven(value, digits = 2) { return roundBinary(value, digits, 'even'); }
  function csvDownload(filename, rows) {
    const quote = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const content = '\ufeff' + rows.map(row => row.map(quote).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = filename; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  root.MFTTools = { parseNumber, parseDate, dateText, dateStamp, formatNumber, formatMoney, roundAway, roundEven, csvDownload };
})(window);
