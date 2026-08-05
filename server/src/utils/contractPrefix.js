// "IR Sep27" -> "IR", "20xIR Jun26-1" -> "IR", "YT Sep26" -> "YT"
export function contractPrefix(contract) {
  if (!contract) return "OTHER";
  let s = String(contract).trim();
  s = s.replace(/^\d+x/i, ""); // strip lot multiplier like "20xIR"
  const m = s.match(/^[A-Za-z]+/);
  return m ? m[0].toUpperCase() : "OTHER";
}

export function normalizeSide(v) {
  const s = String(v || "").trim().toUpperCase();
  if (s.startsWith("B")) return "B";
  if (s.startsWith("S")) return "S";
  return null;
}
