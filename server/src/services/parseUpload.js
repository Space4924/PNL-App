import * as XLSX from "xlsx";
import { contractPrefix, normalizeSide } from "../utils/contractPrefix.js";
import { tryParseDate, timeOnlyToParts } from "../utils/dateParse.js";

function findKey(headers, candidates) {
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
  const normHeaders = headers.map(norm);
  for (const c of candidates) {
    const nc = norm(c);
    const idx = normHeaders.findIndex((h) => h === nc);
    if (idx !== -1) return headers[idx];
  }
  for (const c of candidates) {
    const nc = norm(c);
    const idx = normHeaders.findIndex((h) => h.includes(nc));
    if (idx !== -1) return headers[idx];
  }
  return null;
}

/**
 * Turn an array of raw row objects (as produced by XLSX.utils.sheet_to_json,
 * or by CSV -> JSON) into normalized fill records ready to insert.
 * Does NOT hit the database — pure function, easy to unit test.
 */
export function normalizeRawRows(rawRows, dataOrder = "newest") {
  if (!rawRows || rawRows.length === 0) {
    return { fills: [], warning: "No rows found in that file." };
  }

  const headers = Object.keys(rawRows[0]);
  const dateKey = findKey(headers, ["date", "tradedate", "orderdate"]);
  const timeKey = findKey(headers, ["time", "filltime", "tradetime"]);
  const contractKey = findKey(headers, ["contract", "symbol", "instrument"]);
  const sideKey = findKey(headers, ["b/s", "bs", "side", "buysell"]);
  const qtyKey = findKey(headers, ["fillqty", "qty", "quantity", "filledqty", "size"]);
  const priceKey = findKey(headers, ["price", "fillprice", "avgprice"]);

  if (!contractKey || !sideKey || !qtyKey || !priceKey) {
    return {
      fills: [],
      warning:
        "Couldn't find Contract, B/S, Qty and Price columns in this file. Check the headers match your export.",
    };
  }

  let fills = rawRows
    .map((row, idx) => {
      const contract = row[contractKey];
      const side = normalizeSide(row[sideKey]);
      const qty = Number(row[qtyKey]);
      const price = Number(row[priceKey]);
      if (!contract || !side || !qty || !isFinite(price)) return null;

      let dt = dateKey ? tryParseDate(row[dateKey]) : null;
      if (dt && timeKey) {
        const tp = timeOnlyToParts(row[timeKey]);
        if (tp) dt = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), tp.h, tp.m, tp.s);
      }

      return {
        sourceRowIndex: idx,
        contract: String(contract).trim(),
        prefix: contractPrefix(contract),
        side,
        qty: Math.abs(qty),
        price,
        date: dt,
        dateLabel: dt
          ? dt.toLocaleString("en-AU", {
              year: "numeric",
              month: "short",
              day: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
            })
          : dateKey
          ? String(row[dateKey])
          : `row ${idx + 1}`,
      };
    })
    .filter(Boolean);

  const anyDates = fills.some((f) => f.date);
  if (anyDates) {
    fills.sort((a, b) => {
      const at = a.date ? a.date.getTime() : 0;
      const bt = b.date ? b.date.getTime() : 0;
      return at - bt || a.sourceRowIndex - b.sourceRowIndex;
    });
  } else {
    fills.sort((a, b) => a.sourceRowIndex - b.sourceRowIndex);
    if (dataOrder === "newest") fills.reverse();
  }

  return { fills, warning: null };
}

/** Parse an uploaded file buffer (csv or xlsx/xls) into raw row objects. */
export function parseFileBuffer(buffer, filename) {
  const isCsv = /\.csv$/i.test(filename || "");
  const wb = XLSX.read(buffer, {
    type: "buffer",
    cellDates: true,
    raw: isCsv ? undefined : true,
  });
  const ws = wb.Sheets[wb.SheetNames[0]];
  return XLSX.utils.sheet_to_json(ws, { defval: "" });
}

/** Parse a raw CSV/TSV text blob (used for the Google Sheet live-sync path). */
export function parseCsvText(text) {
  const wb = XLSX.read(text, { type: "string" });
  const ws = wb.Sheets[wb.SheetNames[0]];
  return XLSX.utils.sheet_to_json(ws, { defval: "" });
}
