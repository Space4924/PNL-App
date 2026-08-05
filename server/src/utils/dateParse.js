// Broker exports are inconsistent about date formatting, so this tries
// several strategies before giving up. Returns a Date or null.

function excelSerialToDate(n) {
  const utcDays = Math.floor(n - 25569);
  const utcValue = utcDays * 86400;
  const dateInfo = new Date(utcValue * 1000);
  const fractionalDay = n - Math.floor(n) + 0.0000001;
  let totalSeconds = Math.floor(86400 * fractionalDay);
  const seconds = totalSeconds % 60;
  totalSeconds -= seconds;
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor(totalSeconds / 60) % 60;
  return new Date(
    dateInfo.getUTCFullYear(),
    dateInfo.getUTCMonth(),
    dateInfo.getUTCDate(),
    hours,
    minutes,
    seconds
  );
}

export function tryParseDate(val) {
  if (val === null || val === undefined || val === "") return null;
  if (val instanceof Date && !isNaN(val)) return val;
  if (typeof val === "number") return excelSerialToDate(val);

  const s = String(val).trim();
  if (!s) return null;

  let m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})[ T]?(.*)$/);
  if (m) {
    let [, d, mo, y, rest] = m;
    if (y.length === 2) y = "20" + y;
    const timeMatch = rest && rest.match(/(\d{1,2})[:.](\d{2})[:.](\d{2})/);
    const dt = new Date(
      Number(y),
      Number(mo) - 1,
      Number(d),
      timeMatch ? Number(timeMatch[1]) : 0,
      timeMatch ? Number(timeMatch[2]) : 0,
      timeMatch ? Number(timeMatch[3]) : 0
    );
    if (!isNaN(dt)) return dt;
  }

  m = s.match(/^(\d{1,2})([A-Za-z]{3})(\d{2,4})/);
  if (m) {
    const months = {
      jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
      jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
    };
    const [, d, mon, y] = m;
    const mi = months[mon.toLowerCase()];
    if (mi !== undefined) {
      const yr = y.length === 2 ? 2000 + Number(y) : Number(y);
      const dt = new Date(yr, mi, Number(d));
      if (!isNaN(dt)) return dt;
    }
  }

  const native = new Date(s);
  if (!isNaN(native)) return native;
  return null;
}

export function timeOnlyToParts(val) {
  if (val instanceof Date && !isNaN(val)) {
    return { h: val.getHours(), m: val.getMinutes(), s: val.getSeconds() };
  }
  if (typeof val === "number") {
    const totalSeconds = Math.round((val % 1) * 86400);
    return {
      h: Math.floor(totalSeconds / 3600),
      m: Math.floor(totalSeconds / 60) % 60,
      s: totalSeconds % 60,
    };
  }
  const s = String(val || "").trim();
  const m = s.match(/(\d{1,2})[:.](\d{2})[:.](\d{2})/);
  if (m) return { h: Number(m[1]), m: Number(m[2]), s: Number(m[3]) };
  return null;
}
